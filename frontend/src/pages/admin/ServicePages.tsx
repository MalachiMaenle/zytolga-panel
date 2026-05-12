import { useEffect, useState } from "react";
import { api, DnsRecord } from "../../lib/api";
import { Card, CardTitle, Row, PageHead, Tag, Note, Spinner } from "../../components/ui";

// ─── DNS Records ──────────────────────────────────────────────────────────────
export function AdminDns() {
  const [records, setRecords] = useState<DnsRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { api.dns.list().then(setRecords).finally(() => setLoading(false)); }, []);

  if (loading) return <Spinner />;

  return (
    <div>
      <PageHead icon="ti-world">DNS records</PageHead>
      <Note>Auto-managed via Google Cloud DNS API. Override only when necessary.</Note>
      <Card>
        <div style={{ display: "grid", gridTemplateColumns: "1.2fr 46px 1.3fr 46px 60px", gap: 6, alignItems: "center", padding: "5px 0", fontSize: 10, fontWeight: 500, color: "var(--text)", borderBottom: "0.5px solid var(--border)" }}>
          <span>Name</span><span>Type</span><span>Value</span><span>TTL</span><span>Status</span>
        </div>
        {records.map(r => (
          <div key={r.id} style={{ display: "grid", gridTemplateColumns: "1.2fr 46px 1.3fr 46px 60px", gap: 6, alignItems: "center", padding: "6px 0", borderBottom: "0.5px solid var(--border-secondary)", fontSize: 11 }}>
            <span style={{ color: "var(--coral)" }}>{r.name}</span>
            <Tag>{r.type}</Tag>
            <span style={{ color: "var(--text-secondary)", fontSize: 10, fontFamily: "var(--font-mono)" }}>{r.value}</span>
            <span style={{ color: "var(--text-secondary)" }}>{r.ttl}</span>
            <span style={{
              fontSize: 10, padding: "2px 5px", borderRadius: 10, fontWeight: 500,
              background: r.status === "active" ? "var(--success-bg)" : "var(--warning-bg)",
              color: r.status === "active" ? "var(--success-text)" : "var(--warning-text)",
            }}>
              {r.status}
            </span>
          </div>
        ))}
      </Card>
    </div>
  );
}

// ─── Game Servers ─────────────────────────────────────────────────────────────
export function AdminGameServers() {
  const [servers, setServers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { api.servers.gameList().then(s => setServers(s as any[])).finally(() => setLoading(false)); }, []);

  if (loading) return <Spinner />;

  return (
    <div>
      <PageHead icon="ti-device-gamepad-2">Game servers (AMP)</PageHead>
      <Card>
        {servers.length === 0
          ? <div style={{ fontSize: 11, color: "var(--text-tertiary)", padding: "8px 0" }}>No instances found from AMP.</div>
          : servers.map((s: any, i) => (
          <Row key={s.InstanceID ?? i} style={{ borderBottom: i < servers.length - 1 ? "0.5px solid var(--border-secondary)" : "none" }}>
            <span style={{ flex: 1 }}>{s.FriendlyName ?? "Server"}</span>
            <Tag>{s.ApplicationName ?? "Unknown"}</Tag>
            <span style={{ fontSize: 10, padding: "2px 7px", borderRadius: 10, fontWeight: 500, background: s.Running ? "var(--success-bg)" : "var(--danger-bg)", color: s.Running ? "var(--success-text)" : "var(--danger-text)" }}>
              {s.Running ? "Running" : "Stopped"}
            </span>
            {s.ActiveUsers !== undefined && (
              <span style={{ fontSize: 10, color: "var(--text-tertiary)" }}>{s.ActiveUsers}/{s.MaxUsers ?? "?"}</span>
            )}
          </Row>
        ))}
      </Card>
      <Note>Start/stop/restart and console access stays in AMP. This panel shows status and routing only.</Note>
    </div>
  );
}

// ─── Web Servers ──────────────────────────────────────────────────────────────
export function AdminWebServers() {
  const [domains, setDomains] = useState<any>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => { api.servers.webList().then(d => setDomains(d)).finally(() => setLoading(false)); }, []);

  if (loading) return <Spinner />;

  const entries = Object.entries(domains);

  return (
    <div>
      <PageHead icon="ti-browser">Web servers (HestiaCP)</PageHead>
      <Card>
        {entries.length === 0
          ? <div style={{ fontSize: 11, color: "var(--text-tertiary)", padding: "8px 0" }}>No web domains found.</div>
          : entries.map(([domain, info]: [string, any], i) => (
          <Row key={domain} style={{ borderBottom: i < entries.length - 1 ? "0.5px solid var(--border-secondary)" : "none" }}>
            <span style={{ flex: 1 }}>{domain}</span>
            <Tag>{info.PHP ?? "Static"}</Tag>
            <span style={{ fontSize: 10, padding: "2px 7px", borderRadius: 10, fontWeight: 500, background: info.SUSPENDED === "no" ? "var(--success-bg)" : "var(--danger-bg)", color: info.SUSPENDED === "no" ? "var(--success-text)" : "var(--danger-text)" }}>
              {info.SUSPENDED === "no" ? "Active" : "Suspended"}
            </span>
          </Row>
        ))}
      </Card>
    </div>
  );
}

// ─── Email ────────────────────────────────────────────────────────────────────
export function AdminEmail() {
  const [mailboxes, setMailboxes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { api.email.mailboxes().then(m => setMailboxes(m as any[])).finally(() => setLoading(false)); }, []);

  if (loading) return <Spinner />;

  return (
    <div>
      <PageHead icon="ti-mail">Email — Stalwart</PageHead>
      <Card>
        <CardTitle icon="ti-mailbox">Active mailboxes</CardTitle>
        {mailboxes.length === 0
          ? <div style={{ fontSize: 11, color: "var(--text-tertiary)", padding: "8px 0" }}>No mailboxes found.</div>
          : mailboxes.map((m: any, i) => (
          <Row key={m.name ?? i} style={{ borderBottom: i < mailboxes.length - 1 ? "0.5px solid var(--border-secondary)" : "none" }}>
            <span style={{ flex: 1 }}>{Array.isArray(m.emails) ? m.emails[0] : m.name}@zytolga.net</span>
            <span style={{ fontSize: 10, padding: "2px 7px", borderRadius: 10, fontWeight: 500, background: "var(--success-bg)", color: "var(--success-text)" }}>Active</span>
          </Row>
        ))}
      </Card>
      <Note>Mailboxes created automatically on approval. Suspended in sync with user status.</Note>
    </div>
  );
}
