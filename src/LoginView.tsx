import { useState } from "react";
import { useAuth } from "./auth";
import { errorMessage } from "./lib/api";

export default function LoginView() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true); setError("");
    try { await login(email, password); }
    catch (err) { setError(errorMessage(err)); setPassword(""); }
    finally { setBusy(false); }
  };

  const label = { fontSize: 11, fontWeight: 600, color: "rgba(255,255,255,0.35)", display: "block", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.06em" } as const;

  return (
    <div style={{ height: "100vh", background: "#070709", position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div className="ambient-bg" />
      <form onSubmit={submit} className="glass-strong glow-card rounded-2xl slide-in" style={{ width: 380, padding: 28, position: "relative", zIndex: 1 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 22 }}>
          <div style={{ width: 30, height: 30, borderRadius: 8, background: "linear-gradient(135deg,#00D9FF,#8B5CF6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 900, color: "#fff" }}>D</div>
          <span style={{ fontSize: 16, fontWeight: 800, color: "#fff" }}>Divout CRM</span>
        </div>
        <div style={{ fontSize: 18, fontWeight: 800, color: "#fff", marginBottom: 4 }}>Sign in</div>
        <div style={{ fontSize: 12.5, color: "rgba(255,255,255,0.4)", marginBottom: 20 }}>Use the account your administrator created for you.</div>

        <label style={label} htmlFor="email">Email</label>
        <input id="email" className="input-field" type="email" autoComplete="username" required maxLength={254}
          value={email} onChange={(e) => setEmail(e.target.value)} style={{ marginBottom: 12 }} />
        <label style={label} htmlFor="password">Password</label>
        <input id="password" className="input-field" type="password" autoComplete="current-password" required maxLength={128}
          value={password} onChange={(e) => setPassword(e.target.value)} style={{ marginBottom: 16 }} />

        {error && <div role="alert" style={{ fontSize: 12.5, color: "#f87171", marginBottom: 12 }}>{error}</div>}
        <button type="submit" disabled={busy} className="gradient-btn" style={{ width: "100%", padding: "10px", borderRadius: 8, fontSize: 13.5, fontWeight: 700, color: "#fff", border: "none", cursor: busy ? "wait" : "pointer", opacity: busy ? 0.7 : 1 }}>
          <span>{busy ? "Signing in…" : "Sign in"}</span>
        </button>
      </form>
    </div>
  );
}
