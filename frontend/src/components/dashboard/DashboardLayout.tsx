"use client";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { getUser, clearAuth } from "@/lib/auth";
import NotificationBell from "@/components/NotificationBell";

const navItems = [
  { label: "Dashboard",  href: "/dashboard",           icon: "📊" },
  { label: "Courses",    href: "/dashboard/courses",    icon: "📚" },
  { label: "Live Classes", href: "/dashboard/live", icon: "📡" },
  { label: "Teachers",   href: "/dashboard/teachers",   icon: "👨‍🏫" },
  { label: "Students",   href: "/dashboard/students",   icon: "👥" },
  { label: "Tests",      href: "/dashboard/tests",      icon: "📝" },
  { label: "Revenue",    href: "/dashboard/revenue",    icon: "₹"  },
  { label: "Analytics", href: "/dashboard/analytics", icon: "📊" },
  { label: "Settings",   href: "/dashboard/settings",   icon: "⚙️" },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router   = useRouter();
  const pathname = usePathname();
  const [user, setUser]           = useState<any>(null);
  const [sidebarOpen, setSidebar] = useState(true);

  useEffect(() => {
    const u = getUser();
    if (!u || u.role !== "institute_admin") { router.push("/login"); return; }
    setUser(u);
  }, []);

  const logout = () => { clearAuth(); router.push("/login"); };

  if (!user) return (
    <div style={{ minHeight: "100vh", background: "#f8faff", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 36, height: 36, border: "3px solid #e0e7ff", borderTop: "3px solid #6366f1", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f1f5f9", fontFamily: "Inter, sans-serif" }}>

      {/* Sidebar */}
      <aside style={{ width: sidebarOpen ? 240 : 72, background: "#fff", borderRight: "1px solid #e2e8f0", display: "flex", flexDirection: "column", transition: "width 0.3s ease", flexShrink: 0, position: "sticky", top: 0, height: "100vh", overflow: "hidden", boxShadow: "2px 0 8px rgba(0,0,0,0.04)" }}>

        {/* Logo */}
        <div style={{ padding: "20px 16px", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: "0 4px 12px rgba(99,102,241,0.3)" }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="white"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
          </div>
          {sidebarOpen && (
            <span style={{ fontWeight: 800, fontSize: 18, color: "#1e293b", whiteSpace: "nowrap" }}>
              Edu<span style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Core</span>
            </span>
          )}
        </div>

        {/* Nav items */}
        <nav style={{ flex: 1, padding: "16px 10px", display: "flex", flexDirection: "column", gap: 4, overflowY: "auto" }}>
          {navItems.map(item => {
            const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
            return (
              <button key={item.href} onClick={() => router.push(item.href)}
                style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 12px", borderRadius: 10, border: "none", background: active ? "#eef2ff" : "transparent", color: active ? "#6366f1" : "#64748b", cursor: "pointer", transition: "all 0.2s", textAlign: "left", width: "100%", fontWeight: active ? 700 : 500 }}
                onMouseEnter={e => { if (!active) { e.currentTarget.style.background = "#f8fafc"; e.currentTarget.style.color = "#334155"; } }}
                onMouseLeave={e => { if (!active) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#64748b"; } }}
              >
                <span style={{ fontSize: 18, flexShrink: 0 }}>{item.icon}</span>
                {sidebarOpen && <span style={{ fontSize: 14, whiteSpace: "nowrap" }}>{item.label}</span>}
                {active && sidebarOpen && <div style={{ marginLeft: "auto", width: 6, height: 6, borderRadius: "50%", background: "#6366f1" }} />}
              </button>
            );
          })}
        </nav>

        {/* User */}
        <div style={{ padding: "12px 10px", borderTop: "1px solid #f1f5f9" }}>
          {sidebarOpen && (
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", background: "#f8fafc", borderRadius: 12, marginBottom: 8 }}>
              <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 800, color: "#fff", flexShrink: 0 }}>
                {user.name?.[0]?.toUpperCase()}
              </div>
              <div style={{ overflow: "hidden", flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#1e293b", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.name}</div>
                <div style={{ fontSize: 11, color: "#94a3b8" }}>Institute Admin</div>
              </div>
            </div>
          )}
          <button onClick={logout}
            style={{ display: "flex", alignItems: "center", gap: 12, padding: "9px 12px", borderRadius: 10, border: "none", background: "transparent", color: "#94a3b8", cursor: "pointer", width: "100%", fontSize: 14, fontWeight: 500, transition: "all 0.2s" }}
            onMouseEnter={e => { e.currentTarget.style.background = "#fef2f2"; e.currentTarget.style.color = "#ef4444"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#94a3b8"; }}
          >
            <span style={{ fontSize: 16, flexShrink: 0 }}>🚪</span>
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>

        {/* Collapse */}
        <button onClick={() => setSidebar(!sidebarOpen)}
          style={{ position: "absolute", top: 24, right: -12, width: 24, height: 24, borderRadius: "50%", background: "#fff", border: "1px solid #e2e8f0", color: "#64748b", cursor: "pointer", fontSize: 10, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 8px rgba(0,0,0,0.1)" }}>
          {sidebarOpen ? "◀" : "▶"}
        </button>
      </aside>

      {/* Main */}
      <main style={{ flex: 1, overflow: "auto", minWidth: 0 }}>
        {/* Topbar */}
        <div style={{ padding: "14px 32px", borderBottom: "1px solid #e2e8f0", background: "#fff", display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 10, boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
          <div>
            <div style={{ fontSize: 20, fontWeight: 800, color: "#1e293b" }}>
              {navItems.find(n => pathname === n.href || (n.href !== "/dashboard" && pathname.startsWith(n.href)))?.label || "Dashboard"}
            </div>
            <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 1 }}>Institute Admin Panel</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <NotificationBell />
            <div style={{ fontSize: 12, color: "#10b981", background: "#ecfdf5", border: "1px solid #a7f3d0", padding: "5px 14px", borderRadius: 999, display: "flex", alignItems: "center", gap: 6, fontWeight: 600 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#10b981", display: "inline-block" }} />
              Live
            </div>
            <button onClick={() => router.push("/dashboard/courses/new")}
              style={{ background: "linear-gradient(135deg,#6366f1,#8b5cf6)", border: "none", color: "#fff", padding: "9px 20px", borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
              + New Course
            </button>
          </div>
        </div>

        <div style={{ padding: 32 }}>{children}</div>
      </main>
    </div>
  );
}