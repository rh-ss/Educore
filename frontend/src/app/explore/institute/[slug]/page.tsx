"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { getUser } from "@/lib/auth";

export default function InstitutePublicPage({ params }: { params: { slug: string } }) {
  const router = useRouter();
  const [data,    setData]    = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"courses"|"teachers"|"about">("courses");
  const user = getUser();

  useEffect(() => {
    api.get(`/api/marketplace/institutes/${params.slug}`)
      .then(r => setData(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [params.slug]);

  if (loading) return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 40, height: 40, border: "3px solid #e0e7ff", borderTop: "3px solid #6366f1", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  if (!data) return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ textAlign: "center" }}>
        <div style={{ fontSize: 56, marginBottom: 16 }}>😕</div>
        <h3 style={{ fontSize: 20, fontWeight: 700, color: "#1e293b" }}>Institute not found</h3>
        <button onClick={() => router.push("/explore")} style={{ marginTop: 16, background: "#6366f1", border: "none", color: "#fff", padding: "10px 24px", borderRadius: 10, cursor: "pointer", fontWeight: 700 }}>
          ← Back to Explore
        </button>
      </div>
    </div>
  );

  const { institute, teachers, studentCount } = data;

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", fontFamily: "Inter, sans-serif" }}>

      {/* Top nav */}
      <div style={{ background: "#fff", borderBottom: "1px solid #e2e8f0", padding: "12px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 50 }}>
        <button onClick={() => router.push("/explore")} style={{ background: "none", border: "none", color: "#6366f1", fontSize: 14, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
          ← Back to Explore
        </button>
        <div style={{ display: "flex", gap: 12 }}>
          {user ? (
            <button onClick={() => router.push(user.role === "student" ? "/learn" : "/dashboard")}
              style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", border: "none", color: "#fff", padding: "9px 20px", borderRadius: 10, fontSize: 14, fontWeight: 700, cursor: "pointer" }}>
              Go to Dashboard →
            </button>
          ) : (
            <>
              <button onClick={() => router.push("/login")} style={{ background: "transparent", border: "1px solid #e2e8f0", color: "#64748b", padding: "9px 20px", borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: "pointer" }}>Login</button>
              <button onClick={() => router.push("/login")} style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", border: "none", color: "#fff", padding: "9px 20px", borderRadius: 10, fontSize: 14, fontWeight: 700, cursor: "pointer" }}>Join Free</button>
            </>
          )}
        </div>
      </div>

      {/* Banner */}
      <div style={{ height: 220, background: institute.banner_url ? `url(${institute.banner_url}) center/cover` : `linear-gradient(135deg, ${institute.primary_color || "#6366f1"}, #8b5cf6)`, position: "relative" }}>
        <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.3)" }} />
      </div>

      {/* Institute header */}
      <div style={{ maxWidth: 1160, margin: "0 auto", padding: "0 24px" }}>
        <div style={{ background: "#fff", borderRadius: 20, padding: "24px 28px", marginTop: -40, position: "relative", zIndex: 10, boxShadow: "0 8px 32px rgba(0,0,0,0.08)", marginBottom: 28, border: "1px solid #e2e8f0" }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 20, flexWrap: "wrap" }}>

            {/* Logo */}
            <div style={{ width: 72, height: 72, borderRadius: 18, background: institute.primary_color || "#6366f1", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 800, color: "#fff", flexShrink: 0, border: "3px solid #fff", boxShadow: "0 4px 16px rgba(0,0,0,0.15)", marginTop: -50 }}>
              {institute.logo_url ? <img src={institute.logo_url} style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 15 }} alt="" /> : institute.name?.[0]?.toUpperCase()}
            </div>

            <div style={{ flex: 1, minWidth: 200 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                <h1 style={{ fontSize: 26, fontWeight: 800, color: "#1e293b", letterSpacing: "-0.5px" }}>{institute.name}</h1>
                {institute.rating > 0 && (
                  <div style={{ display: "flex", alignItems: "center", gap: 4, background: "#fffbeb", border: "1px solid #fde68a", padding: "4px 12px", borderRadius: 999 }}>
                    <span>⭐</span>
                    <span style={{ fontSize: 14, fontWeight: 700, color: "#ca8a04" }}>{institute.rating.toFixed(1)}</span>
                    <span style={{ fontSize: 12, color: "#94a3b8" }}>({institute.total_reviews} reviews)</span>
                  </div>
                )}
              </div>
              {(institute.city || institute.state) && (
                <div style={{ fontSize: 14, color: "#64748b", marginTop: 4 }}>📍 {[institute.city, institute.state].filter(Boolean).join(", ")}</div>
              )}
              {institute.description && (
                <p style={{ fontSize: 14, color: "#64748b", lineHeight: 1.6, marginTop: 8, maxWidth: 600 }}>{institute.description}</p>
              )}
            </div>

            {/* Stats */}
            <div style={{ display: "flex", gap: 24, flexShrink: 0 }}>
              {[
                { val: institute._count?.courses || 0, label: "Courses",  icon: "📚" },
                { val: studentCount || 0,              label: "Students", icon: "👥" },
                { val: teachers?.length || 0,          label: "Teachers", icon: "👨‍🏫" },
              ].map((s, i) => (
                <div key={i} style={{ textAlign: "center" }}>
                  <div style={{ fontSize: 22, marginBottom: 2 }}>{s.icon}</div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: "#1e293b" }}>{s.val}</div>
                  <div style={{ fontSize: 12, color: "#94a3b8", fontWeight: 500 }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Subjects */}
          {institute.subjects?.length > 0 && (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 16, paddingTop: 16, borderTop: "1px solid #f1f5f9" }}>
              {institute.subjects.map((s: string) => (
                <span key={s} style={{ fontSize: 12, background: "#eef2ff", color: "#6366f1", padding: "4px 12px", borderRadius: 999, fontWeight: 700 }}>{s}</span>
              ))}
            </div>
          )}
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 4, marginBottom: 24, background: "#fff", borderRadius: 14, padding: 6, border: "1px solid #e2e8f0", width: "fit-content" }}>
          {(["courses","teachers","about"] as const).map(t => (
            <button key={t} onClick={() => setActiveTab(t)}
              style={{ padding: "10px 22px", borderRadius: 10, border: "none", background: activeTab === t ? "#6366f1" : "transparent", color: activeTab === t ? "#fff" : "#64748b", fontSize: 14, fontWeight: 600, cursor: "pointer", transition: "all 0.2s", textTransform: "capitalize" }}>
              {t === "courses" ? "📚 Courses" : t === "teachers" ? "👨‍🏫 Teachers" : "ℹ️ About"}
            </button>
          ))}
        </div>

        {/* Tab content */}
        {activeTab === "courses" && (
          <div>
            {institute.courses?.length === 0 ? (
              <div style={{ textAlign: "center", padding: "60px 0", background: "#fff", borderRadius: 20, border: "1px solid #e2e8f0" }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>📚</div>
                <p style={{ fontSize: 15, color: "#94a3b8" }}>No courses published yet</p>
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: 20, marginBottom: 40 }}>
                {institute.courses?.map((c: any) => (
                  <div key={c.id} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 20, overflow: "hidden", boxShadow: "0 2px 8px rgba(0,0,0,0.04)", transition: "all 0.2s", cursor: "pointer" }}
                    onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 16px 40px rgba(99,102,241,0.12)"; }}
                    onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.04)"; }}
                  >
                    <div style={{ height: 130, background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 44, position: "relative" }}>
                      📚
                      {/* Demo badge */}
                      <div style={{ position: "absolute", bottom: 10, left: 10, background: "rgba(255,255,255,0.2)", border: "1px solid rgba(255,255,255,0.4)", borderRadius: 999, padding: "3px 10px", fontSize: 11, color: "#fff", fontWeight: 600 }}>
                        🎬 10-min demo available
                      </div>
                    </div>
                    <div style={{ padding: 20 }}>
                      <h3 style={{ fontSize: 15, fontWeight: 700, color: "#1e293b", marginBottom: 6 }}>{c.title}</h3>
                      {c.teacher && <div style={{ fontSize: 12, color: "#64748b", marginBottom: 10 }}>👨‍🏫 {c.teacher.name}</div>}
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <div style={{ display: "flex", gap: 6 }}>
                          <span style={{ fontSize: 11, background: "#eef2ff", color: "#6366f1", padding: "3px 9px", borderRadius: 999, fontWeight: 700 }}>{c.language}</span>
                        </div>
                        <span style={{ fontSize: 17, fontWeight: 800, color: c.is_free ? "#10b981" : "#1e293b" }}>
                          {c.is_free ? "Free" : `₹${c.price}`}
                        </span>
                      </div>
                      <div style={{ marginTop: 14, display: "flex", gap: 10 }}>
                        <button style={{ flex: 1, padding: "10px 0", borderRadius: 10, border: "1px solid #c7d2fe", background: "#eef2ff", color: "#6366f1", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
                          🎬 Watch Demo
                        </button>
                        <button
                          onClick={() => user ? router.push(`/learn/courses/${c.id}`) : router.push("/login")}
                          style={{ flex: 1, padding: "10px 0", borderRadius: 10, border: "none", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
                          {c.is_free ? "Enroll Free" : `Buy ₹${c.price}`}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "teachers" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: 20, marginBottom: 40 }}>
            {teachers?.length === 0 ? (
              <div style={{ gridColumn: "1/-1", textAlign: "center", padding: "60px 0", background: "#fff", borderRadius: 20, border: "1px solid #e2e8f0" }}>
                <div style={{ fontSize: 48, marginBottom: 12 }}>👨‍🏫</div>
                <p style={{ fontSize: 15, color: "#94a3b8" }}>No teachers listed yet</p>
              </div>
            ) : teachers?.map((t: any) => (
              <div key={t.id} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 20, padding: 24, boxShadow: "0 2px 8px rgba(0,0,0,0.04)", textAlign: "center" }}>
                <div style={{ width: 64, height: 64, borderRadius: "50%", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, fontWeight: 800, color: "#fff", margin: "0 auto 16px" }}>
                  {t.avatar_url ? <img src={t.avatar_url} style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%" }} alt="" /> : t.name?.[0]?.toUpperCase()}
                </div>
                <h3 style={{ fontSize: 16, fontWeight: 700, color: "#1e293b", marginBottom: 4 }}>{t.name}</h3>
                <p style={{ fontSize: 13, color: "#94a3b8" }}>Teacher · {institute.name}</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === "about" && (
          <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 20, padding: 32, boxShadow: "0 2px 8px rgba(0,0,0,0.04)", marginBottom: 40 }}>
            <h2 style={{ fontSize: 20, fontWeight: 800, color: "#1e293b", marginBottom: 20 }}>About {institute.name}</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {[
                { label: "Description",       val: institute.description },
                { label: "Location",          val: [institute.city, institute.state].filter(Boolean).join(", ") },
                { label: "Phone",             val: institute.phone },
                { label: "Website",           val: institute.website },
                { label: "Established",       val: institute.established_year },
                { label: "Subscription Plan", val: institute.subscription_plan },
              ].filter(f => f.val).map((f, i) => (
                <div key={i} style={{ display: "flex", gap: 20, padding: "14px 0", borderBottom: "1px solid #f1f5f9" }}>
                  <span style={{ fontSize: 14, color: "#94a3b8", fontWeight: 600, minWidth: 140 }}>{f.label}</span>
                  <span style={{ fontSize: 14, color: "#1e293b", fontWeight: 500 }}>{f.val}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}