import { useEffect } from "react";
import { FaCheckCircle, FaExclamationCircle, FaTimes } from "react-icons/fa";

export default function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(onClose, 3600);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;

  const isError = toast.type === "error";

  return (
    <div className="fixed bottom-5 right-5 z-[60] max-w-sm animate-toast-in">
      <div
        className={`flex items-start gap-3 rounded-xl border px-4 py-3 shadow-lg backdrop-blur-sm ${
          isError
            ? "border-rose-200 bg-rose-50/95 text-rose-800"
            : "border-emerald-200 bg-white/95 text-slate-800"
        }`}
        role="status"
      >
        {isError ? (
          <FaExclamationCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
        ) : (
          <FaCheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
        )}
        <p className="text-sm font-medium leading-snug">{toast.message}</p>
        <button
          type="button"
          onClick={onClose}
          className="ml-auto -mr-1 rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          aria-label="Close notification"
        >
          <FaTimes className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}
