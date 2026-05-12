import { create, verify, getNumericDate } from "djwt";

const secret = await crypto.subtle.importKey(
  "raw",
  new TextEncoder().encode(Deno.env.get("JWT_SECRET") ?? "dev-secret-change-me"),
  { name: "HMAC", hash: "SHA-256" },
  false,
  ["sign", "verify"]
);

export interface JWTPayload {
  sub: string;       // user id
  username: string;
  role: "user" | "admin";
  exp: number;
}

export async function createToken(payload: Omit<JWTPayload, "exp">): Promise<string> {
  return await create(
    { alg: "HS256", typ: "JWT" },
    { ...payload, exp: getNumericDate(60 * 60 * 24 * 7) }, // 7 days
    secret
  );
}

export async function verifyToken(token: string): Promise<JWTPayload> {
  return await verify(token, secret) as JWTPayload;
}
