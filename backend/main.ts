import { Application, Router } from "oak";
import { oakCors } from "https://deno.land/x/cors@v1.2.2/mod.ts";
import { load } from "std/dotenv/mod.ts";
import { db } from "./db.ts";
import { authMiddleware } from "./middleware/auth.ts";

// Routes
import { authRouter } from "./routes/auth.ts";
import { applicationsRouter } from "./routes/applications.ts";
import { usersRouter } from "./routes/users.ts";
import { routesRouter } from "./routes/routes.ts";
import { dnsRouter } from "./routes/dns.ts";
import { serversRouter } from "./routes/servers.ts";
import { emailRouter } from "./routes/email.ts";
import { infrastructureRouter } from "./routes/infrastructure.ts";

await load({ export: true });

const app = new Application();
const port = parseInt(Deno.env.get("PORT") ?? "8000");

// ─── CORS ─────────────────────────────────────────────────────────────────────
app.use(
  oakCors({
    origin: Deno.env.get("CORS_ORIGIN") ?? "http://localhost:5173",
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// ─── Logger ───────────────────────────────────────────────────────────────────
app.use(async (ctx, next) => {
  const start = Date.now();
  await next();
  const ms = Date.now() - start;
  console.log(`${ctx.request.method} ${ctx.request.url.pathname} - ${ctx.response.status} (${ms}ms)`);
});

// ─── Error handler ────────────────────────────────────────────────────────────
app.use(async (ctx, next) => {
  try {
    await next();
  } catch (err) {
    const error = err as Error;
    console.error("Unhandled error:", error);
    ctx.response.status = 500;
    ctx.response.body = { error: "Internal server error" };
  }
});

// ─── Public routes ────────────────────────────────────────────────────────────
const publicRouter = new Router({ prefix: "/api" });
publicRouter
  .use("/auth", authRouter.routes(), authRouter.allowedMethods())
  .use("/applications", applicationsRouter.routes(), applicationsRouter.allowedMethods())
  .use("/infrastructure", infrastructureRouter.routes(), infrastructureRouter.allowedMethods());

app.use(publicRouter.routes());
app.use(publicRouter.allowedMethods());

// ─── Protected routes ─────────────────────────────────────────────────────────
const protectedRouter = new Router({ prefix: "/api" });
protectedRouter.use(authMiddleware);
protectedRouter
  .use("/users", usersRouter.routes(), usersRouter.allowedMethods())
  .use("/routes", routesRouter.routes(), routesRouter.allowedMethods())
  .use("/dns", dnsRouter.routes(), dnsRouter.allowedMethods())
  .use("/servers", serversRouter.routes(), serversRouter.allowedMethods())
  .use("/email", emailRouter.routes(), emailRouter.allowedMethods());

app.use(protectedRouter.routes());
app.use(protectedRouter.allowedMethods());

// ─── Health check ─────────────────────────────────────────────────────────────
const healthRouter = new Router();
healthRouter.get("/health", (ctx) => {
  ctx.response.body = { ok: true, ts: new Date().toISOString() };
});
app.use(healthRouter.routes());

// ─── Start ────────────────────────────────────────────────────────────────────
console.log(`🚀 Zytolga Panel backend running on port ${port}`);
await db.connect();
console.log("✅ Database connected");

await app.listen({ port, hostname: Deno.env.get("HOST") ?? "127.0.0.1" });
