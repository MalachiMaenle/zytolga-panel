import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, Application, Route } from "../../lib/api";
import {
  Card, CardTitle, Row, PageHead, Btn,
  Metric, DiscordChip, Spinner
} from "../../components/ui";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [apps, setApps] = useState<Application[]>([]);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.applications.list("pending"),
      api.routes.list(),
    ]).then(([a, r]) => {
      setApps(a); setRoutes(r);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  const activeRoutes = routes.filter(r => r.status === "active");

  return (
    <div>
      <PageHead icon="ti-layout-dashboard">Dashboard</PageHead>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginBottom: 14 }}>
        <Metric label="Pending applications" value={apps.length} color={apps.length > 0 ? "var(--coral)" : undefined} />
        <Metric label="Active routes" value={activeRoutes.length} />
        <Metric label="Total routes" value={routes.length} />
      </div>

      <Card>
        <CardTitle icon="ti-inbox">
          Pending applications
          {apps.length > 0 && (
            <span style={{ marginLeft: "auto" }}>
              <Btn size="sm" onClick={() => navigate("/admin/applications")}>View all</Btn>
            </span>
          )}
        </CardTitle>
        {apps.length === 0 ? (
          <div style={{ fontSize: 11, color: "var(--text-tertiary)", padding: "8px 0" }}>No pending applications.</div>
        ) : apps.slice(0, 5).map(a => (
          <Row key={a.id}>
            <span style={{ flex: 1 }}>{a.first_name} {a.last_name} — {a.intent}</span>
            {a.discord_tag
              ? <DiscordChip tag={a.discord_tag} />
              : <span style={{ fontSize: 10, color: "var(--text-tertiary)" }}>No Discord</span>
            }
            <span style={{ fontSize: 10, padding: "2px 7px", borderRadius: 10, background: "var(--warning-bg)", color: "var(--warning-text)", fontWeight: 500 }}>Pending</span>
            <Btn size="sm" onClick={() => navigate("/admin/applications")}>Review</Btn>
          </Row>
        ))}
      </Card>

      <Card>
        <CardTitle icon="ti-server">Node status</CardTitle>
        <Row>
          <span style={{ flex: 1 }}>Node 1 — primary</span>
          <span style={{ fontSize: 10, padding: "2px 7px", borderRadius: 10, background: "var(--success-bg)", color: "var(--success-text)", fontWeight: 500 }}>Online</span>
        </Row>
        <Row style={{ borderBottom: "none" }}>
          <span style={{ flex: 1 }}>Node 2 — secondary</span>
          <span style={{ fontSize: 10, padding: "2px 7px", borderRadius: 10, background: "var(--warning-bg)", color: "var(--warning-text)", fontWeight: 500 }}>Pending setup</span>
        </Row>
      </Card>

      {routes.filter(r => r.status === "pending_dns").length > 0 && (
        <Card>
          <CardTitle icon="ti-clock">Awaiting DNS propagation</CardTitle>
          {routes.filter(r => r.status === "pending_dns").map(r => (
            <Row key={r.id}>
              <span style={{ flex: 1, color: "var(--coral)" }}>{r.domain}</span>
              <span style={{ fontSize: 11, color: "var(--text-secondary)" }}>{r.username ?? ""}</span>
              <span style={{ fontSize: 10, padding: "2px 7px", borderRadius: 10, background: "var(--warning-bg)", color: "var(--warning-text)", fontWeight: 500 }}>DNS pending</span>
            </Row>
          ))}
        </Card>
      )}
    </div>
  );
}
