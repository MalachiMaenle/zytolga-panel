/**
 * Caddy service — manages routes via the Caddy JSON Admin API
 *
 * Caddy Admin API runs on http://localhost:2019 by default.
 * On the GCP VM, call this via SSH tunnel or expose it on the Tailscale interface only.
 *
 * Docs: https://caddyserver.com/docs/api
 */

const CADDY_API = () => Deno.env.get("CADDY_API_URL") ?? "http://localhost:2019";

// The server name in your caddy.json that handles HTTP/S
const HTTP_SERVER = "webmail";

interface RouteConfig {
  domain: string;
  target_host: string;
  target_port: number;
  protocol: string; // 'http' | 'https' | 'tcp' | 'udp'
}

async function caddyGet(path: string) {
  const res = await fetch(`${CADDY_API()}/config/${path}`);
  if (!res.ok) throw new Error(`Caddy GET ${path} failed: ${res.status} ${await res.text()}`);
  return res.json();
}

async function caddyPatch(path: string, value: unknown) {
  const res = await fetch(`${CADDY_API()}/config/${path}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(value),
  });
  if (!res.ok) throw new Error(`Caddy PATCH ${path} failed: ${res.status} ${await res.text()}`);
}

async function caddyPost(path: string, value: unknown) {
  const res = await fetch(`${CADDY_API()}/config/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(value),
  });
  if (!res.ok) throw new Error(`Caddy POST ${path} failed: ${res.status} ${await res.text()}`);
}

async function caddyDelete(path: string) {
  const res = await fetch(`${CADDY_API()}/config/${path}`, { method: "DELETE" });
  if (!res.ok) throw new Error(`Caddy DELETE ${path} failed: ${res.status} ${await res.text()}`);
}

// ─── HTTP/S route (web servers) ───────────────────────────────────────────────

function buildHttpRoute(domain: string, upstream: string, insecureTls = false) {
  return {
    match: [{ host: [domain] }],
    terminal: true,
    handle: [
      {
        handler: "subroute",
        routes: [
          {
            handle: [
              {
                handler: "reverse_proxy",
                upstreams: [{ dial: upstream }],
                headers: {
                  request: {
                    set: {
                      "X-Forwarded-For":   ["{http.request.remote.host}"],
                      "X-Forwarded-Proto": ["{http.request.scheme}"],
                    },
                  },
                },
                ...(insecureTls ? {
                  transport: {
                    protocol: "http",
                    tls: { insecure_skip_verify: true },
                  },
                } : {}),
              },
            ],
          },
        ],
      },
    ],
  };
}

// ─── TCP/UDP layer4 route (game servers) ──────────────────────────────────────

function buildLayer4Route(serverName: string, port: number, upstream: string, udp = false) {
  return {
    serverName,   // used as the key in layer4.servers
    config: {
      listen: [`0.0.0.0:${port}`],
      routes: [
        {
          handle: [
            {
              handler: "proxy",
              upstreams: [{ dial: [upstream] }],
            },
          ],
        },
      ],
    },
  };
}

// ─── Public service ───────────────────────────────────────────────────────────

export const caddyService = {

  /**
   * Returns the Caddy config snippet that would be added — useful for showing
   * users what will happen before committing.
   */
  generateBlock(config: RouteConfig): string {
    const upstream = `${config.target_host}:${config.target_port}`;
    if (config.protocol === "http" || config.protocol === "https") {
      return JSON.stringify(buildHttpRoute(config.domain, upstream), null, 2);
    }
    const serverName = `${config.domain.replace(/\./g, "_")}_${config.target_port}`;
    return JSON.stringify(
      buildLayer4Route(serverName, config.target_port, upstream, config.protocol === "udp").config,
      null, 2
    );
  },

  /**
   * Add a new route to Caddy. For HTTP/S routes, inserts into the HTTP server's
   * routes array. For TCP/UDP, adds a new layer4 server.
   */
  async applyBlock(domain: string, config: RouteConfig): Promise<void> {
    const upstream = `${config.target_host}:${config.target_port}`;

    if (config.protocol === "http" || config.protocol === "https") {
      // Append to the HTTP server routes array
      // Using POST to the array appends: /config/apps/http/servers/{name}/routes/...
      const route = buildHttpRoute(domain, upstream);
      await caddyPost(
        `apps/http/servers/${HTTP_SERVER}/routes/`,
        route
      );
    } else {
      // Add a new layer4 server for this port
      const serverName = `${domain.replace(/\./g, "_")}_${config.target_port}`;
      const { config: l4config } = buildLayer4Route(
        serverName, config.target_port, upstream, config.protocol === "udp"
      );
      await caddyPatch(
        `apps/layer4/servers/${serverName}`,
        l4config
      );
    }
  },

  /**
   * Remove a route from Caddy by domain (HTTP/S) or by server name (TCP/UDP).
   */
  async removeBlock(domain: string, port?: number, protocol?: string): Promise<void> {
    if (!protocol || protocol === "http" || protocol === "https") {
      // Find and remove the matching HTTP route by index
      const routes: any[] = await caddyGet(
        `apps/http/servers/${HTTP_SERVER}/routes`
      );
      const idx = routes.findIndex(
        (r: any) => r.match?.[0]?.host?.includes(domain)
      );
      if (idx !== -1) {
        await caddyDelete(
          `apps/http/servers/${HTTP_SERVER}/routes/${idx}`
        );
      }
    } else {
      // Remove the layer4 server
      const serverName = `${domain.replace(/\./g, "_")}_${port}`;
      await caddyDelete(`apps/layer4/servers/${serverName}`);
    }
  },

  /**
   * Check whether a domain is already routed in Caddy.
   */
  async routeExists(domain: string): Promise<boolean> {
    try {
      const routes: any[] = await caddyGet(
        `apps/http/servers/${HTTP_SERVER}/routes`
      );
      return routes.some((r: any) => r.match?.[0]?.host?.includes(domain));
    } catch {
      return false;
    }
  },

  /**
   * Get the full current Caddy config — useful for debugging.
   */
  async getFullConfig(): Promise<unknown> {
    return caddyGet(".");
  },
};
