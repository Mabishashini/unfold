import { isDay } from './days';
import { anyFace, isFace } from './faces';

/**
 * What this visitor has watched. It lives in their browser. If they sign in, account.ts keeps a copy on the server.
 * `part` is the scene to continue from, and `seen` are the scenes played so far, both for unfinished stories.
 * `days` are the days they finished a story, for the streak. `quiz` holds the best result of each quiz.
 * `watched` are stories seen to the end whose quiz is still open. `lessons` are the first lessons finished on each day: each one is a fold in the star of that day. `name` is what they want to be called, if they typed one. `face` is their picture, and `faceAt` when they chose it, or 0 if it was picked for them. `time` is when this was last changed.
 */
export type Progress = {
  done: string[];
  part: Record<string, number>;
  seen: Record<string, number[]>;
  days: string[];
  quiz: Record<string, [right: number, total: number]>;
  watched: string[];
  lessons: Record<string, string[]>;
  name?: string;
  nameAt?: number;
  face?: string;
  faceAt?: number;
  last?: string;
  time?: number;
};
const KEY = 'unfold-progress';
export const NAME_LENGTH = 20;

export const empty = (): Progress => ({ done: [], part: {}, seen: {}, days: [], quiz: {}, watched: [], lessons: {} });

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
    const score = (x: unknown) => Array.isArray(x) && x.length === 2 && x.every(Number.isInteger) && x[0] >= 0 && x[0] <= x[1] && x[1] <= 20;
    const quiz = Object.fromEntries(Object.entries(data.quiz ?? {}).filter(([, x]) => score(x))) as Progress['quiz'];
    const time = typeof data.time === 'number' ? data.time : undefined;
    const watched = Array.isArray(data.watched) ? data.watched.filter((id: unknown) => typeof id === 'string' && !done.includes(id)) : [];
    const ids = (x: unknown) => Array.isArray(x) && x.every((id) => typeof id === 'string');
    const lessons = Object.fromEntries(Object.entries(data.lessons ?? {}).filter(([day, x]) => isDay(day) && ids(x))) as Progress['lessons'];
    const called = typeof data.name === 'string' ? { name: data.name.slice(0, NAME_LENGTH), nameAt: Number(data.nameAt) || 0 } : {};
    const picture = isFace(data.face) ? { face: data.face, faceAt: Number(data.faceAt) || 0 } : {};
    return { done, part, seen, days, quiz, watched, lessons, ...called, ...picture, time, last: typeof data.last === 'string' ? data.last : undefined };
  } catch {
    return empty();
  }
}

/** Remembers where to continue. Only looking at the first scene, or opening a watched story again, changes nothing. */
export function visit(p: Progress, id: string, scene: number, total: number): Progress {
  if (p.done.includes(id) || p.watched.includes(id) || scene === 0 || scene >= total - 1) return p;
  return { ...p, part: { ...p.part, [id]: scene }, last: id };
}

/** A star has this many folds at most. */
export const FOLDS = 5;
const add = (list: string[], item: string) => (list.includes(item) ? list : [...list, item]);
const without = <T>(list: Record<string, T>, id: string) => Object.fromEntries(Object.entries(list).filter(([x]) => x !== id));

/** The lesson is finished: it lights the star of this day, or adds a fold to it. */
export function learned(p: Progress, id: string, day: string): Progress {
  const lessons = { ...p.lessons, [day]: add(p.lessons[day] ?? [], id).slice(0, FOLDS) };
  const watched = p.watched.filter((x) => x !== id);
  return { ...p, done: add(p.done, id), watched, lessons, part: without(p.part, id), seen: without(p.seen, id), days: add(p.days, day), last: id };
}

/** Counts a scene that has really played. After the last missing one, the quiz opens. A story without a quiz is then finished. */
export function played(p: Progress, id: string, scene: number, total: number, day: string, quiz: boolean): Progress {
  if (p.watched.includes(id) || (quiz && p.done.includes(id))) return p;
  const scenes = [...new Set([...(p.seen[id] ?? []), scene])];
  if (scenes.length < total) return { ...p, seen: { ...p.seen, [id]: scenes } };
  if (!quiz) return learned(p, id, day);
  return { ...p, watched: [...p.watched, id], part: { ...p.part, [id]: total - 1 }, seen: without(p.seen, id), last: id };
}
/** The first scene that still has to play before the quiz opens, and how many there are. */
export function missing(p: Progress, id: string, total: number): { first: number; left: number } | undefined {
  if (p.watched.includes(id) || p.done.includes(id)) return undefined;
  const seen = new Set(p.seen[id]);
  const open = Array.from({ length: total }, (_, i) => i).filter((i) => !seen.has(i));
  return open.length ? { first: open[0], left: open.length } : undefined;
}
/** How many folds the star of a day has. Days from before lessons were counted have one. */
export const folds = (p: Progress, day: string) => Math.max(1, p.lessons[day]?.length ?? 0);

/** How many folds the star of a finished lesson has on the learning path: the better the quiz went, the more it shines. */
export function shine(p: Progress, id: string): number {
  const [right, all] = p.quiz[id] ?? [0, 1];
  const part = right / all;
  return part >= 1 ? 5 : part >= 0.8 ? 3 : part >= 0.6 ? 2 : 1;
}

/** Keeps the best result of a quiz. */
const better = (a?: [number, number], b?: [number, number]) => (!a || (b && b[0] / b[1] >= a[0] / a[1]) ? b! : a);
export const answered = (p: Progress, id: string, right: number, total: number): Progress => ({
  ...p,
  quiz: { ...p.quiz, [id]: better(p.quiz[id], [right, total]) },
});

/** Every story that was started, finished or not. */
export const started = (p: Progress) => new Set([...p.done, ...p.watched, ...Object.keys(p.seen), ...Object.keys(p.part)]);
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
  const lessons = Object.fromEntries(
    Object.keys({ ...older.lessons, ...newer.lessons }).map((day) => [day, join(older.lessons[day] ?? [], newer.lessons[day] ?? []).slice(0, FOLDS)]),
  );
  const called = (a.nameAt ?? -1) > (b.nameAt ?? -1) ? a : b;
  // A chosen picture wins over one that was picked for them, and the latest choice over older ones.
  const { face, faceAt } = a.face && (!b.face || (a.faceAt ?? 0) > (b.faceAt ?? 0)) ? a : b;
  return {
    ...(called.name !== undefined && { name: called.name, nameAt: called.nameAt }),
    ...(face && { face, faceAt }),
    done,
    watched: join(older.watched, newer.watched).filter((id) => !done.includes(id)),
    lessons,
    part: { ...open(older.part), ...open(newer.part) },
    seen,
    days: join(older.days, newer.days).sort(),
    quiz: Object.fromEntries(Object.keys({ ...older.quiz, ...newer.quiz }).map((id) => [id, better(older.quiz[id], newer.quiz[id]) ?? older.quiz[id]])),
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
/** Their picture. Everyone gets one at first, and can choose another. */
export function picture(): string {
  const p = load();
  if (!p.face) replace({ ...p, face: anyFace(), faceAt: 0 });
  return now!.face!;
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
