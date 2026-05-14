import {useState, useRef, useEffect} from "react";
import {NavLink, useNavigate} from "react-router-dom";
import {useAuth} from "../hooks/useAuth";
import {Avatar, Badge} from "./ui";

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
            {to: "/", icon: "ti-home", label: "Home"},
            {to: "/apply", icon: "ti-clipboard-list", label: "Apply for access", guestOnly: true},
            {to: "/infrastructure", icon: "ti-server", label: "Infrastructure"},
        ],
    },
    {
        section: "My account",
        items: [
            {to: "/profile", icon: "ti-user-circle", label: "Profile", authRequired: true},
            {to: "/my-domains", icon: "ti-route", label: "My domains", authRequired: true},
            {to: "/my-servers", icon: "ti-device-desktop", label: "My servers", authRequired: true},
        ],
    },
    {
        section: "Admin",
        items: [
            {to: "/admin", icon: "ti-layout-dashboard", label: "Dashboard", adminOnly: true},
            {to: "/admin/applications", icon: "ti-inbox", label: "Applications", adminOnly: true},
            {to: "/admin/users", icon: "ti-users", label: "Users", adminOnly: true},
            {to: "/admin/routes", icon: "ti-arrows-shuffle", label: "All routes", adminOnly: true},
            {to: "/admin/dns", icon: "ti-world", label: "DNS records", adminOnly: true},
            {to: "/admin/infrastructure", icon: "ti-server-cog", label: "Infrastructure", adminOnly: true},
        ],
    },
    {
        section: "Services",
        items: [
            {to: "/admin/game-servers", icon: "ti-device-gamepad-2", label: "Game servers", adminOnly: true},
            {to: "/admin/web-servers", icon: "ti-browser", label: "Web servers", adminOnly: true},
            {to: "/admin/email", icon: "ti-mail", label: "Email", adminOnly: true},
        ],
    },
];

