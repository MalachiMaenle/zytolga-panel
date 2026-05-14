import { useEffect, useState } from "react";
import { api, Application } from "../../lib/api";
import {
  Card, PageHead, Row, Btn, EmailChip, DiscordChip, Spinner
} from "../../components/ui";

const TABS = ["pending", "approved", "rejected"] as const;

export default function AdminApplications() {
  const [tab, setTab] = useState<"pending" | "approved" | "rejected">("pending");
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [actioning, setActioning] = useState<string | null>(null);

  const load = (status: string) => {
    setLoading(true);
    api.applications.list(status).then(setApps).finally(() => setLoading(false));
  };

  useEffect(() => { load(tab); }, [tab]);

  const approve = async (id: string) => {
    if (!confirm("Approve this application and provision all accounts?")) return;
    setActioning(id);
    try {
      await api.applications.approve(id);
      setApps(a => a.filter(x => x.id !== id));
    } catch (e) {
      alert("Error: " + (e as Error).message);
    } finally {
      setActioning(null);
    }
  };

  const reject = async (id: string) => {
    if (!confirm("Reject this application?")) return;
    setActioning(id);
    await api.applications.reject(id);
    setApps(a => a.filter(x => x.id !== id));
    setActioning(null);
  };

  return (
    <div>
      <PageHead icon="ti-inbox">Applications</PageHead>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 4, marginBottom: 16 }}>
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            fontFamily: "var(--font)", fontSize: 11, padding: "5px 12px",
            borderRadius: "var(--radius-md)", cursor: "pointer",
            border: "none",
            background: tab === t ? "var(--coral)" : "var(--bg-secondary)",
            color: tab === t ? "#fff" : "var(--text-secondary)",
            fontWeight: tab === t ? 500 : 400,
            textTransform: "capitalize",
          }}>
            {t}
          </button>
        ))}
      </div>

      {loading ? <Spinner /> : apps.length === 0 ? (
        <div style={{ fontSize: 12, color: "var(--text-tertiary)", padding: "20px 0" }}>
          No {tab} applications.
        </div>
      ) : apps.map(a => (
        <Card key={a.id}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
            <div style={{ fontSize: 13, fontWeight: 500 }}>{a.first_name} {a.last_name}</div>
            <span style={{
              fontSize: 10, padding: "2px 7px", borderRadius: 10, fontWeight: 500,
              background: a.status === "approved" ? "var(--success-bg)" : a.status === "rejected" ? "var(--danger-bg)" : "var(--warning-bg)",
              color: a.status === "approved" ? "var(--success-text)" : a.status === "rejected" ? "var(--danger-text)" : "var(--warning-text)",
              textTransform: "capitalize",
            }}>
              {a.status}
            </span>
          </div>

          <Row><span style={{ flex: 1, color: "var(--text-secondary)" }}>Username</span><span style={{ fontFamily: "var(--font-mono)", fontSize: 12 }}>{a.username}</span></Row>
          <Row>
            <span style={{ flex: 1, color: "var(--text-secondary)" }}>Email</span>
            <EmailChip email={a.email} />
          </Row>
          {a.discord_tag && (
            <Row>
              <span style={{ flex: 1, color: "var(--text-secondary)" }}>Discord</span>
              <DiscordChip tag={a.discord_tag} />
            </Row>
          )}
          {!a.discord_tag && (
            <Row>
              <span style={{ flex: 1, color: "var(--text-secondary)" }}>Discord</span>
              <span style={{ fontSize: 10, color: "var(--text-tertiary)" }}>Not provided</span>
            </Row>
          )}
          <Row style={{ borderBottom: "none" }}>
            <span style={{ flex: 1, color: "var(--text-secondary)" }}>Intent</span>
            <span style={{ color: "var(--text)", maxWidth: 260, textAlign: "right" }}>{a.intent}</span>
          </Row>

          <div style={{ fontSize: 10, color: "var(--text-tertiary)", margin: "6px 0 10px" }}>
            Submitted {new Date(a.created_at).toLocaleDateString()}
          </div>

          {a.status === "pending" && (
            <>
              <div style={{ display: "flex", gap: 6 }}>
                <Btn variant="primary" onClick={() => approve(a.id)} disabled={actioning === a.id}>
                  {actioning === a.id ? "Provisioning…" : "Accept — provision all accounts"}
                </Btn>
                <Btn variant="danger" onClick={() => reject(a.id)} disabled={actioning === a.id}>
                  Reject
                </Btn>
              </div>
              <div style={{ fontSize: 10, color: "var(--text-tertiary)", marginTop: 6, fontStyle: "italic" }}>
                On accept: AMP user · HestiaCP user · Stalwart mailbox · Welcome email with credentials
              </div>
            </>
          )}
        </Card>
      ))}
    </div>
  );
}
