// Calendar-day helpers. A due date marks a day, not a moment, so the value
// always travels in `YYYY-MM-DD` form and is validated before it is stored.
// The comparison helpers work on the server's local calendar day (ADR 0002).

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function isIsoDate(value: string): boolean {
  if (!ISO_DATE_PATTERN.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return false;
  return parsed.toISOString().slice(0, 10) === value;
}

export function localDay(now = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

// Overdue once the local day it is due has ended: a task due today is not overdue.
export function isOverdue(dueDate: string, now = new Date()): boolean {
  return dueDate < localDay(now);
}
