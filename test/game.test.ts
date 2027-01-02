import { describe, expect, it } from 'vitest';
import { badges, best, cheer, drawing, level, lit, points, shapeDays, shapesDone } from '../src/game';
import { SHAPES } from '../src/sky';
import { empty } from '../src/progress';

const days = (n: number) => Array.from({ length: n }, (_, i) => new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10));

describe('the constellation', () => {
  it('lights one star a day, and starts a new shape after seven', () => {
    expect([0, 1, 6, 7, 8, 14, 15].map(lit)).toEqual([0, 1, 6, 7, 1, 7, 1]);
  });
  it('shows the finished shape on day 7, and the next one from the day after', () => {
    expect(drawing(days(7), '2027-01-07')).toEqual({ index: 0, stars: 7 });
    expect(drawing(days(7), '2027-01-08')).toEqual({ index: 1, stars: 0 });
    expect(drawing(days(8), '2027-01-08')).toEqual({ index: 1, stars: 1 });
    expect(drawing([], '2027-01-08')).toEqual({ index: 0, stars: 0 });
  });
  it('keeps finished shapes after a streak is lost', () => {
    expect(shapesDone([...days(15), '2027-03-01'])).toBe(2);
    expect(drawing([...days(15), '2027-03-01'], '2027-03-01')).toEqual({ index: 2, stars: 1 });
  });
  it('knows which days every shape is made of', () => {
    expect(shapeDays(days(9), '2027-01-09')).toEqual([days(7), days(9).slice(7)]);
    expect(shapeDays(days(7), '2027-01-07')).toEqual([days(7)]);
    expect(shapeDays(days(7), '2027-01-08')).toEqual([days(7), []]);
    expect(shapeDays([...days(3), '2027-02-01'], '2027-02-02')).toEqual([['2027-02-01']]);
    expect(shapeDays([], '2027-01-08')).toEqual([[]]);
  });
  it('has seven stars in every shape, and only real lines', () => {
    for (const { stars, lines } of SHAPES) {
      expect(stars).toHaveLength(7);
      for (const end of lines.flat()) expect(stars[end]).toBeDefined();
    }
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
    expect(level(0)).toMatchObject({ number: 1, left: 30, part: 0 });
    expect(level(30).number).toBe(2);
    expect(level(99999)).toMatchObject({ number: 9, left: 0, part: 1 });
  });
});

it('raises the level of a badge step by step', () => {
  const of = (p: Parameters<typeof badges>[0]) => Object.fromEntries(badges(p, [['a', 'b'], ['c']], ['b']).map((b) => [b.id, [b.level, b.count, b.goal]]));
  expect(Object.values(of(empty())).every(([level, count]) => level === 0 && count === 0)).toBe(true);
  expect(of({ ...empty(), done: ['a', 'c'], days: days(3) })).toMatchObject({ streak: [1, 3, 7], lessons: [1, 2, 10], shapes: [0, 0, 1] });
  expect(of({ ...empty(), done: ['a', 'b'], days: days(40) })).toMatchObject({ streak: [3, 30, 30], shapes: [2, 5, 10] });
});

it('says something different after each story, and notices the big days', () => {
  const say = (n: number, d: number, newDay = false) => cheer({ ...empty(), done: days(n), days: days(d) }, newDay, days(d).at(-1)!, n === 30);
  expect(say(2, 1)).not.toBe(say(3, 1));
  expect(say(5, 7, true)).toBe('You drew a constellation!');
  expect(say(30, 9)).toBe('You unfolded everything!');
});
