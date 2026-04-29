"use client";
import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

const INDIAN_STATES = [
  "Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Goa","Gujarat",
  "Haryana","Himachal Pradesh","Jharkhand","Karnataka","Kerala","Madhya Pradesh",
  "Maharashtra","Manipur","Meghalaya","Mizoram","Nagaland","Odisha","Punjab",
  "Rajasthan","Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh",
  "Uttarakhand","West Bengal","Delhi","Jammu & Kashmir",
];

const SUBJECTS = [
  "JEE/NEET","Class 10","Class 12","Banking","SSC","UPSC","Programming",
  "Mathematics","Physics","Chemistry","Biology","English","Hindi",
];

export default function ExplorePage() {
  const router = useRouter();
  const [institutes, setInstitutes] = useState<any[]>([]);
  const [courses,    setCourses]    = useState<any[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [tab,        setTab]        = useState<"institutes" | "courses">("institutes");
  const [total,      setTotal]      = useState(0);

  const [filters, setFilters] = useState({
    search: "", city: "", state: "", subject: "",
    category: "", language: "", is_free: "",
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      if (tab === "institutes") {
        const params = new URLSearchParams();
        if (filters.search)  params.set("search",  filters.search);
        if (filters.city)    params.set("city",    filters.city);
        if (filters.state)   params.set("state",   filters.state);
        if (filters.subject) params.set("subject", filters.subject);
        const res = await api.get(`/api/marketplace/institutes?${params}`);
        setInstitutes(res.data.institutes || []);
        setTotal(res.data.total || 0);
      } else {
        const params = new URLSearchParams();
        if (filters.search)   params.set("search",   filters.search);
        if (filters.category) params.set("category", filters.category);
        if (filters.language) params.set("language", filters.language);
        if (filters.is_free)  params.set("is_free",  filters.is_free);
        const res = await api.get(`/api/marketplace/courses?${params}`);
        setCourses(res.data.courses || []);
        setTotal(res.data.total || 0);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [tab, filters]);

  useEffect(() => {
    const t = setTimeout(fetchData, 400);
    return () => clearTimeout(t);
  }, [fetchData]);

  const inp: React.CSSProperties = {
    padding: "10px 14px", borderRadius: 10, border: "1px solid #e2e8f0",
    background: "#fff", color: "#1e293b", fontSize: 14, outline: "none",
    width: "100%", fontFamily: "Inter, sans-serif",
  };
  const sel: React.CSSProperties = { ...inp };

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", fontFamily: "Inter, sans-serif" }}>

      {/* Header */}
      <div style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", padding: "48px 24px 80px" }}>
        <div style={{ maxWidth: 1160, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 32 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }} onClick={() => router.push("/")}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="white"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
              </div>
              <span style={{ fontWeight: 800, fontSize: 20, color: "#fff" }}>EduCore</span>
            </div>
            <div style={{ display: "flex", gap: 12 }}>
              <button onClick={() => router.push("/login")} style={{ background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.3)", color: "#fff", padding: "9px 20px", borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: "pointer" }}>Login</button>
              <button onClick={() => router.push("/login")} style={{ background: "#fff", border: "none", color: "#6366f1", padding: "9px 20px", borderRadius: 10, fontSize: 14, fontWeight: 700, cursor: "pointer" }}>Sign Up Free</button>
            </div>
          </div>

          <div style={{ textAlign: "center", marginBottom: 36 }}>
            <h1 style={{ fontSize: "clamp(28px,4vw,48px)", fontWeight: 800, color: "#fff", marginBottom: 12, letterSpacing: "-1px" }}>
              Find Your Perfect Institute
            </h1>
            <p style={{ fontSize: 17, color: "rgba(255,255,255,0.8)", marginBottom: 32 }}>
              Browse 500+ coaching institutes, compare courses, and start learning today
            </p>

            {/* Search bar */}
            <div style={{ maxWidth: 600, margin: "0 auto", display: "flex", gap: 12 }}>
              <input
                placeholder="🔍  Search institutes, courses, teachers..."
                value={filters.search}
                onChange={e => setFilters(f => ({ ...f, search: e.target.value }))}
                style={{ flex: 1, padding: "14px 20px", borderRadius: 12, border: "none", fontSize: 15, outline: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.15)" }}
              />
              <button onClick={fetchData}
                style={{ background: "#fff", border: "none", color: "#6366f1", padding: "14px 28px", borderRadius: 12, fontSize: 15, fontWeight: 800, cursor: "pointer", whiteSpace: "nowrap", boxShadow: "0 4px 20px rgba(0,0,0,0.15)" }}>
                Search
              </button>
            </div>
          </div>

          {/* Stats */}
          <div style={{ display: "flex", justifyContent: "center", gap: 40, flexWrap: "wrap" }}>
            {[
              { val: "500+",  label: "Institutes" },
              { val: "2L+",   label: "Students" },
              { val: "10K+",  label: "Courses" },
              { val: "₹10Cr+", label: "Revenue Processed" },
            ].map((s, i) => (
              <div key={i} style={{ textAlign: "center" }}>
                <div style={{ fontSize: 24, fontWeight: 800, color: "#fff" }}>{s.val}</div>
                <div style={{ fontSize: 13, color: "rgba(255,255,255,0.7)" }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1160, margin: "-40px auto 0", padding: "0 24px 60px" }}>

        {/* Filter card */}
        <div style={{ background: "#fff", borderRadius: 20, padding: 24, boxShadow: "0 8px 32px rgba(0,0,0,0.08)", marginBottom: 32, border: "1px solid #e2e8f0" }}>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>

            {/* Tabs */}
            <div style={{ display: "flex", background: "#f1f5f9", borderRadius: 10, padding: 4, gap: 4 }}>
              {(["institutes","courses"] as const).map(t => (
                <button key={t} onClick={() => setTab(t)}
                  style={{ padding: "8px 18px", borderRadius: 8, border: "none", background: tab === t ? "#6366f1" : "transparent", color: tab === t ? "#fff" : "#64748b", fontSize: 14, fontWeight: 600, cursor: "pointer", transition: "all 0.2s", textTransform: "capitalize" }}>
                  {t === "institutes" ? "🏢 Institutes" : "📚 Courses"}
                </button>
              ))}
            </div>

            <div style={{ width: 1, height: 36, background: "#e2e8f0" }} />

            {tab === "institutes" ? (
              <>
                <select value={filters.state} onChange={e => setFilters(f => ({ ...f, state: e.target.value, city: "" }))}
                  style={{ ...sel, width: 160 }}>
                  <option value="">All States</option>
                  {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>

                <input placeholder="City..." value={filters.city}
                  onChange={e => setFilters(f => ({ ...f, city: e.target.value }))}
                  style={{ ...inp, width: 140 }} />

                <select value={filters.subject} onChange={e => setFilters(f => ({ ...f, subject: e.target.value }))}
                  style={{ ...sel, width: 160 }}>
                  <option value="">All Subjects</option>
                  {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </>
            ) : (
              <>
                <select value={filters.category} onChange={e => setFilters(f => ({ ...f, category: e.target.value }))}
                  style={{ ...sel, width: 160 }}>
                  <option value="">All Categories</option>
                  {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>

                <select value={filters.language} onChange={e => setFilters(f => ({ ...f, language: e.target.value }))}
                  style={{ ...sel, width: 140 }}>
                  <option value="">All Languages</option>
                  {["Hindi","English","Hinglish"].map(l => <option key={l} value={l}>{l}</option>)}
                </select>

                <select value={filters.is_free} onChange={e => setFilters(f => ({ ...f, is_free: e.target.value }))}
                  style={{ ...sel, width: 140 }}>
                  <option value="">All Prices</option>
                  <option value="true">🎁 Free Only</option>
                  <option value="false">₹ Paid Only</option>
                </select>
              </>
            )}

            {Object.values(filters).some(v => v) && (
              <button onClick={() => setFilters({ search: "", city: "", state: "", subject: "", category: "", language: "", is_free: "" })}
                style={{ padding: "8px 16px", borderRadius: 10, border: "1px solid #fecaca", background: "#fef2f2", color: "#ef4444", fontSize: 13, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap" }}>
                ✕ Clear filters
              </button>
            )}

            <span style={{ marginLeft: "auto", fontSize: 13, color: "#94a3b8", fontWeight: 500 }}>
              {total} results found
            </span>
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: 80 }}>
            <div style={{ width: 40, height: 40, border: "3px solid #e0e7ff", borderTop: "3px solid #6366f1", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
          </div>
        ) : tab === "institutes" ? (
          institutes.length === 0 ? (
            <div style={{ textAlign: "center", padding: "80px 0", background: "#fff", borderRadius: 20, border: "1px solid #e2e8f0" }}>
              <div style={{ fontSize: 56, marginBottom: 16 }}>🏢</div>
              <h3 style={{ fontSize: 20, fontWeight: 700, color: "#1e293b", marginBottom: 8 }}>No institutes found</h3>
              <p style={{ fontSize: 14, color: "#94a3b8" }}>Try different filters or search terms</p>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(340px,1fr))", gap: 20 }}>
              {institutes.map((inst: any) => (
                <div key={inst.id}
                  onClick={() => router.push(`/explore/institute/${inst.slug}`)}
                  style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 20, overflow: "hidden", boxShadow: "0 2px 8px rgba(0,0,0,0.04)", transition: "all 0.2s", cursor: "pointer" }}
                  onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 16px 40px rgba(99,102,241,0.12)"; e.currentTarget.style.borderColor = "#c7d2fe"; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.04)"; e.currentTarget.style.borderColor = "#e2e8f0"; }}
                >
                  {/* Banner */}
                  <div style={{ height: 110, background: inst.banner_url ? `url(${inst.banner_url}) center/cover` : `linear-gradient(135deg, ${inst.primary_color || "#6366f1"}, #8b5cf6)`, position: "relative", display: "flex", alignItems: "flex-end", padding: "0 20px 0" }}>
                    <div style={{ width: 56, height: 56, borderRadius: 14, background: "#fff", border: "3px solid #fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, fontWeight: 800, color: inst.primary_color || "#6366f1", boxShadow: "0 4px 12px rgba(0,0,0,0.15)", position: "absolute", bottom: -24, left: 20, flexShrink: 0 }}>
                      {inst.logo_url ? <img src={inst.logo_url} style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 11 }} alt="" /> : inst.name?.[0]?.toUpperCase()}
                    </div>
                  </div>

                  <div style={{ padding: "32px 20px 20px" }}>
                    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 8 }}>
                      <div>
                        <h3 style={{ fontSize: 17, fontWeight: 800, color: "#1e293b", marginBottom: 4, lineHeight: 1.2 }}>{inst.name}</h3>
                        {(inst.city || inst.state) && (
                          <div style={{ fontSize: 13, color: "#94a3b8", display: "flex", alignItems: "center", gap: 4 }}>
                            📍 {[inst.city, inst.state].filter(Boolean).join(", ")}
                          </div>
                        )}
                      </div>
                      {inst.rating > 0 && (
                        <div style={{ display: "flex", alignItems: "center", gap: 4, background: "#fffbeb", border: "1px solid #fde68a", padding: "4px 10px", borderRadius: 999, flexShrink: 0 }}>
                          <span style={{ fontSize: 13 }}>⭐</span>
                          <span style={{ fontSize: 13, fontWeight: 700, color: "#ca8a04" }}>{inst.rating.toFixed(1)}</span>
                        </div>
                      )}
                    </div>

                    {inst.description && (
                      <p style={{ fontSize: 13, color: "#64748b", lineHeight: 1.5, marginBottom: 14, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>
                        {inst.description}
                      </p>
                    )}

                    {/* Subjects */}
                    {inst.subjects?.length > 0 && (
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14 }}>
                        {inst.subjects.slice(0, 3).map((s: string) => (
                          <span key={s} style={{ fontSize: 11, background: "#eef2ff", color: "#6366f1", padding: "3px 9px", borderRadius: 999, fontWeight: 700 }}>{s}</span>
                        ))}
                        {inst.subjects.length > 3 && (
                          <span style={{ fontSize: 11, background: "#f1f5f9", color: "#64748b", padding: "3px 9px", borderRadius: 999, fontWeight: 600 }}>+{inst.subjects.length - 3} more</span>
                        )}
                      </div>
                    )}

                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 14, borderTop: "1px solid #f1f5f9" }}>
                      <div style={{ display: "flex", gap: 16 }}>
                        <span style={{ fontSize: 13, color: "#64748b" }}>📚 {inst._count?.courses || 0} courses</span>
                      </div>
                      <span style={{ fontSize: 13, color: "#6366f1", fontWeight: 700 }}>View Institute →</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          courses.length === 0 ? (
            <div style={{ textAlign: "center", padding: "80px 0", background: "#fff", borderRadius: 20, border: "1px solid #e2e8f0" }}>
              <div style={{ fontSize: 56, marginBottom: 16 }}>📚</div>
              <h3 style={{ fontSize: 20, fontWeight: 700, color: "#1e293b", marginBottom: 8 }}>No courses found</h3>
              <p style={{ fontSize: 14, color: "#94a3b8" }}>Try different filters or search terms</p>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: 20 }}>
              {courses.map((c: any) => (
                <div key={c.id}
                  onClick={() => router.push(`/explore/institute/${c.institute?.slug}`)}
                  style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 20, overflow: "hidden", boxShadow: "0 2px 8px rgba(0,0,0,0.04)", transition: "all 0.2s", cursor: "pointer" }}
                  onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 16px 40px rgba(99,102,241,0.12)"; e.currentTarget.style.borderColor = "#c7d2fe"; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.04)"; e.currentTarget.style.borderColor = "#e2e8f0"; }}
                >
                  <div style={{ height: 130, background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 44, position: "relative" }}>
                    📚
                    {c.is_free && <span style={{ position: "absolute", top: 12, left: 12, fontSize: 11, fontWeight: 700, padding: "4px 10px", borderRadius: 999, background: "rgba(16,185,129,0.9)", color: "#fff" }}>FREE</span>}
                  </div>
                  <div style={{ padding: 20 }}>
                    <h3 style={{ fontSize: 15, fontWeight: 700, color: "#1e293b", marginBottom: 6, lineHeight: 1.3 }}>{c.title}</h3>
                    {c.institute && (
                      <div style={{ fontSize: 12, color: "#6366f1", fontWeight: 600, marginBottom: 8 }}>
                        🏢 {c.institute.name} {c.institute.city && `· ${c.institute.city}`}
                      </div>
                    )}
                    <p style={{ fontSize: 13, color: "#94a3b8", marginBottom: 14, lineHeight: 1.5, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>{c.description}</p>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <div style={{ display: "flex", gap: 6 }}>
                        <span style={{ fontSize: 11, background: "#eef2ff", color: "#6366f1", padding: "3px 9px", borderRadius: 999, fontWeight: 700 }}>{c.language}</span>
                        <span style={{ fontSize: 11, background: "#f1f5f9", color: "#64748b", padding: "3px 9px", borderRadius: 999, fontWeight: 600 }}>{c.category}</span>
                      </div>
                      <span style={{ fontSize: 17, fontWeight: 800, color: c.is_free ? "#10b981" : "#1e293b" }}>
                        {c.is_free ? "Free" : `₹${c.price}`}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </div>
  );
}