import { useCallback, useEffect, useMemo, useState } from "react";
import {
  FaEdit,
  FaPlus,
  FaSearch,
  FaTimes,
  FaTrash,
  FaUsers,
} from "react-icons/fa";
import api from "../../api/axios";
import ConfirmModal from "../ui/ConfirmModal";
import StatusBadge from "../ui/StatusBadge";
import Toast from "../ui/Toast";
import {
  formatDate,
  getAvatarTone,
  getInitials,
  isActiveRecord,
  toDateInputValue,
} from "../../utils/format";

const EMPTY_FORM = {
  user_id: "",
  department_id: "",
  employee_code: "",
  designation: "",
  mobile_no: "",
  joining_date: "",
  status: "1",
};

function Employee() {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [users, setUsers] = useState([]);
  const [newUsers, setNewUsers] = useState([]); 
  const [usersUnavailable, setUsersUnavailable] = useState(false);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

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

  const fetchEmployees = useCallback(async () => {
    try {
      const res = await api.get("/employees");
      const list = Array.isArray(res.data?.data) ? res.data.data : [];
      setEmployees(list.filter(isActiveRecord));
      setLoadError("");
    } catch (error) {
      setLoadError(
        error.response?.data?.message ||
          "Unable to load employees. Ensure the backend server is running."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const [empRes, deptRes, userRes] = await Promise.allSettled([
        api.get("/employees"),
        api.get("/departments"),
        api.get("/users"),
      ]);

      if (!active) return;

      if (empRes.status === "fulfilled") {
        const list = Array.isArray(empRes.value.data?.data)
          ? empRes.value.data.data
          : [];
        setEmployees(list.filter(isActiveRecord));
        setLoadError("");
      } else {
        setLoadError(
          empRes.reason?.response?.data?.message ||
            "Unable to load employees. Ensure the backend server is running."
        );
      }

      if (deptRes.status === "fulfilled") {
        const list = Array.isArray(deptRes.value.data?.data)
          ? deptRes.value.data.data
          : [];
        setDepartments(list.filter(isActiveRecord));
      }

      if (userRes.status === "fulfilled") {
        const list = Array.isArray(userRes.value.data?.data)
          ? userRes.value.data.data
          : [];
        setUsers(list);
        setUsersUnavailable(false);
      } else {
        setUsers([]);
        setUsersUnavailable(true);
      }

      setLoading(false);
    })();

    return () => {
      active = false;
    };
  }, []);

  const filteredEmployees = useMemo(() => {
    const query = search.trim().toLowerCase();
    return employees.filter((emp) => {
      if (statusFilter !== "all" && String(emp.status) !== statusFilter) {
        return false;
      }
      if (!query) return true;
      return [
        emp.userDetails?.name,
        emp.departmentDetails?.department_name,
        emp.employee_code,
        emp.designation,
        emp.mobile_no,
      ]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(query));
    });
  }, [employees, search, statusFilter]);

  const openAddModal = () => {
    setEditingId(null);
    setFormData(EMPTY_FORM);
    setErrors({});
    setShowModal(true);
  };

  const openEditModal = (emp) => {
    setEditingId(emp.id);
    setFormData({
      user_id: String(emp.user_id ?? ""),
      department_id: String(emp.department_id ?? ""),
      employee_code: emp.employee_code || "",
      designation: emp.designation || "",
      mobile_no: emp.mobile_no || "",
      joining_date: toDateInputValue(emp.joining_date),
      status: String(emp.status ?? "1"),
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

  const fetchUser = async () => {
    try{
        const res = await api.get('/users');
        setUsers(res.data.data);
    }
    catch(error){
        console.error("Error while fetching user");
    }
  }

  useEffect(() => {
    fetchUser();
  },[]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.user_id) newErrors.user_id = "Employee user is required";
    if (!formData.department_id)
      newErrors.department_id = "Department is required";
    if (!formData.employee_code.trim())
      newErrors.employee_code = "Employee code is required";
    if (!formData.designation.trim())
      newErrors.designation = "Designation is required";
    if (!formData.mobile_no.trim())
      newErrors.mobile_no = "Mobile number is required";
    if (!formData.joining_date)
      newErrors.joining_date = "Joining date is required";
    if (!formData.status) newErrors.status = "Status is required";
    return newErrors;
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
        user_id: Number(formData.user_id),
        department_id: Number(formData.department_id),
        employee_code: formData.employee_code.trim(),
        designation: formData.designation.trim(),
        mobile_no: formData.mobile_no.trim(),
        joining_date: formData.joining_date,
        status: String(formData.status),
      };

      if (editingId) {
        await api.put(`/employee/${editingId}`, payload);
        showToast("Employee updated successfully.");
      } else {
        await api.post("/saveEmployee", payload);
        showToast("Employee added successfully.");
      }

      setShowModal(false);
      setEditingId(null);
      setFormData(EMPTY_FORM);
      await fetchEmployees();
    } catch (error) {
      showToast(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Unable to save employee. Please check the fields and try again.",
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
      await api.delete(`/employee/${deleteTarget.id}`);
      showToast("Employee deleted successfully.");
      setDeleteTarget(null);
      await fetchEmployees();
    } catch (error) {
      showToast(
        error.response?.data?.message || "Unable to delete employee.",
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
      {/* Toolbar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              Employee Directory
            </h2>
            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-indigo-700 ring-1 ring-inset ring-indigo-200/70">
              {employees.length}
            </span>
          </div>
          <p className="mt-0.5 text-sm text-slate-500">
            Search, filter, and manage all employee profiles.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700"
        >
          <FaPlus className="h-3.5 w-3.5" />
          Add Employee
        </button>
      </div>

      {/* Filters + Table Card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <FaSearch className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, code, department..."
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

          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
            {[
              { key: "all", label: "All" },
              { key: "1", label: "Active" },
              { key: "2", label: "Inactive" },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  statusFilter === tab.key
                    ? "bg-white text-indigo-600 shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {loadError && (
          <div className="border-b border-rose-100 bg-rose-50 px-5 py-3 text-sm font-medium text-rose-700">
            {loadError}
          </div>
        )}

        {loading ? (
          <div className="space-y-3 p-6">
            {[1, 2, 3, 4].map((row) => (
              <div
                key={row}
                className="h-14 animate-pulse rounded-xl bg-slate-100"
              />
            ))}
          </div>
        ) : filteredEmployees.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <FaUsers className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-sm font-semibold text-slate-800">
              {employees.length === 0
                ? "No employees yet"
                : "No matching employees"}
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              {employees.length === 0
                ? "Add your first employee to start building the directory."
                : "Try adjusting your search query or status filter."}
            </p>
            {employees.length === 0 && (
              <button
                type="button"
                onClick={openAddModal}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700"
              >
                <FaPlus className="h-3 w-3" />
                Add Employee
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5">#</th>
                  <th className="px-4 py-3.5">Employee</th>
                  <th className="px-4 py-3.5">Code</th>
                  <th className="px-4 py-3.5">Department</th>
                  <th className="px-4 py-3.5">Mobile</th>
                  <th className="px-4 py-3.5">Joined</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredEmployees.map((emp, index) => {
                  const displayName =
                    emp.userDetails?.name || `User #${emp.user_id}`;
                  return (
                    <tr
                      key={emp.id}
                      className="transition hover:bg-slate-50/80"
                    >
                      <td className="px-5 py-3.5 text-xs font-medium tabular-nums text-slate-400">
                        {index + 1}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold ring-1 ${getAvatarTone(
                              displayName
                            )}`}
                          >
                            {getInitials(displayName)}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-slate-900">
                              {displayName}
                            </p>
                            <p className="truncate text-xs text-slate-500">
                              {emp.designation || "—"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-medium text-slate-700">
                          {emp.employee_code || "—"}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="inline-flex rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">
                          {emp.departmentDetails?.department_name || "—"}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs tabular-nums text-slate-600">
                        {emp.mobile_no || "—"}
                      </td>
                      <td className="px-4 py-3.5 text-xs tabular-nums text-slate-600">
                        {formatDate(emp.joining_date)}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={emp.status} />
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(emp)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                            title="Edit employee"
                            aria-label={`Edit ${displayName}`}
                          >
                            <FaEdit className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(emp)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                            title="Delete employee"
                            aria-label={`Delete ${displayName}`}
                          >
                            <FaTrash className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px] animate-fade-in">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl animate-slide-up">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">
                  {editingId ? "Edit Employee" : "Add Employee"}
                </h3>
                <p className="text-xs text-slate-500">
                  {editingId
                    ? "Update employee assignment and contact details."
                    : "Enter details to register a new employee profile."}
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
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="user_id"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    User Account
                  </label>
                  {usersUnavailable ? (
                    <>
                      <input
                        type="number"
                        min="1"
                        id="user_id"
                        name="user_id"
                        placeholder="Enter User ID"
                        value={formData.user_id}
                        onChange={handleChange}
                        className={inputClass("user_id")}
                      />
                      <p className="mt-1 text-[11px] text-amber-600">
                        <code>/api/users</code> is unavailable on the backend —
                        enter a numeric user ID.
                      </p>
                    </>
                  ) : (
                    <select
                      id="user_id"
                      name="user_id"
                      value={formData.user_id}
                      onChange={handleChange}
                      className={inputClass("user_id")}
                    >
                      <option value="">Select user</option>
                      {users.map((user) => (
                        <option key={user.id} value={user.id}>
                          {user.name}
                        </option>
                      ))}
                    </select>
                  )}
                  {errors.user_id && (
                    <p className="mt-1 text-xs font-medium text-rose-600">
                      {errors.user_id}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="department_id"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Department
                  </label>
                  <select
                    id="department_id"
                    name="department_id"
                    value={formData.department_id}
                    onChange={handleChange}
                    className={inputClass("department_id")}
                  >
                    <option value="">Select department</option>
                    {departments.map((dept) => (
                      <option key={dept.id} value={dept.id}>
                        {dept.department_name}
                      </option>
                    ))}
                  </select>
                  {errors.department_id && (
                    <p className="mt-1 text-xs font-medium text-rose-600">
                      {errors.department_id}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="employee_code"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Employee Code
                  </label>
                  <input
                    type="text"
                    id="employee_code"
                    name="employee_code"
                    placeholder="e.g. EMP-001"
                    value={formData.employee_code}
                    onChange={handleChange}
                    className={inputClass("employee_code")}
                  />
                  {errors.employee_code && (
                    <p className="mt-1 text-xs font-medium text-rose-600">
                      {errors.employee_code}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="designation"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Designation
                  </label>
                  <input
                    type="text"
                    id="designation"
                    name="designation"
                    placeholder="e.g. Software Engineer"
                    value={formData.designation}
                    onChange={handleChange}
                    className={inputClass("designation")}
                  />
                  {errors.designation && (
                    <p className="mt-1 text-xs font-medium text-rose-600">
                      {errors.designation}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="mobile_no"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    id="mobile_no"
                    name="mobile_no"
                    placeholder="e.g. 9876543210"
                    value={formData.mobile_no}
                    onChange={handleChange}
                    className={inputClass("mobile_no")}
                  />
                  {errors.mobile_no && (
                    <p className="mt-1 text-xs font-medium text-rose-600">
                      {errors.mobile_no}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="joining_date"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Joining Date
                  </label>
                  <input
                    type="date"
                    id="joining_date"
                    name="joining_date"
                    value={formData.joining_date}
                    onChange={handleChange}
                    className={inputClass("joining_date")}
                  />
                  {errors.joining_date && (
                    <p className="mt-1 text-xs font-medium text-rose-600">
                      {errors.joining_date}
                    </p>
                  )}
                </div>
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
                {errors.status && (
                  <p className="mt-1 text-xs font-medium text-rose-600">
                    {errors.status}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:bg-indigo-400"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Employee"
                    : "Save Employee"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Employee"
        message={`Are you sure you want to remove ${
          deleteTarget?.userDetails?.name ||
          deleteTarget?.employee_code ||
          "this employee"
        }?`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => !deleting && setDeleteTarget(null)}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}

export default Employee;
