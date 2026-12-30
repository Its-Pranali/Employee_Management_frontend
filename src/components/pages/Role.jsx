import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FaEdit,
  FaPlus,
  FaSearch,
  FaTimes,
  FaTrash,
  FaUserShield,
} from "react-icons/fa";
import api from "../../api/axios";
import ConfirmModal from "../ui/ConfirmModal";
import StatusBadge from "../ui/StatusBadge";
import Toast from "../ui/Toast";
import { isActiveRecord } from "../../utils/format";

const EMPTY_FORM = {
  role_name: "",
  code: "",
  status: "1",
};

export default function Role() {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type });
  }, []);

  const fetchRoles = useCallback(async () => {
    try {
      const res = await api.get("/roles");
      const list = Array.isArray(res.data?.data) ? res.data.data : [];
      setRoles(list.filter(isActiveRecord));
      setLoadError("");
    } catch (error) {
      setLoadError(
        error.response?.data?.message ||
          "Unable to load roles. Ensure the backend server is running."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await api.get("/roles");
        if (!active) return;
        const list = Array.isArray(res.data?.data) ? res.data.data : [];
        setRoles(list.filter(isActiveRecord));
        setLoadError("");
      } catch (error) {
        if (!active) return;
        setLoadError(
          error.response?.data?.message ||
            "Unable to load roles. Ensure the backend server is running."
        );
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return roles;
    return roles.filter((role) =>
      [role.role_name, role.code]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(query))
    );
  }, [roles, search]);

  const openAdd = () => {
    setEditingId(null);
    setFormData(EMPTY_FORM);
    setErrors({});
    setShowModal(true);
  };

  const openEdit = (role) => {
    setEditingId(role.id);
    setFormData({
      role_name: role.role_name || "",
      code: role.code || "",
      status: String(role.status ?? "1"),
    });
    setErrors({});
    setShowModal(true);
  };

  const closeModal = () => {
    if (saving) return;
    setShowModal(false);
    setEditingId(null);
    setFormData(EMPTY_FORM);
    setErrors({});
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const next = {};
    if (!formData.role_name.trim()) next.role_name = "Role name is required";
    if (!formData.code.trim()) next.code = "Role code is required";
    return next;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSaving(true);
    try {
      const payload = {
        role_name: formData.role_name.trim(),
        code: formData.code.trim().toUpperCase(),
        status: String(formData.status),
      };

      if (editingId) {
        await api.put(`/role/${editingId}`, payload);
        showToast("Role updated successfully.");
      } else {
        await api.post("/saveRole", payload);
        showToast("Role added successfully.");
      }

      setShowModal(false);
      setEditingId(null);
      setFormData(EMPTY_FORM);
      await fetchRoles();
    } catch (error) {
      showToast(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Unable to save role.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/role/${deleteTarget.id}`);
      showToast("Role deleted successfully.");
      setDeleteTarget(null);
      await fetchRoles();
    } catch (error) {
      showToast(
        error.response?.data?.message || "Unable to delete role.",
        "error"
      );
    } finally {
      setDeleting(false);
    }
  };

  const inputClass = (field) =>
    `w-full rounded-xl border bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:bg-white focus:ring-2 ${
      errors[field]
        ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
        : "border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20"
    }`;

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              Roles &amp; Access
            </h2>
            <span className="rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-violet-700 ring-1 ring-inset ring-violet-200/70">
              {roles.length}
            </span>
          </div>
          <p className="mt-0.5 text-sm text-slate-500">
            Define user roles and codes available across the system.
          </p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700"
        >
          <FaPlus className="h-3.5 w-3.5" />
          Add Role
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="border-b border-slate-100 p-4">
          <div className="relative max-w-sm">
            <FaSearch className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by role name or code..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-9 pr-8 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-600"
                aria-label="Clear search"
              >
                <FaTimes className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>

        {loadError && (
          <div className="border-b border-rose-100 bg-rose-50 px-5 py-3 text-sm font-medium text-rose-700">
            {loadError}
          </div>
        )}

        {loading ? (
          <div className="space-y-3 p-6">
            {[1, 2, 3].map((row) => (
              <div
                key={row}
                className="h-12 animate-pulse rounded-xl bg-slate-100"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <FaUserShield className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-sm font-semibold text-slate-800">
              {roles.length === 0 ? "No roles yet" : "No matching roles"}
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              {roles.length === 0
                ? "Add a role like Admin, Manager, or Employee to get started."
                : "Try a different search term."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[540px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5">#</th>
                  <th className="px-4 py-3.5">Role Name</th>
                  <th className="px-4 py-3.5">Code</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((role, index) => (
                  <tr
                    key={role.id}
                    className="transition hover:bg-slate-50/80"
                  >
                    <td className="px-5 py-3.5 text-xs font-medium tabular-nums text-slate-400">
                      {index + 1}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600 ring-1 ring-violet-100">
                          <FaUserShield className="h-4 w-4" />
                        </div>
                        <span className="font-semibold text-slate-900">
                          {role.role_name}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex rounded-md bg-slate-100 px-2.5 py-0.5 font-mono text-xs font-medium text-slate-700">
                        {role.code}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={role.status} />
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(role)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                          title="Edit role"
                          aria-label={`Edit ${role.role_name}`}
                        >
                          <FaEdit className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(role)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                          title="Delete role"
                          aria-label={`Delete ${role.role_name}`}
                        >
                          <FaTrash className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px] animate-fade-in">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-2xl animate-slide-up">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">
                  {editingId ? "Edit Role" : "Add Role"}
                </h3>
                <p className="text-xs text-slate-500">
                  Assign a clear role name and short identifier code.
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                aria-label="Close modal"
              >
                <FaTimes className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-6" noValidate>
              <div>
                <label
                  htmlFor="role_name"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Role Name
                </label>
                <input
                  type="text"
                  id="role_name"
                  name="role_name"
                  placeholder="e.g. Manager"
                  value={formData.role_name}
                  onChange={handleChange}
                  className={inputClass("role_name")}
                />
                {errors.role_name && (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {errors.role_name}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="code"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Role Code
                </label>
                <input
                  type="text"
                  id="code"
                  name="code"
                  placeholder="e.g. MGR"
                  value={formData.code}
                  onChange={handleChange}
                  className={inputClass("code")}
                />
                {errors.code && (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {errors.code}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="status"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Status
                </label>
                <select
                  id="status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className={inputClass("status")}
                >
                  <option value="1">Active</option>
                  <option value="2">Inactive</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:bg-indigo-400"
                >
                  {saving ? "Saving..." : editingId ? "Update Role" : "Save Role"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Role"
        message={`Are you sure you want to delete the "${deleteTarget?.role_name}" role?`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => !deleting && setDeleteTarget(null)}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
