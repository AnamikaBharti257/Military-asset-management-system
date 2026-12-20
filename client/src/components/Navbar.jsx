import { useAuth } from "../context/AuthContext";
import { ROLE_LABELS } from "../constants/roles";

export default function Navbar({ onMenuClick }) {
  const { user, logout } = useAuth();

  return (
    <header className="flex items-center justify-between border-b bg-white px-4 py-3">
      <button onClick={onMenuClick} className="rounded border px-3 py-1 md:hidden" aria-label="Open menu">
        ☰
      </button>
      <div className="hidden md:block" />

      <div className="flex items-center gap-4">
        <div className="text-right text-sm">
          <div className="font-semibold">{user.name}</div>
          <div className="text-gray-500">
            {ROLE_LABELS[user.role]}
            {user.baseName ? ` · ${user.baseName}` : " · All Bases"}
          </div>
        </div>
        <button onClick={logout} className="rounded bg-slate-800 px-3 py-1.5 text-sm text-white hover:bg-slate-700">
          Logout
        </button>
      </div>
    </header>
  );
}