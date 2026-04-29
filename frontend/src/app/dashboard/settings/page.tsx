"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { getUser } from "@/lib/auth";

const INDIAN_STATES = [
  "Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Goa","Gujarat",
  "Haryana","Himachal Pradesh","Jharkhand","Karnataka","Kerala","Madhya Pradesh",
  "Maharashtra","Manipur","Meghalaya","Mizoram","Nagaland","Odisha","Punjab",
  "Rajasthan","Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh",
  "Uttarakhand","West Bengal","Delhi","Jammu & Kashmir",
];

const ALL_SUBJECTS = [
  "JEE/NEET","Class 10","Class 12","Banking","SSC","UPSC","Programming",
  "Mathematics","Physics","Chemistry","Biology","English","Hindi",
];

export default function SettingsPage() {
  const user = getUser();
  const [institute, setInstitute] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    name: "", description: "", city: "", state: "", phone: "",
    website: "", established_year: "", primary_color: "#6366f1",
    logo_url: "", banner_url: "", subjects: [] as string[],
  });

  useEffect(() => {
    api.get("/api/institutes").then(r => {
      const inst = r.data.institutes?.[0];
      if (inst) {
        setInstitute(inst);
        setForm({
          name:             inst.name             || "",
          description:      inst.description      || "",
          city:             inst.city             || "",
          state:            inst.state            || "",
          phone:            inst.phone            || "",
          website:          inst.website          || "",
          established_year: inst.established_year || "",
          primary_color:    inst.primary_color    || "#6366f1",
          logo_url:         inst.logo_url         || "",
          banner_url:       inst.banner_url       || "",
          subjects:         inst.subjects         || [],
        });
      }
    }).catch(console.error);
  }, []);

  const toggleSubject = (s: string) => {
    setForm(f => ({
      ...f,
      subjects: f.subjects.includes(s)
        ? f.subjects.filter(x => x !== s)
        : [...f.subjects, s],
    }));
  };

  const save = async () => {
    if (!institute) return;
    setSaving(true);
    try {
      await api.patch(`/api/institutes/${institute.id}/profile`, form);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err: any) {
      alert(err.response?.data?.error || "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const inp: React.CSSProperties = {
    width: "100%", padding: "11px 14px", borderRadius: 12,
    border: "1px solid #e2e8f0", background: "#f8fafc",
    color: "#1e293b", fontSize: 14, outline: "none",
    fontFamily: "Inter, sans-serif", transition: "border-color 0.2s",
  };

  return (
    <div style={{ maxWidth: 760, margin: "0 auto" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 32 }}>
        <div>
          <h2 style={{ fontSize: 26, fontWeight: 800, color: "#1e293b" }}>Institute Settings</h2>
          <p style={{ fontSize: 14, color: "#64748b", marginTop: 4 }}>
            Update your public profile — visible to students on the marketplace
          </p>
        </div>
        {saved && (
          <div style={{ background: "#ecfdf5", border: "1px solid #a7f3d0", color: "#10b981", padding: "8px 16px", borderRadius: 10, fontSize: 14, fontWeight: 600 }}>
            ✓ Saved!
          </div>
        )}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>

        {/* Basic Info */}
        <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 20, padding: 28, boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
          <h3 style={{ fontSize: 17, fontWeight: 700, color: "#1e293b", marginBottom: 20 }}>Basic Information</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            {[
              { label: "Institute Name *", field: "name",    placeholder: "Kumar IIT Academy" },
              { label: "Description",      field: "description", placeholder: "Tell students about your institute, teaching style, achievements...", textarea: true },
              { label: "Phone Number",     field: "phone",   placeholder: "+91 98765 43210" },
              { label: "Website",          field: "website", placeholder: "https://yourwebsite.com" },
              { label: "Logo URL",         field: "logo_url", placeholder: "https://your-logo.com/logo.png" },
              { label: "Banner URL",       field: "banner_url", placeholder: "https://your-image.com/banner.jpg" },
            ].map(f => (
              <div key={f.field}>
                <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 8 }}>{f.label}</label>
                {f.textarea ? (
                  <textarea value={form[f.field as keyof typeof form] as string}
                    onChange={e => setForm(prev => ({ ...prev, [f.field]: e.target.value }))}
                    placeholder={f.placeholder} rows={3}
                    style={{ ...inp, resize: "vertical" }}
                    onFocus={e => (e.currentTarget.style.borderColor = "#6366f1")}
                    onBlur={e => (e.currentTarget.style.borderColor = "#e2e8f0")}
                  />
                ) : (
                  <input value={form[f.field as keyof typeof form] as string}
                    onChange={e => setForm(prev => ({ ...prev, [f.field]: e.target.value }))}
                    placeholder={f.placeholder}
                    style={inp}
                    onFocus={e => (e.currentTarget.style.borderColor = "#6366f1")}
                    onBlur={e => (e.currentTarget.style.borderColor = "#e2e8f0")}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Location */}
        <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 20, padding: 28, boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
          <h3 style={{ fontSize: 17, fontWeight: 700, color: "#1e293b", marginBottom: 20 }}>📍 Location</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 8 }}>State</label>
              <select value={form.state} onChange={e => setForm(f => ({ ...f, state: e.target.value }))}
                style={{ ...inp, background: "#fff" }}>
                <option value="">Select State</option>
                {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 8 }}>City</label>
              <input value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))}
                placeholder="e.g. Patna" style={inp}
                onFocus={e => (e.currentTarget.style.borderColor = "#6366f1")}
                onBlur={e => (e.currentTarget.style.borderColor = "#e2e8f0")}
              />
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 8 }}>Established Year</label>
              <input type="number" value={form.established_year}
                onChange={e => setForm(f => ({ ...f, established_year: e.target.value }))}
                placeholder="e.g. 2015" style={inp}
                onFocus={e => (e.currentTarget.style.borderColor = "#6366f1")}
                onBlur={e => (e.currentTarget.style.borderColor = "#e2e8f0")}
              />
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 8 }}>Brand Color</label>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <input type="color" value={form.primary_color}
                  onChange={e => setForm(f => ({ ...f, primary_color: e.target.value }))}
                  style={{ width: 44, height: 44, borderRadius: 10, border: "1px solid #e2e8f0", background: "transparent", cursor: "pointer", padding: 4 }}
                />
                <span style={{ fontSize: 14, color: "#1e293b", fontFamily: "monospace" }}>{form.primary_color}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Subjects */}
        <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 20, padding: 28, boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
          <h3 style={{ fontSize: 17, fontWeight: 700, color: "#1e293b", marginBottom: 6 }}>📚 Subjects Offered</h3>
          <p style={{ fontSize: 13, color: "#94a3b8", marginBottom: 20 }}>Select all subjects your institute teaches — students use these to filter</p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {ALL_SUBJECTS.map(s => {
              const selected = form.subjects.includes(s);
              return (
                <button key={s} onClick={() => toggleSubject(s)}
                  style={{ padding: "8px 16px", borderRadius: 999, border: `2px solid ${selected ? "#6366f1" : "#e2e8f0"}`, background: selected ? "#eef2ff" : "#f8fafc", color: selected ? "#6366f1" : "#64748b", fontSize: 13, fontWeight: 600, cursor: "pointer", transition: "all 0.15s" }}>
                  {selected ? "✓ " : ""}{s}
                </button>
              );
            })}
          </div>
        </div>

        {/* Public URL preview */}
        {institute && (
          <div style={{ background: "#eef2ff", border: "1px solid #c7d2fe", borderRadius: 16, padding: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#3730a3", marginBottom: 6 }}>🌐 Your Public Institute Page</div>
            <div style={{ fontSize: 14, color: "#4338ca", fontFamily: "monospace" }}>
              /explore/institute/{institute.slug}
            </div>
            <button
              onClick={() => window.open(`/explore/institute/${institute.slug}`, "_blank")}
              style={{ marginTop: 10, fontSize: 13, color: "#6366f1", background: "none", border: "none", cursor: "pointer", fontWeight: 600, textDecoration: "underline", padding: 0 }}>
              Preview public page →
            </button>
          </div>
        )}

        {/* Save */}
        <button onClick={save} disabled={saving}
          style={{ width: "100%", padding: "15px 0", borderRadius: 14, border: "none", background: saving ? "rgba(99,102,241,0.5)" : "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", fontSize: 16, fontWeight: 800, cursor: saving ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
          {saving ? (
            <span style={{ width: 20, height: 20, border: "2px solid rgba(255,255,255,0.3)", borderTop: "2px solid #fff", borderRadius: "50%", display: "inline-block", animation: "spin 0.8s linear infinite" }} />
          ) : "💾 Save Institute Profile"}
          <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </button>
      </div>
    </div>
  );
}