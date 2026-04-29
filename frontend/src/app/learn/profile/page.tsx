"use client";
import { useRouter } from "next/navigation";
import { getUser, clearAuth } from "@/lib/auth";

export default function ProfilePage() {
  const router = useRouter();
  const user = getUser();

  return (
    <div style={{ maxWidth: 600, margin: "0 auto" }}>
      <h2 style={{ fontSize: 28, fontWeight: 800, color: "#1e293b", marginBottom: 32 }}>My Profile</h2>

      <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 24, padding: 36, boxShadow: "0 4px 16px rgba(0,0,0,0.06)", marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 32 }}>
          <div style={{ width: 72, height: 72, borderRadius: "50%", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 800, color: "#fff" }}>
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <h3 style={{ fontSize: 22, fontWeight: 800, color: "#1e293b", marginBottom: 4 }}>{user?.name}</h3>
            <div style={{ fontSize: 14, color: "#64748b" }}>{user?.email}</div>
            <span style={{ fontSize: 12, fontWeight: 700, padding: "3px 12px", borderRadius: 999, background: "#ecfdf5", color: "#10b981", border: "1px solid #a7f3d0", display: "inline-block", marginTop: 6 }}>
              Student
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {[
            { label: "Full Name",  value: user?.name  },
            { label: "Email",      value: user?.email },
            { label: "Phone",      value: user?.phone || "Not set" },
            { label: "Member Since", value: user?.created_at ? new Date(user.created_at).toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" }) : "—" },
          ].map((f, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "14px 0", borderBottom: "1px solid #f1f5f9" }}>
              <span style={{ fontSize: 14, color: "#94a3b8", fontWeight: 600 }}>{f.label}</span>
              <span style={{ fontSize: 14, color: "#1e293b", fontWeight: 600 }}>{f.value}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        {[
          { label: "Browse Courses", icon: "📚", href: "/learn/courses", color: "#6366f1", bg: "#eef2ff" },
          { label: "My Tests",       icon: "📝", href: "/learn/tests",   color: "#10b981", bg: "#ecfdf5" },
        ].map((a, i) => (
          <button key={i} onClick={() => router.push(a.href)}
            style={{ background: a.bg, border: "none", borderRadius: 16, padding: "20px 0", display: "flex", flexDirection: "column", alignItems: "center", gap: 10, cursor: "pointer", transition: "all 0.2s" }}
            onMouseEnter={e => (e.currentTarget.style.transform = "translateY(-2px)")}
            onMouseLeave={e => (e.currentTarget.style.transform = "none")}
          >
            <span style={{ fontSize: 28 }}>{a.icon}</span>
            <span style={{ fontSize: 14, fontWeight: 700, color: a.color }}>{a.label}</span>
          </button>
        ))}
      </div>

      <button onClick={() => { clearAuth(); router.push("/login"); }}
        style={{ width: "100%", marginTop: 20, padding: "14px 0", borderRadius: 14, border: "1px solid #fecaca", background: "#fef2f2", color: "#ef4444", fontSize: 14, fontWeight: 700, cursor: "pointer", transition: "all 0.2s" }}
        onMouseEnter={e => (e.currentTarget.style.background = "#fee2e2")}
        onMouseLeave={e => (e.currentTarget.style.background = "#fef2f2")}
      >
        🚪 Logout
      </button>
    </div>
  );
}