/**
 * Stalwart Mail server service
 * Uses the Stalwart REST management API
 */

const STALWART_URL = () => Deno.env.get("STALWART_URL") ?? "http://localhost:8080";
const STALWART_TOKEN = () => Deno.env.get("STALWART_API_TOKEN") ?? "";

async function stalwartCall(
  method: string,
  path: string,
  body?: unknown
) {
  const res = await fetch(`${STALWART_URL()}${path}`, {
    method,
    headers: {
      "Authorization": `Bearer ${STALWART_TOKEN()}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`Stalwart error: ${res.status} ${await res.text()}`);
  const text = await res.text();
  try { return JSON.parse(text); } catch { return text; }
}

export const stalwartService = {
  async createMailbox(username: string, password: string) {
    return await stalwartCall("POST", "/api/principal", {
      type: "individual",
      name: username,
      secrets: [password],
      emails: [`${username}@zytolga.net`],
      description: `${username} mailbox`,
    });
  },

  async suspendMailbox(username: string) {
    return await stalwartCall("PATCH", `/api/principal/${username}`, {
      action: "set",
      field: "disabledAt",
      value: Date.now(),
    });
  },

  async listMailboxes() {
    return await stalwartCall("GET", "/api/principal?type=individual");
  },
};
