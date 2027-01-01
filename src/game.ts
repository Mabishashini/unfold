import { streak } from './days';
import type { Progress } from './progress';

/**
 * The playful side: points, levels, badges and kind words.
 * Everything here is worked out from the progress, so there is nothing extra to save or to sync.
 */
export const PETALS = 7;
const PER_STORY = 10;
const PER_DAY = 5;
export const points = (p: Progress) => p.done.length * PER_STORY + p.days.length * PER_DAY;

const LEVELS: [from: number, name: string][] = [
  [0, 'Seed'],
  [30, 'Sprout'],
  [80, 'Bud'],
  [150, 'Blossom'],
  [250, 'Bouquet'],
  [400, 'Garden'],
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

/** Open petals for a streak. Day 7 is a full flower, and day 8 starts a new one. */
export const petals = (days: number) => (days ? ((days - 1) % PETALS) + 1 : 0);
/** The longest run of days ever. */
export const best = (days: string[]) => Math.max(0, ...days.map((day) => streak(days, day)));

export type Badge = { id: string; name: string; how: string; petals: number; color: string; got: boolean };
/** `areas` holds the finished stories of each subject, and `designs` the full designs. */
export function badges(p: Progress, areas: string[][], designs: string[]): Badge[] {
  const done = new Set(p.done);
  const top = best(p.days);
  return [
    { id: 'first', name: 'First petal', how: 'Watch one story', petals: 1, color: 'hot', got: done.size >= 1 },
    { id: 'three', name: 'Three in a row', how: 'Keep a 3-day streak', petals: 3, color: 'peach', got: top >= 3 },
    { id: 'five', name: 'Curious', how: 'Watch 5 stories', petals: 5, color: 'sky', got: done.size >= 5 },
    { id: 'week', name: 'Full flower', how: 'Keep a 7-day streak', petals: 7, color: 'hot', got: top >= 7 },
    {
      id: 'explorer',
      name: 'Explorer',
      how: 'One story from each subject',
      petals: 5,
      color: 'mint',
      got: areas.every((ids) => ids.some((id) => done.has(id))),
    },
    {
      id: 'architect',
      name: 'Architect',
      how: 'Watch every full design',
      petals: 7,
      color: 'lav',
      got: designs.length > 0 && designs.every((id) => done.has(id)),
    },
  ];
}

const CHEERS = [
  'You got it!',
  'That one clicked',
  'Look at you go',
  'One more unfolded',
  'Brain, meet petals',
  'Beautifully done',
  'Interviewers, beware',
  'You make this look easy',
  'Smart and unstoppable',
  'That was a good one',
  'Another idea in full bloom',
  'Future you says thanks',
];
const DAYS: Record<number, string> = {
  1: 'Your first petal is open',
  3: 'Three days in a row!',
  7: 'A full flower!',
  14: 'Two full flowers!',
  30: 'Thirty days. Wow.',
};
/** What to say after a story. Milestones come first, and the others take turns so they never repeat back to back. */
export function cheer(after: Progress, newDay: boolean, today: string, total: number): string {
  if (after.done.length === total) return 'You unfolded everything!';
  const days = streak(after.days, today);
  if (newDay && DAYS[days]) return DAYS[days];
  return CHEERS[(after.done.length + after.days.length) % CHEERS.length];
}
