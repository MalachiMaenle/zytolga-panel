import { useState } from "react";
import { api } from "../lib/api";
import { Card, CardTitle, FormGroup, Input, Btn, Note, PageHead } from "../components/ui";

export default function Apply() {
  const [form, setForm] = useState({
    first_name: "", last_name: "", username: "", email: "",
    email_type: "zytolga", intent: "", discord_tag: "", tos_agreed: false,
  });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState("");

  const set = (k: string, v: string | boolean) => setForm(f => ({ ...f, [k]: v }));

  const submit = async () => {
    if (!form.first_name || !form.last_name || !form.username || !form.intent) {
      setError("Please fill in all required fields."); return;
    }
    if (form.email_type === "personal" && !form.email) {
      setError("Please enter your personal email."); return;
    }
    if (!form.tos_agreed) {
      setError("You must agree to the terms of service."); return;
    }
    setStatus("loading"); setError("");
    try {
      await api.applications.submit({
        ...form,
        email: form.email_type === "personal" ? form.email : undefined,
      });
      setStatus("success");
    } catch (e) {
      setError((e as Error).message);
      setStatus("error");
    }
  };

  if (status === "success") return (
    <div>
      <PageHead icon="ti-clipboard-check">Application submitted</PageHead>
      <Card>
        <div style={{ textAlign: "center", padding: "20px 0" }}>
          <i className="ti ti-circle-check" style={{ fontSize: 40, color: "var(--coral)", display: "block", marginBottom: 12 }} />
          <div style={{ fontSize: 15, fontWeight: 500, marginBottom: 8 }}>We got your application!</div>
          <div style={{ fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.6 }}>
            You'll receive an email at{" "}
            <strong>{form.email_type === "zytolga" ? `${form.username}@zytolga.net` : form.email}</strong>{" "}
            once it's reviewed. If you linked Discord, I may reach out there too.
          </div>
        </div>
      </Card>
    </div>
  );

  return (
    <div>
      <PageHead icon="ti-clipboard-list">Apply for access</PageHead>

      <Card>
        <CardTitle icon="ti-user">Your information</CardTitle>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
          <FormGroup label="First name">
            <Input placeholder="Red" value={form.first_name} onChange={e => set("first_name", e.target.value)} />
          </FormGroup>
          <FormGroup label="Last name">
            <Input placeholder="Smith" value={form.last_name} onChange={e => set("last_name", e.target.value)} />
          </FormGroup>
        </div>
        <FormGroup label="Username — your zytolga.net identity" note="3–32 lowercase letters, numbers, or underscores. Used across AMP, HestiaCP, and email.">
          <Input placeholder="redsmith" value={form.username} onChange={e => set("username", e.target.value.toLowerCase())} />
        </FormGroup>
        <FormGroup label="What do you plan to host?">
          <Input placeholder="Minecraft server + personal portfolio" value={form.intent} onChange={e => set("intent", e.target.value)} />
        </FormGroup>
      </Card>

      <Card>
        <CardTitle icon="ti-mail">Email preference</CardTitle>
        {(["zytolga", "personal"] as const).map(type => (
          <div key={type} onClick={() => set("email_type", type)} style={{
            display: "flex", alignItems: "center", gap: 8, padding: "7px 10px",
            borderRadius: "var(--radius-md)", marginBottom: 6, cursor: "pointer",
            border: `0.5px solid ${form.email_type === type ? "var(--coral)" : "var(--border)"}`,
            background: form.email_type === type ? "var(--coral-lt)" : "transparent",
            color: form.email_type === type ? "var(--coral-dk)" : "var(--text-secondary)",
          }}>
            <input type="radio" readOnly checked={form.email_type === type} style={{ accentColor: "var(--coral)" }} />
            <div>
              <div style={{ fontWeight: 500 }}>
                {type === "zytolga" ? "Use my zytolga.net email" : "Use a personal email"}
              </div>
              <div style={{ fontSize: 10, opacity: 0.8 }}>
                {type === "zytolga"
                  ? `${form.username || "username"}@zytolga.net — created automatically`
                  : "For notifications and account recovery"}
              </div>
            </div>
          </div>
        ))}
        {form.email_type === "personal" && (
          <div style={{ marginTop: 8 }}>
            <FormGroup label="Personal email address">
              <Input placeholder="red@gmail.com" value={form.email} onChange={e => set("email", e.target.value)} />
            </FormGroup>
          </div>
        )}
      </Card>

      <Card>
        <CardTitle icon="ti-brand-discord">
          Linked accounts
          <span style={{ marginLeft: 4, fontSize: 10, padding: "2px 7px", borderRadius: 10, background: "var(--warning-bg)", color: "var(--warning-text)", fontWeight: 500 }}>
            recommended
          </span>
        </CardTitle>
        <div style={{ display: "flex", alignItems: "center", gap: 7, padding: "6px 0", borderBottom: "0.5px solid var(--border-secondary)", fontSize: 11 }}>
          <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#5865F2" }} />
          <span style={{ flex: 1, color: "var(--text)" }}>Discord handle</span>
          <Input
            placeholder="redsmith#1234"
            value={form.discord_tag}
            onChange={e => set("discord_tag", e.target.value)}
            style={{ width: 160, fontSize: 11, padding: "4px 8px" }}
          />
        </div>
        <Note>Optional but highly recommended — helps me verify who's requesting access. More platforms (GitHub, Steam) may be added in the future.</Note>
        {[
          { label: "GitHub", note: "(coming later)" },
          { label: "Steam", note: "(coming later)" },
        ].map(item => (
          <div key={item.label} style={{ display: "flex", alignItems: "center", gap: 7, padding: "6px 0", borderBottom: "0.5px solid var(--border-secondary)", fontSize: 11, opacity: 0.4 }}>
            <div style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--border)" }} />
            <span style={{ flex: 1, color: "var(--text-secondary)" }}>{item.label} <span style={{ fontSize: 10 }}>{item.note}</span></span>
          </div>
        ))}
      </Card>

      <Card>
        <CardTitle icon="ti-file-description">Terms of service</CardTitle>
        <div style={{
          background: "var(--bg-secondary)", borderRadius: "var(--radius-md)",
          padding: 10, fontSize: 10, color: "var(--text-secondary)", lineHeight: 1.7, marginBottom: 8,
        }}>
          This is a free service provided at no cost. Uptime is not guaranteed. You may not host illegal content.
          Abuse of shared resources will result in immediate account termination. The admin reserves the right to
          shut down any service without notice. Full terms at zytolga.net/terms.
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
          <input type="checkbox" checked={form.tos_agreed} onChange={e => set("tos_agreed", e.target.checked)} style={{ accentColor: "var(--coral)", cursor: "pointer" }} />
          <label style={{ fontSize: 11, color: "var(--text-secondary)", cursor: "pointer" }} onClick={() => set("tos_agreed", !form.tos_agreed)}>
            I have read and agree to the terms of service
          </label>
        </div>
        {error && <div style={{ fontSize: 11, color: "var(--danger-text)", marginBottom: 10 }}>{error}</div>}
        <Btn variant="primary" onClick={submit} disabled={status === "loading"}>
          {status === "loading" ? "Submitting…" : "Submit application"}
        </Btn>
      </Card>
    </div>
  );
}
