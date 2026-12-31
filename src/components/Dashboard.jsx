import { useEffect, useMemo, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import {
  FaArrowRight,
  FaBuilding,
  FaExclamationTriangle,
  FaRedo,
  FaUserCheck,
  FaUserShield,
  FaUsers,
} from "react-icons/fa";
import api from "../api/axios";
import StatusBadge from "./ui/StatusBadge";
import {
  formatDate,
  getAvatarTone,
  getInitials,
  isActiveRecord,
} from "../utils/format";

export default function Dashboard() {
  const { user, profileLoading, profileError, retryProfile, logout } =
    useOutletContext() || {};

  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roleCount, setRoleCount] = useState([]);
  const [departmentCount, setDepartmentCount] = useState([]);
  const [employeeCount, setEmployeeCount] = useState([]);

  useEffect(() => {
    let active = true;
    (async () => {
      const [empRes, deptRes, roleRes] = await Promise.allSettled([
        api.get("/employees"),
        api.get("/departments"),
        api.get("/roles"),
      ]);

      if (!active) return;

      if (empRes.status === "fulfilled") {
        const list = Array.isArray(empRes.value.data?.data)
          ? empRes.value.data.data
          : [];
        setEmployees(list.filter(isActiveRecord));
      }
      if (deptRes.status === "fulfilled") {
        const list = Array.isArray(deptRes.value.data?.data)
          ? deptRes.value.data.data
          : [];
        setDepartments(list.filter(isActiveRecord));
      }
      if (roleRes.status === "fulfilled") {
        const list = Array.isArray(roleRes.value.data?.data)
          ? roleRes.value.data.data
          : [];
        setRoles(list.filter(isActiveRecord));
      }

      setLoading(false);
    })();

    return () => {
      active = false;
    };
  }, []);

  const activeEmployees = useMemo(
    () => employees.filter((e) => String(e.status) === "1").length,
    [employees]
  );

  const recentEmployees = useMemo(
    () => [...employees].slice(-5).reverse(),
    [employees]
  );

  const departmentBreakdown = useMemo(() => {
    const counts = new Map();
    employees.forEach((emp) => {
      const id = emp.department_id;
      counts.set(id, (counts.get(id) || 0) + 1);
    });

    return departments
      .map((dept) => ({
        id: dept.id,
        name: dept.department_name,
        count: counts.get(dept.id) || 0,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [departments, employees]);

  const maxDeptCount = Math.max(
    1,
    ...departmentBreakdown.map((dept) => dept.count)
  );

  const stats = [
    {
      label: "Total Employees",
      value: employees.length,
      icon: FaUsers,
      accent: "bg-indigo-50 text-indigo-600 ring-indigo-100",
      to: "/employee",
    },
    {
      label: "Active Employees",
      value: employeeCount,
      icon: FaUserCheck,
      accent: "bg-emerald-50 text-emerald-600 ring-emerald-100",
      to: "/employee",
    },
    {
      label: "Departments",
      value: departmentCount,
      icon: FaBuilding,
      accent: "bg-sky-50 text-sky-600 ring-sky-100",
      to: "/departments",
    },
    {
      label: "Roles",
      // value: roles.length,
      value: roleCount,
      icon: FaUserShield,
      accent: "bg-violet-50 text-violet-600 ring-violet-100",
      to: "/roles",
    },
  ];

  const fetchRoleCount = async() => {
    try {
      const res = await api.get("/role/count");
      console.log("RoleCount", res.data.totalCount);
      setRoleCount(res.data.totalCount);
    } catch (error) {
      console.error("Error while fetching role count", error);
    }
  }

  const fetchDepartmentCount = async () => {
    try{
      const res = await api.get('/department/count');
      setDepartmentCount(res.data.totalCount);
    }
    catch(error){
      console.error("Error while fetching department count",error);
    }
  }

  const fetchEmployeeCount = async () => {
    try{
      const res = await api.get('/employee/count');
      setEmployeeCount(res.data.totalCount);
    }
    catch(error){
      console.error("Error while fetching employee count",error);
    }
  }

  useEffect(()=>{
     fetchRoleCount();
     fetchDepartmentCount();
     fetchEmployeeCount();
  },[]);

  if (profileError && !user) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <FaExclamationTriangle className="h-5 w-5" />
        </div>
        <h2 className="mt-4 text-lg font-semibold text-slate-900">
          Could not load your profile
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
          {profileError}
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={retryProfile}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700"
          >
            <FaRedo className="h-3.5 w-3.5" />
            Retry
          </button>
          <button
            type="button"
            onClick={logout}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Back to login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-6 text-white shadow-lg sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-indigo-500/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-violet-500/20 blur-3xl" />

        <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-lg font-bold text-white ring-1 ring-white/20 backdrop-blur-sm">
              {profileLoading ? "…" : getInitials(user?.name || "U")}
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-indigo-300">
                Welcome back
              </p>
              <h2 className="mt-0.5 text-2xl font-bold tracking-tight">
                {profileLoading ? "Loading profile..." : user?.name || "User"}
              </h2>
              <p className="mt-0.5 text-sm text-slate-300">
                {user?.email || "Manage your workforce from one place"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/employee"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 shadow-sm transition hover:bg-indigo-50"
            >
              Manage Employees
              <FaArrowRight className="h-3 w-3" />
            </Link>
            <Link
              to="/departments"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-medium text-white backdrop-blur-sm transition hover:bg-white/20"
            >
              Departments
            </Link>
          </div>
        </div>
      </section>

      {/* KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              to={item.to}
              className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {item.label}
                </span>
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ring-1 ${item.accent}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-4 flex items-end justify-between">
                <p className="text-3xl font-bold tabular-nums tracking-tight text-slate-900">
                  {loading ? (
                    <span className="inline-block h-8 w-12 animate-pulse rounded-lg bg-slate-100" />
                  ) : (
                    item.value
                  )}
                </p>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 opacity-80 transition group-hover:translate-x-0.5 group-hover:opacity-100">
                  View
                  <FaArrowRight className="h-2.5 w-2.5" />
                </span>
              </div>
            </Link>
          );
        })}
      </section>

      {/* Bottom Grid */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent Employees */}
        <div className="rounded-2xl border border-slate-200/80 bg-white shadow-xs lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Recent Employees
              </h3>
              <p className="text-xs text-slate-500">
                Latest team members in your directory
              </p>
            </div>
            <Link
              to="/employee"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 hover:underline"
            >
              View all
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3 p-6">
              {[1, 2, 3].map((row) => (
                <div
                  key={row}
                  className="h-12 animate-pulse rounded-xl bg-slate-100"
                />
              ))}
            </div>
          ) : recentEmployees.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <FaUsers className="h-5 w-5" />
              </div>
              <p className="mt-3 text-sm font-medium text-slate-700">
                No employees added yet
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Head to the Employees page to add your first team member.
              </p>
              <Link
                to="/employee"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700"
              >
                Go to Employees
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="px-6 py-3">Employee</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Joined</th>
                    <th className="px-6 py-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentEmployees.map((emp) => {
                    const empName =
                      emp.userDetails?.name || emp.employee_code || "Employee";
                    return (
                      <tr
                        key={emp.id}
                        className="transition hover:bg-slate-50/70"
                      >
                        <td className="px-6 py-3.5">
                          <div className="flex items-center gap-3">
                            <div
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold ring-1 ${getAvatarTone(
                                empName
                              )}`}
                            >
                              {getInitials(empName)}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate font-medium text-slate-900">
                                {empName}
                              </p>
                              <p className="truncate text-xs text-slate-500">
                                {emp.designation || "—"}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="inline-flex items-center rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                            {emp.departmentDetails?.department_name || "—"}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-xs tabular-nums text-slate-500">
                          {formatDate(emp.joining_date)}
                        </td>
                        <td className="px-6 py-3.5 text-right">
                          <StatusBadge status={emp.status} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Department Breakdown */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Department Distribution
              </h3>
              <p className="text-xs text-slate-500">
                Employees across departments
              </p>
            </div>
            <Link
              to="/departments"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 hover:underline"
            >
              Manage
            </Link>
          </div>

          {loading ? (
            <div className="mt-6 space-y-4">
              {[1, 2, 3].map((row) => (
                <div
                  key={row}
                  className="h-10 animate-pulse rounded-lg bg-slate-100"
                />
              ))}
            </div>
          ) : departmentBreakdown.length === 0 ? (
            <div className="mt-8 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center">
              <p className="text-xs font-medium text-slate-600">
                No departments available yet.
              </p>
              <Link
                to="/departments"
                className="mt-2 inline-block text-xs font-semibold text-indigo-600 hover:underline"
              >
                Create a department
              </Link>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {departmentBreakdown.map((dept) => {
                const percent = Math.round((dept.count / maxDeptCount) * 100);
                return (
                  <div key={dept.id}>
                    <div className="mb-1.5 flex items-center justify-between text-sm">
                      <span className="truncate font-medium text-slate-700">
                        {dept.name}
                      </span>
                      <span className="ml-2 shrink-0 text-xs font-semibold tabular-nums text-slate-500">
                        {dept.count}{" "}
                        {dept.count === 1 ? "employee" : "employees"}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-500"
                        style={{
                          width: `${dept.count > 0 ? Math.max(percent, 8) : 0}%`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
