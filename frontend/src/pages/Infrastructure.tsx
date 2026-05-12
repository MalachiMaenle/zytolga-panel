import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { Card, CardTitle, Row, Tag, PageHead, Spinner } from "../components/ui";

export default function Infrastructure() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    api.infrastructure.get().then(setData).catch(console.error);
  }, []);

  if (!data) return <Spinner />;

  return (
    <div>
      <PageHead icon="ti-server">Infrastructure</PageHead>

      {/* Nodes */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 10 }}>
        {data.nodes?.map((node: any) => (
          <div key={node.id} style={{
            border: `0.5px ${node.status === "online" ? "solid" : "dashed"} var(--border)`,
            borderRadius: "var(--radius-lg)", padding: "14px 12px 10px",
            position: "relative", marginTop: 8, opacity: node.status === "online" ? 1 : 0.75,
          }}>
            <div style={{
              position: "absolute", top: 0, left: 12, transform: "translateY(-50%)",
              background: "var(--bg)", padding: "0 5px",
              fontSize: 10, fontWeight: 500, color: "var(--amethyst)",
            }}>
              {node.label}
            </div>
            {Object.entries(node.specs as Record<string, string>).map(([k, v]) => (
              <div key={k} style={{ fontSize: 11, color: "var(--text-secondary)", padding: "3px 0", display: "flex", gap: 6 }}>
                <i className={`ti ${k === "cpu" ? "ti-cpu" : k === "ram" ? "ti-device-desktop-analytics" : k === "storage" ? "ti-database" : "ti-network"}`}
                  style={{ fontSize: 13, color: "var(--text-tertiary)", flexShrink: 0 }} />
                <span>{v}</span>
              </div>
            ))}
            <div style={{ marginTop: 8, display: "flex", gap: 4, flexWrap: "wrap" as const }}>
              {node.services.map((s: string) => <Tag key={s}>{s}</Tag>)}
            </div>
          </div>
        ))}
      </div>

      {/* Traffic flow */}
      <Card>
        <CardTitle icon="ti-arrows-shuffle">How traffic flows</CardTitle>
        <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap" as const, gap: 4, marginBottom: 10 }}>
          {data.traffic_flow?.map((step: string, i: number) => (
            <span key={step} style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <span style={{
                display: "inline-flex", alignItems: "center", gap: 4,
                padding: "3px 9px", borderRadius: 10, fontSize: 10,
                border: "0.5px solid var(--border)", background: "var(--bg-secondary)", color: "var(--text-secondary)",
                whiteSpace: "nowrap" as const,
              }}>
                {i === 0 && <i className="ti ti-world" style={{ fontSize: 12 }} />}
                {step}
              </span>
              {i < data.traffic_flow.length - 1 && (
                <span style={{ color: "var(--text-tertiary)", fontSize: 12 }}>→</span>
              )}
            </span>
          ))}
        </div>
        <p style={{ fontSize: 11, color: "var(--text-secondary)", lineHeight: 1.7 }}>
          All public traffic hits the Google Cloud reverse proxy first — a lightweight, always-on entry point with a stable IP.
          Nginx routes web (HTTP/S) and game (TCP/UDP) traffic based on domain and port, then forwards to the actual servers running at home.
        </p>
      </Card>

      {/* Security */}
      <Card>
        <CardTitle icon="ti-shield-lock">Security</CardTitle>
        {data.security?.map((item: any) => (
          <div key={item.title} style={{ display: "flex", alignItems: "flex-start", gap: 9, padding: "7px 0", borderBottom: "0.5px solid var(--border-secondary)", fontSize: 11 }}>
            <i className="ti ti-lock" style={{ fontSize: 15, color: "var(--coral)", flexShrink: 0, marginTop: 1 }} />
            <div>
              <div style={{ fontWeight: 500, color: "var(--text)" }}>{item.title}</div>
              <div style={{ color: "var(--text-secondary)" }}>{item.detail}</div>
            </div>
          </div>
        ))}
        <div style={{ display: "flex", alignItems: "flex-start", gap: 9, padding: "7px 0", fontSize: 11 }}>
          <i className="ti ti-eye" style={{ fontSize: 15, color: "var(--coral)", flexShrink: 0, marginTop: 1 }} />
          <div>
            <div style={{ fontWeight: 500, color: "var(--text)" }}>Why this page exists</div>
            <div style={{ color: "var(--text-secondary)" }}>
              I believe you should know exactly how your data and services are handled. No black boxes. Questions? Find me on Discord.
            </div>
          </div>
        </div>
      </Card>

      {/* Stack */}
      <Card>
        <CardTitle icon="ti-topology-star">Software stack</CardTitle>
        {data.stack?.map((item: any) => (
          <Row key={item.layer}>
            <span style={{ flex: 1, color: "var(--text)" }}>{item.layer}</span>
            <Tag>{item.software}</Tag>
          </Row>
        ))}
      </Card>
    </div>
  );
}
