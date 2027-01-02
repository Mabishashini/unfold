import { runDays, runs, streak } from './days';
import type { Progress } from './progress';

/**
 * The playful side: points, levels, badges and kind words.
 * Everything here is worked out from the progress, so there is nothing extra to save or to sync.
 */
const WEEK = 7;
/** A lesson gives 10 points, a right answer 2, and a day 5. */
export const points = (p: Progress) => p.done.length * 10 + Object.values(p.quiz).reduce((sum, [right]) => sum + right * 2, 0) + p.days.length * 5;

/** How many points each level starts with. */
const LEVELS = [0, 30, 80, 150, 250, 400, 700, 1100, 1600];
export function level(score: number) {
  const number = LEVELS.filter((from) => score >= from).length;
  const from = LEVELS[number - 1];
  const to = LEVELS[number];
  return { number, left: to ? to - score : 0, part: to ? (score - from) / (to - from) : 1 };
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

/** A badge has three levels. `count` is how far they are, and `goal` what the next level needs. */
export type Badge = { id: string; name: string; short: string; how: string; count: number; goal: number; level: number };
/** `areas` holds the finished stories of each subject, and `designs` the full designs. */
export function badges(p: Progress, areas: string[][], designs: string[]): Badge[] {
  const done = new Set(p.done);
  const perfect = Object.values(p.quiz).filter(([right, total]) => right === total).length;
  const badge = (id: string, name: string, count: number, steps: number[], how: (n: number) => string): Badge => {
    const level = steps.filter((step) => count >= step).length;
    const goal = steps[Math.min(level, steps.length - 1)];
    return {
      id,
      name,
      short: name
        .split(' ')
        .at(-1)!
        .replace(/^./, (c) => c.toUpperCase()),
      how: how(goal),
      count: Math.min(count, goal),
      goal,
      level,
    };
  };
  const many = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`;
  return [
    badge('streak', 'Streak', best(p.days), [3, 7, 30], (n) => `Learn ${n} days in a row`),
    badge('lessons', 'Lessons', done.size, [1, 10, 50], (n) => `Finish ${many(n, 'lesson')}`),
    badge('quizzes', 'Perfect quizzes', perfect, [1, 5, 25], (n) => (n === 1 ? 'Get every answer of a quiz right' : `Get ${n} perfect quizzes`)),
    badge('shapes', 'Shapes', shapesDone(p.days), [1, 3, 10], (n) => `Complete ${many(n, 'constellation')}`),
    badge(
      'subjects',
      'Subjects',
      areas.filter((ids) => ids.some((id) => done.has(id))).length,
      [3, 5, areas.length],
      (n) => `Finish a lesson in ${n} subjects`,
    ),
    badge('designs', 'Full designs', designs.filter((id) => done.has(id)).length, [1, 5, designs.length], (n) => `Finish ${many(n, 'full design')}`),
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
