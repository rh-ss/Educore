"use client";
import { useEffect, useState } from "react";
import api from "@/lib/api";
import {
  LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";

export default function AdminAnalyticsPage() {
  const [institutes, setInstitutes] = useState<any[]>([]);
  const [users,      setUsers]      = useState<any[]>([]);
  const [payments,   setPayments]   = useState<any[]>([]);
  const [loading,    setLoading]    = useState(true);

  useEffect(() => {
    Promise.all([
      api.get("/api/institutes"),
      api.get("/api/users"),
      api.get("/api/payments"),
    ]).then(([i, u, p]) => {
      setInstitutes(i.data.institutes || []);
      setUsers(u.data.users           || []);
      setPayments(p.data.payments     || []);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const totalRevenue   = payments.reduce((a, p) => a + Number(p.amount || 0), 0);
  const platformRevenue = totalRevenue * 0.05;

  const revenueByMonth = payments.reduce((acc: any, p: any) => {
    const month = new Date(p.created_at).toLocaleString("en-IN", { month: "short", year: "2-digit" });
    acc[month] = (acc[month] || 0) + Number(p.amount || 0);
    return acc;
  }, {});
  const revenueData = Object.entries(revenueByMonth).map(([month, amount]) => ({ month, amount }));

  const usersByRole = users.reduce((acc: any, u: any) => {
    acc[u.role] = (acc[u.role] || 0) + 1;
    return acc;
  }, {});
  const roleData = Object.entries(usersByRole).map(([role, count]) => ({
    role: role.replace("_", " "),
    count,
  }));

  const statCards = [
    { label: "Total Institutes", val: institutes.length,                                   icon: "🏢", color: "#6366f1", bg: "#eef2ff" },
    { label: "Total Users",      val: users.length,                                         icon: "👥", color: "#10b981", bg: "#ecfdf5" },
    { label: "Total GMV",        val: `₹${totalRevenue.toLocaleString("en-IN")}`,          icon: "💰", color: "#f59e0b", bg: "#fffbeb" },
    { label: "Platform Revenue", val: `₹${platformRevenue.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`, icon: "🏦", color: "#8b5cf6", bg: "#f5f3ff" },
  ];

  if (loading) return (
    <div style={{ display: "flex", justifyContent: "center", padding: 80 }}>
      <div style={{ width: 36, height: 36, border: "3px solid rgba(99,102,241,0.3)", borderTop: "3px solid #6366f1", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div>
      <div style={{ marginBottom: 32 }}>
        <h2 style={{ fontSize: 26, fontWeight: 800, color: "#e2e8f0" }}>Platform Analytics</h2>
        <p style={{ fontSize: 14, color: "rgba(226,232,240,0.5)", marginTop: 4 }}>Complete overview of your EdTech platform</p>
      </div>

      {/* Stat cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 18, marginBottom: 32 }}>
        {statCards.map((s, i) => (
          <div key={i} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 18, padding: 22, display: "flex", alignItems: "center", gap: 16, transition: "transform 0.2s" }}
            onMouseEnter={e => (e.currentTarget.style.transform = "translateY(-2px)")}
            onMouseLeave={e => (e.currentTarget.style.transform = "none")}
          >
            <div style={{ width: 50, height: 50, borderRadius: 14, background: s.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>{s.icon}</div>
            <div>
              <div style={{ fontSize: 22, fontWeight: 800, color: s.color }}>{s.val}</div>
              <div style={{ fontSize: 13, color: "rgba(226,232,240,0.5)", marginTop: 3 }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>

        {/* Revenue chart */}
        <div style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 20, padding: 24 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: "#e2e8f0", marginBottom: 20 }}>📈 Platform GMV</h3>
          {revenueData.length === 0 ? (
            <div style={{ height: 200, display: "flex", alignItems: "center", justifyContent: "center", color: "rgba(226,232,240,0.4)", fontSize: 14 }}>No payment data yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#64748b" }} />
                <YAxis tick={{ fontSize: 12, fill: "#64748b" }} tickFormatter={v => `₹${v}`} />
                <Tooltip formatter={(v: any) => [`₹${v}`, "Revenue"]} contentStyle={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12 }} />
                <Line type="monotone" dataKey="amount" stroke="#6366f1" strokeWidth={3} dot={{ fill: "#6366f1", r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Users by role */}
        <div style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 20, padding: 24 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: "#e2e8f0", marginBottom: 20 }}>👥 Users by Role</h3>
          {roleData.length === 0 ? (
            <div style={{ height: 200, display: "flex", alignItems: "center", justifyContent: "center", color: "rgba(226,232,240,0.4)", fontSize: 14 }}>No users yet</div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={roleData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="role" tick={{ fontSize: 12, fill: "#64748b" }} />
                <YAxis tick={{ fontSize: 12, fill: "#64748b" }} />
                <Tooltip contentStyle={{ background: "#1e293b", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 12 }} />
                <Bar dataKey="count" fill="#10b981" radius={[6,6,0,0]} name="Users" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}