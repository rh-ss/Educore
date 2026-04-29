"use client";
import { useEffect, useRef } from "react";

const floatCards = [
  { icon: "👥", label: "Active Students", value: "2,847",   bg: "linear-gradient(135deg,#6366f1,#8b5cf6)", pos: { top: "20%", left: "2%" },  cls: "float1" },
  { icon: "₹",  label: "Revenue Today",  value: "₹84,200",  bg: "linear-gradient(135deg,#10b981,#059669)", pos: { top: "14%", right: "2%" }, cls: "float2" },
  { icon: "📹", label: "Live Right Now", value: "12 Classes", bg: "linear-gradient(135deg,#f43f5e,#e11d48)", pos: { bottom: "30%", left: "2%" }, cls: "float3" },
  { icon: "⭐", label: "Avg Rating",     value: "4.9 / 5.0", bg: "linear-gradient(135deg,#f59e0b,#d97706)", pos: { bottom: "24%", right: "2%" }, cls: "float4" },
];

export default function Hero() {
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const cards = heroRef.current?.querySelectorAll<HTMLElement>(".float-card");
    const onMove = (e: MouseEvent) => {
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;
      const dx = (e.clientX - cx) / cx;
      const dy = (e.clientY - cy) / cy;
      cards?.forEach((card, i) => {
        const d = (i + 1) * 6;
        card.style.transform = `translate(${dx * d}px, ${dy * d}px)`;
      });
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <section ref={heroRef} id="top" style={{ position: "relative", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", paddingTop: 100 }}>

      {/* Background orbs */}
      <div style={{ position: "absolute", top: "20%", left: "15%", width: 600, height: 600, borderRadius: "50%", background: "radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", bottom: "20%", right: "15%", width: 400, height: 400, borderRadius: "50%", background: "radial-gradient(circle, rgba(139,92,246,0.1) 0%, transparent 70%)", pointerEvents: "none" }} />

      {/* Floating stat cards — desktop only */}
      {floatCards.map((c, i) => (
        <div key={i} className={`float-card ${c.cls}`}
          style={{ position: "absolute", ...c.pos, zIndex: 20, display: "none", alignItems: "center", gap: 12, padding: "12px 16px", borderRadius: 16, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", backdropFilter: "blur(20px)", minWidth: 160, transition: "transform 0.8s cubic-bezier(0.25,0.46,0.45,0.94)" }}
          onMouseEnter={e => (e.currentTarget.style.cssText += ";box-shadow:0 20px 40px rgba(0,0,0,0.4)")}
          onMouseLeave={e => (e.currentTarget.style.boxShadow = "none")}
        >
          <style>{`@media(min-width:1024px){.float-card{display:flex!important}}`}</style>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: c.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>{c.icon}</div>
          <div>
            <div style={{ fontSize: 11, color: "rgba(226,232,240,0.5)", marginBottom: 2 }}>{c.label}</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#e2e8f0" }}>{c.value}</div>
          </div>
        </div>
      ))}

      {/* Main content */}
      <div style={{ maxWidth: 800, margin: "0 auto", padding: "0 24px", textAlign: "center", position: "relative", zIndex: 10 }}>

        {/* Badge */}
        <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 16px", borderRadius: 999, background: "rgba(99,102,241,0.12)", border: "1px solid rgba(99,102,241,0.3)", marginBottom: 32 }}>
          <span className="pulse" style={{ width: 8, height: 8, borderRadius: "50%", background: "#10b981", display: "inline-block" }} />
          <span style={{ fontSize: 13, color: "rgba(226,232,240,0.7)", fontWeight: 500 }}>Trusted by 500+ coaching institutes across India</span>
        </div>

        {/* Headline */}
        <h1 style={{ fontSize: "clamp(40px,7vw,84px)", fontWeight: 800, lineHeight: 1.05, letterSpacing: "-2px", marginBottom: 24, color: "#fff" }}>
          Launch your own<br />
          <span style={{ background: "linear-gradient(135deg,#c7d2fe,#a5b4fc,#818cf8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
            coaching app
          </span>
          <br />
          <span style={{ fontSize: "clamp(22px,3.5vw,44px)", fontWeight: 600, color: "rgba(226,232,240,0.6)", letterSpacing: "-1px" }}>
            in 24 hours — without coding
          </span>
        </h1>

        {/* Subtext */}
        <p style={{ fontSize: "clamp(15px,1.5vw,18px)", color: "rgba(226,232,240,0.6)", lineHeight: 1.7, maxWidth: 600, margin: "0 auto 40px" }}>
          Give your institute a branded platform like Physics Wallah — with video courses, live classes, test series, and Razorpay payments.{" "}
          <strong style={{ color: "#e2e8f0" }}>Start earning from your knowledge today.</strong>
        </p>

        {/* CTAs */}
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: 16, marginBottom: 56 }}>
          <button onClick={() => scrollTo("contact")}
            style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", border: "none", color: "#fff", padding: "15px 32px", borderRadius: 12, fontSize: 15, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: 8, transition: "all 0.2s" }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 12px 35px rgba(99,102,241,0.5)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none"; }}
          >
            Start Free — No Credit Card
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
          </button>
          <button
            style={{ background: "transparent", border: "1px solid rgba(255,255,255,0.18)", color: "#e2e8f0", padding: "14px 32px", borderRadius: 12, fontSize: 15, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 8, transition: "all 0.2s" }}
            onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,255,255,0.06)")}
            onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="white"><path d="M5 3l14 9-14 9V3z"/></svg>
            Watch 2-min Demo
          </button>
        </div>

        {/* Social proof */}
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 13, color: "rgba(226,232,240,0.4)" }}>
          {[
            { icon: "📚", text: "10,000+ courses created" },
            { icon: "👥", text: "2L+ students learning" },
            { icon: "📈", text: "₹10Cr+ revenue processed" },
          ].map((item, i) => (
            <span key={i} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontSize: 14 }}>{item.icon}</span>
              {item.text}
              {i < 2 && <span style={{ marginLeft: 8, opacity: 0.4 }}>·</span>}
            </span>
          ))}
        </div>
      </div>

      {/* Bottom fade */}
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 120, background: "linear-gradient(to top, #050816, transparent)", pointerEvents: "none" }} />

      {/* Scroll hint */}
      <div style={{ position: "absolute", bottom: 24, left: "50%", transform: "translateX(-50%)", textAlign: "center" }}>
        <div style={{ fontSize: 12, color: "rgba(226,232,240,0.3)", marginBottom: 6 }}>Scroll to explore</div>
        <div style={{ width: 1, height: 32, background: "linear-gradient(to bottom, rgba(226,232,240,0.3), transparent)", margin: "0 auto" }} />
      </div>
    </section>
  );
}