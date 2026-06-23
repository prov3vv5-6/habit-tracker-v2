// Date helpers. The streak's start date is the single source of truth — the
// day count is always derived as (today - start_date), which is what makes it
// tick up by one on its own when a new day arrives.

export function todayISO(): string {
  return toISO(new Date());
}

export function toISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseISO(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d); // local midnight
}

/** Whole days between an ISO start date and today. Never negative. */
export function daysSince(startISO: string, todayOverride?: string): number {
  const start = parseISO(startISO);
  const today = parseISO(todayOverride ?? todayISO());
  const diff = Math.floor((today.getTime() - start.getTime()) / 86_400_000);
  return Math.max(0, diff);
}

/** The start date that, as of today, yields the given number of days. */
export function startDateForDays(days: number, todayOverride?: string): string {
  const d = parseISO(todayOverride ?? todayISO());
  d.setDate(d.getDate() - Math.max(0, Math.trunc(days)));
  return toISO(d);
}
