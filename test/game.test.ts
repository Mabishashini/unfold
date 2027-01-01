import { describe, expect, it } from 'vitest';
import { badges, best, cheer, level, petals, points } from '../src/game';
import { empty } from '../src/progress';

const days = (n: number) => Array.from({ length: n }, (_, i) => new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10));

describe('the streak flower', () => {
  it('opens one petal a day, and starts again after seven', () => {
    expect([0, 1, 6, 7, 8, 14, 15].map(petals)).toEqual([0, 1, 6, 7, 1, 7, 1]);
  });
  it('remembers the best streak after a gap', () => {
    expect(best([...days(4), '2027-02-01'])).toBe(4);
    expect(best([])).toBe(0);
  });
});

describe('points and levels', () => {
  it('counts stories and days', () => {
    expect(points({ ...empty(), done: ['a', 'b'], days: days(3) })).toBe(35);
  });
  it('always has a level, and ends at the top', () => {
    expect(level(0)).toMatchObject({ number: 1, name: 'Seed', next: 'Sprout', left: 30, part: 0 });
    expect(level(30).number).toBe(2);
    expect(level(99999)).toMatchObject({ name: 'Garden', next: undefined, left: 0, part: 1 });
  });
});

it('gives each badge only when it is earned', () => {
  const got = (p: Parameters<typeof badges>[0]) =>
    badges(p, [['a', 'b'], ['c']], ['b'])
      .filter((b) => b.got)
      .map((b) => b.id);
  expect(got(empty())).toEqual([]);
  expect(got({ ...empty(), done: ['a', 'c'], days: days(3) })).toEqual(['first', 'three', 'explorer']);
  expect(got({ ...empty(), done: ['a', 'b', 'c', 'd', 'e'], days: days(7) })).toEqual(['first', 'three', 'five', 'week', 'explorer', 'architect']);
});

it('says something different after each story, and notices the big days', () => {
  const say = (n: number, d: number, newDay = false) => cheer({ ...empty(), done: days(n), days: days(d) }, newDay, days(d).at(-1)!, 30);
  expect(say(2, 1)).not.toBe(say(3, 1));
  expect(say(5, 7, true)).toBe('A full flower!');
  expect(say(30, 9)).toBe('You unfolded everything!');
});
