import { useState } from "react";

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

// Convert lat/lng to x/y on the SVG map (equirectangular projection)
function project(lat: number, lng: number): [number, number] {
  const mapW = 1010;
  const mapH = 500;
  // Adjust for the map bounds (world map roughly -180 to 180 lng, -85 to 85 lat)
  const x = ((lng + 180) / 360) * mapW;
  const y = ((90 - lat) / 180) * mapH;
  return [x, y];
}

const STATUS_COLOR = {
  online: "#4ade80",
  pending: "#fb923c",
  offline: "#f87171",
};

const STATUS_LABEL = {
  online: "Online",
  pending: "Building",
  offline: "Offline",
};

export default function WorldMap({ nodes }: Props) {
  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);

  const selectedNode = nodes.find(n => n.id === selected);

  return (
    <div style={{ position: "relative" }}>
      <div style={{
        background: "var(--bg-secondary)",
        border: "0.5px solid var(--border)",
        borderRadius: "var(--radius-lg)",
        overflow: "hidden",
        position: "relative",
      }}>
        <svg
          viewBox="0 0 1010 500"
          style={{ width: "100%", display: "block" }}
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Ocean background */}
          <rect width="1010" height="500" fill="var(--bg-secondary)" />

          {/* World map paths - simplified continents */}
          <g fill="var(--bg-tertiary)" stroke="var(--border)" strokeWidth="0.5" opacity="0.9">
            {/* North America */}
            <path d="M 90 60 L 160 55 L 195 70 L 210 90 L 220 120 L 200 150 L 180 170 L 160 200 L 140 230 L 120 250 L 105 240 L 95 210 L 80 180 L 70 150 L 75 110 L 85 80 Z" />
            <path d="M 140 230 L 160 220 L 180 230 L 190 250 L 175 270 L 155 280 L 140 265 L 130 250 Z" />
            {/* Greenland */}
            <path d="M 195 30 L 225 25 L 240 40 L 235 60 L 215 65 L 200 55 Z" />
            {/* South America */}
            <path d="M 185 280 L 210 270 L 235 275 L 250 295 L 255 330 L 245 370 L 225 400 L 205 415 L 190 410 L 175 390 L 170 355 L 175 320 L 180 295 Z" />
            {/* Europe */}
            <path d="M 450 60 L 480 55 L 510 60 L 520 80 L 505 100 L 490 110 L 470 105 L 455 90 L 445 75 Z" />
            <path d="M 460 100 L 490 95 L 510 105 L 520 125 L 510 140 L 490 145 L 465 135 L 455 115 Z" />
            {/* Africa */}
            <path d="M 460 155 L 490 145 L 515 155 L 525 180 L 530 215 L 525 255 L 515 290 L 500 320 L 480 335 L 460 330 L 445 310 L 440 280 L 440 245 L 445 210 L 450 180 Z" />
            {/* UK/Ireland */}
            <path d="M 440 75 L 450 70 L 455 80 L 450 90 L 440 88 Z" />
            {/* Asia */}
            <path d="M 520 55 L 580 45 L 650 50 L 710 55 L 760 60 L 790 70 L 810 90 L 800 120 L 780 140 L 750 150 L 720 145 L 690 155 L 660 160 L 630 150 L 600 145 L 570 140 L 545 130 L 530 110 L 520 90 Z" />
            <path d="M 680 145 L 720 145 L 740 160 L 735 185 L 715 195 L 690 188 L 675 170 Z" />
            {/* Japan */}
            <path d="M 790 100 L 800 95 L 810 105 L 805 118 L 793 115 Z" />
            {/* SE Asia */}
            <path d="M 680 185 L 710 180 L 730 195 L 725 220 L 705 225 L 685 215 Z" />
            <path d="M 720 210 L 745 205 L 755 220 L 748 235 L 728 232 Z" />
            {/* Australia */}
            <path d="M 730 295 L 775 285 L 820 290 L 845 310 L 850 340 L 835 370 L 810 385 L 775 385 L 750 370 L 735 345 L 725 320 Z" />
            {/* New Zealand */}
            <path d="M 860 360 L 870 355 L 878 365 L 872 378 L 862 375 Z" />
            {/* Iceland */}
            <path d="M 390 48 L 410 44 L 420 52 L 415 62 L 398 63 Z" />
            {/* Scandinavia */}
            <path d="M 470 45 L 490 38 L 510 42 L 515 58 L 500 62 L 480 58 L 468 52 Z" />
            {/* Russia far east */}
            <path d="M 790 55 L 840 45 L 890 50 L 920 60 L 940 80 L 930 95 L 900 90 L 860 85 L 820 75 L 795 68 Z" />
            {/* Madagascar */}
            <path d="M 545 295 L 555 285 L 562 300 L 558 320 L 547 318 Z" />
          </g>

          {/* Grid lines (subtle) */}
          <g stroke="var(--border)" strokeWidth="0.3" opacity="0.4">
            {[-60, -30, 0, 30, 60].map(lat => {
              const [, y] = project(lat, 0);
              return <line key={lat} x1="0" y1={y} x2="1010" y2={y} />;
            })}
            {[-120, -60, 0, 60, 120].map(lng => {
              const [x] = project(0, lng);
              return <line key={lng} x1={x} y1="0" x2={x} y2="500" />;
            })}
          </g>

          {/* Connection lines between online nodes */}
          {nodes.filter(n => n.status === "online").map((nodeA, i) =>
            nodes.filter(n => n.status === "online").slice(i + 1).map(nodeB => {
              const [ax, ay] = project(nodeA.lat, nodeA.lng);
              const [bx, by] = project(nodeB.lat, nodeB.lng);
              return (
                <line
                  key={`${nodeA.id}-${nodeB.id}`}
                  x1={ax} y1={ay} x2={bx} y2={by}
                  stroke="var(--coral)" strokeWidth="1"
                  strokeDasharray="4 4" opacity="0.4"
                />
              );
            })
          )}

          {/* Node pins */}
          {nodes.map(node => {
            const [x, y] = project(node.lat, node.lng);
            const isHovered = hovered === node.id;
            const isSelected = selected === node.id;
            const color = STATUS_COLOR[node.status];

            return (
              <g
                key={node.id}
                transform={`translate(${x}, ${y})`}
                style={{ cursor: "pointer" }}
                onMouseEnter={() => setHovered(node.id)}
                onMouseLeave={() => setHovered(null)}
                onClick={() => setSelected(selected === node.id ? null : node.id)}
              >
                {/* Pulse ring for online nodes */}
                {node.status === "online" && (
                  <circle r={isHovered ? 18 : 14} fill={color} opacity="0.15">
                    <animate attributeName="r" values="10;18;10" dur="2s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.2;0;0.2" dur="2s" repeatCount="indefinite" />
                  </circle>
                )}

                {/* Outer ring */}
                <circle
                  r={isHovered || isSelected ? 10 : 7}
                  fill="var(--bg)"
                  stroke={isSelected ? "var(--coral)" : color}
                  strokeWidth={isSelected ? 2.5 : 1.5}
                  style={{ transition: "r 0.15s" }}
                />
                {/* Inner dot */}
                <circle r={isHovered || isSelected ? 5 : 3.5} fill={color} style={{ transition: "r 0.15s" }} />

                {/* Label */}
                <text
                  y={-14}
                  textAnchor="middle"
                  style={{
                    fontSize: 9,
                    fill: "var(--text-secondary)",
                    fontFamily: "var(--font)",
                    fontWeight: isSelected ? 500 : 400,
                    pointerEvents: "none",
                  }}
                >
                  {node.label}
                </text>

                {/* Hover tooltip */}
                {isHovered && !isSelected && (
                  <g transform="translate(12, -8)">
                    <rect x="0" y="-14" width="120" height="20" rx="4" fill="var(--text)" opacity="0.85" />
                    <text x="6" y="-2" style={{ fontSize: 9, fill: "#fff", fontFamily: "var(--font)" }}>
                      {node.location} — {STATUS_LABEL[node.status]}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>

        {/* Legend */}
        <div style={{ position: "absolute", bottom: 10, left: 12, display: "flex", gap: 12 }}>
          {(Object.entries(STATUS_COLOR) as [string, string][]).map(([status, color]) => (
            <div key={status} style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 10, color: "var(--text-secondary)" }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: color }} />
              {STATUS_LABEL[status as keyof typeof STATUS_LABEL]}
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
          animation: "fadeIn 0.15s ease",
        }}>
          <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: translateY(0); } }`}</style>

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
            {Object.entries(selectedNode.specs).map(([key, val]) => (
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
            ))}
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
