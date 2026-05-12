-- Zytolga Panel — PostgreSQL schema
-- Run: psql -U zytolga -d zytolga_panel < schema.sql

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ─── Users ───────────────────────────────────────────────────────────────────

CREATE TABLE users (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username     TEXT UNIQUE NOT NULL,
  first_name   TEXT NOT NULL,
  last_name    TEXT NOT NULL,
  email        TEXT UNIQUE NOT NULL,       -- the address used for notifications
  email_type   TEXT NOT NULL DEFAULT 'zytolga', -- 'zytolga' | 'personal'
  password_hash TEXT NOT NULL,
  role         TEXT NOT NULL DEFAULT 'user', -- 'user' | 'admin'
  status       TEXT NOT NULL DEFAULT 'active', -- 'active' | 'suspended'
  discord_id   TEXT,
  discord_tag  TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- External account links (extensible for GitHub, Steam, etc.)
CREATE TABLE linked_accounts (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  provider   TEXT NOT NULL,   -- 'discord' | 'github' | 'steam'
  provider_id TEXT NOT NULL,
  provider_tag TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, provider)
);

-- ─── Applications ─────────────────────────────────────────────────────────────

CREATE TABLE applications (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name  TEXT NOT NULL,
  last_name   TEXT NOT NULL,
  username    TEXT NOT NULL,
  email       TEXT NOT NULL,
  email_type  TEXT NOT NULL DEFAULT 'zytolga',
  intent      TEXT NOT NULL,
  discord_tag TEXT,
  status      TEXT NOT NULL DEFAULT 'pending', -- 'pending' | 'approved' | 'rejected'
  tos_agreed  BOOLEAN NOT NULL DEFAULT FALSE,
  reviewed_by UUID REFERENCES users(id),
  reviewed_at TIMESTAMPTZ,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── Routes ───────────────────────────────────────────────────────────────────

CREATE TABLE routes (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  domain      TEXT NOT NULL UNIQUE,
  target_host TEXT NOT NULL,
  target_port INTEGER NOT NULL,
  protocol    TEXT NOT NULL DEFAULT 'http', -- 'http' | 'https' | 'tcp' | 'udp'
  status      TEXT NOT NULL DEFAULT 'pending', -- 'pending_dns' | 'active' | 'error'
  dns_record_id TEXT,   -- GCP DNS record name
  nginx_block TEXT,     -- generated nginx config snippet
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── DNS Records ──────────────────────────────────────────────────────────────

CREATE TABLE dns_records (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  route_id    UUID REFERENCES routes(id) ON DELETE SET NULL,
  name        TEXT NOT NULL,
  type        TEXT NOT NULL,  -- 'A' | 'CNAME' | 'MX' | 'TXT'
  value       TEXT NOT NULL,
  ttl         INTEGER NOT NULL DEFAULT 300,
  status      TEXT NOT NULL DEFAULT 'pending', -- 'pending' | 'active' | 'propagating'
  gcp_managed BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── Audit log ────────────────────────────────────────────────────────────────

CREATE TABLE audit_log (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID REFERENCES users(id) ON DELETE SET NULL,
  action     TEXT NOT NULL,
  entity     TEXT,
  entity_id  TEXT,
  detail     JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── Indexes ──────────────────────────────────────────────────────────────────

CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_applications_status ON applications(status);
CREATE INDEX idx_routes_user_id ON routes(user_id);
CREATE INDEX idx_routes_domain ON routes(domain);
CREATE INDEX idx_audit_log_user ON audit_log(user_id);
CREATE INDEX idx_audit_log_created ON audit_log(created_at DESC);
