import { Router } from "oak";
import { db } from "../db.ts";
import { requireAdmin } from "../middleware/auth.ts";
import { ampService } from "../services/amp.ts";
import { hestiaService } from "../services/hestia.ts";
import { stalwartService } from "../services/stalwart.ts";

export const usersRouter = new Router();

// GET /api/users — list all users (admin)
usersRouter.get("/", requireAdmin, async (ctx) => {
  const users = await db`
    SELECT u.id, u.username, u.first_name, u.last_name, u.email, u.email_type,
           u.role, u.status, u.created_at,
           COALESCE(json_agg(la) FILTER (WHERE la.id IS NOT NULL), '[]') AS linked_accounts
    FROM users u
    LEFT JOIN linked_accounts la ON la.user_id = u.id
    GROUP BY u.id
    ORDER BY u.created_at DESC
  `;
  ctx.response.body = users;
});

// GET /api/users/me — current user's own profile
usersRouter.get("/me", async (ctx) => {
  const [user] = await db`
    SELECT u.id, u.username, u.first_name, u.last_name, u.email, u.email_type,
           u.role, u.status, u.created_at,
           COALESCE(json_agg(la) FILTER (WHERE la.id IS NOT NULL), '[]') AS linked_accounts
    FROM users u
    LEFT JOIN linked_accounts la ON la.user_id = u.id
    WHERE u.id = ${ctx.state.user.sub}
    GROUP BY u.id
  `;
  ctx.response.body = user;
});

// GET /api/users/:id (admin or self)
usersRouter.get("/:id", async (ctx) => {
  const { id } = ctx.params;
  if (ctx.state.user.role !== "admin" && ctx.state.user.sub !== id) {
    ctx.response.status = 403;
    ctx.response.body = { error: "Forbidden" };
    return;
  }
  const [user] = await db`
    SELECT u.id, u.username, u.first_name, u.last_name, u.email, u.email_type,
           u.role, u.status, u.created_at,
           COALESCE(json_agg(la) FILTER (WHERE la.id IS NOT NULL), '[]') AS linked_accounts
    FROM users u
    LEFT JOIN linked_accounts la ON la.user_id = u.id
    WHERE u.id = ${id}
    GROUP BY u.id
  `;
  if (!user) { ctx.response.status = 404; ctx.response.body = { error: "Not found" }; return; }
  ctx.response.body = user;
});

// PATCH /api/users/:id/suspend (admin)
usersRouter.patch("/:id/suspend", requireAdmin, async (ctx) => {
  const { id } = ctx.params;
  await db`UPDATE users SET status = 'suspended' WHERE id = ${id}`;
  await ampService.suspendUser(id).catch(console.error);
  await hestiaService.suspendUser(id).catch(console.error);
  await stalwartService.suspendMailbox(id).catch(console.error);
  await db`INSERT INTO audit_log (user_id, action, entity, entity_id) VALUES (${ctx.state.user.sub}, 'user_suspended', 'user', ${id})`;
  ctx.response.body = { ok: true };
});

// PATCH /api/users/:id/unsuspend (admin)
usersRouter.patch("/:id/unsuspend", requireAdmin, async (ctx) => {
    const { id } = ctx.params;
    await db`UPDATE users SET status = 'active' WHERE id = ${id}`;
    ctx.response.body = { ok: true };
});

// PATCH /api/users/:id/unsuspend (admin)
usersRouter.patch("/:id/delete", requireAdmin, async (ctx) => {
    const { id } = ctx.params;
    await db`DELETE from users WHERE id = ${id}`;
    ctx.response.body = { ok: true };
});

// POST /api/users/me/link-discord — link Discord to own account
usersRouter.post("/me/link-discord", async (ctx) => {
  const { discord_tag, discord_id } = await ctx.request.body.json();
  await db`
    INSERT INTO linked_accounts (user_id, provider, provider_id, provider_tag)
    VALUES (${ctx.state.user.sub}, 'discord', ${discord_id ?? ""}, ${discord_tag})
    ON CONFLICT (user_id, provider) DO UPDATE SET provider_tag = ${discord_tag}, provider_id = ${discord_id ?? ""}
  `;
  ctx.response.body = { ok: true };
});
