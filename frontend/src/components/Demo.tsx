"use client";
import { useState } from "react";

const testimonials = [
  { initials: "AS", name: "Amit Singh",   role: "Director, Singh IIT Academy",    text: "Our revenue grew 3x in 6 months. The platform just works.",            color: "#6366f1" },
  { initials: "PS", name: "Priya Sharma", role: "Founder, Sharma Classes",         text: "Setup took less than a day. Students love the mobile app.",             color: "#10b981" },
  { initials: "RG", name: "Rahul Gupta",  role: "CEO, Gupta Coaching Centre",      text: "Best investment for our institute. Worth every rupee.",                  color: "#f59e0b" },
];

const liveStats = [
  { label: "Active students now", val: "2,847",   color: "#818cf8" },
  { label: "Live classes today",  val: "48",      color: "#34d399" },
  { label: "Revenue today",       val: "₹84.2K",  color: "#fbbf24" },
  { label: "Platform rating",     val: "4.9 ⭐",  color: "#a78bfa" },
];

export default function Demo() {
  const [form, setForm] = useState({ name: "", phone: "", email: "", institute: "", students: "" });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const change = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async () => {
    setLoading(true);
    await new Promise(r => setTimeout(r, 1500));
    setLoading(false);
    setSubmitted(true);
  };

  const inputStyle: React.CSSProperties = {
    width: "100%", padding: "12px 16px", borderRadius: 12, border: "1px solid rgba(255,255,255,0.1)", background: "rgba(255,255,255,0.05)", color: "#e2e8f0", fontSize: 14, outline: "none", transition: "border-color 0.2s",
  };

  return (
    <section id="contact" style={{ padding: "80px 0 100px" }}>
      <div style={{ maxWidth: 1160, margin: "0 auto", padding: "0 24px" }}>

        {/* Top badges */}
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 12, marginBottom: 64 }}>
          {[{ icon: "⏱", text: "Response in 2 hours" }, { icon: "🗺", text: "Serving all India" }, { icon: "🏆", text: "500+ happy institutes" }].map((b, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 18px", borderRadius: 999, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", fontSize: 13, color: "rgba(226,232,240,0.7)" }}>
              <span style={{ fontSize: 14 }}>{b.icon}</span> {b.text}
            </div>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 60, alignItems: "start" }}>

          {/* Left */}
          <div>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "5px 14px", borderRadius: 999, background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.25)", marginBottom: 24 }}>
              <span className="pulse" style={{ width: 8, height: 8, borderRadius: "50%", background: "#10b981", display: "inline-block" }} />
              <span style={{ fontSize: 12, color: "rgba(165,180,252,0.9)", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase" }}>Free 30-min Demo</span>
            </div>

            <h2 style={{ fontSize: "clamp(28px,3.5vw,48px)", fontWeight: 800, color: "#fff", letterSpacing: "-1.5px", lineHeight: 1.1, marginBottom: 20 }}>
              See EduCore in action.<br />
              <span style={{ background: "linear-gradient(135deg,#a5b4fc,#818cf8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Live. For free.</span>
            </h2>

            <p style={{ fontSize: 16, color: "rgba(226,232,240,0.55)", lineHeight: 1.7, marginBottom: 28 }}>
              Book a personalized demo and we will show you exactly how to launch your institute platform in under 24 hours.
            </p>

            {/* Perks */}
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 36 }}>
              {["Full walkthrough of all features", "Custom setup for your institute", "Pricing recommendation for your size", "Live Q&A with our team"].map((item, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ color: "#6366f1", fontSize: 16, flexShrink: 0 }}>✓</span>
                  <span style={{ fontSize: 15, color: "rgba(226,232,240,0.65)" }}>{item}</span>
                </div>
              ))}
            </div>

            {/* Live stats */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 32 }}>
              {liveStats.map((s, i) => (
                <div key={i} style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, padding: "14px 16px" }}>
                  <div style={{ fontSize: 11, color: "rgba(226,232,240,0.4)", marginBottom: 6, lineHeight: 1.3 }}>{s.label}</div>
                  <div style={{ fontSize: 22, fontWeight: 700, color: s.color }}>{s.val}</div>
                </div>
              ))}
            </div>

            {/* Testimonials */}
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {testimonials.map((t, i) => (
                <div key={i} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 16, padding: "14px 16px", display: "flex", alignItems: "flex-start", gap: 14 }}>
                  <div style={{ width: 38, height: 38, borderRadius: "50%", background: `linear-gradient(135deg,${t.color},${t.color}88)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: "#fff", flexShrink: 0 }}>
                    {t.initials}
                  </div>
                  <div>
                    <p style={{ fontSize: 13, color: "rgba(226,232,240,0.65)", fontStyle: "italic", marginBottom: 6, lineHeight: 1.5 }}>"{t.text}"</p>
                    <p style={{ fontSize: 12, color: "rgba(226,232,240,0.35)" }}>{t.name} · {t.role}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Contact */}
            <div style={{ marginTop: 28, display: "flex", flexDirection: "column", gap: 12 }}>
              {[{ icon: "📱", text: "WhatsApp: +91 99999 99999", href: "https://wa.me/919999999999" }, { icon: "📧", text: "hello@educore.in", href: "mailto:hello@educore.in" }].map((c, i) => (
                <div key={i} onClick={() => window.open(c.href, "_blank")}
                  style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 14, color: "rgba(226,232,240,0.45)", cursor: "pointer", transition: "color 0.2s" }}
                  onMouseEnter={e => (e.currentTarget.style.color = "#e2e8f0")}
                  onMouseLeave={e => (e.currentTarget.style.color = "rgba(226,232,240,0.45)")}
                >
                  <span style={{ fontSize: 16 }}>{c.icon}</span> {c.text}
                </div>
              ))}
            </div>
          </div>

          {/* Right — Form */}
          <div style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 28, padding: 36, position: "sticky", top: 100 }}>
            {submitted ? (
              <div style={{ textAlign: "center", padding: "40px 0" }}>
                <div style={{ width: 64, height: 64, borderRadius: "50%", background: "linear-gradient(135deg,#10b981,#059669)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, margin: "0 auto 20px" }}>✓</div>
                <h3 style={{ fontSize: 24, fontWeight: 700, color: "#e2e8f0", marginBottom: 10 }}>Demo Booked!</h3>
                <p style={{ fontSize: 15, color: "rgba(226,232,240,0.5)" }}>We will call you within 2 hours.</p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                <div>
                  <h3 style={{ fontSize: 22, fontWeight: 700, color: "#e2e8f0", marginBottom: 6 }}>Book Your Free Demo</h3>
                  <p style={{ fontSize: 14, color: "rgba(226,232,240,0.45)" }}>Fill in your details — we will reach out within 2 hours.</p>
                </div>

                {[
                  { name: "name",      label: "Your Name",     placeholder: "Rajesh Kumar",          type: "text"  },
                  { name: "phone",     label: "Phone Number",  placeholder: "+91 98765 43210",        type: "tel"   },
                  { name: "email",     label: "Email Address", placeholder: "rajesh@institute.com",   type: "email" },
                  { name: "institute", label: "Institute Name", placeholder: "Kumar IIT Academy",     type: "text"  },
                ].map(f => (
                  <div key={f.name}>
                    <label style={{ fontSize: 13, color: "rgba(226,232,240,0.5)", display: "block", marginBottom: 8, fontWeight: 500 }}>{f.label}</label>
                    <input type={f.type} name={f.name} placeholder={f.placeholder}
                      value={form[f.name as keyof typeof form]} onChange={change}
                      style={inputStyle}
                      onFocus={e => (e.currentTarget.style.borderColor = "rgba(99,102,241,0.6)")}
                      onBlur={e => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)")}
                    />
                  </div>
                ))}

                <div>
                  <label style={{ fontSize: 13, color: "rgba(226,232,240,0.5)", display: "block", marginBottom: 8, fontWeight: 500 }}>Number of Students</label>
                  <select name="students" value={form.students} onChange={change}
                    style={{ ...inputStyle, background: "#0d1220" }}>
                    <option value="">Select range</option>
                    <option value="0-100">0 – 100 students</option>
                    <option value="100-500">100 – 500 students</option>
                    <option value="500-2000">500 – 2,000 students</option>
                    <option value="2000+">2,000+ students</option>
                  </select>
                </div>

                <button onClick={submit}
                  disabled={loading || !form.name || !form.phone}
                  style={{ width: "100%", padding: "15px 0", borderRadius: 12, border: "none", background: loading || !form.name || !form.phone ? "rgba(99,102,241,0.4)" : "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", fontSize: 15, fontWeight: 700, cursor: loading || !form.name || !form.phone ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, transition: "all 0.2s" }}
                >
                  {loading ? (
                    <span style={{ width: 20, height: 20, border: "2px solid rgba(255,255,255,0.3)", borderTop: "2px solid #fff", borderRadius: "50%", display: "inline-block", animation: "spin 0.8s linear infinite" }} />
                  ) : <>Book Free Demo →</>}
                </button>
                <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>

                <p style={{ textAlign: "center", fontSize: 12, color: "rgba(226,232,240,0.25)" }}>No credit card. No commitment. Just a conversation.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}