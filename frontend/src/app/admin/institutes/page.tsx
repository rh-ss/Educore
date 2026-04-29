"use client";
import { useEffect, useState } from "react";
import api from "@/lib/api";

export default function InstitutesPage() {
  const [institutes, setInstitutes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: "", slug: "", primary_color: "#6366f1" });
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchInstitutes();
  }, []);

  const fetchInstitutes = async () => {
    try {
      const res = await api.get("/api/institutes");
      setInstitutes(res.data.institutes || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/api/institutes", form);
      setShowAdd(false);
      setForm({ name: "", slug: "", primary_color: "#6366f1" });
      fetchInstitutes();
    } catch (err: any) {
      alert(err.response?.data?.error || "Failed to create institute");
    } finally {
      setSaving(false);
    }
  };

  const filtered = institutes.filter(i =>
    i.name.toLowerCase().includes(search.toLowerCase()) ||
    i.slug.toLowerCase().includes(search.toLowerCase())
  );

  const plans: Record<string, string> = {
    free: "rgba(226,232,240,0.1)", basic: "rgba(99,102,241,0.15)",
    pro: "rgba(245,158,11,0.15)", enterprise: "rgba(16,185,129,0.15)",
  };
  const planColors: Record<string, string> = {
    free: "rgba(226,232,240,0.6)", basic: "#a5b4fc",
    pro: "#fbbf24", enterprise: "#34d399",
  };

  return (
    <div>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 32 }}>
        <div>
          <h2 style={{ fontSize: 28, fontWeight: 800, color: "#e2e8f0", letterSpacing: "-0.5px" }}>Institutes</h2>
          <p style={{ fontSize: 14, color: "rgba(226,232,240,0.45)", marginTop: 4 }}>{institutes.length} total institutes on your platform</p>
        </div>
        <button onClick={() => setShowAdd(true)}
          style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", border: "none", color: "#fff", padding: "11px 22px", borderRadius: 12, fontSize: 14, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
          + Add Institute
        </button>
      </div>

      {/* Search */}
      <input
        placeholder="🔍  Search institutes..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        style={{ width: "100%", maxWidth: 360, padding: "11px 16px", borderRadius: 12, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.05)", color: "#e2e8f0", fontSize: 14, outline: "none", marginBottom: 24 }}
      />

      {/* Table */}
      <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 20, overflow: "hidden" }}>
        {loading ? (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 200 }}>
            <div style={{ width: 32, height: 32, border: "3px solid rgba(99,102,241,0.3)", borderTop: "3px solid #6366f1", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 0" }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🏢</div>
            <p style={{ fontSize: 16, color: "rgba(226,232,240,0.4)", fontWeight: 600 }}>No institutes found</p>
            <p style={{ fontSize: 13, color: "rgba(226,232,240,0.25)", marginTop: 6 }}>Click "Add Institute" to get started</p>
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead style={{ background: "rgba(255,255,255,0.02)" }}>
              <tr>
                {["Institute", "Slug", "Plan", "Status", "Created", "Actions"].map(h => (
                  <th key={h} style={{ textAlign: "left", fontSize: 12, fontWeight: 600, color: "rgba(226,232,240,0.4)", padding: "16px 20px", textTransform: "uppercase", letterSpacing: "0.05em", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((inst: any) => (
                <tr key={inst.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)", transition: "background 0.15s" }}
                  onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,255,255,0.02)")}
                  onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                >
                  <td style={{ padding: "16px 20px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div style={{ width: 38, height: 38, borderRadius: 10, background: inst.primary_color || "#6366f1", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, fontWeight: 700, color: "#fff", flexShrink: 0 }}>
                        {inst.name?.[0]?.toUpperCase()}
                      </div>
                      <span style={{ fontSize: 14, fontWeight: 600, color: "#e2e8f0" }}>{inst.name}</span>
                    </div>
                  </td>
                  <td style={{ padding: "16px 20px", fontSize: 13, color: "rgba(226,232,240,0.5)", fontFamily: "monospace" }}>{inst.slug}</td>
                  <td style={{ padding: "16px 20px" }}>
                    <span style={{ fontSize: 12, fontWeight: 600, padding: "4px 10px", borderRadius: 999, background: plans[inst.subscription_plan] || plans.free, color: planColors[inst.subscription_plan] || planColors.free, textTransform: "capitalize" }}>
                      {inst.subscription_plan}
                    </span>
                  </td>
                  <td style={{ padding: "16px 20px" }}>
                    <span style={{ fontSize: 12, fontWeight: 600, padding: "4px 10px", borderRadius: 999, background: inst.is_active ? "rgba(16,185,129,0.15)" : "rgba(239,68,68,0.15)", color: inst.is_active ? "#34d399" : "#f87171" }}>
                      {inst.is_active ? "● Active" : "● Suspended"}
                    </span>
                  </td>
                  <td style={{ padding: "16px 20px", fontSize: 13, color: "rgba(226,232,240,0.45)" }}>
                    {new Date(inst.created_at).toLocaleDateString("en-IN")}
                  </td>
                  <td style={{ padding: "16px 20px" }}>
                    <button style={{ fontSize: 12, color: "#818cf8", background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.2)", padding: "6px 14px", borderRadius: 8, cursor: "pointer", fontWeight: 600 }}>
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Add Institute Modal */}
      {showAdd && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, backdropFilter: "blur(8px)" }}>
          <div style={{ background: "#0d1220", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 24, padding: 36, width: "100%", maxWidth: 480 }}>
            <h3 style={{ fontSize: 22, fontWeight: 700, color: "#e2e8f0", marginBottom: 24 }}>Add New Institute</h3>
            <form onSubmit={handleAdd} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              {[
                { label: "Institute Name", name: "name", placeholder: "Kumar IIT Academy", type: "text" },
                { label: "URL Slug", name: "slug", placeholder: "kumar-iit-academy", type: "text" },
              ].map(f => (
                <div key={f.name}>
                  <label style={{ fontSize: 13, color: "rgba(226,232,240,0.55)", display: "block", marginBottom: 8, fontWeight: 500 }}>{f.label}</label>
                  <input type={f.type} required placeholder={f.placeholder}
                    value={form[f.name as keyof typeof form]}
                    onChange={e => setForm(prev => ({ ...prev, [f.name]: e.target.value }))}
                    style={{ width: "100%", padding: "11px 14px", borderRadius: 11, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.05)", color: "#e2e8f0", fontSize: 14, outline: "none" }}
                  />
                </div>
              ))}
              <div>
                <label style={{ fontSize: 13, color: "rgba(226,232,240,0.55)", display: "block", marginBottom: 8, fontWeight: 500 }}>Brand Color</label>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <input type="color" value={form.primary_color}
                    onChange={e => setForm(prev => ({ ...prev, primary_color: e.target.value }))}
                    style={{ width: 44, height: 44, borderRadius: 10, border: "1px solid rgba(255,255,255,0.1)", background: "transparent", cursor: "pointer", padding: 4 }}
                  />
                  <span style={{ fontSize: 14, color: "#e2e8f0", fontFamily: "monospace" }}>{form.primary_color}</span>
                </div>
              </div>
              <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
                <button type="button" onClick={() => setShowAdd(false)}
                  style={{ flex: 1, padding: "12px 0", borderRadius: 11, border: "1px solid rgba(255,255,255,0.12)", background: "transparent", color: "rgba(226,232,240,0.6)", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>
                  Cancel
                </button>
                <button type="submit" disabled={saving}
                  style={{ flex: 1, padding: "12px 0", borderRadius: 11, border: "none", background: saving ? "rgba(99,102,241,0.5)" : "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", fontSize: 14, fontWeight: 700, cursor: saving ? "not-allowed" : "pointer" }}>
                  {saving ? "Creating..." : "Create Institute"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}