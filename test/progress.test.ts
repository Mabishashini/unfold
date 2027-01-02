import { describe, expect, it } from 'vitest';
import { AREAS, TOPICS } from '../src/content/topics';
import { answered, empty, isFree, merge, next, parse, played, visit } from '../src/progress';

describe('progress', () => {
  const day = '2027-01-01';
  const play = (scenes: number[], p = empty()) => scenes.reduce((q, n) => played(q, 'lb', n, 10, day), p);

  it('remembers the scene to continue from', () => {
    expect(visit(empty(), 'lb', 4, 10)).toMatchObject({ part: { lb: 4 }, last: 'lb', done: [] });
  });
  it('ignores a quick look at the first scene, and opening a watched story again', () => {
    const p = { ...empty(), part: { lb: 4 }, last: 'lb' };
    expect(visit(p, 'cdn', 0, 10)).toBe(p);
    const done = { ...empty(), done: ['lb'] };
    expect(visit(done, 'lb', 5, 10)).toBe(done);
  });
  it('counts a story as watched only when most scenes have played', () => {
    expect(play([9]).done).toEqual([]);
    expect(play([9]).days).toEqual([]);
    expect(play([0, 1, 2, 3, 4, 5, 6, 7, 8]).done).toEqual([]);
    const full = play([0, 1, 2, 3, 4, 5, 6, 9]);
    expect(full).toMatchObject({ quiz: {}, done: ['lb'], days: [day], part: {}, seen: {} });
    expect(play([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], full).done).toEqual(['lb']);
  });
  it('a watched story played again counts for a new day', () => {
    const again = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].reduce((q, n) => played(q, 'lb', n, 10, '2027-01-02'), play([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]));
    expect(again).toMatchObject({ quiz: {}, done: ['lb'], days: [day, '2027-01-02'] });
  });

  it('offers the open story first, then the next one not watched', () => {
    const order = ['a', 'b', 'c'];
    expect(next({ quiz: {}, done: [], part: { b: 3 }, seen: {}, days: [], last: 'b' }, order)).toEqual({ id: 'b', resume: true });
    expect(next({ quiz: {}, done: ['b'], part: {}, seen: {}, days: [], last: 'b' }, order)).toEqual({ id: 'c', resume: false });
    expect(next({ quiz: {}, done: ['b', 'c'], part: {}, seen: {}, days: [], last: 'c' }, order)).toEqual({ id: 'a', resume: false });
    expect(next({ quiz: {}, done: order, part: {}, seen: {}, days: [], last: 'c' }, order)).toBeUndefined();
  });

  it('goes back to an unfinished story even after another was finished', () => {
    const p = { ...empty(), done: ['c'], part: { a: 3 }, last: 'c' };
    expect(next(p, ['a', 'b', 'c'])).toEqual({ id: 'a', resume: true });
  });

  it('starts fresh when the saved text is broken', () => {
    for (const bad of [null, '', '{', '5', 'null']) expect(parse(bad).done).toEqual([]);
    expect(parse('{"done":["a",3],"part":{"b":2,"c":"x"}}')).toMatchObject({ quiz: {}, done: ['a'], part: { b: 2 }, seen: {}, days: [] });
  });
});

describe('joining two devices', () => {
  const phone = { quiz: {}, done: ['a'], part: { b: 2, c: 1 }, seen: {}, days: ['2027-01-02'], last: 'c', time: 1 };
  const laptop = { quiz: {}, done: ['b'], part: { a: 3 }, seen: {}, days: ['2027-01-01', '2027-01-02'], last: 'a', time: 2 };
  it('keeps everything watched, and continues from the newer one', () => {
    const both = { quiz: {}, done: ['a', 'b'], part: { c: 1 }, seen: {}, days: ['2027-01-01', '2027-01-02'], last: 'a', time: 2 };
    expect(merge(phone, laptop)).toEqual(both);
    expect(merge(laptop, phone)).toEqual(both);
    expect(merge(both, both)).toEqual(both);
  });
  it('changes nothing when the other side is new', () => {
    expect(merge(phone, empty())).toEqual(phone);
    expect(merge(empty(), phone)).toEqual(phone);
  });
});

it('no two topics or areas share an id', () => {
  const topics = TOPICS.flatMap((section) => section[2]).map(([id]) => id);
  expect(new Set(topics).size).toBe(topics.length);
  expect(new Set(AREAS.map((a) => a.id)).size).toBe(AREAS.length);
});

it('visitors can start three stories, and return to those, before signing in', () => {
  const p = { ...empty(), done: ['a'], seen: { b: [0] }, part: { b: 2, c: 1 } };
  expect(isFree({ ...empty(), done: ['a'] }, 'z', 3)).toBe(true);
  expect(isFree(p, 'b', 3)).toBe(true);
  expect(isFree(p, 'z', 3)).toBe(false);
});

it('keeps the best quiz result, also when two devices join', () => {
  const p = answered(answered(empty(), 'a', 3, 4), 'a', 2, 4);
  expect(p.quiz).toEqual({ a: [3, 4] });
  const joined = merge(answered(empty(), 'a', 4, 4), answered(p, 'b', 1, 3));
  expect(joined.quiz).toEqual({ a: [4, 4], b: [1, 3] });
  expect(parse('{"quiz":{"a":[9,4],"b":"x","c":[2,3]}}').quiz).toEqual({ c: [2, 3] });
});
