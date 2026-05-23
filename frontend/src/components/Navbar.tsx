"use client";
import { useState, useEffect } from "react";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  const go = (id: string) => {
    setOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const navStyle: React.CSSProperties = {
    position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
    padding: scrolled ? "12px 0" : "20px 0",
    background: scrolled ? "rgba(5,8,22,0.92)" : "transparent",
    backdropFilter: scrolled ? "blur(20px)" : "none",
    borderBottom: scrolled ? "1px solid rgba(255,255,255,0.08)" : "none",
    transition: "all 0.3s ease",
  };

  const links = ["Features", "How it Works", "Pricing", "Contact"];

  return (
    <nav style={navStyle}>
      <div style={{ maxWidth: 1160, margin: "0 auto", padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        {/* Logo */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }} onClick={() => go("top")}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 20px rgba(99,102,241,0.4)" }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="white"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
          </div>
          <span style={{ fontWeight: 700, fontSize: 20, color: "#fff" }}>Edu<span style={{ background: "linear-gradient(135deg,#818cf8,#6366f1)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Core</span></span>
        </div>

        {/* Desktop links */}
        <div style={{ display: "flex", alignItems: "center", gap: 32 }} className="hidden md:flex">
          {links.map(l => (
            <button key={l} onClick={() => go(l.toLowerCase().replace(" ", "-"))}
              style={{ background: "none", border: "none", color: "rgba(226,232,240,0.65)", fontSize: 14, fontWeight: 500, cursor: "pointer", transition: "color 0.2s" }}
              onMouseEnter={e => (e.currentTarget.style.color = "#e2e8f0")}
              onMouseLeave={e => (e.currentTarget.style.color = "rgba(226,232,240,0.65)")}
            >{l}</button>
          ))}
        </div>

        {/* CTA */}
        <div style={{ display: "flex", alignItems: "center", gap: 12 }} className="hidden md:flex">
          <button
            onClick={() => window.location.href = "/login"}
            style={{ background: "none", border: "1px solid rgba(255,255,255,0.15)", color: "#e2e8f0", padding: "9px 20px", borderRadius: 10, fontSize: 14, fontWeight: 500, cursor: "pointer" }}
            onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,255,255,0.06)")}
            onMouseLeave={e => (e.currentTarget.style.background = "none")}
          >Login</button>
          <button
            onClick={() => window.location.href = "/explore"}
            style={{ background: "transparent", border: "1px solid rgba(255,255,255,0.3)", color: "#fff", padding: "10px 20px", borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: "pointer" }}
            onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,255,255,0.1)")}
            onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
          >
            Explore Institutes
          </button>
          <button
            onClick={() => go("demo")}
            className="btn-p text-sm px-5 py-2.5"
          >
            Book Demo
          </button>
        </div>

        {/* Mobile menu button */}
        <button className="md:hidden" onClick={() => setOpen(!open)}
          style={{ background: "none", border: "none", color: "#e2e8f0", cursor: "pointer" }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {open ? <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></> : <><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></>}
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div style={{ background: "rgba(5,8,22,0.97)", padding: "20px 24px 32px", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
          {links.map(l => (
            <button key={l} onClick={() => go(l.toLowerCase().replace(" ", "-"))}
              style={{ display: "block", width: "100%", textAlign: "left", background: "none", border: "none", color: "#e2e8f0", fontSize: 18, fontWeight: 600, padding: "14px 0", cursor: "pointer", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
              {l}
            </button>
          ))}
          <button onClick={() => go("contact")} style={{ marginTop: 20, width: "100%", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", border: "none", color: "#fff", padding: "14px", borderRadius: 10, fontSize: 16, fontWeight: 600, cursor: "pointer" }}>
            Book Demo →
          </button>
        </div>
      )}
    </nav>
  );
}