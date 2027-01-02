import { describe, expect, it } from 'vitest';
import { WORDS } from '../src/content/office';
import { isDay, monthCells, moveMonth, pickFor, runs, streak, today } from '../src/days';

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

it('finds every run of days', () => {
  expect(runs(['2027-01-05', '2026-12-31', '2027-01-01', '2027-01-01'])).toEqual([2, 1]);
  expect(runs([])).toEqual([]);
});

it('lays out a month from Sunday, including leap years and the turn of the year', () => {
  const jan = monthCells('2027-01');
  expect(jan.slice(0, 6)).toEqual([null, null, null, null, null, '2027-01-01']);
  expect(jan.at(-1)).toBe('2027-01-31');
  expect(monthCells('2028-02').at(-1)).toBe('2028-02-29');
  expect(moveMonth('2027-01', -1)).toBe('2026-12');
  expect(moveMonth('2026-12', 1)).toBe('2027-01');
});

it('has a clear word for each day', () => {
  expect(new Set(WORDS.map(([word]) => word)).size).toBe(WORDS.length);
  for (const [, , meaning, example] of WORDS) for (const text of [meaning, example]) expect(text).toMatch(/^.{6,110}$/);
  const month = Array.from({ length: 31 }, (_, i) => pickFor(`2027-01-${String(i + 1).padStart(2, '0')}`, WORDS)[0]);
  expect(new Set(month).size).toBe(31);
});
