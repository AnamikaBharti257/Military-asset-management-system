import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { navItems } from "../config/navItems";

export default function Sidebar({ open, onClose }) {
  const { user } = useAuth();
  const visibleItems = navItems.filter((item) => item.roles.includes(user.role));

  return (
    <>
      {/* Dark overlay on mobile when the menu is open */}
      {open && <div className="fixed inset-0 z-20 bg-black/40 md:hidden" onClick={onClose} />}

      <aside
        className={`fixed inset-y-0 left-0 z-30 w-64 transform bg-slate-900 text-white transition-transform duration-200
          md:static md:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="border-b border-slate-700 px-6 py-5 text-lg font-bold">
          Military Asset Mgmt
        </div>
        <nav className="space-y-1 p-3">
          {visibleItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onClose}
              className={({ isActive }) =>
                `block rounded px-4 py-2 text-sm font-medium ${
                  isActive ? "bg-slate-700" : "text-slate-300 hover:bg-slate-800"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}