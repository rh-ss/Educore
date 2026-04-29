"use client";
import { useEffect, useState } from "react";
import api from "@/lib/api";

const statCards = [
  { label: "Total Institutes", key: "institutes", icon: "🏢", color: "#6366f1", bg: "rgba(99,102,241,0.1)" },
  { label: "Total Students",   key: "students",   icon: "👥", color: "#10b981", bg: "rgba(16,185,129,0.1)" },
  { label: "Total Revenue",    key: "revenue",    icon: "₹",  color: "#f59e0b", bg: "rgba(245,158,11,0.1)" },
  { label: "Active Courses",   key: "courses",    icon: "📚", color: "#8b5cf6", bg: "rgba(139,92,246,0.1)" },
];

export default function AdminDashboard() {
  const [stats, setStats] = useState({ institutes: 0, students: 0, revenue: "0", courses: 0 });
  const [institutes, setInstitutes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [instRes] = await Promise.all([
          api.get("/api/institutes"),
        ]);
        const insts = instRes.data.institutes || [];
        setInstitutes(insts.slice(0, 5));
        setStats(s => ({ ...s, institutes: insts.length }));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 400 }}>
      <div style={{ width: 40, height: 40, border: "3px solid rgba(99,102,241,0.3)", borderTop: "3px solid #6366f1", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div>
      {/* Welcome */}
      <div style={{ marginBottom: 32 }}>
        <h2 style={{ fontSize: 28, fontWeight: 800, color: "#e2e8f0", letterSpacing: "-0.5px", marginBottom: 8 }}>
          Welcome back! 👋
        </h2>
        <p style={{ fontSize: 15, color: "rgba(226,232,240,0.5)" }}>
          Here's what's happening on your platform today.
        </p>
      </div>

      {/* Stats grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 20, marginBottom: 40 }}>
        {statCards.map((s, i) => (
          <div key={i} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 20, padding: 24, display: "flex", alignItems: "center", gap: 16, transition: "transform 0.2s, box-shadow 0.2s" }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 12px 40px rgba(0,0,0,0.3)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none"; }}
          >
            <div style={{ width: 52, height: 52, borderRadius: 16, background: s.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>
              {s.icon}
            </div>
            <div>
              <div style={{ fontSize: 28, fontWeight: 800, color: s.color, letterSpacing: "-1px", lineHeight: 1 }}>
                {s.key === "revenue" ? `₹${stats[s.key as keyof typeof stats]}` : stats[s.key as keyof typeof stats]}
              </div>
              <div style={{ fontSize: 13, color: "rgba(226,232,240,0.5)", marginTop: 4 }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Institutes */}
      <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 20, padding: 28 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
          <h3 style={{ fontSize: 18, fontWeight: 700, color: "#e2e8f0" }}>Recent Institutes</h3>
          <button
            onClick={() => window.location.href = "/admin/institutes"}
            style={{ fontSize: 13, color: "#818cf8", background: "none", border: "none", cursor: "pointer", fontWeight: 600 }}>
            View all →
          </button>
        </div>

        {institutes.length === 0 ? (
          <div style={{ textAlign: "center", padding: "40px 0" }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>🏢</div>
            <p style={{ fontSize: 15, color: "rgba(226,232,240,0.4)" }}>No institutes yet</p>
            <p style={{ fontSize: 13, color: "rgba(226,232,240,0.25)", marginTop: 4 }}>Institutes will appear here once they sign up</p>
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                {["Institute", "Plan", "Status", "Created"].map(h => (
                  <th key={h} style={{ textAlign: "left", fontSize: 12, fontWeight: 600, color: "rgba(226,232,240,0.4)", padding: "0 0 16px", textTransform: "uppercase", letterSpacing: "0.05em" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {institutes.map((inst: any) => (
                <tr key={inst.id} style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                  <td style={{ padding: "14px 0", display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: inst.primary_color || "#6366f1", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 700, color: "#fff", flexShrink: 0 }}>
                      {inst.name?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: "#e2e8f0" }}>{inst.name}</div>
                      <div style={{ fontSize: 12, color: "rgba(226,232,240,0.4)" }}>{inst.slug}</div>
                    </div>
                  </td>
                  <td style={{ padding: "14px 0" }}>
                    <span style={{ fontSize: 12, fontWeight: 600, padding: "4px 10px", borderRadius: 999, background: "rgba(99,102,241,0.15)", color: "#a5b4fc", textTransform: "capitalize" }}>
                      {inst.subscription_plan}
                    </span>
                  </td>
                  <td style={{ padding: "14px 0" }}>
                    <span style={{ fontSize: 12, fontWeight: 600, padding: "4px 10px", borderRadius: 999, background: inst.is_active ? "rgba(16,185,129,0.15)" : "rgba(239,68,68,0.15)", color: inst.is_active ? "#34d399" : "#f87171" }}>
                      {inst.is_active ? "Active" : "Suspended"}
                    </span>
                  </td>
                  <td style={{ padding: "14px 0", fontSize: 13, color: "rgba(226,232,240,0.45)" }}>
                    {new Date(inst.created_at).toLocaleDateString("en-IN")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Quick Actions */}
      <div style={{ marginTop: 24, display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 16 }}>
        {[
          { label: "Add Institute",  icon: "🏢", href: "/admin/institutes" },
          { label: "Manage Users",   icon: "👥", href: "/admin/users"      },
          { label: "View Revenue",   icon: "₹",  href: "/admin/revenue"    },
          { label: "Platform Settings", icon: "⚙️", href: "/admin/settings" },
        ].map((a, i) => (
          <button key={i} onClick={() => window.location.href = a.href}
            style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, padding: "20px 24px", display: "flex", alignItems: "center", gap: 14, cursor: "pointer", transition: "all 0.2s", textAlign: "left" }}
            onMouseEnter={e => { e.currentTarget.style.background = "rgba(99,102,241,0.1)"; e.currentTarget.style.borderColor = "rgba(99,102,241,0.3)"; e.currentTarget.style.transform = "translateY(-2px)"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.03)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; e.currentTarget.style.transform = "none"; }}
          >
            <span style={{ fontSize: 24 }}>{a.icon}</span>
            <span style={{ fontSize: 14, fontWeight: 600, color: "#e2e8f0" }}>{a.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}