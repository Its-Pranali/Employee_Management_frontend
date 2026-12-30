import { FaBars, FaSignOutAlt } from "react-icons/fa";
import { getAvatarTone, getInitials } from "../../utils/format";

export default function Header({ title, subtitle, user, onOpenMenu, onLogout }) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMenu}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 lg:hidden"
            aria-label="Open navigation menu"
          >
            <FaBars className="h-4 w-4" />
          </button>
          <div className="min-w-0">
            <h1 className="truncate text-lg font-semibold tracking-tight text-slate-900">
              {title}
            </h1>
            {subtitle && (
              <p className="hidden truncate text-xs text-slate-500 sm:block">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2.5 rounded-full border border-slate-200/80 bg-slate-50/80 py-1 pl-1 pr-3 sm:flex">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold ring-1 ${getAvatarTone(
                user?.name || user?.email
              )}`}
            >
              {getInitials(user?.name || "U")}
            </div>
            <div className="leading-tight">
              <p className="max-w-[140px] truncate text-xs font-semibold text-slate-800">
                {user?.name || "Workspace User"}
              </p>
              <p className="max-w-[140px] truncate text-[11px] text-slate-500">
                {user?.email || "Authenticated"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
            title="Sign out"
          >
            <FaSignOutAlt className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
