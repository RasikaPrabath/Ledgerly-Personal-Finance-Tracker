/** Pure date/month helpers shared by client and server. Client-safe. */

export function monthStart(input: string | Date): string {
  if (typeof input === "string") {
    const parts = input.split("-");
    const y = Number(parts[0]);
    const m = Number(parts[1]);
    if (y && m) {
      return `${y}-${String(m).padStart(2, "0")}-01`;
    }
  }
  const d = typeof input === "string" ? new Date(input) : input;
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-01`;
}

export function currentMonth(): string {
  return monthStart(new Date());
}

export function addMonthsToMonth(month: string, delta: number): string {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y!, m! - 1 + delta, 1));
  return monthStart(d);
}

export function monthEnd(month: string): string {
  const next = addMonthsToMonth(month, 1);
  const d = new Date(`${next}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

/** Returns the exact total number of days in the specified month (e.g., 28, 29, 30, or 31). */
export function getDaysInMonth(month: string = currentMonth()): number {
  const [y, m] = month.split("-").map(Number);
  return new Date(y!, m!, 0).getDate();
}

export function monthLabel(month: string): string {
  const d = new Date(`${month.slice(0, 10)}T00:00:00Z`);
  return d.toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
}

export function shortMonthLabel(month: string): string {
  const d = new Date(`${month.slice(0, 10)}T00:00:00Z`);
  return d.toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });
}

export function todayISO(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function advanceDate(date: string, frequency: "weekly" | "monthly" | "yearly"): string {
  const d = new Date(`${date.slice(0, 10)}T00:00:00Z`);
  if (frequency === "weekly") d.setUTCDate(d.getUTCDate() + 7);
  else if (frequency === "monthly") d.setUTCMonth(d.getUTCMonth() + 1);
  else d.setUTCFullYear(d.getUTCFullYear() + 1);
  return d.toISOString().slice(0, 10);
}

export function lastNMonths(n: number, endMonth = currentMonth()): string[] {
  return Array.from({ length: n }, (_, i) => addMonthsToMonth(endMonth, i - (n - 1)));
}
