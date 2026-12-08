export const WEEK_LETTERS = ["L", "M", "M", "J", "V", "S", "D"];

export function pad(n: number): string {
  return String(n).padStart(2, "0");
}

/** Clé de date locale (jamais d'UTC) */
export function toKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function fromKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDaysKey(key: string, n: number): string {
  const d = fromKey(key);
  d.setDate(d.getDate() + n);
  return toKey(d);
}

export function todayKey(): string {
  return toKey(new Date());
}

export function cap(s: string): string {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
}

const longFmt = new Intl.DateTimeFormat("fr-FR", { weekday: "long", day: "numeric", month: "long" });
const monthFmt = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" });

/** « Mardi 8 décembre » */
export function formatLong(key: string): string {
  return cap(longFmt.format(fromKey(key)));
}

export function formatMonthYear(key: string): string {
  return cap(monthFmt.format(fromKey(key)));
}

/** Lundi -> dimanche de la semaine contenant la date */
export function weekKeys(key: string): string[] {
  const d = fromKey(key);
  const offset = (d.getDay() + 6) % 7;
  const start = addDaysKey(key, -offset);
  return Array.from({ length: 7 }, (_, i) => addDaysKey(start, i));
}

export function dayNumber(key: string): number {
  return fromKey(key).getDate();
}

export function relativeLabel(key: string, today: string): string | null {
  if (key === today) return "Aujourd'hui";
  if (key === addDaysKey(today, 1)) return "Demain";
  if (key === addDaysKey(today, 2)) return "Après-demain";
  if (key === addDaysKey(today, -1)) return "Hier";
  return null;
}

export function timeToMinutes(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}
