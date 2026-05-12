/**
 * AMP (Application Management Panel) service
 * Wraps the AMP ADS API: https://github.com/CubeCoders/AMP/wiki/API-Reference
 */

const AMP_URL = () => Deno.env.get("AMP_URL") ?? "http://localhost:8080";
const AMP_USER = () => Deno.env.get("AMP_USERNAME") ?? "admin";
const AMP_PASS = () => Deno.env.get("AMP_PASSWORD") ?? "";

let sessionId: string | null = null;

async function getSession(): Promise<string> {
  if (sessionId) return sessionId;
  const res = await fetch(`${AMP_URL()}/API/Core/Login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username: AMP_USER(),
      password: AMP_PASS(),
      token: "",
      rememberMe: false,
    }),
  });
  const data = await res.json();
  if (!data.sessionID) throw new Error("AMP login failed");
  sessionId = data.sessionID;
  return sessionId!;
}

async function ampCall(endpoint: string, body: Record<string, unknown> = {}) {
  const sid = await getSession();
  const res = await fetch(`${AMP_URL()}/API/${endpoint}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ SESSIONID: sid, ...body }),
  });
  if (!res.ok) {
    sessionId = null; // reset on error
    throw new Error(`AMP API error: ${res.status} ${await res.text()}`);
  }
  return res.json();
}

export const ampService = {
  async createUser(username: string, password: string, email: string) {
    return await ampCall("Core/CreateUser", { username, password, email });
  },

  async suspendUser(username: string) {
    return await ampCall("Core/UpdateUserInfo", { username, disabled: true });
  },

  async listInstances() {
    const data = await ampCall("ADSModule/GetInstances");
    return data?.result ?? [];
  },

  async controlInstance(instanceId: string, action: "start" | "stop" | "restart") {
    const endpoint = action === "start" ? "Core/Start"
      : action === "stop" ? "Core/Stop"
      : "Core/Restart";
    return await ampCall(`ADSModule/Servers/${instanceId}/${endpoint}`);
  },
};
