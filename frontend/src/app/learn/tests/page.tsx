"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

export default function StudentTestsPage() {
  const router = useRouter();
  const [tests, setTests]     = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/api/tests")
      .then(r => setTests(r.data.tests || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div style={{ marginBottom: 32 }}>
        <h2 style={{ fontSize: 28, fontWeight: 800, color: "#1e293b" }}>My Tests</h2>
        <p style={{ fontSize: 14, color: "#64748b", marginTop: 4 }}>{tests.length} tests available</p>
      </div>

      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: 80 }}>
          <div style={{ width: 40, height: 40, border: "3px solid #e0e7ff", borderTop: "3px solid #6366f1", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
          <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
      ) : tests.length === 0 ? (
        <div style={{ textAlign: "center", padding: "80px 0", background: "#fff", borderRadius: 20, border: "1px solid #e2e8f0" }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>📝</div>
          <h3 style={{ fontSize: 20, fontWeight: 700, color: "#1e293b", marginBottom: 8 }}>No tests yet</h3>
          <p style={{ fontSize: 14, color: "#94a3b8" }}>Tests will appear here once your teacher creates them</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(320px,1fr))", gap: 20 }}>
          {tests.map((t: any) => (
            <div key={t.id} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 20, padding: 24, boxShadow: "0 2px 8px rgba(0,0,0,0.04)", transition: "all 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 12px 32px rgba(99,102,241,0.1)"; }}
              onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.04)"; }}
            >
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 16 }}>
                <div style={{ width: 48, height: 48, borderRadius: 14, background: "#eef2ff", border: "1px solid #c7d2fe", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>📝</div>
                <span style={{ fontSize: 12, fontWeight: 700, padding: "5px 12px", borderRadius: 999, background: "#dcfce7", color: "#16a34a", border: "1px solid #bbf7d0" }}>Available</span>
              </div>
              <h3 style={{ fontSize: 17, fontWeight: 700, color: "#1e293b", marginBottom: 8 }}>{t.title}</h3>
              <div style={{ display: "flex", gap: 16, marginBottom: 20, flexWrap: "wrap" }}>
                {[
                  { icon: "⏱", val: `${t.duration_minutes} min` },
                  { icon: "🎯", val: `${t.total_marks} marks` },
                  { icon: "❓", val: `${t._count?.questions || 0} questions` },
                ].map((d, i) => (
                  <div key={i} style={{ fontSize: 13, color: "#64748b", display: "flex", alignItems: "center", gap: 4 }}>
                    <span>{d.icon}</span> {d.val}
                  </div>
                ))}
              </div>
              <button
                onClick={() => router.push(`/learn/tests/${t.id}/attempt`)}
                style={{ width: "100%", padding: "12px 0", borderRadius: 12, border: "none", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>
                Start Test →
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}