"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

export default function TeacherTestsPage() {
  const router = useRouter();
  const [tests, setTests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/api/tests").then(r => setTests(r.data.tests || [])).catch(console.error).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 32 }}>
        <div>
          <h2 style={{ fontSize: 26, fontWeight: 800, color: "#1e3a5f" }}>Tests</h2>
          <p style={{ fontSize: 14, color: "#64748b", marginTop: 4 }}>{tests.length} tests created</p>
        </div>
      </div>

      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: 60 }}>
          <div style={{ width: 36, height: 36, border: "3px solid #bfdbfe", borderTop: "3px solid #3b82f6", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
          <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
      ) : tests.length === 0 ? (
        <div style={{ textAlign: "center", padding: "80px 0", background: "#fff", borderRadius: 20, border: "1px solid #e2e8f0" }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>📝</div>
          <h3 style={{ fontSize: 20, fontWeight: 700, color: "#1e293b", marginBottom: 8 }}>No tests yet</h3>
          <p style={{ fontSize: 14, color: "#94a3b8" }}>Tests will appear here once created</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {tests.map((t: any) => (
            <div key={t.id} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 16, padding: 24, display: "flex", alignItems: "center", justifyContent: "space-between", boxShadow: "0 2px 6px rgba(0,0,0,0.04)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: "#eff6ff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, border: "1px solid #bfdbfe" }}>📝</div>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700, color: "#1e293b" }}>{t.title}</div>
                  <div style={{ fontSize: 13, color: "#94a3b8", marginTop: 3 }}>{t.duration_minutes} min · {t.total_marks} marks · {t._count?.questions || 0} questions</div>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontSize: 12, fontWeight: 700, padding: "5px 12px", borderRadius: 999, background: t.is_published ? "#dcfce7" : "#fef9c3", color: t.is_published ? "#16a34a" : "#ca8a04", border: `1px solid ${t.is_published ? "#bbf7d0" : "#fde68a"}` }}>
                  {t.is_published ? "Published" : "Draft"}
                </span>
                <span style={{ fontSize: 13, color: "#94a3b8" }}>{t._count?.attempts || 0} attempts</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}