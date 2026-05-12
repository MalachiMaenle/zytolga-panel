import { Router } from "oak";
import { db } from "../db.ts";
import { requireAdmin } from "../middleware/auth.ts";
import { authMiddleware } from "../middleware/auth.ts";
import { ampService } from "../services/amp.ts";
import { hestiaService } from "../services/hestia.ts";
import { stalwartService } from "../services/stalwart.ts";
import { emailService } from "../services/email.ts";
import * as bcrypt from "bcrypt";

export const applicationsRouter = new Router();

// POST /api/applications — public, submit a new application
applicationsRouter.post("/", async (ctx) => {
  const body = await ctx.request.body.json();
  const { first_name, last_name, username, email, email_type, intent, discord_tag, tos_agreed } = body;

  if (!first_name || !last_name || !username || !intent || !tos_agreed) {
    ctx.response.status = 400;
    ctx.response.body = { error: "All required fields must be filled and ToS agreed" };
    return;
  }

  // Validate username format
  if (!/^[a-z0-9_]{3,32}$/.test(username)) {
    ctx.response.status = 400;
    ctx.response.body = { error: "Username must be 3-32 lowercase letters, numbers, or underscores" };
    return;
  }

  // Check username not already taken
  const [existing] = await db`SELECT id FROM users WHERE username = ${username}`;
  if (existing) {
    ctx.response.status = 409;
    ctx.response.body = { error: "Username already taken" };
    return;
  }

  const resolved_email = email_type === "zytolga" ? `${username}@zytolga.net` : email;
  if (!resolved_email) {
    ctx.response.status = 400;
    ctx.response.body = { error: "Email required for personal email type" };
    return;
  }

  const [app] = await db`
    INSERT INTO applications (first_name, last_name, username, email, email_type, intent, discord_tag, tos_agreed)
    VALUES (${first_name}, ${last_name}, ${username}, ${resolved_email}, ${email_type ?? "zytolga"}, ${intent}, ${discord_tag ?? null}, ${true})
    RETURNING *
  `;

  ctx.response.status = 201;
  ctx.response.body = { ok: true, id: app.id };
});

// ─── Admin-only below ─────────────────────────────────────────────────────────

// GET /api/applications — list all (admin)
applicationsRouter.get("/", authMiddleware, requireAdmin, async (ctx) => {
  const status = ctx.request.url.searchParams.get("status") ?? "pending";
  const apps = await db`
    SELECT * FROM applications WHERE status = ${status} ORDER BY created_at DESC
  `;
  ctx.response.body = apps;
});

// POST /api/applications/:id/approve — provision all accounts (admin)
applicationsRouter.post("/:id/approve", authMiddleware, requireAdmin, async (ctx) => {
  const { id } = ctx.params;
  const [app] = await db`SELECT * FROM applications WHERE id = ${id}`;
  if (!app) {
    ctx.response.status = 404;
    ctx.response.body = { error: "Application not found" };
    return;
  }
  if (app.status !== "pending") {
    ctx.response.status = 409;
    ctx.response.body = { error: "Application already reviewed" };
    return;
  }

  // Generate a temporary password
  const tempPassword = crypto.randomUUID().replace(/-/g, "").slice(0, 16);
  const passwordHash = await bcrypt.hash(tempPassword);

  try {
    // 1. Create panel user
    const [user] = await db`
      INSERT INTO users (username, first_name, last_name, email, email_type, password_hash, role)
      VALUES (${app.username}, ${app.first_name}, ${app.last_name}, ${app.email}, ${app.email_type}, ${passwordHash}, 'user')
      RETURNING *
    `;

    // 2. Create AMP user
    await ampService.createUser(app.username, tempPassword, app.email);

    // 3. Create HestiaCP user
    await hestiaService.createUser(app.username, tempPassword, app.email, app.first_name, app.last_name);

    // 4. Create Stalwart mailbox (always creates @zytolga.net regardless of preference)
    await stalwartService.createMailbox(app.username, tempPassword);

    // 5. Link Discord if provided
    if (app.discord_tag) {
      await db`
        INSERT INTO linked_accounts (user_id, provider, provider_tag)
        VALUES (${user.id}, 'discord', ${app.discord_tag})
        ON CONFLICT (user_id, provider) DO UPDATE SET provider_tag = ${app.discord_tag}
      `;
    }

    // 6. Mark application approved
    await db`
      UPDATE applications SET status = 'approved', reviewed_by = ${ctx.state.user.sub}, reviewed_at = NOW()
      WHERE id = ${id}
    `;

    // 7. Send welcome email
    await emailService.sendWelcome({
      to: app.email,
      firstName: app.first_name,
      username: app.username,
      tempPassword,
    });

    await db`
      INSERT INTO audit_log (user_id, action, entity, entity_id, detail)
      VALUES (${ctx.state.user.sub}, 'application_approved', 'application', ${id},
        ${JSON.stringify({ username: app.username })})
    `;

    ctx.response.body = { ok: true, user_id: user.id };
  } catch (err) {
    const error = err as Error;
    console.error("Approval error:", error);
    ctx.response.status = 500;
    ctx.response.body = { error: `Provisioning failed: ${error.message}` };
  }
});

// POST /api/applications/:id/reject (admin)
applicationsRouter.post("/:id/reject", authMiddleware, requireAdmin, async (ctx) => {
  const { id } = ctx.params;
  await db`
    UPDATE applications SET status = 'rejected', reviewed_by = ${ctx.state.user.sub}, reviewed_at = NOW()
    WHERE id = ${id}
  `;
  ctx.response.body = { ok: true };
});
