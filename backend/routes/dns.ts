import { Router } from "oak";
import { db } from "../db.ts";
import { requireAdmin } from "../middleware/auth.ts";

export const dnsRouter = new Router();

// GET /api/dns — admin: all records, user: own
dnsRouter.get("/", async (ctx) => {
  const isAdmin = ctx.state.user.role === "admin";
  const records = isAdmin
    ? await db`SELECT dr.*, r.domain, u.username
               FROM dns_records dr
               JOIN routes r ON r.id = dr.route_id
               JOIN users u ON u.id = r.user_id
               ORDER BY dr.created_at DESC`
    : await db`SELECT dr.* FROM dns_records dr
               JOIN routes r ON r.id = dr.route_id
               WHERE r.user_id = ${ctx.state.user.sub}
               ORDER BY dr.created_at DESC`;
  ctx.response.body = records;
});
