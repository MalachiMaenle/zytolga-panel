import { useState, useRef, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { Avatar, Badge } from "./ui";

interface NavItem {
  to: string;
  icon: string;
  label: string;
  adminOnly?: boolean;
  authRequired?: boolean;
  guestOnly?: boolean;
}

const NAV: { section: string; items: NavItem[] }[] = [
  {
    section: "Public",
    items: [
      { to: "/", icon: "ti-home", label: "Home" },
      { to: "/apply", icon: "ti-clipboard-list", label: "Apply for access", guestOnly: true },
      { to: "/infrastructure", icon: "ti-server", label: "Infrastructure" },
    ],
  },
  {
    section: "My account",
    items: [
      { to: "/profile", icon: "ti-user-circle", label: "Profile", authRequired: true },
      { to: "/my-domains", icon: "ti-route", label: "My domains", authRequired: true },
      { to: "/my-servers", icon: "ti-device-desktop", label: "My servers", authRequired: true },
    ],
  },
  {
    section: "Admin",
    items: [
      { to: "/admin", icon: "ti-layout-dashboard", label: "Dashboard", adminOnly: true },
      { to: "/admin/applications", icon: "ti-inbox", label: "Applications", adminOnly: true },
      { to: "/admin/users", icon: "ti-users", label: "Users", adminOnly: true },
      { to: "/admin/routes", icon: "ti-arrows-shuffle", label: "All routes", adminOnly: true },
      { to: "/admin/dns", icon: "ti-world", label: "DNS records", adminOnly: true },
      { to: "/admin/infrastructure", icon: "ti-server-cog", label: "Infrastructure", adminOnly: true },
    ],
  },
  {
    section: "Services",
    items: [
      { to: "/admin/game-servers", icon: "ti-device-gamepad-2", label: "Game servers", adminOnly: true },
      { to: "/admin/web-servers", icon: "ti-browser", label: "Web servers", adminOnly: true },
      { to: "/admin/email", icon: "ti-mail", label: "Email", adminOnly: true },
    ],
  },
];

export default function Shell({ children }: { children: React.ReactNode }) {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [dropOpen, setDropOpen] = useState(false);
  const dropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) {
        setDropOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate("/");
    setDropOpen(false);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh" }}>
      {/* Topbar */}
      <header style={{
        height: "var(--topbar-h)", borderBottom: "0.5px solid var(--border)",
        padding: "0 16px", display: "flex", alignItems: "center", flexShrink: 0,
        background: "var(--bg)", zIndex: 10,
      }}>
        {/* Brand */}
        <div style={{ fontSize: 15, fontWeight: 500, letterSpacing: -0.3, marginRight: "auto", display: "flex", alignItems: "center", gap: 6 }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--coral)" }} />
          <span>panel</span>
          <span style={{ color: "var(--amethyst)" }}>.zytolga.net</span>
        </div>

        {/* User menu or login */}
        {user ? (
          <div ref={dropRef} style={{ position: "relative" }}>
            <button
              onClick={() => setDropOpen(o => !o)}
              style={{
                display: "flex", alignItems: "center", gap: 7,
                padding: "5px 8px", borderRadius: "var(--radius-md)",
                border: `0.5px solid ${dropOpen ? "var(--border)" : "transparent"}`,
                background: dropOpen ? "var(--bg-secondary)" : "transparent",
                cursor: "pointer", fontSize: 12, color: "var(--text-secondary)",
                fontFamily: "var(--font)",
              }}
            >
              <Avatar username={user.username} />
              <span style={{ color: "var(--text)", fontWeight: 500 }}>{user.username}</span>
              {isAdmin && <Badge variant="amethyst">admin</Badge>}
              <i className={`ti ti-chevron-down`} style={{ fontSize: 13, color: "var(--text-tertiary)", transform: dropOpen ? "rotate(180deg)" : "none", transition: "transform .15s" }} />
            </button>

            {dropOpen && (
              <div style={{
                position: "absolute", top: "calc(100% + 6px)", right: 0,
                width: 180, background: "var(--bg)",
                border: "0.5px solid var(--border)",
                borderRadius: "var(--radius-lg)", padding: 4, zIndex: 100,
                boxShadow: "var(--shadow-md)",
              }}>
                <div style={{ padding: "8px 10px 6px", borderBottom: "0.5px solid var(--border-secondary)", marginBottom: 4 }}>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{user.username}</div>
                  <div style={{ fontSize: 10, color: "var(--text-tertiary)", marginTop: 1 }}>{user.email}</div>
                </div>
                {[
                  { icon: "ti-user-circle", label: "My profile", to: "/profile" },
                  { icon: "ti-route", label: "My domains", to: "/my-domains" },
                  { icon: "ti-device-desktop", label: "My servers", to: "/my-servers" },
                ].map(item => (
                  <button key={item.to} onClick={() => { navigate(item.to); setDropOpen(false); }}
                    style={ddItemStyle}>
                    <i className={`ti ${item.icon}`} style={{ fontSize: 14, color: "var(--text-tertiary)" }} />
                    {item.label}
                  </button>
                ))}
                <div style={{ height: "0.5px", background: "var(--border)", margin: "4px 0" }} />
                <button onClick={() => { navigate("/settings"); setDropOpen(false); }} style={ddItemStyle}>
                  <i className="ti ti-settings" style={{ fontSize: 14, color: "var(--text-tertiary)" }} />
                  Settings
                </button>
                <div style={{ height: "0.5px", background: "var(--border)", margin: "4px 0" }} />
                <button onClick={handleLogout} style={{ ...ddItemStyle, color: "var(--danger-text)" }}>
                  <i className="ti ti-logout" style={{ fontSize: 14, color: "var(--danger-text)" }} />
                  Log out
                </button>
              </div>
            )}
          </div>
        ) : (
          <button onClick={() => navigate("/login")} style={{
            fontFamily: "var(--font)", fontSize: 12, cursor: "pointer",
            padding: "5px 14px", borderRadius: "var(--radius-md)",
            background: "var(--coral)", color: "#fff", border: "none",
          }}>
            Log in
          </button>
        )}
      </header>

      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        {/* Sidebar */}
        <nav style={{
          width: "var(--sidebar-w)", borderRight: "0.5px solid var(--border)",
          padding: "10px 6px", display: "flex", flexDirection: "column",
          gap: 1, overflowY: "auto", flexShrink: 0,
        }}>
          {NAV.map(group => {
            const visible = group.items.filter(item => {
              if (item.adminOnly && !isAdmin) return false;
              if (item.authRequired && !user) return false;
              if (item.guestOnly && user) return false;
              return true;
            });
            if (!visible.length) return null;
            return (
              <div key={group.section}>
                <div style={{
                  fontSize: 9, fontWeight: 500, color: "var(--text-tertiary)",
                  padding: "10px 8px 3px", letterSpacing: "0.6px", textTransform: "uppercase",
                }}>
                  {group.section}
                </div>
                {visible.map(item => (
                  <NavLink key={item.to} to={item.to} end={item.to === "/"} style={({ isActive }) => ({
                    display: "flex", alignItems: "center", gap: 7,
                    padding: "7px 10px", borderRadius: 7,
                    fontSize: 12, textDecoration: "none",
                    fontWeight: isActive ? 500 : 400,
                    background: isActive ? "var(--coral-lt)" : "transparent",
                    color: isActive ? "var(--coral-dk)" : "var(--text-secondary)",
                    transition: "background .1s",
                  })}>
                    <i className={`ti ${item.icon}`} style={{ fontSize: 15, opacity: 0.8 }} />
                    {item.label}
                  </NavLink>
                ))}
              </div>
            );
          })}
        </nav>

        {/* Content */}
        <main style={{ flex: 1, padding: 18, overflowY: "auto" }}>
          {children}
        </main>
      </div>
    </div>
  );
}

const ddItemStyle: React.CSSProperties = {
  display: "flex", alignItems: "center", gap: 7,
  padding: "7px 10px", borderRadius: 6,
  fontSize: 12, color: "var(--text-secondary)",
  cursor: "pointer", width: "100%",
  border: "none", background: "transparent",
  textAlign: "left", fontFamily: "var(--font)",
};
