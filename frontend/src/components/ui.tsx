import { ReactNode } from "react";

// ─── Badge ────────────────────────────────────────────────────────────────────
type BadgeVariant = "success" | "warning" | "danger" | "info" | "coral" | "amethyst" | "neutral";
const badgeStyles: Record<BadgeVariant, string> = {
  success: "background:var(--success-bg);color:var(--success-text)",
  warning: "background:var(--warning-bg);color:var(--warning-text)",
  danger:  "background:var(--danger-bg);color:var(--danger-text)",
  info:    "background:var(--info-bg);color:var(--info-text)",
  coral:   "background:var(--coral-lt);color:var(--coral-dk)",
  amethyst:"background:var(--amethyst-lt);color:var(--amethyst-dk)",
  neutral: "background:var(--bg-tertiary);color:var(--text-secondary)",
};

export function Badge({ variant = "neutral", children, style }: {
  variant?: BadgeVariant; children: ReactNode; style?: string;
}) {
  return (
    <span style={{
      fontSize: 10,
      padding: "2px 7px",
      borderRadius: 10,
      fontWeight: 500,
      whiteSpace: "nowrap" as const,
      ...Object.fromEntries(
        badgeStyles[variant].split(";").filter(Boolean).map(s => {
          const [k, v] = s.split(":");
          const key = k.trim().replace(/-([a-z])/g, (_,c) => c.toUpperCase());
          return [key, v.trim()];
        })
      ),
    }}>
      {children}
    </span>
  );
}

// ─── Card ─────────────────────────────────────────────────────────────────────
export function Card({ children, style }: { children: ReactNode; style?: React.CSSProperties }) {
  return (
    <div style={{
      background: "var(--bg)",
      border: "0.5px solid var(--border)",
      borderRadius: "var(--radius-lg)",
      padding: "13px 14px",
      marginBottom: 10,
      ...style,
    }}>
      {children}
    </div>
  );
}

export function CardTitle({ children, icon }: { children: ReactNode; icon?: string }) {
  return (
    <div style={{ fontSize: 12, fontWeight: 500, color: "var(--text)", marginBottom: 9, display: "flex", alignItems: "center", gap: 6 }}>
      {icon && <i className={`ti ${icon}`} style={{ fontSize: 14, color: "var(--amethyst)" }} />}
      {children}
    </div>
  );
}

// ─── Row ──────────────────────────────────────────────────────────────────────
export function Row({ children, style }: { children: ReactNode; style?: React.CSSProperties }) {
  return (
    <div style={{
      display: "flex",
      alignItems: "center",
      gap: 8,
      padding: "6px 0",
      borderBottom: "0.5px solid var(--border-secondary)",
      fontSize: 11,
      color: "var(--text-secondary)",
      ...style,
    }}>
      {children}
    </div>
  );
}

// ─── Btn ──────────────────────────────────────────────────────────────────────
interface BtnProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "primary" | "ghost" | "danger";
  size?: "sm" | "md";
}
export function Btn({ variant = "default", size = "md", style, children, ...rest }: BtnProps) {
  const base: React.CSSProperties = {
    fontFamily: "var(--font)",
    cursor: "pointer",
    border: "none",
    borderRadius: "var(--radius-md)",
    fontWeight: 400,
    display: "inline-flex",
    alignItems: "center",
    gap: 5,
    whiteSpace: "nowrap",
    transition: "opacity .15s",
    fontSize: size === "sm" ? 11 : 12,
    padding: size === "sm" ? "3px 8px" : "6px 14px",
  };
  const variants: Record<string, React.CSSProperties> = {
    default: { background: "transparent", color: "var(--text-secondary)", border: "0.5px solid var(--border)" },
    primary: { background: "var(--coral)", color: "#fff" },
    ghost:   { background: "transparent", color: "var(--coral)", border: "0.5px solid var(--coral)" },
    danger:  { background: "transparent", color: "var(--danger-text)", border: "0.5px solid var(--danger-text)" },
  };
  return (
    <button style={{ ...base, ...variants[variant], ...style }} {...rest}>
      {children}
    </button>
  );
}

