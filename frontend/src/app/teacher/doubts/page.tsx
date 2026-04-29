"use client";
export default function DoubtsPage() {
  return (
    <div>
      <h2 style={{ fontSize: 26, fontWeight: 800, color: "#1e3a5f", marginBottom: 8 }}>Student Doubts</h2>
      <p style={{ fontSize: 14, color: "#64748b", marginBottom: 32 }}>Answer student questions here.</p>
      <div style={{ textAlign: "center", padding: "80px 0", background: "#fff", borderRadius: 20, border: "1px solid #e2e8f0" }}>
        <div style={{ fontSize: 56, marginBottom: 16 }}>💬</div>
        <h3 style={{ fontSize: 20, fontWeight: 700, color: "#1e293b", marginBottom: 8 }}>No pending doubts</h3>
        <p style={{ fontSize: 14, color: "#94a3b8" }}>Student doubts will appear here</p>
      </div>
    </div>
  );
}