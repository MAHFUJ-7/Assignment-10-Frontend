export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
export const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export function isValidDateString(value) {
  if (!DATE_RE.test(String(value || ""))) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function isValidEmail(value) {
  return EMAIL_RE.test(String(value || "").trim());
}
