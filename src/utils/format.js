export function getInitials(name = "") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const AVATAR_TONES = [
  "bg-indigo-100 text-indigo-700 ring-indigo-200/70",
  "bg-emerald-100 text-emerald-700 ring-emerald-200/70",
  "bg-sky-100 text-sky-700 ring-sky-200/70",
  "bg-violet-100 text-violet-700 ring-violet-200/70",
  "bg-amber-100 text-amber-700 ring-amber-200/70",
  "bg-rose-100 text-rose-700 ring-rose-200/70",
];

export function getAvatarTone(seed = "") {
  const str = String(seed);
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_TONES[Math.abs(hash) % AVATAR_TONES.length];
}

export function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function toDateInputValue(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

export function isActiveRecord(record) {
  return String(record?.status) !== "0";
}
