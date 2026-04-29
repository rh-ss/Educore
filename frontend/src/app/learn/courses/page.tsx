"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

export default function BrowseCoursesPage() {
  const router = useRouter();
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    api.get("/api/courses").then(r => setCourses(r.data.courses || [])).catch(console.error).finally(() => setLoading(false));
  }, []);

  const published = courses.filter(c => c.is_published);
  const filtered = published.filter(c => {
    const matchSearch = c.title.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" || (filter === "free" && c.is_free) || (filter === "paid" && !c.is_free);
    return matchSearch && matchFilter;
  });

  return (
    <div>
      <div style={{ marginBottom: 32 }}>
        <h2 style={{ fontSize: 28, fontWeight: 800, color: "#1e293b", letterSpacing: "-0.5px", marginBottom: 6 }}>All Courses</h2>
        <p style={{ fontSize: 14, color: "#64748b" }}>{published.length} courses available</p>
      </div>

      {/* Search + Filter */}
      <div style={{ display: "flex", gap: 16, marginBottom: 32, flexWrap: "wrap" }}>
        <input placeholder="🔍  Search courses..."
          value={search} onChange={e => setSearch(e.target.value)}
          style={{ flex: 1, minWidth: 250, padding: "12px 18px", borderRadius: 12, border: "1px solid #e2e8f0", background: "#fff", color: "#1e293b", fontSize: 14, outline: "none", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}
          onFocus={e => e.currentTarget.style.borderColor = "#6366f1"}
          onBlur={e => e.currentTarget.style.borderColor = "#e2e8f0"}
        />
        <div style={{ display: "flex", gap: 8 }}>
          {[
            { val: "all",  label: "All" },
            { val: "free", label: "🎁 Free" },
            { val: "paid", label: "₹ Paid" },
          ].map(f => (
            <button key={f.val} onClick={() => setFilter(f.val)}
              style={{ padding: "10px 18px", borderRadius: 10, border: `1px solid ${filter === f.val ? "#c7d2fe" : "#e2e8f0"}`, background: filter === f.val ? "#eef2ff" : "#fff", color: filter === f.val ? "#6366f1" : "#64748b", fontSize: 13, fontWeight: 600, cursor: "pointer", transition: "all 0.2s" }}>
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: 80 }}>
          <div style={{ width: 40, height: 40, border: "3px solid #e0e7ff", borderTop: "3px solid #6366f1", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
          <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: "center", padding: "80px 0", background: "#fff", borderRadius: 20, border: "1px solid #e2e8f0" }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>🔍</div>
          <h3 style={{ fontSize: 20, fontWeight: 700, color: "#1e293b", marginBottom: 8 }}>No courses found</h3>
          <p style={{ fontSize: 14, color: "#94a3b8" }}>Try a different search or filter</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 20 }}>
          {filtered.map((c: any) => (
            <div key={c.id}
              onClick={() => router.push(`/learn/courses/${c.id}`)}
              style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 20, overflow: "hidden", boxShadow: "0 2px 8px rgba(0,0,0,0.04)", transition: "all 0.2s", cursor: "pointer" }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 16px 40px rgba(99,102,241,0.12)"; e.currentTarget.style.borderColor = "#c7d2fe"; }}
              onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.04)"; e.currentTarget.style.borderColor = "#e2e8f0"; }}
            >
              <div style={{ height: 140, background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 52, position: "relative" }}>
                📚
                {c.is_free && (
                  <span style={{ position: "absolute", top: 12, left: 12, fontSize: 11, fontWeight: 700, padding: "4px 10px", borderRadius: 999, background: "rgba(16,185,129,0.9)", color: "#fff" }}>FREE</span>
                )}
              </div>
              <div style={{ padding: 20 }}>
                <h3 style={{ fontSize: 16, fontWeight: 700, color: "#1e293b", marginBottom: 6, lineHeight: 1.3 }}>{c.title}</h3>
                <p style={{ fontSize: 13, color: "#94a3b8", marginBottom: 14, lineHeight: 1.5, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>{c.description}</p>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", gap: 6 }}>
                    <span style={{ fontSize: 11, background: "#eef2ff", color: "#6366f1", padding: "3px 9px", borderRadius: 999, fontWeight: 700 }}>{c.language}</span>
                    <span style={{ fontSize: 11, background: "#f1f5f9", color: "#64748b", padding: "3px 9px", borderRadius: 999, fontWeight: 600 }}>{c.category}</span>
                  </div>
                  <span style={{ fontSize: 17, fontWeight: 800, color: c.is_free ? "#10b981" : "#1e293b" }}>
                    {c.is_free ? "Free" : `₹${c.price}`}
                  </span>
                </div>
                <div style={{ marginTop: 14, padding: "11px 0 0", borderTop: "1px solid #f1f5f9", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 12, color: "#94a3b8" }}>👥 {c._count?.enrollments || 0} students</span>
                  <span style={{ fontSize: 13, color: "#6366f1", fontWeight: 700 }}>Enroll Now →</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}