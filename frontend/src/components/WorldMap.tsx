import { useState, useEffect } from "react";
import worldSvgUrl from "./world.svg?url";

interface NodePin {
  id: string;
  label: string;
  location: string;
  lat: number;
  lng: number;
  status: "online" | "pending" | "offline";
  specs: { cpu: string; ram: string; storage: string; connection: string };
  services: string[];
}

interface Props {
  nodes: NodePin[];
}

// Equirectangular projection — matches viewBox="0 0 2000 857"
function project(lat: number, lng: number): [number, number] {
  const x = ((lng + 180) / 360) * 2000;
  const y = ((90 - lat) / 180) * 857;
  return [x, y];
}

const STATUS_COLOR = {
  online:  "#4ade80",
  pending: "#fb923c",
  offline: "#f87171",
};

const STATUS_LABEL = {
  online:  "Online",
  pending: "Building",
  offline: "Offline",
};

export default function WorldMap({ nodes }: Props) {
  const [hovered, setHovered]     = useState<string | null>(null);
  const [selected, setSelected]   = useState<string | null>(null);
  const [mapPaths, setMapPaths]   = useState<string>("");

  useEffect(() => {
    fetch(worldSvgUrl)
      .then(r => r.text())
      .then(text => {
        // Strip XML declaration, pull out just the inner content
        const inner = text
          .replace(/<\?xml[^?]*\?>/g, "")
          .replace(/<!--[\s\S]*?-->/g, "")
          .replace(/^[\s\S]*?<svg[^>]*>/i, "")
          .replace(/<\/svg>\s*$/i, "")
          // remove the three demo <circle> markers
          .replace(/<circle[^>]*>[\s\S]*?<\/circle>/g, "")
          .replace(/<circle[^/]*\/>/g, "")
          .trim();
        setMapPaths(inner);
      })
      .catch(console.error);
  }, []);

  const selectedNode = nodes.find(n => n.id === selected);

  return (
    <div style={{ position: "relative" }}>
      <div style={{
        background: "#111827",
        border: "0.5px solid var(--border)",
        borderRadius: "var(--radius-lg)",
        overflow: "hidden",
        position: "relative",
      }}>
        <svg
          viewBox="0 0 2000 857"
          style={{ width: "100%", display: "block" }}
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Ocean */}
          <rect width="2000" height="857" fill="#111827" />

          {/* World map continents */}
          <g fill="#1e2d4a" stroke="#2d4070" strokeWidth="0.4">
            {mapPaths && (
              <g dangerouslySetInnerHTML={{ __html: mapPaths }} />
            )}
          </g>

          {/* Grid lines */}
          <g stroke="#2d4070" strokeWidth="0.3" opacity="0.5">
            {[-60, -30, 0, 30, 60].map(lat => {
              const [, y] = project(lat, 0);
              return <line key={lat} x1="0" y1={y} x2="2000" y2={y} />;
            })}
            {[-120, -60, 0, 60, 120].map(lng => {
              const [x] = project(0, lng);
              return <line key={lng} x1={x} y1="0" x2={x} y2="857" />;
            })}
          </g>

          {/* Connection lines between online nodes */}
          {nodes
            .filter(n => n.status === "online")
            .flatMap((nodeA, i, arr) =>
              arr.slice(i + 1).map(nodeB => {
                const [ax, ay] = project(nodeA.lat, nodeA.lng);
                const [bx, by] = project(nodeB.lat, nodeB.lng);
                return (
                  <line
                    key={`${nodeA.id}-${nodeB.id}`}
                    x1={ax} y1={ay} x2={bx} y2={by}
                    stroke="var(--coral)" strokeWidth="1.5"
                    strokeDasharray="6 5" opacity="0.4"
                  />
                );
              })
            )}

          {/* Node pins */}
          {nodes.map(node => {
            const [x, y]     = project(node.lat, node.lng);
            const isHovered  = hovered  === node.id;
            const isSelected = selected === node.id;
            const color      = STATUS_COLOR[node.status];

            return (
              <g
                key={node.id}
                transform={`translate(${x},${y})`}
                style={{ cursor: "pointer" }}
                onMouseEnter={() => setHovered(node.id)}
                onMouseLeave={() => setHovered(null)}
                onClick={() => setSelected(selected === node.id ? null : node.id)}
              >
                {/* Pulse ring for online nodes */}
                {node.status === "online" && (
                  <circle r="10" fill={color} opacity="0">
                    <animate attributeName="r"       values="8;22;8"       dur="2.5s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.3;0;0.3"    dur="2.5s" repeatCount="indefinite" />
                  </circle>
                )}

                {/* Outer ring */}
                <circle
                  r={isHovered || isSelected ? 12 : 9}
                  fill="#111827"
                  stroke={isSelected ? "var(--coral)" : color}
                  strokeWidth={isSelected ? 2.5 : 1.5}
                  style={{ transition: "r 0.15s" }}
                />
                {/* Inner dot */}
                <circle
                  r={isHovered || isSelected ? 6 : 4.5}
                  fill={color}
                  style={{ transition: "r 0.15s" }}
                />

                {/* Label */}
                <text
                  y={-17}
                  textAnchor="middle"
                  style={{
                    fontSize: 11,
                    fill: "#c8d8f0",
                    fontFamily: "var(--font)",
                    fontWeight: isSelected ? 600 : 400,
                    pointerEvents: "none",
                  }}
                >
                  {node.label}
                </text>

                {/* Hover tooltip */}
                {isHovered && !isSelected && (
                  <g transform="translate(16,-12)">
                    <rect x="0" y="-15" width="160" height="22" rx="4" fill="#0d1117" opacity="0.9" />
                    <text x="8" y="-2" style={{ fontSize: 10, fill: "#e6edf3", fontFamily: "var(--font)" }}>
                      {node.location} — {STATUS_LABEL[node.status]}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>

        {/* Legend */}
        <div style={{ position: "absolute", bottom: 10, left: 14, display: "flex", gap: 14 }}>
          {(Object.entries(STATUS_COLOR) as [keyof typeof STATUS_COLOR, string][]).map(([s, c]) => (
            <div key={s} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 10, color: "#8b9ab8" }}>
              <div style={{ width: 7, height: 7, borderRadius: "50%", background: c }} />
              {STATUS_LABEL[s]}
            </div>
          ))}
        </div>
      </div>

      {/* Selected node detail panel */}
      {selectedNode && (
        <div style={{
          marginTop: 10,
          border: "0.5px solid var(--coral)",
          borderRadius: "var(--radius-lg)",
          background: "var(--bg)",
          padding: "14px 16px",
        }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 500, color: "var(--text)" }}>{selectedNode.label}</div>
              <div style={{ fontSize: 11, color: "var(--text-secondary)", marginTop: 2 }}>{selectedNode.location}</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{
                fontSize: 10, padding: "2px 8px", borderRadius: 10, fontWeight: 500,
                background: selectedNode.status === "online" ? "var(--success-bg)" : selectedNode.status === "pending" ? "var(--warning-bg)" : "var(--danger-bg)",
                color: selectedNode.status === "online" ? "var(--success-text)" : selectedNode.status === "pending" ? "var(--warning-text)" : "var(--danger-text)",
              }}>
                {STATUS_LABEL[selectedNode.status]}
              </span>
              <button onClick={() => setSelected(null)} style={{ background: "transparent", border: "none", cursor: "pointer", color: "var(--text-tertiary)", fontSize: 16 }}>
                <i className="ti ti-x" />
              </button>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 10 }}>
            {(Object.entries(selectedNode.specs) as [string, string][]).map(([key, val]) =>
              val ? (
                <div key={key} style={{ display: "flex", alignItems: "flex-start", gap: 7, fontSize: 11 }}>
                  <i className={`ti ${key === "cpu" ? "ti-cpu" : key === "ram" ? "ti-device-desktop-analytics" : key === "storage" ? "ti-database" : "ti-network"}`}
                    style={{ fontSize: 14, color: "var(--text-tertiary)", flexShrink: 0, marginTop: 1 }} />
                  <div>
                    <div style={{ fontSize: 9, color: "var(--text-tertiary)", textTransform: "uppercase", letterSpacing: "0.4px" }}>{key}</div>
                    <div style={{ color: "var(--text)" }}>{val}</div>
                  </div>
                </div>
              ) : null
            )}
          </div>

          {selectedNode.services.length > 0 && (
            <div style={{ display: "flex", gap: 4, flexWrap: "wrap" as const }}>
              {selectedNode.services.map(s => (
                <span key={s} style={{ fontSize: 10, padding: "2px 7px", borderRadius: 4, background: "var(--bg-secondary)", color: "var(--text-secondary)", border: "0.5px solid var(--border)" }}>
                  {s}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
