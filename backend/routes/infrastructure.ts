import { Router } from "oak";
import { requireAdmin } from "../middleware/auth.ts";
import { authMiddleware } from "../middleware/auth.ts";

export const infrastructureRouter = new Router();

const DATA_FILE = "./infra-data.json";

const DEFAULT_DATA = {
  nodes: [],
  security: [
    { title: "Access control", detail: "All accounts provisioned via API. No shared root access. SSH key-only for admin." },
    { title: "TLS / SSL", detail: "Let's Encrypt certs auto-renewed via HestiaCP and Stalwart. All traffic encrypted." },
  ],
  contact_discord: "",
  stack: [
    { layer: "Hypervisor", software: "Proxmox VE" },
    { layer: "Game server management", software: "AMP by CubeCoders" },
    { layer: "Web hosting panel", software: "HestiaCP" },
    { layer: "Mail server", software: "Stalwart" },
    { layer: "Reverse proxy", software: "Caddy on GCP" },
    { layer: "DNS", software: "Google Cloud DNS" },
    { layer: "Panel", software: "Deno + React" },
  ],
  traffic_flow: [
    "Your request",
    "Google Cloud DNS",
    "GCP caddy proxy",
    "Home server (AMP / Hestia)",
  ],
};

async function readData() {
  try {
    const text = await Deno.readTextFile(DATA_FILE);
    return JSON.parse(text);
  } catch {
    return DEFAULT_DATA;
  }
}

async function writeData(data: unknown) {
  await Deno.writeTextFile(DATA_FILE, JSON.stringify(data, null, 2));
}

// GET /api/infrastructure — public
infrastructureRouter.get("/", async (ctx) => {
  ctx.response.body = await readData();
});

// PUT /api/infrastructure — admin only
infrastructureRouter.put("/", authMiddleware, requireAdmin, async (ctx) => {
  const body = await ctx.request.body.json();
  await writeData(body);
  ctx.response.body = { ok: true };
});
