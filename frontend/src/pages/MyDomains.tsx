import { useEffect, useState } from "react";
import { api, Route } from "../lib/api";
import {
  Card, CardTitle, Row, PageHead, Btn, Note,
  FormGroup, Input, Select, Tag, Spinner
} from "../components/ui";

export default function MyDomains() {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [gameServers, setGameServers] = useState<any[]>([]);
  const [webServers, setWebServers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ domain: "", target_host: "", target_port: "", protocol: "http" });
  const [dnsInstruction, setDnsInstruction] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      api.routes.list(),
      api.servers.gameList().catch(() => []),
      api.servers.webList().catch(() => []),
    ]).then(([r, g, w]) => {
      setRoutes(r); setGameServers(g as any[]); setWebServers(w as any[]);
    }).finally(() => setLoading(false));
  }, []);

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const addRoute = async () => {
    if (!form.domain || !form.target_host || !form.target_port) {
      setError("All fields are required."); return;
    }
    setSubmitting(true); setError(""); setDnsInstruction(null);
    try {
      const res = await api.routes.create({
        domain: form.domain,
        target_host: form.target_host,
        target_port: parseInt(form.target_port),
        protocol: form.protocol,
      });
      setRoutes(r => [res.route, ...r]);
      if (!res.managed_dns && res.dns_instruction) {
        setDnsInstruction(res.dns_instruction);
      }
      setForm({ domain: "", target_host: "", target_port: "", protocol: "http" });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const deleteRoute = async (id: string) => {
    if (!confirm("Remove this route?")) return;
    await api.routes.delete(id);
    setRoutes(r => r.filter(x => x.id !== id));
  };

  const statusColor = (s: string) => s === "active" ? "var(--success-text)" : s === "error" ? "var(--danger-text)" : "var(--warning-text)";
  const statusBg = (s: string) => s === "active" ? "var(--success-bg)" : s === "error" ? "var(--danger-bg)" : "var(--warning-bg)";

  if (loading) return <Spinner />;

  return (
    <div>
      <PageHead icon="ti-route">My domains</PageHead>

      <Card>
        <CardTitle icon="ti-plus">Add a domain route</CardTitle>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 10 }}>
          <FormGroup label="Your domain or subdomain">
            <Input placeholder="mc.red.gg" value={form.domain} onChange={e => set("domain", e.target.value)} />
          </FormGroup>
          <FormGroup label="Protocol">
            <Select value={form.protocol} onChange={e => set("protocol", e.target.value)}>
              <option value="http">HTTP/S — web server</option>
              <option value="tcp">TCP — game server</option>
              <option value="udp">UDP — game server</option>
            </Select>
          </FormGroup>
          <FormGroup label="Target host (internal IP or hostname)">
            <Input placeholder="192.168.1.x" value={form.target_host} onChange={e => set("target_host", e.target.value)} />
          </FormGroup>
          <FormGroup label="Target port">
            <Input placeholder="25565" value={form.target_port} onChange={e => set("target_port", e.target.value)} type="number" />
          </FormGroup>
        </div>
        {error && <div style={{ fontSize: 11, color: "var(--danger-text)", marginBottom: 8 }}>{error}</div>}
        <Btn variant="primary" onClick={addRoute} disabled={submitting}>
          {submitting ? "Adding…" : "Add route → update DNS + nginx"}
        </Btn>
      </Card>

      {dnsInstruction && (
        <Card style={{ border: "0.5px solid var(--coral)", background: "var(--coral-lt)" }}>
          <CardTitle icon="ti-info-circle">Manual DNS step required</CardTitle>
          <p style={{ fontSize: 11, color: "var(--coral-dk)", lineHeight: 1.6, marginBottom: 10 }}>
            Your domain <strong>{dnsInstruction.name}</strong> is on an external registrar. Add this DNS record, then we'll detect it and activate the route automatically.
          </p>
          <div style={{ background: "var(--bg)", borderRadius: "var(--radius-md)", padding: "8px 12px", fontFamily: "var(--font-mono)", fontSize: 11 }}>
            <div style={{ display: "grid", gridTemplateColumns: "60px 1fr", gap: "4px 16px" }}>
              <span style={{ color: "var(--text-tertiary)" }}>Type</span><span>{dnsInstruction.type}</span>
              <span style={{ color: "var(--text-tertiary)" }}>Name</span><span>{dnsInstruction.name}</span>
              <span style={{ color: "var(--text-tertiary)" }}>Value</span><span>{dnsInstruction.value}</span>
              <span style={{ color: "var(--text-tertiary)" }}>TTL</span><span>{dnsInstruction.ttl}</span>
            </div>
          </div>
        </Card>
      )}

      <Card>
        <CardTitle icon="ti-info-circle">How it works</CardTitle>
        <p style={{ fontSize: 11, color: "var(--text-secondary)", lineHeight: 1.7 }}>
          If your domain is registered externally, we'll show you exactly one DNS record to add.
          Once propagation is detected, nginx is configured automatically.
          If you're using a zytolga.net subdomain or have delegated nameservers to us, it's fully hands-off.
        </p>
      </Card>

      {routes.length > 0 && (
        <Card>
          <CardTitle>Active routes</CardTitle>
          <div style={{ display: "grid", gridTemplateColumns: "1.3fr 12px 1.3fr 56px 60px 44px", gap: 6, alignItems: "center", padding: "5px 0", fontSize: 10, fontWeight: 500, color: "var(--text)", borderBottom: "0.5px solid var(--border)" }}>
            <span>Domain</span><span></span><span>Target</span><span>Protocol</span><span>Status</span><span></span>
          </div>
          {routes.map(r => (
            <div key={r.id} style={{ display: "grid", gridTemplateColumns: "1.3fr 12px 1.3fr 56px 60px 44px", gap: 6, alignItems: "center", padding: "7px 0", borderBottom: "0.5px solid var(--border-secondary)", fontSize: 11 }}>
              <span style={{ color: "var(--coral)", fontWeight: 500 }}>{r.domain}</span>
              <span style={{ color: "var(--text-tertiary)" }}>→</span>
              <span style={{ color: "var(--text-secondary)" }}>{r.target_host}:{r.target_port}</span>
              <Tag>{r.protocol.toUpperCase()}</Tag>
              <span style={{ fontSize: 10, padding: "2px 7px", borderRadius: 10, fontWeight: 500, background: statusBg(r.status), color: statusColor(r.status), whiteSpace: "nowrap" }}>
                {r.status === "active" ? "Live" : r.status === "pending_dns" ? "DNS pending" : "Error"}
              </span>
              <Btn size="sm" onClick={() => deleteRoute(r.id)} style={{ color: "var(--danger-text)" }}>
                <i className="ti ti-trash" style={{ fontSize: 12 }} />
              </Btn>
            </div>
          ))}
        </Card>
      )}

      <Note>DNS changes and nginx config updates happen automatically. No server access needed.</Note>
    </div>
  );
}