// ─── FormGroup ────────────────────────────────────────────────────────────────
export function FormGroup({ label, note, children }: { label: string; note?: string; children: ReactNode }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <label style={{ display: "block", fontSize: 11, color: "var(--text-secondary)", marginBottom: 4 }}>{label}</label>
      {children}
      {note && <div style={{ fontSize: 10, color: "var(--text-tertiary)", marginTop: 3, fontStyle: "italic" }}>{note}</div>}
    </div>
  );
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input style={{
      width: "100%", fontSize: 12, padding: "7px 10px",
      borderRadius: "var(--radius-md)", border: "0.5px solid var(--border)",
      background: "var(--bg)", color: "var(--text)", outline: "none",
      fontFamily: "var(--font)",
    }} {...props} />
  );
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select style={{
      width: "100%", fontSize: 12, padding: "7px 10px",
      borderRadius: "var(--radius-md)", border: "0.5px solid var(--border)",
      background: "var(--bg)", color: "var(--text)",
      fontFamily: "var(--font)",
    }} {...props} />
  );
}

// ─── PageHead ─────────────────────────────────────────────────────────────────
export function PageHead({ icon, children }: { icon: string; children: ReactNode }) {
  return (
    <div style={{
      fontSize: 13, fontWeight: 500, color: "var(--text)",
      marginBottom: 14, paddingBottom: 9,
      borderBottom: "0.5px solid var(--border)",
      display: "flex", alignItems: "center", gap: 8,
    }}>
      <i className={`ti ${icon}`} style={{ fontSize: 16, color: "var(--coral)" }} />
      {children}
    </div>
  );
}

// ─── Note ─────────────────────────────────────────────────────────────────────
export function Note({ children }: { children: ReactNode }) {
  return (
    <div style={{ fontSize: 10, color: "var(--text-tertiary)", fontStyle: "italic", padding: "3px 0 8px", lineHeight: 1.5 }}>
      {children}
    </div>
  );
}

// ─── Metric ───────────────────────────────────────────────────────────────────
export function Metric({ label, value, color }: { label: string; value: string | number; color?: string }) {
  return (
    <div style={{ background: "var(--bg-secondary)", borderRadius: "var(--radius-md)", padding: "10px 12px" }}>
      <div style={{ fontSize: 10, color: "var(--text-tertiary)", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.5px" }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 500, color: color ?? "var(--text)" }}>{value}</div>
    </div>
  );
}

// ─── Tag ──────────────────────────────────────────────────────────────────────
export function Tag({ children }: { children: ReactNode }) {
  return (
    <span style={{
      fontSize: 10, padding: "2px 6px", borderRadius: 4,
      background: "var(--bg-secondary)", color: "var(--text-secondary)",
      border: "0.5px solid var(--border)", whiteSpace: "nowrap",
    }}>
      {children}
    </span>
  );
}

// ─── Avatar ───────────────────────────────────────────────────────────────────
export function Avatar({ username, size = 26 }: { username: string; size?: number }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: "var(--amethyst-lt)", color: "var(--amethyst-dk)",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.38, fontWeight: 500, flexShrink: 0,
    }}>
      {username[0]?.toUpperCase()}
    </div>
  );
}

// ─── DiscordChip ──────────────────────────────────────────────────────────────
export function DiscordChip({ tag }: { tag: string }) {
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 4,
      padding: "2px 7px", borderRadius: 10, background: "#5865F2",
      color: "#fff", fontSize: 10, fontWeight: 500,
    }}>
      <i className="ti ti-brand-discord" style={{ fontSize: 11 }} />
      {tag}
    </span>
  );
}

// ─── EmailChip ────────────────────────────────────────────────────────────────
export function EmailChip({ email }: { email: string }) {
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 4,
      padding: "2px 7px", borderRadius: 10, background: "var(--coral-lt)",
      color: "var(--coral-dk)", fontSize: 10,
    }}>
      <i className="ti ti-mail" style={{ fontSize: 11 }} />
      {email}
    </span>
  );
}

// ─── Loading spinner ─────────────────────────────────────────────────────────
export function Spinner() {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: 40, color: "var(--text-tertiary)" }}>
      <i className="ti ti-loader-2" style={{ fontSize: 24, animation: "spin 1s linear infinite" }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
