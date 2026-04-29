"use client";
import { useEffect, useState } from "react";
import api from "@/lib/api";

export default function AdminRevenuePage() {
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, thisMonth: 0, platformFee: 0, count: 0 });

  useEffect(() => {
    api.get("/api/payments").then(r => {
      const p = r.data.payments || [];
      setPayments(p);
      const total = p.reduce((a: number, x: any) => a + Number(x.amount || 0), 0);
      const now = new Date();
      const thisMonth = p.filter((x: any) => new Date(x.created_at).getMonth() === now.getMonth())
        .reduce((a: number, x: any) => a + Number(x.amount || 0), 0);
      setStats({ total, thisMonth, platformFee: total * 0.05, count: p.length });
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const card = (label: string, value: string, icon: string, color: string, bg: string) => (
    <div style={{ background: "#fff", border: `1px solid ${bg}`, borderRadius: 18, padding: 22, display: "flex", alignItems: "center", gap: 16, boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
      <div style={{ width: 50, height: 50, borderRadius: 14, background: bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>{icon}</div>
      <div>
        <div style={{ fontSize: 26, fontWeight: 800, color, letterSpacing: "-1px", lineHeight: 1 }}>{value}</div>
        <div style={{ fontSize: 13, color: "#64748b", marginTop: 4, fontWeight: 500 }}>{label}</div>
      </div>
    </div>
  );

  return (
    <div>
      <div style={{ marginBottom: 32 }}>
        <h2 style={{ fontSize: 26, fontWeight: 800, color: "#e2e8f0" }}>Platform Revenue</h2>
        <p style={{ fontSize: 14, color: "rgba(226,232,240,0.5)", marginTop: 4 }}>All transactions across institutes</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 18, marginBottom: 36 }}>
        {card("Total Revenue", `₹${stats.total.toLocaleString()}`, "₹", "#f59e0b", "#fffbeb")}
        {card("This Month", `₹${stats.thisMonth.toLocaleString()}`, "📅", "#10b981", "#ecfdf5")}
        {card("Platform Fee (5%)", `₹${stats.platformFee.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`, "🏦", "#6366f1", "#eef2ff")}
        {card("Total Transactions", String(stats.count), "🔄", "#8b5cf6", "#f5f3ff")}
      </div>

      <div style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 20, padding: 28 }}>
        <h3 style={{ fontSize: 17, fontWeight: 700, color: "#e2e8f0", marginBottom: 22 }}>Transaction History</h3>
        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: 48 }}>
            <div style={{ width: 32, height: 32, border: "3px solid rgba(99,102,241,0.3)", borderTop: "3px solid #6366f1", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
          </div>
        ) : payments.length === 0 ? (
          <div style={{ textAlign: "center", padding: "48px 0" }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>💰</div>
            <p style={{ fontSize: 15, color: "rgba(226,232,240,0.4)" }}>No transactions yet</p>
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                {["Student", "Course", "Amount", "Status", "Date"].map(h => (
                  <th key={h} style={{ textAlign: "left", fontSize: 12, fontWeight: 600, color: "rgba(226,232,240,0.4)", padding: "0 0 14px", textTransform: "uppercase", letterSpacing: "0.05em" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {payments.map((p: any) => (
                <tr key={p.id} style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
                  <td style={{ padding: "14px 0", fontSize: 14, color: "#e2e8f0" }}>{p.student?.name || "—"}</td>
                  <td style={{ padding: "14px 0", fontSize: 13, color: "rgba(226,232,240,0.6)" }}>{p.course?.title || "—"}</td>
                  <td style={{ padding: "14px 0", fontSize: 14, fontWeight: 700, color: "#10b981" }}>₹{Number(p.amount).toLocaleString()}</td>
                  <td style={{ padding: "14px 0" }}>
                    <span style={{ fontSize: 12, fontWeight: 700, padding: "3px 10px", borderRadius: 999, background: p.status === "completed" ? "rgba(16,185,129,0.15)" : "rgba(245,158,11,0.15)", color: p.status === "completed" ? "#34d399" : "#fbbf24" }}>
                      {p.status}
                    </span>
                  </td>
                  <td style={{ padding: "14px 0", fontSize: 13, color: "rgba(226,232,240,0.4)" }}>{new Date(p.created_at).toLocaleDateString("en-IN")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}