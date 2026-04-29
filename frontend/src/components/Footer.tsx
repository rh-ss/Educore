"use client";
const cols = {
  Product:  ["Features", "Pricing", "Changelog", "Roadmap"],
  Company:  ["About", "Blog", "Careers", "Press"],
  Support:  ["Documentation", "Help Center", "Contact", "Status"],
  Legal:    ["Privacy Policy", "Terms of Service", "Refund Policy", "GDPR"],
};

export default function Footer() {
  return (
    <footer style={{ borderTop: "1px solid rgba(255,255,255,0.07)", paddingTop: 64, paddingBottom: 40 }}>
      <div style={{ maxWidth: 1160, margin: "0 auto", padding: "0 24px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr", gap: 40, marginBottom: 48 }}>

          {/* Brand */}
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="white"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
              </div>
              <span style={{ fontWeight: 700, fontSize: 20, color: "#fff" }}>Edu<span style={{ background: "linear-gradient(135deg,#818cf8,#6366f1)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Core</span></span>
            </div>
            <p style={{ fontSize: 14, color: "rgba(226,232,240,0.35)", lineHeight: 1.7, maxWidth: 240, marginBottom: 20 }}>
              The platform that powers India's next generation of coaching institutes.
            </p>
            <div style={{ display: "flex", gap: 10 }}>
              {["TW", "YT", "IG", "IN"].map(s => (
                <button key={s} style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(226,232,240,0.45)", fontSize: 11, fontWeight: 700, cursor: "pointer", transition: "all 0.2s" }}
                  onMouseEnter={e => { e.currentTarget.style.background = "rgba(99,102,241,0.15)"; e.currentTarget.style.borderColor = "rgba(99,102,241,0.4)"; e.currentTarget.style.color = "#e2e8f0"; }}
                  onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.05)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)"; e.currentTarget.style.color = "rgba(226,232,240,0.45)"; }}
                >{s}</button>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(cols).map(([cat, items]) => (
            <div key={cat}>
              <h4 style={{ fontSize: 13, fontWeight: 700, color: "#e2e8f0", marginBottom: 16, letterSpacing: "0.03em" }}>{cat}</h4>
              <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 10 }}>
                {items.map(item => (
                  <li key={item}>
                    <span style={{ fontSize: 13, color: "rgba(226,232,240,0.35)", cursor: "pointer", transition: "color 0.2s" }}
                      onMouseEnter={e => (e.currentTarget.style.color = "rgba(226,232,240,0.7)")}
                      onMouseLeave={e => (e.currentTarget.style.color = "rgba(226,232,240,0.35)")}
                    >{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div style={{ borderTop: "1px solid rgba(255,255,255,0.07)", paddingTop: 24, display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
          <p style={{ fontSize: 13, color: "rgba(226,232,240,0.25)" }}>© 2026 EduCore. Made with ❤️ in India.</p>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <span style={{ fontSize: 13, color: "rgba(226,232,240,0.25)" }}>🇮🇳 India</span>
            <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "rgba(226,232,240,0.25)" }}>
              <span className="pulse" style={{ width: 7, height: 7, borderRadius: "50%", background: "#10b981", display: "inline-block" }} />
              All systems operational
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}