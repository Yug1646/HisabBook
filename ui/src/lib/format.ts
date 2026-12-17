//? Formatting helpers — dates and money are stored raw, displayed pretty

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

//? "2026-12-16" → "16 Dec 2026" (matches the design's date style)
export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const parts = iso.slice(0, 10).split("-");
  if (parts.length !== 3) return iso;
  const [y, m, d] = parts.map(Number);
  if (!y || !m || !d) return iso;
  return `${String(d).padStart(2, "0")} ${MONTHS[m - 1]} ${y}`;
}

//? Paise → "₹18,500" (ledger) — decimals only when asked for
export function formatMoney(paise: number, decimals = false): string {
  const rupees = paise / 100;
  const formatted = rupees.toLocaleString("en-IN", {
    minimumFractionDigits: decimals ? 2 : 0,
    maximumFractionDigits: decimals ? 2 : 0,
  });
  return `₹${formatted}`;
}

//? Rupees typed by the user → paise stored in the DB (₹1,500.50 → 150050)
export function toPaise(rupees: string): number {
  const value = parseFloat(rupees.replace(/,/g, ""));
  if (Number.isNaN(value)) return 0;
  return Math.round(value * 100);
}

//? Local date as YYYY-MM-DD (matches the <input type="date"> format)
export function todayISO(): string {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

export function errorMessage(err: unknown): string {
  if (err instanceof Error && err.message) return err.message;
  return "Something went wrong";
}
