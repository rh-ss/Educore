"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { signIn } from "next-auth/react";
import { setAuth, redirectByRole } from "@/lib/auth";
import { isValidEmail, checkPasswordStrength } from "@/lib/security";

export default function LoginPage() {
  const router = useRouter();
  const [tab,     setTab]     = useState<"login" | "register">("login");
  const [form,    setForm]    = useState({ email: "", password: "", name: "", role: "student" });
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");
  const [showPwd, setShowPwd] = useState(false);

  const strength = tab === "register" ? checkPasswordStrength(form.password) : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Frontend validation
    if (!isValidEmail(form.email)) {
      setError("Please enter a valid email address");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    try {
      const endpoint = tab === "login" ? "/api/auth/login" : "/api/auth/register";
      const body = tab === "login"
        ? { email: form.email, password: form.password }
        : { email: form.email, password: form.password, name: form.name, role: form.role };

      const res = await api.post(endpoint, body);
      const { user, accessToken, refreshToken } = res.data;
      setAuth(user, accessToken, refreshToken);
      router.push(redirectByRole(user.role));
    } catch (err: any) {
      const msg = err.response?.data?.error || "Something went wrong";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const inp: React.CSSProperties = {
    width: "100%", padding: "12px 16px", borderRadius: 12,
    border: "1px solid rgba(255,255,255,0.12)", background: "rgba(255,255,255,0.07)",
    color: "#e2e8f0", fontSize: 14, outline: "none", fontFamily: "Inter, sans-serif",
    transition: "border-color 0.2s",
  };

  return (
    <div style={{ minHeight: "100vh", background: "#050816", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, fontFamily: "Inter, sans-serif" }}>
      <div style={{ width: "100%", maxWidth: 440 }}>

        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div style={{ width: 52, height: 52, borderRadius: 16, background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", boxShadow: "0 8px 24px rgba(99,102,241,0.4)" }}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="white"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
          </div>
          <h1 style={{ fontSize: 28, fontWeight: 800, color: "#fff", letterSpacing: "-1px" }}>
            Edu<span style={{ background: "linear-gradient(135deg,#818cf8,#6366f1)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Core</span>
          </h1>
          <p style={{ fontSize: 14, color: "rgba(226,232,240,0.5)", marginTop: 6 }}>
            {tab === "login" ? "Welcome back! Sign in to continue." : "Create your account to get started."}
          </p>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", background: "rgba(255,255,255,0.06)", borderRadius: 12, padding: 4, marginBottom: 28, border: "1px solid rgba(255,255,255,0.08)" }}>
          {(["login","register"] as const).map(t => (
            <button key={t} onClick={() => { setTab(t); setError(""); }}
              style={{ flex: 1, padding: "10px 0", borderRadius: 9, border: "none", background: tab === t ? "linear-gradient(135deg,#6366f1,#8b5cf6)" : "transparent", color: tab === t ? "#fff" : "rgba(226,232,240,0.5)", fontSize: 14, fontWeight: 600, cursor: "pointer", transition: "all 0.2s", textTransform: "capitalize" }}>
              {t === "login" ? "Sign In" : "Register"}
            </button>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 24, padding: 32 }}>

          {error && (
            <div style={{ background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 12, padding: "12px 16px", marginBottom: 20, fontSize: 14, color: "#f87171", display: "flex", alignItems: "center", gap: 8 }}>
              ⚠️ {error}
            </div>
          )}

          {/* Name field - register only */}
          {tab === "register" && (
            <div style={{ marginBottom: 18 }}>
              <label style={{ fontSize: 13, color: "rgba(226,232,240,0.6)", display: "block", marginBottom: 8, fontWeight: 500 }}>Full Name *</label>
              <input type="text" required placeholder="Rajesh Kumar"
                value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                style={inp}
                onFocus={e => (e.currentTarget.style.borderColor = "rgba(99,102,241,0.6)")}
                onBlur={e => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)")}
              />
            </div>
          )}

          {/* Email */}
          <div style={{ marginBottom: 18 }}>
            <label style={{ fontSize: 13, color: "rgba(226,232,240,0.6)", display: "block", marginBottom: 8, fontWeight: 500 }}>Email Address *</label>
            <input type="email" required placeholder="you@example.com"
              value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              style={inp}
              onFocus={e => (e.currentTarget.style.borderColor = "rgba(99,102,241,0.6)")}
              onBlur={e => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)")}
            />
          </div>

          {/* Password */}
          <div style={{ marginBottom: tab === "register" ? 8 : 28 }}>
            <label style={{ fontSize: 13, color: "rgba(226,232,240,0.6)", display: "block", marginBottom: 8, fontWeight: 500 }}>Password *</label>
            <div style={{ position: "relative" }}>
              <input type={showPwd ? "text" : "password"} required placeholder="••••••••"
                value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                style={{ ...inp, paddingRight: 44 }}
                onFocus={e => (e.currentTarget.style.borderColor = "rgba(99,102,241,0.6)")}
                onBlur={e => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)")}
              />
              <button type="button" onClick={() => setShowPwd(!showPwd)}
                style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "rgba(226,232,240,0.5)", cursor: "pointer", fontSize: 16 }}>
                {showPwd ? "🙈" : "👁️"}
              </button>
            </div>
          </div>

          {/* Password strength */}
          {tab === "register" && form.password && strength && (
            <div style={{ marginBottom: 18 }}>
              <div style={{ display: "flex", gap: 4, marginBottom: 6 }}>
                {[1,2,3,4,5,6].map(i => (
                  <div key={i} style={{ flex: 1, height: 4, borderRadius: 2, background: i <= strength.score ? strength.color : "rgba(255,255,255,0.1)", transition: "background 0.3s" }} />
                ))}
              </div>
              <span style={{ fontSize: 12, color: strength.color, fontWeight: 600 }}>{strength.label}</span>
            </div>
          )}

          {/* Role - register only */}
          {tab === "register" && (
            <div style={{ marginBottom: 28 }}>
              <label style={{ fontSize: 13, color: "rgba(226,232,240,0.6)", display: "block", marginBottom: 8, fontWeight: 500 }}>I am a *</label>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                {[
                  { val: "student",         label: "Student",          icon: "🎓" },
                  { val: "institute_admin", label: "Institute Owner",   icon: "🏢" },
                ].map(r => (
                  <button key={r.val} type="button" onClick={() => setForm(f => ({ ...f, role: r.val }))}
                    style={{ padding: "12px 0", borderRadius: 12, border: `2px solid ${form.role === r.val ? "#6366f1" : "rgba(255,255,255,0.1)"}`, background: form.role === r.val ? "rgba(99,102,241,0.15)" : "transparent", color: form.role === r.val ? "#a5b4fc" : "rgba(226,232,240,0.5)", fontSize: 14, fontWeight: 600, cursor: "pointer", transition: "all 0.2s" }}>
                    <div style={{ fontSize: 20, marginBottom: 4 }}>{r.icon}</div>
                    {r.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Submit */}
          <button type="submit" disabled={loading}
            style={{ width: "100%", padding: "14px 0", borderRadius: 12, border: "none", background: loading ? "rgba(99,102,241,0.4)" : "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", fontSize: 15, fontWeight: 800, cursor: loading ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, transition: "all 0.2s" }}
            onMouseEnter={e => { if (!loading) e.currentTarget.style.transform = "translateY(-1px)"; }}
            onMouseLeave={e => (e.currentTarget.style.transform = "none")}
          >
            {loading ? (
              <span style={{ width: 20, height: 20, border: "2px solid rgba(255,255,255,0.3)", borderTop: "2px solid #fff", borderRadius: "50%", display: "inline-block", animation: "spin 0.8s linear infinite" }} />
            ) : tab === "login" ? "Sign In →" : "Create Account →"}
          </button>

          <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </form>

        {/* Divider */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "20px 0" }}>
          <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.1)" }} />
          <span style={{ fontSize: 13, color: "rgba(226,232,240,0.35)", fontWeight: 500 }}>or continue with</span>
          <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.1)" }} />
        </div>

        {/* Google Auth button */}
        <button
          onClick={() => signIn("google", { callbackUrl: "/auth/callback" })}
          style={{ width: "100%", padding: "13px 0", borderRadius: 12, border: "1px solid rgba(255,255,255,0.15)", background: "rgba(255,255,255,0.06)", color: "#e2e8f0", fontSize: 14, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 12, transition: "all 0.2s" }}
          onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,255,255,0.1)")}
          onMouseLeave={e => (e.currentTarget.style.background = "rgba(255,255,255,0.06)")}
        >
          <svg width="20" height="20" viewBox="0 0 24 24">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          Continue with Google
        </button>

        {/* Security badge */}
        <div style={{ textAlign: "center", marginTop: 24, display: "flex", alignItems: "center", justifyContent: "center", gap: 16, flexWrap: "wrap" }}>
          {["🔒 SSL Encrypted", "🛡️ GDPR Safe", "🇮🇳 Made in India"].map((t, i) => (
            <span key={i} style={{ fontSize: 12, color: "rgba(226,232,240,0.3)" }}>{t}</span>
          ))}
        </div>

        {/* Explore link */}
        <div style={{ textAlign: "center", marginTop: 16 }}>
          <button onClick={() => router.push("/explore")} style={{ background: "none", border: "none", color: "rgba(165,180,252,0.8)", fontSize: 13, cursor: "pointer", fontWeight: 500 }}>
            Browse institutes without signing up →
          </button>
        </div>
      </div>
    </div>
  );
}