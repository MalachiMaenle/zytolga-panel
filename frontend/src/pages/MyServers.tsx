import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { useAuth } from "../hooks/useAuth";
import { Card, CardTitle, Row, PageHead, Btn, Tag, Note, Spinner } from "../components/ui";

export default function MyServers() {
  const { user } = useAuth();
  const [gameServers, setGameServers] = useState<any[]>([]);
  const [webServers, setWebServers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.servers.gameList().catch(() => []),
      api.servers.webList().catch(() => []),
    ]).then(([g, w]) => {
      setGameServers(g as any[]);
      setWebServers(w as any[]);
    }).finally(() => setLoading(false));
  }, []);

  const statusBadge = (running: boolean) => (
    <span style={{
      fontSize: 10, padding: "2px 7px", borderRadius: 10, fontWeight: 500,
      background: running ? "var(--success-bg)" : "var(--danger-bg)",
      color: running ? "var(--success-text)" : "var(--danger-text)",
    }}>
      {running ? "Running" : "Stopped"}
    </span>
  );

  if (loading) return <Spinner />;

  return (
    <div>
      <PageHead icon="ti-device-desktop">My servers</PageHead>

      <Card>
        <CardTitle icon="ti-device-gamepad-2">Game servers (AMP)</CardTitle>
        {gameServers.length === 0 ? (
          <div style={{ fontSize: 11, color: "var(--text-tertiary)", padding: "8px 0" }}>No game servers yet.</div>
        ) : gameServers.map((s: any) => (
          <Row key={s.InstanceID ?? s.id}>
            <span style={{ flex: 1 }}>{s.FriendlyName ?? s.name ?? "Server"}</span>
            <Tag>{s.ApplicationName ?? s.game ?? "Unknown"}</Tag>
            {statusBadge(s.Running ?? s.Status === "Running")}
            {s.ActiveUsers !== undefined && (
              <span style={{ fontSize: 10, color: "var(--text-tertiary)" }}>{s.ActiveUsers}/{s.MaxUsers ?? "?"} players</span>
            )}
            <Btn size="sm" onClick={() => window.open(
              `${import.meta.env.VITE_AMP_URL ?? ""}/`, "_blank"
            )}>
              Console →
            </Btn>
          </Row>
        ))}
        <Note>Start/stop and console access via AMP panel.</Note>
      </Card>

      <Card>
        <CardTitle icon="ti-browser">Web hosting (HestiaCP)</CardTitle>
        {webServers.length === 0 ? (
          <div style={{ fontSize: 11, color: "var(--text-tertiary)", padding: "8px 0" }}>No web domains yet.</div>
        ) : Object.entries(webServers as any).map(([domain, info]: [string, any]) => (
          <Row key={domain}>
            <span style={{ flex: 1 }}>{domain}</span>
            <Tag>{info.PHP ?? "Static"}</Tag>
            <span style={{
              fontSize: 10, padding: "2px 7px", borderRadius: 10, fontWeight: 500,
              background: info.SUSPENDED === "no" ? "var(--success-bg)" : "var(--danger-bg)",
              color: info.SUSPENDED === "no" ? "var(--success-text)" : "var(--danger-text)",
            }}>
              {info.SUSPENDED === "no" ? "Active" : "Suspended"}
            </span>
            <Btn size="sm" onClick={() => window.open(
              `${import.meta.env.VITE_HESTIA_URL ?? ""}/`, "_blank"
            )}>
              Hestia →
            </Btn>
          </Row>
        ))}
      </Card>

      <Card>
        <CardTitle icon="ti-mail">Email (Stalwart)</CardTitle>
        <Row>
          <span style={{ flex: 1 }}>{user?.username}@zytolga.net</span>
          <span style={{ fontSize: 10, padding: "2px 7px", borderRadius: 10, fontWeight: 500, background: "var(--success-bg)", color: "var(--success-text)" }}>Active</span>
          <Btn size="sm" onClick={() => window.open(
            `${import.meta.env.VITE_WEBMAIL_URL ?? "https://mail.zytolga.net"}`, "_blank"
          )}>
            Webmail →
          </Btn>
        </Row>
      </Card>
    </div>
  );
}
