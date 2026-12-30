import { useCallback, useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  FaBuilding,
  FaSignOutAlt,
  FaTachometerAlt,
  FaTimes,
  FaUserShield,
  FaUsers,
} from "react-icons/fa";
import api from "../../api/axios";
import Header from "./Header";
import { getAvatarTone, getInitials } from "../../utils/format";

const NAV_ITEMS = [
  {
    to: "/dashboard",
    label: "Dashboard",
    icon: FaTachometerAlt,
    title: "Dashboard",
    subtitle: "Overview of your workforce and organization",
  },
  {
    to: "/employee",
    label: "Employees",
    icon: FaUsers,
    title: "Employees",
    subtitle: "Manage employee records, codes, and assignments",
  },
  {
    to: "/departments",
    label: "Departments",
    icon: FaBuilding,
    title: "Departments",
    subtitle: "Organize teams and department descriptions",
  },
  {
    to: "/roles",
    label: "Roles",
    icon: FaUserShield,
    title: "Roles",
    subtitle: "Define workspace roles and access codes",
  },
];

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  const currentPage =
    NAV_ITEMS.find((item) => location.pathname.startsWith(item.to)) ||
    NAV_ITEMS[0];

  const handleLogout = useCallback(() => {
    localStorage.removeItem("token");
    navigate("/login", { replace: true });
  }, [navigate]);

  const loadProfile = useCallback(async () => {
    setProfileLoading(true);
    setProfileError("");
    try {
      const res = await api.get("/profile");
      setUser(res.data?.data || null);
    } catch (error) {
      const status = error.response?.status;
      const msg =
        error.response?.data?.message ||
        "Unable to load your profile. Make sure the backend server is running.";
      setProfileError(msg);
      if (status === 401) {
        localStorage.removeItem("token");
        navigate("/login", { replace: true });
      }
    } finally {
      setProfileLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await api.get("/profile");
        if (!active) return;
        setUser(res.data?.data || null);
        setProfileError("");
      } catch (error) {
        if (!active) return;
        const status = error.response?.status;
        setProfileError(
          error.response?.data?.message ||
            "Unable to load your profile. Make sure the backend server is running."
        );
        if (status === 401) {
          localStorage.removeItem("token");
          navigate("/login", { replace: true });
        }
      } finally {
        if (active) setProfileLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [navigate]);

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-[1px] lg:hidden animate-fade-in"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-slate-900 text-slate-300 transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="flex h-16 items-center justify-between border-b border-slate-800/80 px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-extrabold text-white shadow-lg shadow-indigo-500/25">
              EC
            </div>
            <div>
              <span className="block text-sm font-bold tracking-tight text-white">
                EmpCore
              </span>
              <span className="block text-[10px] font-medium uppercase tracking-widest text-slate-400">
                Workforce Hub
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
            aria-label="Close menu"
          >
            <FaTimes className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-5">
          <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
            Management
          </p>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                    isActive
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-900/40"
                      : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0 opacity-90" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom Profile Card */}
        <div className="border-t border-slate-800/80 p-3">
          <div className="flex items-center gap-3 rounded-xl bg-slate-800/60 p-3">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ring-1 ${getAvatarTone(
                user?.name || user?.email
              )}`}
            >
              {getInitials(user?.name || "U")}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-white">
                {user?.name || "Signed in"}
              </p>
              <p className="truncate text-[11px] text-slate-400">
                {user?.email || "Active session"}
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-700 hover:text-rose-300"
              title="Logout"
              aria-label="Logout"
            >
              <FaSignOutAlt className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          title={currentPage.title}
          subtitle={currentPage.subtitle}
          user={user}
          onOpenMenu={() => setSidebarOpen(true)}
          onLogout={handleLogout}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet
            context={{
              user,
              profileLoading,
              profileError,
              retryProfile: loadProfile,
              logout: handleLogout,
            }}
          />
        </main>
      </div>
    </div>
  );
}
