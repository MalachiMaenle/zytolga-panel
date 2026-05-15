import { useNavigate } from "react-router-dom";
import { Btn } from "../components/ui";

const services = [
  { icon: "ti-device-gamepad-2", name: "Game servers", desc: "Minecraft, Valheim, ARK and more — managed via AMP." },
  { icon: "ti-browser", name: "Web hosting", desc: "Custom domains, PHP, databases — powered by HestiaCP." },
  { icon: "ti-mail", name: "Email", desc: "Get a @zytolga.net address via Stalwart mail server." },
  { icon: "ti-route", name: "Domain routing", desc: "Point your own domain anywhere. DNS + nginx handled automatically." },
  { icon: "ti-shield-lock", name: "Security first", desc: "TLS everywhere, key-only SSH, no shared root access." },
  { icon: "ti-eye", name: "Full transparency", desc: "See exactly how the hardware, network, and software work." },
];

export default function Home() {
  const navigate = useNavigate();
  return (
    <div>
      <div style={{
        background: "var(--bg-secondary)", borderRadius: "var(--radius-lg)",
        padding: "28px 24px", marginBottom: 14,
        border: "0.5px solid var(--border)",
      }}>
        <h1 style={{ fontSize: 22, fontWeight: 500, marginBottom: 6 }}>Welcome to zytolga hosting</h1>
        <p style={{ color: "var(--text-secondary)", lineHeight: 1.6, marginBottom: 18, fontSize: 13 }}>
          Free game server and web hosting, managed transparently from one place.
          Apply for access and get your own email, game servers, and web space — all under one roof.
        </p>
        <div style={{ display: "flex", gap: 8 }}>
          <button className={"button-secondary"} onClick={() => navigate("/apply")}>Apply for access</button>
          <button className={"button-primary"} onClick={() => navigate("/infrastructure")}>See how it works</button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
        {services.map(s => (
          <div key={s.name} style={{
            border: "0.5px solid var(--border)", borderRadius: "var(--radius-lg)",
            padding: 12, background: "var(--bg)",
          }}>
            <div style={{ fontSize: 20, color: "var(--coral)", marginBottom: 6 }}>
              <i className={`ti ${s.icon}`} />
            </div>
            <div style={{ fontSize: 12, fontWeight: 500, marginBottom: 3 }}>{s.name}</div>
            <div style={{ fontSize: 10, color: "var(--text-secondary)", lineHeight: 1.5 }}>{s.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
