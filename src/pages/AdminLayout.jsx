import { NavLink, Outlet, Navigate } from "react-router-dom";
import { useAdminStore } from "../utils/store";

const NAV = [
  { to: "/admin/orders",   icon: "📋", label: "Orders"   },
  { to: "/admin/menu",     icon: "🍽️", label: "Menu"     },
  { to: "/admin/qr",       icon: "⬡",  label: "QR Codes" },
  { to: "/admin/settings", icon: "⚙️", label: "Settings" },
];

export default function AdminLayout() {
  const isAuth = useAdminStore((s) => s.isAuthenticated);
  if (!isAuth) return <Navigate to="/admin" replace />;

  return (
    <div className="min-h-screen bg-[#0a0a08] flex flex-col">
      {/* Top bar */}
      <header className="bg-[#111108] border-b border-[#2a2215] px-4 py-3 flex items-center
        justify-between sticky top-0 z-50">
        <div>
          <span className="font-display text-gold text-lg">Dhaka Kitchen</span>
          <span className="text-zinc-600 text-xs ml-2">Admin</span>
        </div>
        <nav className="flex gap-1">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5
                ${isActive
                  ? "bg-gold/15 text-gold border border-gold/30"
                  : "text-zinc-500 hover:text-zinc-300 border border-transparent"
                }`
              }
            >
              <span>{n.icon}</span>
              <span className="hidden sm:inline">{n.label}</span>
            </NavLink>
          ))}
        </nav>
      </header>

      {/* Page content */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
