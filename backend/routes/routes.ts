import { Router } from "oak";
import { db } from "../db.ts";
import { requireAdmin } from "../middleware/auth.ts";
import { gcpDnsService } from "../services/gcpDns.ts";
import { caddyService } from "../services/caddy.ts";

export const routesRouter = new Router();

// GET /api/routes — admin gets all, user gets own
routesRouter.get("/", async (ctx) => {
  const isAdmin = ctx.state.user.role === "admin";
  const routes = isAdmin
    ? await db`SELECT r.*, u.username FROM routes r JOIN users u ON u.id = r.user_id ORDER BY r.created_at DESC`
    : await db`SELECT * FROM routes WHERE user_id = ${ctx.state.user.sub} ORDER BY created_at DESC`;
  ctx.response.body = routes;
});

// POST /api/routes — create a new route
routesRouter.post("/", async (ctx) => {
  const body = await ctx.request.body.json();
  const { domain, target_host, target_port, protocol } = body;

  if (!domain || !target_host || !target_port || !protocol) {
    ctx.response.status = 400;
    ctx.response.body = { error: "domain, target_host, target_port, and protocol are required" };
    return;
  }

  // Check domain not already taken
  const [existing] = await db`SELECT id FROM routes WHERE domain = ${domain}`;
  if (existing) {
    ctx.response.status = 409;
    ctx.response.body = { error: "Domain already registered" };
    return;
  }

  const proxyIp = Deno.env.get("GCP_PROXY_IP") ?? "";

  // Determine if we manage this domain's DNS zone
  const gcpZone = Deno.env.get("GCP_DNS_ZONE") ?? "";
  const baseZoneDomain = gcpZone.replace(/-/g, ".");

  const managedDomain = domain.endsWith(`.${baseZoneDomain}`) || domain === baseZoneDomain;

  const [route] = await db`
    INSERT INTO routes (user_id, domain, target_host, target_port, protocol, status)
    VALUES (${ctx.state.user.sub}, ${domain}, ${target_host}, ${target_port}, ${protocol}, 'pending_dns')
    RETURNING *
  `;

  let dnsInstruction = null;

  if (managedDomain) {
    // Auto-manage DNS
    try {
      const recordName = await gcpDnsService.upsertARecord(domain, proxyIp);
      await db`
        INSERT INTO dns_records (route_id, name, type, value, ttl, status, gcp_managed)
        VALUES (${route.id}, ${domain}, 'A', ${proxyIp}, 300, 'propagating', true)
      `;
      await db`UPDATE routes SET status = 'pending_dns', dns_record_id = ${recordName} WHERE id = ${route.id}`;
    } catch (e) {
      console.error("GCP DNS error:", e);
    }
  } else {
    // External domain — give manual instruction
    dnsInstruction = { type: "A", name: domain, value: proxyIp, ttl: 300 };
  }

  // Generate and store Caddy config snippet (shown to user, applied on DNS confirm)
  const caddyBlock = caddyService.generateBlock({ domain, target_host, target_port, protocol });
  await db`UPDATE routes SET nginx_block = ${caddyBlock} WHERE id = ${route.id}`;

  await db`
    INSERT INTO audit_log (user_id, action, entity, entity_id, detail)
    VALUES (${ctx.state.user.sub}, 'route_created', 'route', ${route.id}, ${JSON.stringify({ domain })})
  `;

  ctx.response.status = 201;
  ctx.response.body = {
    route: { ...route, nginx_block: caddyBlock },
    managed_dns: managedDomain,
    dns_instruction: dnsInstruction,
  };
});

// DELETE /api/routes/:id
routesRouter.delete("/:id", async (ctx) => {
  const { id } = ctx.params;
  const [route] = await db`SELECT * FROM routes WHERE id = ${id}`;
  if (!route) { ctx.response.status = 404; ctx.response.body = { error: "Not found" }; return; }

  const isAdmin = ctx.state.user.role === "admin";
  if (!isAdmin && route.user_id !== ctx.state.user.sub) {
    ctx.response.status = 403; ctx.response.body = { error: "Forbidden" }; return;
  }

  if (route.dns_record_id) {
    await gcpDnsService.deleteRecord(route.domain).catch(console.error);
  }
  await caddyService.removeBlock(route.domain, route.target_port, route.protocol).catch(console.error);
  await db`DELETE FROM routes WHERE id = ${id}`;
  ctx.response.body = { ok: true };
});

// POST /api/routes/:id/check-dns — poll DNS propagation
routesRouter.post("/:id/check-dns", async (ctx) => {
  const { id } = ctx.params;
  const [route] = await db`SELECT * FROM routes WHERE id = ${id}`;
  if (!route) { ctx.response.status = 404; ctx.response.body = { error: "Not found" }; return; }

  const proxyIp = Deno.env.get("GCP_PROXY_IP") ?? "";
  const propagated = await gcpDnsService.checkPropagation(route.domain, proxyIp);

  if (propagated) {
    await db`UPDATE routes SET status = 'active' WHERE id = ${id}`;
    // Apply the route to Caddy now that DNS is live
    await caddyService.applyBlock(route.domain, {
      domain: route.domain,
      target_host: route.target_host,
      target_port: route.target_port,
      protocol: route.protocol,
    }).catch(console.error);
    await db`UPDATE dns_records SET status = 'active' WHERE route_id = ${id}`;
  }

  ctx.response.body = { propagated, status: propagated ? "active" : "pending_dns" };
});
