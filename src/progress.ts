import { isDay } from './days';

/**
 * What this visitor has watched. It lives in their browser. If they sign in, account.ts keeps a copy on the server.
 * `days` are the days they finished a story, for the streak. `time` is when this was last changed.
 */
export type Progress = { done: string[]; part: Record<string, number>; days: string[]; last?: string; time?: number };
const KEY = 'unfold-progress';

export const empty = (): Progress => ({ done: [], part: {}, days: [] });

/** Reads saved text, and starts fresh if it is missing or broken. */
export function parse(text: string | null): Progress {
  try {
    const data = JSON.parse(text ?? '');
    const done = Array.isArray(data.done) ? data.done.filter((id: unknown) => typeof id === 'string') : [];
    const part = Object.fromEntries(Object.entries(data.part ?? {}).filter(([, n]) => Number.isInteger(n) && (n as number) >= 0)) as Record<string, number>;
    const days = Array.isArray(data.days) ? data.days.filter(isDay) : [];
    const time = typeof data.time === 'number' ? data.time : undefined;
    return { done, part, days, time, last: typeof data.last === 'string' ? data.last : undefined };
  } catch {
    return empty();
  }
}

/** Notes that scene number `scene` of `total` is on screen. Reaching the last scene counts as watched, and counts for the day. */
export function visit(p: Progress, id: string, scene: number, total: number, day: string): Progress {
  const part = { ...p.part };
  delete part[id];
  const end = scene >= total - 1;
  if (!end && scene > 0) part[id] = scene;
  const add = (list: string[], item: string) => (end && !list.includes(item) ? [...list, item] : list);
  return { done: add(p.done, id), part, days: add(p.days, day), last: id };
}

/** Joins the progress of two devices. Nothing watched is ever lost, and the newer one decides where to continue. */
export function merge(a: Progress, b: Progress): Progress {
  const [older, newer] = (a.time ?? 0) > (b.time ?? 0) ? [b, a] : [a, b];
  const join = (x: string[], y: string[]) => [...new Set([...x, ...y])];
  const done = join(older.done, newer.done);
  const open = Object.entries(older.part).filter(([id]) => !done.includes(id));
  return {
    done,
    part: { ...Object.fromEntries(open), ...newer.part },
    days: join(older.days, newer.days).sort(),
    last: newer.last ?? older.last,
    time: newer.time ?? older.time,
  };
}

/** What to offer next: the unfinished story they had open, or else the next one they have not watched. */
export function next(p: Progress, order: string[]): { id: string; resume: boolean } | undefined {
  if (p.last && p.part[p.last]) return { id: p.last, resume: true };
  const from = p.last ? order.indexOf(p.last) + 1 : 0;
  const id = [...order.slice(from), ...order.slice(0, from)].find((x) => !p.done.includes(x));
  return id ? { id, resume: false } : undefined;
}

let now: Progress | undefined;
export function load(): Progress {
  if (!now) {
    try {
      now = parse(localStorage.getItem(KEY));
    } catch {
      now = empty();
    }
  }
  return now;
}
let listener = () => {};
/** Calls `f` after each change made here, but not after `replace`. */
export const onSave = (f: () => void) => (listener = f);
export function save(p: Progress) {
  replace({ ...p, time: Date.now() });
  listener();
}
export function replace(p: Progress) {
  now = p;
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    // Private windows may refuse. Progress then lasts until the page closes.
  }
}
