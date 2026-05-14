import { Router } from "oak";
import * as bcrypt from "bcrypt";
import { db } from "../db.ts";
import { createToken } from "../auth.ts";

export const authRouter = new Router();

// POST /api/auth/login
authRouter.post("/login", async (ctx) => {
    const body = await ctx.request.body.json();
    const { username, password } = body;

    if (!username || !password) {
        ctx.response.status = 400;
        ctx.response.body = { error: "Username and password required" };
        return;
    }

    const [user] = await db`
        SELECT id, username, password_hash, role, status, email
        FROM users WHERE username = ${username}
    `;

    if (!user) {
        ctx.response.status = 401;
        ctx.response.body = { error: "Invalid credentials" };
        return;
    }

    if (user.status === "suspended") {
        ctx.response.status = 403;
        ctx.response.body = { error: "Account suspended" };
        return;
    }

    const valid = await bcrypt.verify(password, user.password_hash);
    if (!valid) {
        ctx.response.status = 401;
        ctx.response.body = { error: "Invalid credentials" };
        return;
    }

    const token = await createToken({
        sub: user.id,
        username: user.username,
        role: user.role,
    });

    ctx.cookies.set("zytolga_token", token, {
        httpOnly: true,
        secure: Deno.env.get("NODE_ENV") === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 7,
        path: "/",
    });

    ctx.response.body = {
        token,
        user: { id: user.id, username: user.username, role: user.role, email: user.email },
    };
});

// POST /api/auth/logout
authRouter.post("/logout", (ctx) => {
    ctx.cookies.delete("zytolga_token");
    ctx.response.body = { ok: true };
});

// GET /api/auth/me — requires valid token
authRouter.get("/me", async (ctx) => {
    const authHeader = ctx.request.headers.get("Authorization");
    const token = authHeader?.replace("Bearer ", "") ?? ctx.cookies.get("zytolga_token");
    if (!token) {
        ctx.response.status = 401;
        ctx.response.body = { error: "Not authenticated" };
        return;
    }

    try {
        const { verifyToken } = await import("../auth.ts");
        const payload = await verifyToken(token);
        const [user] = await db`
            SELECT id, username, first_name, last_name, email, email_type, role, status, created_at
            FROM users WHERE id = ${payload.sub}
        `;
        if (!user) {
            ctx.response.status = 404;
            ctx.response.body = { error: "User not found" };
            return;
        }
        const linked = await db`
            SELECT provider, provider_tag FROM linked_accounts WHERE user_id = ${user.id}
        `;
        ctx.response.body = { ...user, linked_accounts: linked };
    } catch {
        ctx.response.status = 401;
        ctx.response.body = { error: "Invalid token" };
    }
});