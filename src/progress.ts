/** What this visitor has watched. It stays in their browser and is never sent anywhere. */
export type Progress = { done: string[]; part: Record<string, number>; last?: string };
const KEY = 'unfold-progress';

export const empty = (): Progress => ({ done: [], part: {} });

/** Reads saved text, and starts fresh if it is missing or broken. */
export function parse(text: string | null): Progress {
  try {
    const data = JSON.parse(text ?? '');
    const done = Array.isArray(data.done) ? data.done.filter((id: unknown) => typeof id === 'string') : [];
    const part = Object.fromEntries(Object.entries(data.part ?? {}).filter(([, n]) => Number.isInteger(n) && (n as number) >= 0)) as Record<string, number>;
    return { done, part, last: typeof data.last === 'string' ? data.last : undefined };
  } catch {
    return empty();
  }
}

/** Notes that scene number `scene` of `total` is on screen. Reaching the last scene counts as watched. */
export function visit(p: Progress, id: string, scene: number, total: number): Progress {
  const part = { ...p.part };
  delete part[id];
  const end = scene >= total - 1;
  if (!end && scene > 0) part[id] = scene;
  return { done: end && !p.done.includes(id) ? [...p.done, id] : p.done, part, last: id };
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
export function save(p: Progress) {
  now = p;
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    // Private windows may refuse. Progress then lasts until the page closes.
  }
}
