import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FaBuilding,
  FaEdit,
  FaPlus,
  FaSearch,
  FaTimes,
  FaTrash,
} from "react-icons/fa";
import api from "../../api/axios";
import ConfirmModal from "../ui/ConfirmModal";
import StatusBadge from "../ui/StatusBadge";
import Toast from "../ui/Toast";
import { isActiveRecord } from "../../utils/format";

const EMPTY_FORM = {
  department_name: "",
  description: "",
  status: "1",
};

export default function Department() {
  const [departments, setDepartments] = useState([]);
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

  const fetchDepartments = useCallback(async () => {
    try {
      const res = await api.get("/departments");
      const list = Array.isArray(res.data?.data) ? res.data.data : [];
      setDepartments(list.filter(isActiveRecord));
      setLoadError("");
    } catch (error) {
      setLoadError(
        error.response?.data?.message ||
          "Unable to load departments. Ensure the backend server is running."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await api.get("/departments");
        if (!active) return;
        const list = Array.isArray(res.data?.data) ? res.data.data : [];
        setDepartments(list.filter(isActiveRecord));
        setLoadError("");
      } catch (error) {
        if (!active) return;
        setLoadError(
          error.response?.data?.message ||
            "Unable to load departments. Ensure the backend server is running."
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
    if (!query) return departments;
    return departments.filter((dept) =>
      [dept.department_name, dept.description]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(query))
    );
  }, [departments, search]);

  const openAdd = () => {
    setEditingId(null);
    setFormData(EMPTY_FORM);
    setErrors({});
    setShowModal(true);
  };

  const openEdit = (dept) => {
    setEditingId(dept.id);
    setFormData({
      department_name: dept.department_name || "",
      description: dept.description || "",
      status: String(dept.status ?? "1"),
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
    if (!formData.department_name.trim()) {
      next.department_name = "Department name is required";
    }
    if (!formData.description.trim()) {
      next.description = "Description is required";
    }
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
        department_name: formData.department_name.trim(),
        description: formData.description.trim(),
        status: String(formData.status),
      };

      if (editingId) {
        await api.put(`/department/${editingId}`, payload);
        showToast("Department updated successfully.");
      } else {
        await api.post("/saveDepartment", payload);
        showToast("Department added successfully.");
      }

      setShowModal(false);
      setEditingId(null);
      setFormData(EMPTY_FORM);
      await fetchDepartments();
    } catch (error) {
      showToast(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Unable to save department.",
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
      await api.delete(`/department/${deleteTarget.id}`);
      showToast("Department deleted successfully.");
      setDeleteTarget(null);
      await fetchDepartments();
    } catch (error) {
      showToast(
        error.response?.data?.message || "Unable to delete department.",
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
              Departments
            </h2>
            <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-sky-700 ring-1 ring-inset ring-sky-200/70">
              {departments.length}
            </span>
          </div>
          <p className="mt-0.5 text-sm text-slate-500">
            Create and organize your company departments.
          </p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700"
        >
          <FaPlus className="h-3.5 w-3.5" />
          Add Department
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <FaSearch className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search departments..."
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-8 text-sm text-slate-800 placeholder-slate-400 shadow-xs outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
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

      {loadError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {loadError}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-40 animate-pulse rounded-2xl border border-slate-200/80 bg-white"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <FaBuilding className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-sm font-semibold text-slate-800">
            {departments.length === 0
              ? "No departments yet"
              : "No matching departments"}
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            {departments.length === 0
              ? "Create your first department to assign employees."
              : "Try a different search term."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((dept) => (
            <article
              key={dept.id}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600 ring-1 ring-sky-100">
                    <FaBuilding className="h-4 w-4" />
                  </div>
                  <StatusBadge status={dept.status} />
                </div>

                <h3 className="mt-4 text-base font-semibold text-slate-900">
                  {dept.department_name}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-500">
                  {dept.description || "No description provided."}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5">
                <span className="text-xs font-medium text-slate-400">
                  ID #{dept.id}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(dept)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                    title="Edit department"
                    aria-label={`Edit ${dept.department_name}`}
                  >
                    <FaEdit className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(dept)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                    title="Delete department"
                    aria-label={`Delete ${dept.department_name}`}
                  >
                    <FaTrash className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px] animate-fade-in">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-2xl animate-slide-up">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">
                  {editingId ? "Edit Department" : "Add Department"}
                </h3>
                <p className="text-xs text-slate-500">
                  Configure department name, description, and status.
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
                  htmlFor="department_name"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Department Name
                </label>
                <input
                  type="text"
                  id="department_name"
                  name="department_name"
                  placeholder="e.g. Engineering"
                  value={formData.department_name}
                  onChange={handleChange}
                  className={inputClass("department_name")}
                />
                {errors.department_name && (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {errors.department_name}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="description"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  rows={3}
                  placeholder="Briefly describe what this department handles"
                  value={formData.description}
                  onChange={handleChange}
                  className={inputClass("description")}
                />
                {errors.description && (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {errors.description}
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
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Department"
                    : "Save Department"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Department"
        message={`Are you sure you want to delete the "${deleteTarget?.department_name}" department?`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => !deleting && setDeleteTarget(null)}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
