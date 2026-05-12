# Deploying to HestiaCP

## Overview

- Frontend: static files served by HestiaCP's nginx from `/home/panel/web/panel.zytolga.net/public_html`
- Backend: Deno process managed by systemd, listening on `127.0.0.1:8000`
- Nginx: proxies `/api/*` to the Deno backend, serves the rest as static

---

## 1. Create the HestiaCP web domain

In HestiaCP, add a web domain `panel.zytolga.net` for your user (e.g. `panel`).
Enable SSL via Let's Encrypt.

---

## 2. Install Deno on the server

```bash
curl -fsSL https://deno.land/install.sh | sh
# Add to /etc/profile or your shell rc:
export DENO_INSTALL="/root/.deno"
export PATH="$DENO_INSTALL/bin:$PATH"
```

---

## 3. Deploy the backend

```bash
# Clone or upload the project
cd /opt
git clone https://github.com/youruser/zytolga-panel.git
cd zytolga-panel/backend

# Copy and fill in secrets
cp .env.example .env
nano .env
```

### Systemd service

Create `/etc/systemd/system/zytolga-panel.service`:

```ini
[Unit]
Description=Zytolga Panel Backend (Deno)
After=network.target postgresql.service

[Service]
Type=simple
User=root
WorkingDirectory=/opt/zytolga-panel/backend
EnvironmentFile=/opt/zytolga-panel/backend/.env
ExecStart=/root/.deno/bin/deno task start
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

```bash
systemctl daemon-reload
systemctl enable zytolga-panel
systemctl start zytolga-panel
systemctl status zytolga-panel
```

---

## 4. Build and deploy the frontend

```bash
cd /opt/zytolga-panel/frontend
pnpm install
# Set production API URL (same domain, /api prefix)
echo "VITE_API_URL=" > .env.production
pnpm build

# Copy dist to HestiaCP public_html
rsync -av dist/ /home/panel/web/panel.zytolga.net/public_html/
```

---

## 5. Nginx custom config

In HestiaCP → panel.zytolga.net → "Edit Web" → "Custom nginx config" (or edit directly):

Location: `/etc/nginx/conf.d/domains/panel.zytolga.net.conf`

Add inside the `server` block (after HestiaCP's generated rules):

```nginx
# Proxy API requests to Deno backend
location /api/ {
    proxy_pass http://127.0.0.1:8000/api/;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_cache_bypass $http_upgrade;
}

# SPA fallback — serve index.html for all non-file routes
location / {
    try_files $uri $uri/ /index.html;
}
```

Then reload nginx:
```bash
systemctl reload nginx
```

---

## 6. Database setup

```bash
# As postgres user
sudo -u postgres psql
CREATE DATABASE zytolga_panel;
CREATE USER zytolga WITH ENCRYPTED PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE zytolga_panel TO zytolga;
\q

psql -U zytolga -d zytolga_panel < /opt/zytolga-panel/backend/schema.sql
```

---

## 7. Google Cloud DNS service account

1. In GCP console → IAM → Service Accounts → Create
2. Role: `DNS Administrator`
3. Create JSON key, save to `/opt/zytolga-panel/backend/gcp-key.json`
4. Set in `.env`: `GCP_KEY_FILE=/opt/zytolga-panel/backend/gcp-key.json`

---

## Updating

```bash
cd /opt/zytolga-panel
git pull

# Rebuild frontend
cd frontend && pnpm build
rsync -av dist/ /home/panel/web/panel.zytolga.net/public_html/

# Restart backend
systemctl restart zytolga-panel
```
