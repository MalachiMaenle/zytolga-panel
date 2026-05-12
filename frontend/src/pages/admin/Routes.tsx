// Admin Routes page
import { useEffect, useState } from "react";
import { api, Route } from "../../lib/api";
import { Card, PageHead, Btn, Tag, Spinner } from "../../components/ui";

export function AdminRoutes() {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { api.routes.list().then(setRoutes).finally(() => setLoading(false)); }, []);

  const del = async (id: string) => {
    if (!confirm("Remove this route?")) return;
    await api.routes.delete(id);
    setRoutes(r => r.filter(x => x.id !== id));
  };

  const checkDns = async (id: string) => {
    const res = await api.routes.checkDns(id);
    if (res.propagated) setRoutes(r => r.map(x => x.id === id ? { ...x, status: "active" } : x));
    alert(res.propagated ? "DNS is live! Route activated." : "Not propagated yet — try again in a few minutes.");
  };

  if (loading) return <Spinner />;

  return (
    <div>
      <PageHead icon="ti-arrows-shuffle">All routes</PageHead>
      <Card>
        <div style={{ display: "grid", gridTemplateColumns: "1.3fr 12px 1fr 100px 60px 70px 44px", gap: 6, alignItems: "center", padding: "5px 0", fontSize: 10, fontWeight: 500, color: "var(--text)", borderBottom: "0.5px solid var(--border)" }}>
          <span>Domain</span><span></span><span>Target</span><span>User</span><span>Proto</span><span>Status</span><span></span>
        </div>
        {routes.map(r => (
          <div key={r.id} style={{ display: "grid", gridTemplateColumns: "1.3fr 12px 1fr 100px 60px 70px 44px", gap: 6, alignItems: "center", padding: "7px 0", borderBottom: "0.5px solid var(--border-secondary)", fontSize: 11 }}>
            <span style={{ color: "var(--coral)", fontWeight: 500 }}>{r.domain}</span>
            <span style={{ color: "var(--text-tertiary)" }}>→</span>
            <span style={{ color: "var(--text-secondary)", fontSize: 10 }}>{r.target_host}:{r.target_port}</span>
            <span style={{ color: "var(--text-secondary)", fontSize: 10 }}>{(r as any).username ?? "—"}</span>
            <Tag>{r.protocol.toUpperCase()}</Tag>
            <span style={{
              fontSize: 10, padding: "2px 5px", borderRadius: 10, fontWeight: 500, whiteSpace: "nowrap",
              background: r.status === "active" ? "var(--success-bg)" : r.status === "error" ? "var(--danger-bg)" : "var(--warning-bg)",
              color: r.status === "active" ? "var(--success-text)" : r.status === "error" ? "var(--danger-text)" : "var(--warning-text)",
            }}>
              {r.status === "active" ? "Live" : r.status === "pending_dns" ? "DNS pending" : "Error"}
            </span>
            <div style={{ display: "flex", gap: 3 }}>
              {r.status === "pending_dns" && (
                <Btn size="sm" onClick={() => checkDns(r.id)} style={{ fontSize: 10 }}>
                  <i className="ti ti-refresh" style={{ fontSize: 11 }} />
                </Btn>
              )}
              <Btn size="sm" onClick={() => del(r.id)}>
                <i className="ti ti-trash" style={{ fontSize: 11, color: "var(--danger-text)" }} />
              </Btn>
            </div>
          </div>
        ))}
      </Card>
    </div>
  );
}
