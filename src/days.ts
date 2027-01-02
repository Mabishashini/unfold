/** Days are written as 2027-01-31, in the visitor's own time zone. */
const pad = (n: number) => String(n).padStart(2, '0');
export const today = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
/** Days since 1970. Only the date counts, so clock changes cannot shift it. */
const number = (day: string) => Date.parse(`${day}T00:00:00Z`) / 86_400_000;
const text = (n: number) => new Date(n * 86_400_000).toISOString().slice(0, 10);
export const isDay = (day: unknown): day is string => typeof day === 'string' && /^\d{4}-\d\d-\d\d$/.test(day) && !Number.isNaN(number(day));

/** Days in a row, up to now. A streak is still alive today until the day is over. */
export function streak(days: string[], now: string): number {
  const have = new Set(days);
  let n = number(now);
  if (!have.has(now)) n--;
  let count = 0;
  while (have.has(text(n))) {
    count++;
    n--;
  }
  return count;
}

/** Every run of days in a row, oldest first. */
export function runDays(days: string[]): string[][] {
  const all = [...new Set(days)].sort();
  const out: string[][] = [];
  all.forEach((day, i) => {
    if (i && number(day) === number(all[i - 1]) + 1) out[out.length - 1].push(day);
    else out.push([day]);
  });
  return out;
}
/** The length of every run. */
export const runs = (days: string[]) => runDays(days).map((run) => run.length);

/** Months are written as 2027-01. */
export const moveMonth = (month: string, by: number) => {
  const d = new Date(`${month}-01T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + by);
  return d.toISOString().slice(0, 7);
};
/** The days of a month in rows of seven from Sunday. Empty places are null. */
export function monthCells(month: string): (string | null)[] {
  const first = number(`${month}-01`);
  const count = number(`${moveMonth(month, 1)}-01`) - first;
  const before = new Date(`${month}-01T00:00:00Z`).getUTCDay();
  return [...Array<null>(before).fill(null), ...Array.from({ length: count }, (_, i) => text(first + i))];
}
export const monthName = (month: string) =>
  new Date(`${month}-01T00:00:00Z`).toLocaleDateString('en', {
    month: 'long',
    timeZone: 'UTC',
    year: 'numeric',
  });

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/** One item for this day. Everyone gets the same one, neighbours in the list are not on neighbouring days, and each comes up once before any repeats. */
export function pickFor<T>(day: string, items: T[]): T {
  let step = Math.max(1, Math.round(items.length * 0.38));
  while (gcd(step, items.length) !== 1) step++;
  return items[(number(day) * step) % items.length];
}

export const greeting = (hour: number) => (hour < 4 ? 'Hello, night owl' : hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening');
