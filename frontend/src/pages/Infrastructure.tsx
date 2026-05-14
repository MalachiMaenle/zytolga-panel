import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { Card, CardTitle, Row, Tag, PageHead, Spinner } from "../components/ui";
import WorldMap from "../components/WorldMap";

export default function Infrastructure() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    api.infrastructure.get().then(setData).catch(console.error);
  }, []);

  if (!data) return <Spinner />;

  const nodes = data.nodes ?? [];
  const onlineCount = nodes.filter((n: any) => n.status === "online").length;

  return (
    <div>
      <PageHead icon="ti-server">Infrastructure</PageHead>

      <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
        <div style={{ padding: "6px 14px", borderRadius: "var(--radius-md)", background: "var(--bg-secondary)", border: "0.5px solid var(--border)", fontSize: 11, color: "var(--text-secondary)" }}>
          <span style={{ fontWeight: 500, color: "var(--text)" }}>{nodes.length}</span> nodes
        </div>
        <div style={{ padding: "6px 14px", borderRadius: "var(--radius-md)", background: "var(--success-bg)", border: "0.5px solid var(--border)", fontSize: 11, color: "var(--success-text)" }}>
          <span style={{ fontWeight: 500 }}>{onlineCount}</span> online
        </div>
        {nodes.filter((n: any) => n.status === "pending").length > 0 && (
          <div style={{ padding: "6px 14px", borderRadius: "var(--radius-md)", background: "var(--warning-bg)", border: "0.5px solid var(--border)", fontSize: 11, color: "var(--warning-text)" }}>
            <span style={{ fontWeight: 500 }}>{nodes.filter((n: any) => n.status === "pending").length}</span> building
          </div>
        )}
      </div>

      {nodes.length > 0 ? (
        <div style={{ marginBottom: 14 }}>
          <WorldMap nodes={nodes} />
          <div style={{ fontSize: 10, color: "var(--text-tertiary)", marginTop: 6, fontStyle: "italic", textAlign: "center" }}>
            Click a pin to see node details
          </div>
        </div>
      ) : (
        <div style={{ background: "var(--bg-secondary)", border: "0.5px solid var(--border)", borderRadius: "var(--radius-lg)", padding: "40px 20px", textAlign: "center", marginBottom: 14 }}>
          <i className="ti ti-map" style={{ fontSize: 32, color: "var(--text-tertiary)", display: "block", marginBottom: 8 }} />
          <div style={{ fontSize: 12, color: "var(--text-tertiary)" }}>No nodes configured yet</div>
        </div>
      )}

      <Card>
        <CardTitle icon="ti-arrows-shuffle">How traffic flows</CardTitle>
        <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap" as const, gap: 4, marginBottom: 10 }}>
          {(data.traffic_flow ?? ["Your request", "Google Cloud DNS", "GCP nginx proxy", "Home server (AMP / Hestia)"]).map((step: string, i: number, arr: string[]) => (
            <span key={step} style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 9px", borderRadius: 10, fontSize: 10, border: "0.5px solid var(--border)", background: "var(--bg-secondary)", color: "var(--text-secondary)" }}>
                {i === 0 && <i className="ti ti-world" style={{ fontSize: 12 }} />}
                {step}
              </span>
              {i < arr.length - 1 && <span style={{ color: "var(--text-tertiary)", fontSize: 12 }}>→</span>}
            </span>
          ))}
        </div>
        <p style={{ fontSize: 11, color: "var(--text-secondary)", lineHeight: 1.7 }}>
          All public traffic hits the Google Cloud reverse proxy first — a lightweight, always-on entry point with a stable IP.
          Caddy routes web (HTTP/S) and game (TCP/UDP) traffic based on domain and port, then forwards to the actual servers running at home.
        </p>
      </Card>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 10, marginBottom: 10 }}>
      {data.security?.length > 0 && (
        <Card style={{display:"flex", flexDirection:"column", flex:1, width:'50%'}}>
          <CardTitle icon="ti-shield-lock">Security</CardTitle>
          {data.security.map((item: any) => (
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
                I believe you should know exactly how your data and services are handled. No black boxes, full transparency.
                {data.contact_discord && <> Questions? Find me on Discord as <strong>{data.contact_discord}</strong>.</>}
              </div>
            </div>
          </div>
        </Card>
      )}

      <Card style={{display:"flex", flexDirection:"column", flex:1, width:'50%'}}>
        <CardTitle icon="ti-topology-star">Software stack</CardTitle>
        {(data.stack ?? [
          { layer: "Hypervisor", software: "Proxmox VE" },
          { layer: "Game server management", software: "AMP by CubeCoders" },
          { layer: "Web hosting panel", software: "HestiaCP" },
          { layer: "Mail server", software: "Stalwart" },
          { layer: "Reverse proxy", software: "Nginx on GCP" },
          { layer: "DNS", software: "Google Cloud DNS" },
          { layer: "Panel", software: "Deno + React" },
        ]).map((item: any) => (
          <Row key={item.layer}>
            <span style={{ flex: 1, color: "var(--text)" }}>{item.layer}</span>
            <Tag>{item.software}</Tag>
          </Row>
        ))}
      </Card>
      </div>
    </div>
  );
}
