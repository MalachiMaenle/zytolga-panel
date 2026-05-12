# zytolga panel

`panel.zytolga.net` — unified hosting panel for AMP, HestiaCP, Stalwart, and Google Cloud DNS.

## Stack

- **Frontend**: React 18 + Vite, TypeScript
- **Backend**: Deno 2 + Oak
- **Database**: PostgreSQL
- **Auth**: JWT (httpOnly cookies)

## Project structure

```
zytolga-panel/
├── frontend/          # React + Vite app
│   ├── src/
│   │   ├── components/   # Shared UI components
│   │   ├── pages/        # Page components (one per sidebar route)
│   │   ├── hooks/        # Custom React hooks
│   │   └── lib/          # API client, auth helpers, types
│   ├── index.html
│   ├── vite.config.ts
│   └── package.json
│
└── backend/           # Deno + Oak API server
    ├── main.ts           # Entry point, router setup
    ├── db.ts             # PostgreSQL connection
    ├── auth.ts           # JWT helpers
    ├── routes/           # Route handlers
    ├── middleware/        # Auth middleware
    ├── services/         # AMP, Hestia, Stalwart, GCP integrations
    └── deno.json
```

## Setup

### Prerequisites
- Deno 2.x (`curl -fsSL https://deno.land/install.sh | sh`)
- Node 20+ and pnpm (`npm i -g pnpm`)
- PostgreSQL 15+

### 1. Database

```sql
createdb zytolga_panel
psql zytolga_panel < backend/schema.sql
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# Fill in .env with your secrets
deno task dev
```

### 3. Frontend

```bash
cd frontend
pnpm install
cp .env.example .env
# Set VITE_API_URL=http://localhost:8000
pnpm dev
```

## HestiaCP deployment

See `DEPLOY.md` for full HestiaCP + nginx instructions.

The backend runs as a Deno systemd service. The frontend is built to static files and served by HestiaCP's nginx. The backend API is reverse-proxied through nginx at `/api`.
