"use client";
import { useEffect, useState } from "react";
import api from "@/lib/api";

export default function InstituteRevenuePage() {
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading]   = useState(true);
  const [stats, setStats]       = useState({ total: 0, thisMonth: 0, yourShare: 0, count: 0 });

  useEffect(() => {
    api.get("/api/payments").then(r => {
      const p = r.data.payments || [];
      setPayments(p);
      const total = p.reduce((a: number, x: any) => a + Number(x.amount || 0), 0);
      const now = new Date();
      const thisMonth = p.filter((x: any) => new Date(x.created_at).getMonth() === now.getMonth())
        .reduce((a: number, x: any) => a + Number(x.amount || 0), 0);
      setStats({ total, thisMonth, yourShare: total * 0.95, count: p.length });
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const statCards = [
    { label: "Total Revenue",    val: `₹${stats.total.toLocaleString()}`,    icon: "💰", color: "#f59e0b", bg: "#fffbeb", border: "#fde68a" },
    { label: "This Month",       val: `₹${stats.thisMonth.toLocaleString()}`, icon: "📅", color: "#10b981", bg: "#ecfdf5", border: "#a7f3d0" },
    { label: "Your Share (95%)", val: `₹${stats.yourShare.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`, icon: "🏦", color: "#6366f1", bg: "#eef2ff", border: "#c7d2fe" },
    { label: "Transactions",     val: String(stats.count),                   icon: "🔄", color: "#8b5cf6", bg: "#f5f3ff", border: "#ddd6fe" },
  ];

  return (
    <div>
      <div style={{ marginBottom: 32 }}>
        <h2 style={{ fontSize: 26, fontWeight: 800, color: "#1e293b" }}>Revenue</h2>
        <p style={{ fontSize: 14, color: "#64748b", marginTop: 4 }}>Your institute earnings overview</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 18, marginBottom: 36 }}>
        {statCards.map((s, i) => (
          <div key={i} style={{ background: "#fff", border: `1px solid ${s.border}`, borderRadius: 18, padding: 22, display: "flex", alignItems: "center", gap: 16, boxShadow: "0 2px 8px rgba(0,0,0,0.04)", transition: "transform 0.2s" }}
            onMouseEnter={e => (e.currentTarget.style.transform = "translateY(-2px)")}
            onMouseLeave={e => (e.currentTarget.style.transform = "none")}
          >
            <div style={{ width: 48, height: 48, borderRadius: 14, background: s.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>{s.icon}</div>
            <div>
              <div style={{ fontSize: 24, fontWeight: 800, color: s.color, letterSpacing: "-1px", lineHeight: 1 }}>{s.val}</div>
              <div style={{ fontSize: 13, color: "#64748b", marginTop: 4, fontWeight: 500 }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Payout info */}
      <div style={{ background: "linear-gradient(135deg,#eef2ff,#f5f3ff)", border: "1px solid #c7d2fe", borderRadius: 18, padding: 22, marginBottom: 28, display: "flex", alignItems: "center", gap: 16 }}>
        <span style={{ fontSize: 28 }}>🏧</span>
        <div>
          <div style={{ fontSize: 15, fontWeight: 700, color: "#3730a3" }}>Payout via Razorpay</div>
          <div style={{ fontSize: 13, color: "#4338ca", marginTop: 3 }}>
            Your earnings are transferred to your registered bank account automatically after each transaction. Platform fee: 5%
          </div>
        </div>
      </div>

      {/* Transaction table */}
      <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 20, padding: 28, boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
        <h3 style={{ fontSize: 17, fontWeight: 700, color: "#1e293b", marginBottom: 22 }}>Recent Transactions</h3>

        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: 48 }}>
            <div style={{ width: 32, height: 32, border: "3px solid #e0e7ff", borderTop: "3px solid #6366f1", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
          </div>
        ) : payments.length === 0 ? (
          <div style={{ textAlign: "center", padding: "48px 0" }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>💸</div>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: "#1e293b", marginBottom: 6 }}>No transactions yet</h3>
            <p style={{ fontSize: 14, color: "#94a3b8" }}>Transactions will appear here when students enroll in paid courses</p>
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead style={{ background: "#f8fafc" }}>
              <tr>
                {["Student", "Course", "Amount", "Your Share", "Status", "Date"].map(h => (
                  <th key={h} style={{ textAlign: "left", fontSize: 12, fontWeight: 600, color: "#94a3b8", padding: "12px 16px", textTransform: "uppercase", letterSpacing: "0.05em", borderBottom: "1px solid #f1f5f9" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {payments.map((p: any) => (
                <tr key={p.id} style={{ borderBottom: "1px solid #f8fafc" }}
                  onMouseEnter={e => (e.currentTarget.style.background = "#f8fafc")}
                  onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                >
                  <td style={{ padding: "14px 16px", fontSize: 14, fontWeight: 600, color: "#1e293b" }}>{p.student?.name || "—"}</td>
                  <td style={{ padding: "14px 16px", fontSize: 13, color: "#64748b" }}>{p.course?.title || "—"}</td>
                  <td style={{ padding: "14px 16px", fontSize: 14, fontWeight: 700, color: "#1e293b" }}>₹{Number(p.amount).toLocaleString()}</td>
                  <td style={{ padding: "14px 16px", fontSize: 14, fontWeight: 700, color: "#10b981" }}>₹{(Number(p.amount) * 0.95).toLocaleString("en-IN", { maximumFractionDigits: 0 })}</td>
                  <td style={{ padding: "14px 16px" }}>
                    <span style={{ fontSize: 12, fontWeight: 700, padding: "4px 10px", borderRadius: 999, background: p.status === "completed" ? "#ecfdf5" : "#fffbeb", color: p.status === "completed" ? "#10b981" : "#f59e0b", border: `1px solid ${p.status === "completed" ? "#a7f3d0" : "#fde68a"}` }}>
                      {p.status || "pending"}
                    </span>
                  </td>
                  <td style={{ padding: "14px 16px", fontSize: 13, color: "#94a3b8" }}>{new Date(p.created_at).toLocaleDateString("en-IN")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}