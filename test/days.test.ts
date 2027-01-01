import { describe, expect, it } from 'vitest';
import { isDay, pickFor, streak, today, week } from '../src/days';

describe('streak', () => {
  it('counts days in a row, across months and years', () => {
    expect(streak(['2026-12-30', '2026-12-31', '2027-01-01'], '2027-01-01')).toBe(3);
    expect(streak(['2028-02-28', '2028-02-29', '2028-03-01'], '2028-03-01')).toBe(3);
  });
  it('is still alive the day after, and gone the day after that', () => {
    expect(streak(['2027-01-01', '2027-01-02'], '2027-01-03')).toBe(2);
    expect(streak(['2027-01-01', '2027-01-02'], '2027-01-04')).toBe(0);
  });
  it('starts again after a gap', () => {
    expect(streak(['2027-01-01', '2027-01-03'], '2027-01-03')).toBe(1);
    expect(streak([], '2027-01-03')).toBe(0);
  });
});

it('uses the date on the visitor’s own clock', () => {
  expect(today(new Date(2027, 0, 1, 0, 5))).toBe('2027-01-01');
  expect(today(new Date(2027, 0, 1, 23, 55))).toBe('2027-01-01');
  expect(week('2027-01-03')).toEqual(['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03']);
  expect(isDay('2027-01-31')).toBe(true);
  for (const bad of ['2027-13-01', 'today', 5, null]) expect(isDay(bad)).toBe(false);
});

it('the concept of the day shows every story once before repeating, for any number of stories', () => {
  for (const size of [1, 2, 3, 12, 30, 31, 48]) {
    const items = Array.from({ length: size }, (_, i) => `s${i}`);
    const seen = Array.from({ length: size }, (_, i) => pickFor(today(new Date(2027, 0, 1 + i)), items));
    expect(new Set(seen).size).toBe(size);
  }
});
