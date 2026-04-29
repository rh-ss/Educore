"use client";
import { useEffect, useState } from "react";
import api from "@/lib/api";
import { getUser } from "@/lib/auth";

export default function TeacherStudentsPage() {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState("");

  useEffect(() => {
    api.get("/api/users?role=student").then(r => setStudents(r.data.users || [])).catch(console.error).finally(() => setLoading(false));
  }, []);

  const filtered = students.filter(s =>
    s.name?.toLowerCase().includes(search.toLowerCase()) ||
    s.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h2 style={{ fontSize: 26, fontWeight: 800, color: "#1e3a5f" }}>My Students</h2>
        <p style={{ fontSize: 14, color: "#64748b", marginTop: 4 }}>{students.length} students in your courses</p>
      </div>

      <input placeholder="🔍  Search students..."
        value={search} onChange={e => setSearch(e.target.value)}
        style={{ width: "100%", maxWidth: 360, padding: "11px 16px", borderRadius: 12, border: "1px solid #e2e8f0", background: "#fff", color: "#1e293b", fontSize: 14, outline: "none", marginBottom: 24 }}
      />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 16 }}>
        {loading ? (
          <div style={{ gridColumn: "1/-1", display: "flex", justifyContent: "center", padding: 60 }}>
            <div style={{ width: 32, height: 32, border: "3px solid #bfdbfe", borderTop: "3px solid #3b82f6", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ gridColumn: "1/-1", textAlign: "center", padding: "64px 0", background: "#fff", borderRadius: 20, border: "1px solid #e2e8f0" }}>
            <div style={{ fontSize: 52, marginBottom: 14 }}>👥</div>
            <h3 style={{ fontSize: 18, fontWeight: 700, color: "#1e293b", marginBottom: 6 }}>No students yet</h3>
            <p style={{ fontSize: 14, color: "#94a3b8" }}>Students will appear here when they enroll in your courses</p>
          </div>
        ) : filtered.map((s: any) => (
          <div key={s.id} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 18, padding: 20, boxShadow: "0 2px 6px rgba(0,0,0,0.04)", transition: "all 0.2s" }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = "#bfdbfe"; e.currentTarget.style.transform = "translateY(-2px)"; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = "#e2e8f0"; e.currentTarget.style.transform = "none"; }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14 }}>
              <div style={{ width: 44, height: 44, borderRadius: "50%", background: "linear-gradient(135deg,#3b82f6,#1d4ed8)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, fontWeight: 800, color: "#fff", flexShrink: 0 }}>
                {s.avatar_url ? <img src={s.avatar_url} style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%" }} alt="" /> : s.name?.[0]?.toUpperCase()}
              </div>
              <div>
                <div style={{ fontSize: 15, fontWeight: 700, color: "#1e293b" }}>{s.name}</div>
                <div style={{ fontSize: 12, color: "#94a3b8" }}>{s.email}</div>
              </div>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", paddingTop: 12, borderTop: "1px solid #f1f5f9", fontSize: 13 }}>
              <span style={{ color: "#64748b" }}>📚 {s._count?.enrollments || 0} courses</span>
              <span style={{ color: "#94a3b8" }}>Joined {new Date(s.created_at).toLocaleDateString("en-IN")}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}