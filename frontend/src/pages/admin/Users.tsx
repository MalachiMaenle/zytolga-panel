import { useEffect, useState } from "react";
import { api, User } from "../../lib/api";
import {
  Card, PageHead, Row, Btn, Avatar,
  EmailChip, DiscordChip, Tag, Spinner
} from "../../components/ui";

export default function AdminUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.users.list().then(setUsers).finally(() => setLoading(false));
  }, []);

  const suspend = async (u: User) => {
    if (!confirm(`Suspend ${u.username}? This will suspend their AMP, HestiaCP, and email accounts.`)) return;
    await api.users.suspend(u.id);
    setUsers(us => us.map(x => x.id === u.id ? { ...x, status: "suspended" } : x));
  };

  const unsuspend = async (u: User) => {
    await api.users.unsuspend(u.id);
    setUsers(us => us.map(x => x.id === u.id ? { ...x, status: "active" } : x));
  };

  if (loading) return <Spinner />;

  return (
    <div>
      <PageHead icon="ti-users">Users</PageHead>

      <Card>
        {users.map((u, i) => {
          const discord = u.linked_accounts?.find(a => a.provider === "discord");
          return (
            <div key={u.id} style={{
              display: "flex", alignItems: "center", gap: 8, padding: "7px 0",
              borderBottom: i < users.length - 1 ? "0.5px solid var(--border-secondary)" : "none",
              fontSize: 11,
            }}>
              <Avatar username={u.username} size={24} />
              <span style={{ flex: 1, fontWeight: 500 }}>{u.username}</span>
              <EmailChip email={u.email_type === "zytolga" ? "@zytolga.net" : "personal"} />
              {discord
                ? <DiscordChip tag={discord.provider_tag} />
                : <span style={{ fontSize: 10, color: "var(--text-tertiary)" }}>—</span>
              }
              <Tag>AMP</Tag>
              <Tag>Hestia</Tag>
              <Tag>Mail</Tag>
              <span style={{
                fontSize: 10, padding: "2px 7px", borderRadius: 10, fontWeight: 500,
                background: u.status === "active" ? "var(--success-bg)" : "var(--danger-bg)",
                color: u.status === "active" ? "var(--success-text)" : "var(--danger-text)",
              }}>
                {u.status === "active" ? "Active" : "Suspended"}
              </span>
              {u.status === "active" ? (
                <Btn size="sm" onClick={() => suspend(u)}>Suspend</Btn>
              ) : (
                <Btn size="sm" variant="ghost" onClick={() => unsuspend(u)}>Reinstate</Btn>
              )}
            </div>
          );
        })}
      </Card>

      <div style={{ fontSize: 10, color: "var(--text-tertiary)", fontStyle: "italic", padding: "3px 0 8px" }}>
        All account management happens here. AMP, HestiaCP, and Stalwart are updated via API automatically.
      </div>
    </div>
  );
}
