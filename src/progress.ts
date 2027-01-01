import { isDay } from './days';

/**
 * What this visitor has watched. It lives in their browser. If they sign in, account.ts keeps a copy on the server.
 * `part` is the scene to continue from, and `seen` are the scenes played so far, both for unfinished stories.
 * `days` are the days they finished a story, for the streak. `time` is when this was last changed.
 */
export type Progress = { done: string[]; part: Record<string, number>; seen: Record<string, number[]>; days: string[]; last?: string; time?: number };
const KEY = 'unfold-progress';

export const empty = (): Progress => ({ done: [], part: {}, seen: {}, days: [] });

/** Reads saved text, and starts fresh if it is missing or broken. */
export function parse(text: string | null): Progress {
  try {
    const data = JSON.parse(text ?? '');
    const done = Array.isArray(data.done) ? data.done.filter((id: unknown) => typeof id === 'string') : [];
    const part = Object.fromEntries(Object.entries(data.part ?? {}).filter(([, n]) => Number.isInteger(n) && (n as number) >= 0)) as Record<string, number>;
    const days = Array.isArray(data.days) ? data.days.filter(isDay) : [];
    const seen = Object.fromEntries(Object.entries(data.seen ?? {}).filter(([, list]) => Array.isArray(list) && list.every(Number.isInteger))) as Record<
      string,
      number[]
    >;
    const time = typeof data.time === 'number' ? data.time : undefined;
    return { done, part, seen, days, time, last: typeof data.last === 'string' ? data.last : undefined };
  } catch {
    return empty();
  }
}

/** Remembers where to continue. Only looking at the first scene, or opening a watched story again, changes nothing. */
export function visit(p: Progress, id: string, scene: number, total: number): Progress {
  if (p.done.includes(id) || scene === 0 || scene >= total - 1) return p;
  return { ...p, part: { ...p.part, [id]: scene }, last: id };
}

/** A story counts as watched when its last scene and most of the others have really played. Skipping to the end is not enough. */
export const ENOUGH = 0.8;
export function played(p: Progress, id: string, scene: number, total: number, day: string): Progress {
  const scenes = [...new Set([...(p.seen[id] ?? []), scene])];
  if (!scenes.includes(total - 1) || scenes.length < total * ENOUGH) return { ...p, seen: { ...p.seen, [id]: scenes } };
  const add = (list: string[], item: string) => (list.includes(item) ? list : [...list, item]);
  const without = <T>(list: Record<string, T>) => Object.fromEntries(Object.entries(list).filter(([x]) => x !== id));
  return { ...p, done: add(p.done, id), part: without(p.part), seen: without(p.seen), days: add(p.days, day), last: id };
}

/** Every story that was started, finished or not. */
export const started = (p: Progress) => new Set([...p.done, ...Object.keys(p.seen), ...Object.keys(p.part)]);
/** Visitors can start a few stories, and can always go back to those. */
export const isFree = (p: Progress, id: string, limit: number) => started(p).has(id) || started(p).size < limit;

/** Joins the progress of two devices. Nothing watched is ever lost, and the newer one decides where to continue. */
export function merge(a: Progress, b: Progress): Progress {
  const [older, newer] = (a.time ?? 0) > (b.time ?? 0) ? [b, a] : [a, b];
  const join = (x: string[], y: string[]) => [...new Set([...x, ...y])];
  const done = join(older.done, newer.done);
  const open = <T>(list: Record<string, T>) => Object.fromEntries(Object.entries(list).filter(([id]) => !done.includes(id)));
  const seen = { ...open(older.seen), ...newer.seen };
  for (const id in seen) seen[id] = [...new Set([...(older.seen[id] ?? []), ...(newer.seen[id] ?? [])])];
  return {
    done,
    part: { ...open(older.part), ...open(newer.part) },
    seen,
    days: join(older.days, newer.days).sort(),
    last: newer.last ?? older.last,
    time: newer.time ?? older.time,
  };
}

/** What to offer next: an unfinished story, the latest one if possible, or else the next one they have not watched. */
export function next(p: Progress, order: string[]): { id: string; resume: boolean } | undefined {
  const open = order.filter((id) => p.part[id] && !p.done.includes(id));
  const resume = open.find((id) => id === p.last) ?? open[0];
  if (resume) return { id: resume, resume: true };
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
