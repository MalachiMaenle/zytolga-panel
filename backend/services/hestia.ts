/**
 * HestiaCP service
 * Uses the Hestia REST API: https://hestiacp.com/docs/api/
 */

const HESTIA_URL = () => Deno.env.get("HESTIA_URL") ?? "https://localhost:8083";
const HESTIA_ADMIN = () => Deno.env.get("HESTIA_ADMIN") ?? "admin";
const HESTIA_KEY = () => Deno.env.get("HESTIA_API_KEY") ?? "";

async function hestiaCall(cmd: string, params: Record<string, string> = {}) {
  const body = new URLSearchParams({
    hash: HESTIA_KEY(),
    user: HESTIA_ADMIN(),
    cmd,
    ...params,
  });

  const res = await fetch(`${HESTIA_URL()}/api/`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  });

  const text = await res.text();
  if (!res.ok) throw new Error(`HestiaCP error: ${res.status} ${text}`);
  return text.trim();
}

export const hestiaService = {
  async createUser(
    username: string,
    password: string,
    email: string,
    firstName: string,
    lastName: string
  ) {
    return await hestiaCall("v-add-user", {
      arg1: username,
      arg2: password,
      arg3: email,
      arg4: "default",
      arg5: `${firstName} ${lastName}`,
    });
  },

  async suspendUser(username: string) {
    return await hestiaCall("v-suspend-user", { arg1: username });
  },

  async unsuspendUser(username: string) {
    return await hestiaCall("v-unsuspend-user", { arg1: username });
  },

  async listAllDomains() {
    const raw = await hestiaCall("v-list-web-domains-all", { arg1: "json" });
    try { return JSON.parse(raw); } catch { return []; }
  },

  async listUserDomains(username: string) {
    const raw = await hestiaCall("v-list-web-domains", { arg1: username, arg2: "json" });
    try { return JSON.parse(raw); } catch { return []; }
  },
};
