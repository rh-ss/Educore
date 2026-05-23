"use client";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { getUser, clearAuth } from "@/lib/auth";
import NotificationBell from "@/components/NotificationBell";

const navItems = [
  { label: "Dashboard",   href: "/admin",            icon: "📊" },
  { label: "Institutes",  href: "/admin/institutes",  icon: "🏢" },
  { label: "Users",       href: "/admin/users",       icon: "👥" },
  { label: "Revenue",     href: "/admin/revenue",     icon: "₹"  },
  { label: "Analytics", href: "/admin/analytics", icon: "📊" },
  { label: "Settings",    href: "/admin/settings",    icon: "⚙️" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<any>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    const u = getUser();
    if (!u || u.role !== "super_admin") {
      router.push("/login");
      return;
    }
    setUser(u);
  }, []);

  const logout = () => {
    clearAuth();
    router.push("/login");
  };

  if (!user) return (
    <div style={{ minHeight: "100vh", background: "#050816", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 40, height: 40, border: "3px solid rgba(99,102,241,0.3)", borderTop: "3px solid #6366f1", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#050816" }}>

      {/* Sidebar */}
      <aside style={{ width: sidebarOpen ? 240 : 72, background: "rgba(255,255,255,0.03)", borderRight: "1px solid rgba(255,255,255,0.08)", display: "flex", flexDirection: "column", transition: "width 0.3s ease", flexShrink: 0, position: "sticky", top: 0, height: "100vh", overflow: "hidden" }}>

        {/* Logo */}
        <div style={{ padding: "20px 16px", borderBottom: "1px solid rgba(255,255,255,0.08)", display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="white"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
          </div>
          {sidebarOpen && (
            <span style={{ fontWeight: 700, fontSize: 18, color: "#fff", whiteSpace: "nowrap" }}>
              Edu<span style={{ background: "linear-gradient(135deg,#818cf8,#6366f1)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Core</span>
            </span>
          )}
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "16px 8px", display: "flex", flexDirection: "column", gap: 4 }}>
          {navItems.map(item => {
            const active = pathname === item.href;
            return (
              <button key={item.href}
                onClick={() => router.push(item.href)}
                style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 12px", borderRadius: 10, border: "none", background: active ? "rgba(99,102,241,0.2)" : "transparent", color: active ? "#a5b4fc" : "rgba(226,232,240,0.55)", cursor: "pointer", transition: "all 0.2s", textAlign: "left", width: "100%", borderLeft: active ? "2px solid #6366f1" : "2px solid transparent" }}
                onMouseEnter={e => { if (!active) e.currentTarget.style.background = "rgba(255,255,255,0.05)"; }}
                onMouseLeave={e => { if (!active) e.currentTarget.style.background = "transparent"; }}
              >
                <span style={{ fontSize: 18, flexShrink: 0 }}>{item.icon}</span>
                {sidebarOpen && <span style={{ fontSize: 14, fontWeight: active ? 600 : 400, whiteSpace: "nowrap" }}>{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* User + Logout */}
        <div style={{ padding: "16px 8px", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
          {sidebarOpen && (
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", marginBottom: 8 }}>
              <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: "#fff", flexShrink: 0 }}>
                {user.name?.[0]?.toUpperCase()}
              </div>
              <div style={{ overflow: "hidden" }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{user.name}</div>
                <div style={{ fontSize: 11, color: "rgba(226,232,240,0.4)" }}>Super Admin</div>
              </div>
            </div>
          )}
          <button onClick={logout}
            style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 12px", borderRadius: 10, border: "none", background: "transparent", color: "rgba(226,232,240,0.4)", cursor: "pointer", width: "100%", transition: "all 0.2s" }}
            onMouseEnter={e => { e.currentTarget.style.background = "rgba(239,68,68,0.1)"; e.currentTarget.style.color = "#f87171"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "rgba(226,232,240,0.4)"; }}
          >
            <span style={{ fontSize: 18 }}>🚪</span>
            {sidebarOpen && <span style={{ fontSize: 14 }}>Logout</span>}
          </button>
        </div>

        {/* Collapse toggle */}
        <button onClick={() => setSidebarOpen(!sidebarOpen)}
          style={{ position: "absolute", top: 24, right: -12, width: 24, height: 24, borderRadius: "50%", background: "#1e2436", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(226,232,240,0.6)", cursor: "pointer", fontSize: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {sidebarOpen ? "◀" : "▶"}
        </button>
      </aside>

      {/* Main content */}
      <main style={{ flex: 1, overflow: "auto", minWidth: 0 }}>
        {/* Top bar */}
        <div style={{ padding: "16px 32px", borderBottom: "1px solid rgba(255,255,255,0.08)", display: "flex", alignItems: "center", justifyContent: "space-between", background: "rgba(255,255,255,0.02)", position: "sticky", top: 0, zIndex: 10 }}>
          <div>
            <div style={{ fontSize: 20, fontWeight: 700, color: "#e2e8f0" }}>
              {navItems.find(n => n.href === pathname)?.label || "Dashboard"}
            </div>
            <div style={{ fontSize: 12, color: "rgba(226,232,240,0.4)", marginTop: 2 }}>
              EduCore Super Admin Panel
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <NotificationBell />
            <div style={{ fontSize: 12, color: "#10b981", background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.2)", padding: "4px 12px", borderRadius: 999, display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#10b981", display: "inline-block" }} />
              All systems operational
            </div>
          </div>
        </div>

        <div style={{ padding: 32 }}>
          {children}
        </div>
      </main>
    </div>
  );
}