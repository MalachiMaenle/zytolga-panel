import { Router } from "oak";
import { ampService } from "../services/amp.ts";
import { hestiaService } from "../services/hestia.ts";
import { requireAdmin } from "../middleware/auth.ts";

export const serversRouter = new Router();

// GET /api/servers/game — list AMP instances
serversRouter.get("/game", async (ctx) => {
  const isAdmin = ctx.state.user.role === "admin";
  try {
    const instances = await ampService.listInstances();
    // Non-admins only see their own (by username match)
    const filtered = isAdmin
      ? instances
      : instances.filter((i: { owner?: string }) => i.owner === ctx.state.user.username);
    ctx.response.body = filtered;
  } catch (e) {
    ctx.response.status = 502;
    ctx.response.body = { error: "Could not reach AMP", detail: (e as Error).message };
  }
});

// POST /api/servers/game/:instanceId/:action — start/stop/restart
serversRouter.post("/game/:instanceId/:action", async (ctx) => {
  const { instanceId, action } = ctx.params;
  if (!["start", "stop", "restart"].includes(action)) {
    ctx.response.status = 400; ctx.response.body = { error: "Invalid action" }; return;
  }
  await ampService.controlInstance(instanceId, action as "start" | "stop" | "restart");
  ctx.response.body = { ok: true };
});

// GET /api/servers/web — list Hestia web domains
serversRouter.get("/web", async (ctx) => {
  const isAdmin = ctx.state.user.role === "admin";
  try {
    const domains = isAdmin
      ? await hestiaService.listAllDomains()
      : await hestiaService.listUserDomains(ctx.state.user.username);
    ctx.response.body = domains;
  } catch (e) {
    ctx.response.status = 502;
    ctx.response.body = { error: "Could not reach HestiaCP", detail: (e as Error).message };
  }
});