export default function Shell({children}: { children: React.ReactNode }) {
    const {user, logout, isAdmin} = useAuth();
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
        <div style={{display: "flex", flexDirection: "column", height: "100vh"}}>
            {/* Topbar */}
            <header style={{
                height: "var(--topbar-h)", borderBottom: "0.5px solid var(--border)",
                padding: "0 16px", display: "flex", alignItems: "center", flexShrink: 0,
                background: "var(--bg)", zIndex: 10,
            }}>
                {/* Brand */}
                <div style={{
                    fontSize: 15,
                    fontWeight: 500,
                    letterSpacing: -0.3,
                    marginRight: "auto",
                    display: "flex",
                    alignItems: "center",
                    gap: 6
                }}>
                    <div style={{width: 10, height: 10, borderRadius: "50%", background: "var(--amethyst)"}}/>
                    <span>panel.</span>
                    <a href="https://zytolga.net" style={{color: "var(--amethyst)"}}>zytolga<span
                        style={{color: "var(--coral)"}}>.net</span></a>
                </div>

                {/* User menu or login */}
                {user ? (
                    <div ref={dropRef} style={{position: "relative"}}>
                        <button className={"ddItemStyle button"} onClick={() => setDropOpen(o => !o)}>
                            <Avatar username={user.username}/>
                            <span style={{color: "var(--text)", fontWeight: 500}}>{user.username}</span>
                            {isAdmin && <Badge variant="coral">admin</Badge>}
                        </button>

                        {dropOpen && (
                            <div style={{ position: "absolute", top: "calc(100% + 6px)", right: 0, width: 180, background: "var(--bg)", border: "0.5px solid var(--border)", borderRadius: "var(--radius-lg)", padding: 4, zIndex: 100, boxShadow: "var(--shadow-md)" }}>
                                <div style={{ padding: "8px 10px 6px", borderBottom: "0.5px solid var(--border-secondary)", marginBottom: 4 }}>
                                    <div style={{fontSize: 16, fontWeight: 500}}>{user.username}</div>
                                    <div style={{ fontSize: 12, color: "var(--text-tertiary)", marginTop: 1 }}>{user.email}</div>
                                </div>
                                {[
                                    {icon: "ti-user-circle", label: "My profile", to: "/profile"},
                                    {icon: "ti-route", label: "My domains", to: "/my-domains"},
                                    {icon: "ti-device-desktop", label: "My servers", to: "/my-servers"},
                                ].map(item => (
                                    <button className={"ddItemStyle button"} key={item.to} onClick={() => {
                                            navigate(item.to);
                                            setDropOpen(false);
                                        }}>
                                        <i className={`ti ${item.icon}`} style={{fontSize: 14, color: "var(--text-tertiary)"}}/>
                                        {item.label}
                                    </button>
                                ))}
                                {/*<div style={{height: "0.5px", background: "var(--border)", margin: "4px 0"}}/>*/}
                                {/*<button onClick={() => { navigate("/settings"); setDropOpen(false); }} style={ddItemStyle}>*/}
                                {/*  <i className="ti ti-settings" style={{ fontSize: 14, color: "var(--text-tertiary)" }} />*/}
                                {/*  Settings*/}
                                {/*</button>*/}
                                <div style={{height: "0.5px", background: "var(--border)", margin: "4px 0"}}/>
                                <button className={"ddItemStyle danger-text danger-bg danger-button"} onClick={handleLogout}>
                                    <i className="ti ti-logout danger-button" style={{fontSize: 14}}/>
                                    Log out
                                </button>
                            </div>
                        )}
                    </div>
                ) : (
                    <button onClick={() => navigate("/login")} style={{ fontFamily: "var(--font)", fontSize: 12, cursor: "pointer", padding: "5px 14px", borderRadius: "var(--radius-md)", background: "var(--coral)", color: "#fff", border: "none" }}>
                        Log in
                    </button>
                )}
            </header>

            <div style={{display: "flex", flex: 1, overflow: "hidden"}}>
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
                            return !(item.guestOnly && user);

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
                                    <NavLink className={"nav-button button"} key={item.to} to={item.to} end={item.to === "/"}>
                                        <i className={`ti ${item.icon}`} style={{fontSize: 15, opacity: 0.8}}/>
                                        {item.label}
                                    </NavLink>
                                ))}
                            </div>
                        );
                    })}
                </nav>

                {/* Content */}
                <main style={{flex: 1, padding: 18, overflowY: "auto"}}>
                    {children}
                    <footer>
                        <div style={{fontSize: 14}}>
                            <span style={{color: "var(--amethyst)", fontWeight: 500}}>zytolga</span>
                            <span style={{color: "var(--coral)"}}>.net</span>
                            <span style={{marginLeft: 8}}>panel v0.1</span>
                        </div>
                        <div style={{display: "flex", justifyContent: "space-between", gap: 40}}>
                            <div style={{display: "flex", flexDirection: "column", gap: 10}}>
                                <h4>information</h4>
                                <a href="/home">Home</a>
                                <a href="/infrastructure">Infrastructure</a>
                                <a href="/apply">Apply</a>
                            </div>
                            <div style={{display: "flex", flexDirection: "column", gap: 10}}>
                                <h4>Community</h4>
                                <a href="https://discord.gg/zAVUBEhv8y" target="_blank">
                                    <svg width="12px" height="12px" viewBox="0 -28.5 256 256" version="1.1"
                                         xmlns="http://www.w3.org/2000/svg" xmlnsXlink="http://www.w3.org/1999/xlink"
                                         preserveAspectRatio="xMidYMid">
                                        <g>
                                            <path
                                                d="M216.856339,16.5966031 C200.285002,8.84328665 182.566144,3.2084988 164.041564,0 C161.766523,4.11318106 159.108624,9.64549908 157.276099,14.0464379 C137.583995,11.0849896 118.072967,11.0849896 98.7430163,14.0464379 C96.9108417,9.64549908 94.1925838,4.11318106 91.8971895,0 C73.3526068,3.2084988 55.6133949,8.86399117 39.0420583,16.6376612 C5.61752293,67.146514 -3.4433191,116.400813 1.08711069,164.955721 C23.2560196,181.510915 44.7403634,191.567697 65.8621325,198.148576 C71.0772151,190.971126 75.7283628,183.341335 79.7352139,175.300261 C72.104019,172.400575 64.7949724,168.822202 57.8887866,164.667963 C59.7209612,163.310589 61.5131304,161.891452 63.2445898,160.431257 C105.36741,180.133187 151.134928,180.133187 192.754523,160.431257 C194.506336,161.891452 196.298154,163.310589 198.110326,164.667963 C191.183787,168.842556 183.854737,172.420929 176.223542,175.320965 C180.230393,183.341335 184.861538,190.991831 190.096624,198.16893 C211.238746,191.588051 232.743023,181.531619 254.911949,164.955721 C260.227747,108.668201 245.831087,59.8662432 216.856339,16.5966031 Z M85.4738752,135.09489 C72.8290281,135.09489 62.4592217,123.290155 62.4592217,108.914901 C62.4592217,94.5396472 72.607595,82.7145587 85.4738752,82.7145587 C98.3405064,82.7145587 108.709962,94.5189427 108.488529,108.914901 C108.508531,123.290155 98.3405064,135.09489 85.4738752,135.09489 Z M170.525237,135.09489 C157.88039,135.09489 147.510584,123.290155 147.510584,108.914901 C147.510584,94.5396472 157.658606,82.7145587 170.525237,82.7145587 C183.391518,82.7145587 193.761324,94.5189427 193.539891,108.914901 C193.539891,123.290155 183.391518,135.09489 170.525237,135.09489 Z"
                                                fill="var(--text-tertiary)" fill-rule="nonzero">
                                            </path>
                                        </g>
                                    </svg> Discord
                                </a>
                            </div>
                            <div style={{display: "flex", flexDirection: "column", gap: 10}}>
                                <h4>Legal</h4>
                                <a href="/infrastructure">Terms of Service</a>
                                <a href="/home">© {new Date().getFullYear()} zytolga</a>
                            </div>
                        </div>
                    </footer>
                </main>
            </div>
        </div>
    );
}
