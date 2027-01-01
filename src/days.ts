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

/** The last seven days, oldest first. */
export const week = (now: string) => Array.from({ length: 7 }, (_, i) => text(number(now) - 6 + i));
export const letter = (day: string) => 'SMTWTFS'[new Date(number(day) * 86_400_000).getUTCDay()];

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/** One item for this day. Everyone gets the same one, neighbours in the list are not on neighbouring days, and each comes up once before any repeats. */
export function pickFor(day: string, items: string[]): string {
  let step = Math.max(1, Math.round(items.length * 0.38));
  while (gcd(step, items.length) !== 1) step++;
  return items[(number(day) * step) % items.length];
}
