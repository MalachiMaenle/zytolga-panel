import { useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { api, User } from "../lib/api";
import {
  Card, CardTitle, Row, PageHead, Avatar,
  EmailChip, DiscordChip, Btn, Spinner, FormGroup, Input
} from "../components/ui";

export default function Profile() {
  const { user: authUser } = useAuth();
  const [user, setUser] = useState<User | null>(null);
  const [discordTag, setDiscordTag] = useState("");
  const [linking, setLinking] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    api.users.me().then(setUser).catch(console.error);
  }, []);

  const linkDiscord = async () => {
    if (!discordTag.trim()) return;
    setLinking(true);
    try {
      await api.users.linkDiscord(discordTag.trim());
      const updated = await api.users.me();
      setUser(updated);
      setMsg("Discord linked!");
      setDiscordTag("");
    } catch (e) {
      setMsg((e as Error).message);
    } finally {
      setLinking(false);
    }
  };

  if (!user) return <Spinner />;

  const discord = user.linked_accounts?.find(a => a.provider === "discord");

  return (
    <div>
      <PageHead icon="ti-user-circle">My profile</PageHead>

      <Card>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
          <Avatar username={user.username} size={44} />
          <div>
            <div style={{ fontSize: 15, fontWeight: 500 }}>{user.username}</div>
            <div style={{ marginTop: 4 }}>
              <EmailChip email={user.email} />
            </div>
          </div>
        </div>
        <Row><span style={{ flex: 1 }}>AMP account</span><span style={{ fontSize: 10, padding: "2px 7px", borderRadius: 10, background: "var(--success-bg)", color: "var(--success-text)", fontWeight: 500 }}>Active</span></Row>
        <Row><span style={{ flex: 1 }}>HestiaCP account</span><span style={{ fontSize: 10, padding: "2px 7px", borderRadius: 10, background: "var(--success-bg)", color: "var(--success-text)", fontWeight: 500 }}>Active</span></Row>
        <Row style={{ borderBottom: "none" }}><span style={{ flex: 1 }}>Stalwart email</span><span style={{ fontSize: 10, padding: "2px 7px", borderRadius: 10, background: "var(--success-bg)", color: "var(--success-text)", fontWeight: 500 }}>Active</span></Row>
      </Card>

      <Card>
        <CardTitle icon="ti-at">Linked accounts</CardTitle>

        {/* Discord */}
        <div style={{ display: "flex", alignItems: "center", gap: 7, padding: "6px 0", borderBottom: "0.5px solid var(--border-secondary)", fontSize: 11 }}>
          <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#5865F2", flexShrink: 0 }} />
          <span style={{ flex: 1, color: "var(--text)" }}>Discord</span>
          {discord ? (
            <>
              <DiscordChip tag={discord.provider_tag} />
              <Btn size="sm" onClick={async () => {
                // unlink — for now just clear from UI; add DELETE /api/users/me/unlink/:provider to backend
                setMsg("Unlink not yet implemented in backend");
              }}>Unlink</Btn>
            </>
          ) : (
            <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
              <Input
                placeholder="username#0000"
                value={discordTag}
                onChange={e => setDiscordTag(e.target.value)}
                style={{ width: 140, fontSize: 11, padding: "4px 8px" }}
              />
              <Btn variant="ghost" size="sm" onClick={linkDiscord} disabled={linking}>
                {linking ? "Linking…" : "Link"}
              </Btn>
            </div>
          )}
        </div>

        {/* Future platforms */}
        {[
          { label: "GitHub", color: "#333" },
          { label: "Steam", color: "#1b2838" },
        ].map(item => (
          <div key={item.label} style={{ display: "flex", alignItems: "center", gap: 7, padding: "6px 0", borderBottom: "0.5px solid var(--border-secondary)", fontSize: 11, opacity: 0.4 }}>
            <div style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--border)", flexShrink: 0 }} />
            <span style={{ flex: 1, color: "var(--text-secondary)" }}>{item.label} <span style={{ fontSize: 10 }}>(coming later)</span></span>
          </div>
        ))}

        {msg && <div style={{ fontSize: 11, color: "var(--coral)", marginTop: 8 }}>{msg}</div>}
      </Card>
    </div>
  );
}
