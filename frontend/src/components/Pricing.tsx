"use client";
import { useState } from "react";

const plans = [
  { name: "Starter",    tag: "Try risk-free",           mo: 0,    yr: 0,    grad: "linear-gradient(135deg,#64748b,#475569)", popular: false, cta: "Get Started Free", features: ["1 Institute","Up to 50 students","5 courses","Basic analytics","Razorpay payments","Email support"], roi: "" },
  { name: "Growth",     tag: "For growing institutes",  mo: 999,  yr: 799,  grad: "linear-gradient(135deg,#6366f1,#8b5cf6)", popular: true,  cta: "Start Free Trial",  features: ["1 Institute","Up to 500 students","Unlimited courses","Live classes (50 concurrent)","Test series engine","Advanced analytics","Custom branding","Priority support"], roi: "Recover cost with just 2 student enrollments" },
  { name: "Scale",      tag: "For serious brands",      mo: 2999, yr: 2399, grad: "linear-gradient(135deg,#f59e0b,#d97706)", popular: false, cta: "Get Scale Plan",    features: ["3 Institutes","Unlimited students","Unlimited courses","Live classes (500 concurrent)","Flutter mobile app","Custom domain","White-label everything","API access","Dedicated support"], roi: "Best for institutes with 500+ students" },
  { name: "Enterprise", tag: "For large institutions",  mo: null, yr: null, grad: "linear-gradient(135deg,#10b981,#059669)", popular: false, cta: "Contact Sales",     features: ["Unlimited institutes","Unlimited everything","Dedicated infrastructure","Custom integrations","SLA guarantee","On-premise option","Tally/ERP sync","24/7 dedicated support"], roi: "Custom pricing for your scale" },
];

