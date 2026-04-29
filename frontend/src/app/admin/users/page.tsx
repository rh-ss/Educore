"use client";
import { useEffect, useState } from "react";
import api from "@/lib/api";

export default function UsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await api.get("/api/users");
        setUsers(res.data.users || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const roleColors: Record<string, { bg: string; color: string }> = {
    super_admin:     { bg: "rgba(239,68,68,0.15)",   color: "#f87171" },
    institute_admin: { bg: "rgba(99,102,241,0.15)",  color: "#a5b4fc" },
    teacher:         { bg: "rgba(245,158,11,0.15)",  color: "#fbbf24" },
    student:         { bg: "rgba(16,185,129,0.15)",  color: "#34d399" },
  };

  const filtered = users.filter(u => {
    const matchRole = filter === "all" || u.role === filter;
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    return matchRole && matchSearch;
  });

  return (
    <div>
      <div style={{ marginBottom: 32 }}>
        <h2 style={{ fontSize: 28, fontWeight: 800, color: "#e2e8f0", letterSpacing: "-0.5px" }}>Users</h2>
        <p style={{ fontSize: 14, color: "rgba(226,232,240,0.45)", marginTop: 4 }}>{users.length} total users across all institutes</p>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 12, marginBottom: 24, flexWrap: "wrap" }}>
        <input placeholder="🔍  Search users..."
          value={search} onChange={e => setSearch(e.target.value)}
          style={{ flex: 1, minWidth: 200, maxWidth: 320, padding: "10px 16px", borderRadius: 12, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.05)", color: "#e2e8f0", fontSize: 14, outline: "none" }}
        />
        <div style={{ display: "flex", gap: 8 }}>
          {["all", "super_admin", "institute_admin", "teacher", "student"].map(r => (
            <button key={r} onClick={() => setFilter(r)}
              style={{ padding: "9px 16px", borderRadius: 10, border: "1px solid rgba(255,255,255,0.1)", background: filter === r ? "rgba(99,102,241,0.2)" : "rgba(255,255,255,0.03)", color: filter === r ? "#a5b4fc" : "rgba(226,232,240,0.5)", fontSize: 12, fontWeight: 600, cursor: "pointer", textTransform: "capitalize", transition: "all 0.2s" }}>
              {r === "all" ? "All" : r.replace("_", " ")}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 20, overflow: "hidden" }}>
        {loading ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 200 }}>
            <div style={{ width: 32, height: 32, border: "3px solid rgba(99,102,241,0.3)", borderTop: "3px solid #6366f1", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead style={{ background: "rgba(255,255,255,0.02)" }}>
              <tr>
                {["User", "Email", "Role", "Status", "Joined"].map(h => (
                  <th key={h} style={{ textAlign: "left", fontSize: 12, fontWeight: 600, color: "rgba(226,232,240,0.4)", padding: "16px 20px", textTransform: "uppercase", letterSpacing: "0.05em", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={5} style={{ textAlign: "center", padding: "48px 0", color: "rgba(226,232,240,0.3)", fontSize: 14 }}>No users found</td></tr>
              ) : filtered.map((u: any) => (
                <tr key={u.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}
                  onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,255,255,0.02)")}
                  onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                >
                  <td style={{ padding: "14px 20px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div style={{ width: 36, height: 36, borderRadius: "50%", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: "#fff", flexShrink: 0 }}>
                        {u.name?.[0]?.toUpperCase()}
                      </div>
                      <span style={{ fontSize: 14, fontWeight: 600, color: "#e2e8f0" }}>{u.name}</span>
                    </div>
                  </td>
                  <td style={{ padding: "14px 20px", fontSize: 13, color: "rgba(226,232,240,0.55)" }}>{u.email}</td>
                  <td style={{ padding: "14px 20px" }}>
                    <span style={{ fontSize: 12, fontWeight: 600, padding: "4px 10px", borderRadius: 999, background: roleColors[u.role]?.bg, color: roleColors[u.role]?.color, textTransform: "capitalize" }}>
                      {u.role.replace("_", " ")}
                    </span>
                  </td>
                  <td style={{ padding: "14px 20px" }}>
                    <span style={{ fontSize: 12, fontWeight: 600, padding: "4px 10px", borderRadius: 999, background: u.is_active ? "rgba(16,185,129,0.15)" : "rgba(239,68,68,0.15)", color: u.is_active ? "#34d399" : "#f87171" }}>
                      {u.is_active ? "Active" : "Suspended"}
                    </span>
                  </td>
                  <td style={{ padding: "14px 20px", fontSize: 13, color: "rgba(226,232,240,0.4)" }}>
                    {new Date(u.created_at).toLocaleDateString("en-IN")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}