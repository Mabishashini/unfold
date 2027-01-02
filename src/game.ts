import { runDays, runs, streak } from './days';
import type { Progress } from './progress';

/**
 * The playful side: points, levels, badges and kind words.
 * Everything here is worked out from the progress, so there is nothing extra to save or to sync.
 */
const WEEK = 7;
/** Where the points come from: how many, of what, and what they add up to. */
export function sums(p: Progress): [count: number, what: string, sum: number][] {
  const right = Object.values(p.quiz).reduce((sum, [n]) => sum + n, 0);
  return [
    [p.done.length, 'lesson', p.done.length * 10],
    [right, 'answer', right * 2],
    [p.days.length, 'day', p.days.length * 5],
  ];
}
export const points = (p: Progress) => sums(p).reduce((all, [, , sum]) => all + sum, 0);

const LEVELS: [from: number, name: string][] = [
  [0, 'Spark'],
  [30, 'Star'],
  [80, 'Comet'],
  [150, 'Constellation'],
  [250, 'Galaxy'],
  [400, 'Universe'],
  [700, 'Supernova'],
  [1100, 'Milky Way'],
  [1600, 'Infinity'],
];
export function level(score: number) {
  const i = LEVELS.filter(([from]) => score >= from).length - 1;
  const next = LEVELS[i + 1];
  return {
    number: i + 1,
    name: LEVELS[i][1],
    next: next?.[1],
    left: next ? next[0] - score : 0,
    part: next ? (score - LEVELS[i][0]) / (next[0] - LEVELS[i][0]) : 1,
  };
}

/** Stars lit this week for a streak. Day 7 completes a shape, and day 8 starts a new one. */
export const lit = (days: number) => (days ? ((days - 1) % WEEK) + 1 : 0);
/** How many shapes were ever completed. Losing a streak does not take them away. */
export const shapesDone = (days: string[]) => runs(days).reduce((sum, run) => sum + Math.floor(run / WEEK), 0);
/** The shape being drawn now: how many were finished before it, and its stars. */
export function drawing(days: string[], today: string) {
  const stars = lit(streak(days, today));
  const done = shapesDone(days);
  if (stars < WEEK) return { index: done, stars };
  // A shape finished today stays up until tomorrow.
  return days.includes(today) ? { index: done - 1, stars } : { index: done, stars: 0 };
}
/** The days of every finished shape, oldest first, and then those of the one being drawn. */
export function shapeDays(days: string[], today: string): string[][] {
  const weeks = runDays(days).flatMap((run) => Array.from({ length: Math.floor(run.length / WEEK) }, (_, i) => run.slice(i * WEEK, (i + 1) * WEEK)));
  const { index, stars } = drawing(days, today);
  const open = stars && stars < WEEK ? runDays(days).at(-1)!.slice(-stars) : [];
  return index < weeks.length ? weeks : [...weeks, open];
}
/** The longest run of days ever. */
export const best = (days: string[]) => Math.max(0, ...runs(days));

export type Badge = { id: string; name: string; how: string; points: number; color: string; got: boolean };
/** `areas` holds the finished stories of each subject, and `designs` the full designs. */
export function badges(p: Progress, areas: string[][], designs: string[]): Badge[] {
  const done = new Set(p.done);
  const top = best(p.days);
  return [
    { id: 'first', name: 'First star', how: 'Watch one story', points: 4, color: '#f7a8c8', got: done.size >= 1 },
    { id: 'three', name: 'Three in a row', how: 'Keep a 3-day streak', points: 5, color: '#f5c95e', got: top >= 3 },
    { id: 'five', name: 'Curious', how: 'Watch 5 stories', points: 6, color: '#a9c9f7', got: done.size >= 5 },
    {
      id: 'sharp',
      name: 'Sharp mind',
      how: 'Get 5 perfect quizzes',
      points: 7,
      color: '#f79fb8',
      got: Object.values(p.quiz).filter(([right, total]) => right === total).length >= 5,
    },
    { id: 'week', name: 'Stargazer', how: 'Complete a shape', points: 8, color: '#bda6f2', got: top >= WEEK },
    {
      id: 'explorer',
      name: 'Explorer',
      how: 'One story from each subject',
      points: 5,
      color: '#8fdcb9',
      got: areas.every((ids) => ids.some((id) => done.has(id))),
    },
    {
      id: 'architect',
      name: 'Architect',
      how: 'Watch every full design',
      points: 12,
      color: '#ee7fae',
      got: designs.length > 0 && designs.every((id) => done.has(id)),
    },
  ];
}

const CHEERS = [
  'You got it!',
  'That one clicked',
  'Look at you go',
  'One more unfolded',
  'Written in the stars',
  'Beautifully done',
  'Interviewers, beware',
  'You make this look easy',
  'Smart and unstoppable',
  'That was a good one',
  'Stellar work',
  'Future you says thanks',
];
const DAYS: Record<number, string> = {
  1: 'Your first star is lit',
  3: 'Three days in a row!',
  7: 'You drew a constellation!',
  14: 'Two weeks of stars!',
  30: 'Thirty days. Wow.',
};
const DAILY = ['You showed up again', 'One more star in your sky', 'Small steps, big sky', 'You are on a roll', 'See you tomorrow?'];
/** What to say about the streak itself. */
export const dayCheer = (days: number) => DAYS[days] ?? DAILY[days % DAILY.length];
/** What to say after a story. Milestones come first, and the others take turns so they never repeat back to back. */
export function cheer(after: Progress, newDay: boolean, today: string, all: boolean): string {
  if (all) return 'You unfolded everything!';
  const days = streak(after.days, today);
  if (newDay && DAYS[days]) return DAYS[days];
  return CHEERS[(after.done.length + after.days.length) % CHEERS.length];
}
