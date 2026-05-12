import { Router } from "oak";

export const infrastructureRouter = new Router();

// GET /api/infrastructure — public info about the server setup
infrastructureRouter.get("/", (ctx) => {
  ctx.response.body = {
    nodes: [
      {
        id: "node1",
        label: "Node 1 — Primary",
        status: "online",
        location: "Your location",
        specs: {
          cpu: "Fill in your CPU",
          ram: "Fill in your RAM",
          storage: "Fill in your storage",
          connection: "Fill in your connection",
        },
        services: ["Proxmox VE", "AMP", "HestiaCP", "Stalwart"],
      },
      {
        id: "node2",
        label: "Node 2 — Secondary",
        status: "pending",
        location: "Friend's location",
        specs: {
          cpu: "TBD",
          ram: "TBD",
          storage: "TBD",
          connection: "TBD",
        },
        services: ["Proxmox VE (planned)"],
      },
    ],
    stack: [
      { layer: "Hypervisor", software: "Proxmox VE" },
      { layer: "Game server management", software: "AMP by CubeCoders" },
      { layer: "Web hosting panel", software: "HestiaCP" },
      { layer: "Mail server", software: "Stalwart" },
      { layer: "Reverse proxy", software: "Nginx on GCP" },
      { layer: "DNS", software: "Google Cloud DNS" },
      { layer: "Panel", software: "Deno + React" },
    ],
    traffic_flow: [
      "User request",
      "Google Cloud DNS",
      "GCP nginx proxy",
      "Home server (AMP / Hestia)",
    ],
    security: [
      { title: "Firewall", detail: "UFW on HestiaCP, Proxmox firewall, GCP firewall policy" },
      { title: "Access control", detail: "All accounts provisioned via API. No shared root access. SSH key-only for admin." },
      { title: "TLS / SSL", detail: "Let's Encrypt certs auto-renewed via HestiaCP and Stalwart." },
      { title: "Backups", detail: "Proxmox PBS snapshots — fill in your backup frequency" },
    ],
  };
});
