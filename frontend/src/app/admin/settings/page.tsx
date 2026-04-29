"use client";
import { useState } from "react";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState({
    platformName: "EduCore",
    platformFee: "5",
    maxStudentsPerInstitute: "10000",
    allowPublicRegistration: true,
    maintenanceMode: false,
    supportEmail: "support@educore.in",
  });
  const [saved, setSaved] = useState(false);

  const save = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const row = (label: string, desc: string, children: React.ReactNode) => (
    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", padding: "20px 0", borderBottom: "1px solid rgba(255,255,255,0.06)", gap: 24 }}>
      <div>
        <div style={{ fontSize: 15, fontWeight: 600, color: "#e2e8f0", marginBottom: 4 }}>{label}</div>
        <div style={{ fontSize: 13, color: "rgba(226,232,240,0.4)" }}>{desc}</div>
      </div>
      <div style={{ flexShrink: 0 }}>{children}</div>
    </div>
  );

  const inp: React.CSSProperties = { padding: "10px 14px", borderRadius: 10, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.06)", color: "#e2e8f0", fontSize: 14, outline: "none", minWidth: 200 };

  const toggle = (key: keyof typeof settings) => (
    <div onClick={() => setSettings(s => ({ ...s, [key]: !s[key as keyof typeof settings] }))}
      style={{ width: 48, height: 26, borderRadius: 13, background: settings[key] ? "#6366f1" : "rgba(255,255,255,0.15)", cursor: "pointer", position: "relative", transition: "background 0.2s" }}>
      <div style={{ width: 20, height: 20, borderRadius: "50%", background: "#fff", position: "absolute", top: 3, left: settings[key] ? 25 : 3, transition: "left 0.2s", boxShadow: "0 2px 4px rgba(0,0,0,0.3)" }} />
    </div>
  );

  return (
    <div style={{ maxWidth: 720 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 32 }}>
        <div>
          <h2 style={{ fontSize: 26, fontWeight: 800, color: "#e2e8f0" }}>Platform Settings</h2>
          <p style={{ fontSize: 14, color: "rgba(226,232,240,0.45)", marginTop: 4 }}>Configure global platform settings</p>
        </div>
        {saved && <div style={{ background: "rgba(16,185,129,0.15)", border: "1px solid rgba(16,185,129,0.3)", color: "#34d399", padding: "8px 16px", borderRadius: 10, fontSize: 14, fontWeight: 600 }}>✓ Saved!</div>}
      </div>

      {[
        { title: "General", items: [
          { label: "Platform Name", desc: "Name shown across the platform", node: <input value={settings.platformName} onChange={e => setSettings(s => ({ ...s, platformName: e.target.value }))} style={inp} /> },
          { label: "Support Email", desc: "Email for support queries", node: <input value={settings.supportEmail} onChange={e => setSettings(s => ({ ...s, supportEmail: e.target.value }))} style={inp} /> },
        ]},
        { title: "Business", items: [
          { label: "Platform Fee (%)", desc: "Percentage cut from each payment", node: <input type="number" value={settings.platformFee} onChange={e => setSettings(s => ({ ...s, platformFee: e.target.value }))} style={{ ...inp, minWidth: 100 }} /> },
          { label: "Max Students per Institute", desc: "Default cap for new institutes", node: <input type="number" value={settings.maxStudentsPerInstitute} onChange={e => setSettings(s => ({ ...s, maxStudentsPerInstitute: e.target.value }))} style={{ ...inp, minWidth: 140 }} /> },
        ]},
        { title: "Access", items: [
          { label: "Public Registration", desc: "Allow anyone to register as student", node: toggle("allowPublicRegistration") },
          { label: "Maintenance Mode", desc: "Show maintenance page to all users", node: toggle("maintenanceMode") },
        ]},
      ].map(section => (
        <div key={section.title} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 20, padding: "4px 28px 8px", marginBottom: 20 }}>
          <h3 style={{ fontSize: 13, fontWeight: 700, color: "rgba(226,232,240,0.4)", textTransform: "uppercase", letterSpacing: "0.06em", paddingTop: 20, marginBottom: 4 }}>{section.title}</h3>
          {section.items.map(item => <div key={item.label}>{row(item.label, item.desc, item.node)}</div>)}
        </div>
      ))}

      <button onClick={save} style={{ width: "100%", padding: "14px 0", borderRadius: 14, border: "none", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", fontSize: 15, fontWeight: 800, cursor: "pointer", marginTop: 8 }}>
        💾 Save Settings
      </button>
    </div>
  );
}