export default function Pricing() {
  const [yr, setYr] = useState(false);
  const go = () => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });

  return (
    <section id="pricing" style={{ padding: "80px 0 100px" }}>
      <div style={{ maxWidth: 1160, margin: "0 auto", padding: "0 24px" }}>

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 56 }}>
          <div style={{ display: "inline-block", padding: "5px 14px", borderRadius: 999, background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.25)", marginBottom: 20 }}>
            <span style={{ fontSize: 12, color: "rgba(251,191,36,0.9)", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase" }}>⭐ Simple Pricing</span>
          </div>
          <h2 style={{ fontSize: "clamp(32px,4vw,52px)", fontWeight: 800, color: "#fff", letterSpacing: "-1.5px", marginBottom: 16, lineHeight: 1.1 }}>
            Start free.{" "}
            <span style={{ background: "linear-gradient(135deg,#a5b4fc,#818cf8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Scale as you grow.</span>
          </h2>
          <p style={{ fontSize: 17, color: "rgba(226,232,240,0.55)", maxWidth: 440, margin: "0 auto 32px", lineHeight: 1.6 }}>
            No hidden fees. Cancel anytime. All plans include Razorpay integration.
          </p>

          {/* Toggle */}
          <div style={{ display: "inline-flex", alignItems: "center", gap: 16, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 999, padding: "10px 24px" }}>
            <button onClick={() => setYr(false)} style={{ background: "none", border: "none", fontSize: 14, fontWeight: 600, color: !yr ? "#e2e8f0" : "rgba(226,232,240,0.4)", cursor: "pointer", transition: "color 0.2s" }}>Monthly</button>
            <div onClick={() => setYr(!yr)} style={{ width: 44, height: 24, borderRadius: 12, background: yr ? "#6366f1" : "rgba(255,255,255,0.15)", cursor: "pointer", position: "relative", transition: "background 0.3s", flexShrink: 0 }}>
              <div style={{ position: "absolute", top: 4, left: yr ? 24 : 4, width: 16, height: 16, borderRadius: "50%", background: "#fff", transition: "left 0.3s" }} />
            </div>
            <button onClick={() => setYr(true)} style={{ background: "none", border: "none", fontSize: 14, fontWeight: 600, color: yr ? "#e2e8f0" : "rgba(226,232,240,0.4)", cursor: "pointer", transition: "color 0.2s" }}>
              Yearly <span style={{ color: "#34d399", fontWeight: 700 }}>-20%</span>
            </button>
          </div>
        </div>

        {/* Cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 20 }}>
          {plans.map((p, i) => (
            <div key={i} style={{ background: "rgba(255,255,255,0.03)", border: `1px solid ${p.popular ? "rgba(99,102,241,0.5)" : "rgba(255,255,255,0.08)"}`, borderRadius: 24, padding: 28, display: "flex", flexDirection: "column", position: "relative", boxShadow: p.popular ? "0 0 40px rgba(99,102,241,0.15)" : "none", transition: "transform 0.2s, box-shadow 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 20px 50px rgba(0,0,0,0.4)"; }}
              onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = p.popular ? "0 0 40px rgba(99,102,241,0.15)" : "none"; }}
            >
              {p.popular && (
                <div style={{ position: "absolute", top: -14, left: "50%", transform: "translateX(-50%)", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", fontSize: 12, fontWeight: 700, padding: "5px 16px", borderRadius: 999, whiteSpace: "nowrap" }}>
                  ⚡ Most Popular
                </div>
              )}

              <div style={{ width: 44, height: 44, borderRadius: 14, background: p.grad, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, marginBottom: 16, fontWeight: 700, color: "#fff" }}>
                {p.name[0]}
              </div>

              <div style={{ fontSize: 20, fontWeight: 700, color: "#e2e8f0", marginBottom: 4 }}>{p.name}</div>
              <div style={{ fontSize: 13, color: "rgba(226,232,240,0.4)", marginBottom: 20 }}>{p.tag}</div>

              <div style={{ marginBottom: 20, minHeight: 64 }}>
                {p.mo === null ? (
                  <div style={{ fontSize: 36, fontWeight: 800, color: "#e2e8f0", letterSpacing: "-1px" }}>Custom</div>
                ) : p.mo === 0 ? (
                  <div style={{ fontSize: 36, fontWeight: 800, color: "#e2e8f0", letterSpacing: "-1px" }}>Free forever</div>
                ) : (
                  <>
                    <div style={{ display: "flex", alignItems: "flex-end", gap: 4 }}>
                      <span style={{ fontSize: 20, color: "rgba(226,232,240,0.4)", marginBottom: 6 }}>₹</span>
                      <span style={{ fontSize: 42, fontWeight: 800, color: "#e2e8f0", lineHeight: 1, letterSpacing: "-2px" }}>{yr ? p.yr : p.mo}</span>
                      <span style={{ fontSize: 14, color: "rgba(226,232,240,0.4)", marginBottom: 6 }}>/mo</span>
                    </div>
                    {yr && p.mo > 0 && <div style={{ fontSize: 12, color: "#34d399", fontWeight: 600, marginTop: 4 }}>Save ₹{((p.mo - (p.yr ?? 0)) * 12).toLocaleString()}/year</div>}
                  </>
                )}
                {p.roi && <div style={{ fontSize: 12, color: "rgba(165,180,252,0.8)", marginTop: 6, fontWeight: 500 }}>↗ {p.roi}</div>}
              </div>

              <ul style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10, marginBottom: 24, listStyle: "none" }}>
                {p.features.map((f, j) => (
                  <li key={j} style={{ display: "flex", alignItems: "flex-start", gap: 10, fontSize: 14, color: "rgba(226,232,240,0.65)", lineHeight: 1.4 }}>
                    <span style={{ color: "#34d399", flexShrink: 0, marginTop: 1 }}>✓</span>
                    {f}
                  </li>
                ))}
              </ul>

              <button onClick={go}
                style={{ width: "100%", padding: "13px 0", borderRadius: 12, fontSize: 14, fontWeight: 700, cursor: "pointer", transition: "all 0.2s", ...(p.popular ? { background: "linear-gradient(135deg,#6366f1,#8b5cf6)", border: "none", color: "#fff" } : { background: "transparent", border: "1px solid rgba(255,255,255,0.15)", color: "#e2e8f0" }) }}
                onMouseEnter={e => { if (!p.popular) e.currentTarget.style.background = "rgba(255,255,255,0.06)"; else { e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.boxShadow = "0 8px 25px rgba(99,102,241,0.4)"; } }}
                onMouseLeave={e => { if (!p.popular) e.currentTarget.style.background = "transparent"; else { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none"; } }}
              >{p.cta} →</button>
            </div>
          ))}
        </div>

        <p style={{ textAlign: "center", marginTop: 32, fontSize: 13, color: "rgba(226,232,240,0.3)" }}>
          All plans include SSL, 99.9% uptime SLA, and Razorpay payment processing.
        </p>
      </div>
    </section>
  );
}