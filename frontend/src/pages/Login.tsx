import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { Card, FormGroup, Input, Btn } from "../components/ui";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) { setError("Username and password required."); return; }
    setLoading(true); setError("");
    try {
      await login(username, password);
      navigate("/profile");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 360, margin: "60px auto" }}>
      <div style={{ textAlign: "center", marginBottom: 24 }}>
        <div style={{ fontSize: 20, fontWeight: 500, marginBottom: 4 }}>
          <span>panel</span><span style={{ color: "var(--amethyst)" }}>.zytolga.net</span>
        </div>
        <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>Sign in to your account</div>
      </div>

      <Card>
        <form onSubmit={submit}>
          <FormGroup label="Username">
            <Input
              placeholder="redsmith"
              value={username}
              onChange={e => setUsername(e.target.value)}
              autoFocus
            />
          </FormGroup>
          <FormGroup label="Password">
            <Input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
          </FormGroup>
          {error && (
            <div style={{ fontSize: 11, color: "var(--danger-text)", marginBottom: 10 }}>{error}</div>
          )}
          <Btn variant="primary" style={{ width: "100%", justifyContent: "center" }} disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </Btn>
        </form>
      </Card>

      <div style={{ textAlign: "center", fontSize: 11, color: "var(--text-tertiary)", marginTop: 16 }}>
        Don't have an account?{" "}
        <span
          style={{ color: "var(--coral)", cursor: "pointer" }}
          onClick={() => navigate("/apply")}
        >
          Apply for access
        </span>
      </div>
    </div>
  );
}
