import { Context, Next } from "oak";
import { verifyToken } from "../auth.ts";

export async function authMiddleware(ctx: Context, next: Next) {
  const authHeader = ctx.request.headers.get("Authorization");
  const token = authHeader?.replace("Bearer ", "") ??
    ctx.cookies.get("zytolga_token");

  if (!token) {
    ctx.response.status = 401;
    ctx.response.body = { error: "Unauthorized" };
    return;
  }

  try {
    const payload = await verifyToken(token);
    ctx.state.user = payload;
    await next();
  } catch {
    ctx.response.status = 401;
    ctx.response.body = { error: "Invalid or expired token" };
  }
}

export function requireAdmin(ctx: Context, next: Next) {
  if (ctx.state.user?.role !== "admin") {
    ctx.response.status = 403;
    ctx.response.body = { error: "Forbidden: admin only" };
    return;
  }
  return next();
}
