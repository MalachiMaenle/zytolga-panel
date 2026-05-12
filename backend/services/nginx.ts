/**
 * Nginx service — generates and applies nginx config blocks on the GCP proxy
 * Uses SSH to write configs and reload nginx on the remote proxy server
 */

interface RouteConfig {
  domain: string;
  target_host: string;
  target_port: number;
  protocol: string;
}

export const nginxService = {
  generateBlock(config: RouteConfig): string {
    const { domain, target_host, target_port, protocol } = config;

    if (protocol === "http" || protocol === "https") {
      return `
# Route: ${domain} -> ${target_host}:${target_port}
server {
    listen 80;
    listen [::]:80;
    server_name ${domain};

    # Redirect HTTP to HTTPS
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    listen [::]:443 ssl;
    server_name ${domain};

    ssl_certificate /etc/letsencrypt/live/${domain}/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/${domain}/privkey.pem;

    location / {
        proxy_pass http://${target_host}:${target_port};
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
`.trim();
    }

    if (protocol === "tcp") {
      return `
# TCP stream route: ${domain} -> ${target_host}:${target_port}
# Add this inside the 'stream {}' block in nginx.conf
server {
    listen ${target_port};
    proxy_pass ${target_host}:${target_port};
    proxy_timeout 600s;
    proxy_connect_timeout 10s;
}
`.trim();
    }

    if (protocol === "udp") {
      return `
# UDP stream route: ${domain} -> ${target_host}:${target_port}
# Add this inside the 'stream {}' block in nginx.conf
server {
    listen ${target_port} udp;
    proxy_pass ${target_host}:${target_port};
    proxy_timeout 600s;
}
`.trim();
    }

    return `# Unknown protocol: ${protocol}`;
  },

  async applyBlock(domain: string, block: string): Promise<void> {
    const sshHost = Deno.env.get("GCP_PROXY_SSH_HOST");
    const sshUser = Deno.env.get("GCP_PROXY_SSH_USER");
    const sshKey = Deno.env.get("GCP_PROXY_SSH_KEY");

    if (!sshHost || !sshUser || !sshKey) {
      console.warn("GCP proxy SSH not configured — skipping nginx apply");
      return;
    }

    // Write the config file via SSH
    const configPath = `/etc/nginx/sites-enabled/${domain}.conf`;
    const escapedBlock = block.replace(/'/g, `'"'"'`);

    const writeCmd = new Deno.Command("ssh", {
      args: [
        "-i", sshKey,
        "-o", "StrictHostKeyChecking=no",
        `${sshUser}@${sshHost}`,
        `echo '${escapedBlock}' | sudo tee ${configPath} && sudo nginx -t && sudo nginx -s reload`,
      ],
    });

    const result = await writeCmd.output();
    if (!result.success) {
      throw new Error(`Failed to apply nginx config: ${new TextDecoder().decode(result.stderr)}`);
    }
  },

  async removeBlock(domain: string): Promise<void> {
    const sshHost = Deno.env.get("GCP_PROXY_SSH_HOST");
    const sshUser = Deno.env.get("GCP_PROXY_SSH_USER");
    const sshKey = Deno.env.get("GCP_PROXY_SSH_KEY");

    if (!sshHost || !sshUser || !sshKey) return;

    const configPath = `/etc/nginx/sites-enabled/${domain}.conf`;
    const cmd = new Deno.Command("ssh", {
      args: [
        "-i", sshKey,
        "-o", "StrictHostKeyChecking=no",
        `${sshUser}@${sshHost}`,
        `sudo rm -f ${configPath} && sudo nginx -s reload`,
      ],
    });
    await cmd.output();
  },
};
