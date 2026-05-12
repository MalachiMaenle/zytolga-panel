/**
 * Google Cloud DNS service
 * Uses the GCP DNS REST API v1 with a service account JSON key
 */

const PROJECT = () => Deno.env.get("GCP_PROJECT_ID") ?? "";
const ZONE = () => Deno.env.get("GCP_DNS_ZONE") ?? "";
const KEY_FILE = () => Deno.env.get("GCP_KEY_FILE") ?? "./gcp-key.json";

let _accessToken: string | null = null;
let _tokenExpiry = 0;

async function getAccessToken(): Promise<string> {
  if (_accessToken && Date.now() < _tokenExpiry) return _accessToken;

  const keyText = await Deno.readTextFile(KEY_FILE());
  const key = JSON.parse(keyText);

  const now = Math.floor(Date.now() / 1000);
  const header = btoa(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const payload = btoa(JSON.stringify({
    iss: key.client_email,
    scope: "https://www.googleapis.com/auth/ndev.clouddns.readwrite",
    aud: "https://oauth2.googleapis.com/token",
    exp: now + 3600,
    iat: now,
  }));

  // Import the RSA private key for signing
  const pemBody = key.private_key
    .replace(/-----BEGIN PRIVATE KEY-----/, "")
    .replace(/-----END PRIVATE KEY-----/, "")
    .replace(/\n/g, "");
  const binaryKey = Uint8Array.from(atob(pemBody), (c) => c.charCodeAt(0));

  const cryptoKey = await crypto.subtle.importKey(
    "pkcs8",
    binaryKey,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const sigInput = `${header}.${payload}`;
  const sigBytes = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    cryptoKey,
    new TextEncoder().encode(sigInput)
  );
  const sig = btoa(String.fromCharCode(...new Uint8Array(sigBytes)));
  const jwt = `${sigInput}.${sig}`;

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${jwt}`,
  });
  const tokenData = await tokenRes.json();
  _accessToken = tokenData.access_token;
  _tokenExpiry = Date.now() + (tokenData.expires_in - 60) * 1000;
  return _accessToken!;
}

async function dnsCall(method: string, path: string, body?: unknown) {
  const token = await getAccessToken();
  const base = `https://dns.googleapis.com/dns/v1/projects/${PROJECT()}/managedZones/${ZONE()}`;
  const res = await fetch(`${base}${path}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`GCP DNS error: ${res.status} ${await res.text()}`);
  return res.json();
}

export const gcpDnsService = {
  async upsertARecord(domain: string, ip: string): Promise<string> {
    const fqdn = domain.endsWith(".") ? domain : `${domain}.`;
    // Try to delete existing first (ignore errors)
    await gcpDnsService.deleteRecord(domain).catch(() => {});

    await dnsCall("POST", "/changes", {
      additions: [{
        name: fqdn,
        type: "A",
        ttl: 300,
        rrdatas: [ip],
      }],
    });
    return fqdn;
  },

  async deleteRecord(domain: string): Promise<void> {
    const fqdn = domain.endsWith(".") ? domain : `${domain}.`;
    // Get existing record first
    try {
      const res = await dnsCall("GET", `/rrsets/${fqdn}/A`);
      if (res.rrdatas) {
        await dnsCall("POST", "/changes", {
          deletions: [{
            name: fqdn,
            type: "A",
            ttl: res.ttl ?? 300,
            rrdatas: res.rrdatas,
          }],
        });
      }
    } catch {
      // Record didn't exist, that's fine
    }
  },

  async checkPropagation(domain: string, expectedIp: string): Promise<boolean> {
    try {
      // Use DNS-over-HTTPS to check propagation
      const res = await fetch(
        `https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=A`
      );
      const data = await res.json();
      const answers = data?.Answer ?? [];
      return answers.some((a: { data: string }) => a.data === expectedIp);
    } catch {
      return false;
    }
  },
};
