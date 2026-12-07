// Calendar-day helpers. A due date marks a day, not a moment, so the value
// always travels in `YYYY-MM-DD` form and is validated before it is stored.
// The comparison helper answers whether a stored day has already passed.

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function isIsoDate(value: string): boolean {
  if (!ISO_DATE_PATTERN.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return false;
  return parsed.toISOString().slice(0, 10) === value;
}

export function isOverdue(dueDate: string, now = new Date()): boolean {
  return new Date(`${dueDate}T00:00:00Z`).getTime() < now.getTime();
}
