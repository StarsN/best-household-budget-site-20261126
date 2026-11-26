// Hearth — formatting helpers: money, dates and months. No dependencies.

export const CURRENCY = "USD";

/** Format cents as $1,234.56 (sign included when negative). */
export function money(cents, { sign = false } = {}) {
  const n = cents / 100;
  const abs = Math.abs(n).toLocaleString("en-US", {
    style: "currency",
    currency: CURRENCY,
    minimumFractionDigits: n % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });
  if (n < 0) return `-${abs}`;
  if (sign && n > 0) return `+${abs}`;
  return abs;
}

/** "Nov 2026" for a "2026-11" month key. */
export function monthName(key) {
  const [y, m] = key.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

/** "Nov 26, 2026" for an ISO date. */
export function shortDate(iso) {
  const d = new Date(`${iso}T12:00:00`);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

/** "2026-11" for a Date (local time). */
export function monthKeyOf(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

/** "2026-11-26" for a Date (local time). */
export function isoOf(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Shift a "2026-11" month key by n months. */
export function shiftMonth(key, n) {
  const [y, m] = key.split("-").map(Number);
  const d = new Date(y, m - 1 + n, 1);
  return monthKeyOf(d);
}

/** Whole percent, rounded, clamped to 0..100 for bars. */
export function pct(part, whole) {
  if (!whole || whole <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((part / whole) * 100)));
}
