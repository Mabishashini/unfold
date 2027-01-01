import { describe, expect, it } from 'vitest';
import { AREAS, TOPICS } from '../src/content/topics';
import { empty, merge, next, parse, visit } from '../src/progress';

describe('progress', () => {
  it('remembers the scene, and counts the last scene as watched', () => {
    const half = visit(empty(), 'lb', 4, 10, '2027-01-01');
    expect(half).toEqual({ done: [], part: { lb: 4 }, days: [], last: 'lb' });
    const full = visit(half, 'lb', 9, 10, '2027-01-01');
    expect(full).toEqual({ done: ['lb'], part: {}, days: ['2027-01-01'], last: 'lb' });
    expect(visit(full, 'lb', 9, 10, '2027-01-01').done).toEqual(['lb']);
  });

  it('keeps a story watched when it is played again', () => {
    expect(visit({ done: ['lb'], part: {}, days: [] }, 'lb', 2, 10, '2027-01-01').done).toEqual(['lb']);
  });

  it('offers the open story first, then the next one not watched', () => {
    const order = ['a', 'b', 'c'];
    expect(next({ done: [], part: { b: 3 }, days: [], last: 'b' }, order)).toEqual({ id: 'b', resume: true });
    expect(next({ done: ['b'], part: {}, days: [], last: 'b' }, order)).toEqual({ id: 'c', resume: false });
    expect(next({ done: ['b', 'c'], part: {}, days: [], last: 'c' }, order)).toEqual({ id: 'a', resume: false });
    expect(next({ done: order, part: {}, days: [], last: 'c' }, order)).toBeUndefined();
  });

  it('starts fresh when the saved text is broken', () => {
    for (const bad of [null, '', '{', '5', 'null']) expect(parse(bad).done).toEqual([]);
    expect(parse('{"done":["a",3],"part":{"b":2,"c":"x"}}')).toMatchObject({ done: ['a'], part: { b: 2 }, days: [] });
  });
});

describe('joining two devices', () => {
  const phone = { done: ['a'], part: { b: 2, c: 1 }, days: ['2027-01-02'], last: 'c', time: 1 };
  const laptop = { done: ['b'], part: { a: 3 }, days: ['2027-01-01', '2027-01-02'], last: 'a', time: 2 };
  it('keeps everything watched, and continues from the newer one', () => {
    const both = { done: ['a', 'b'], part: { c: 1, a: 3 }, days: ['2027-01-01', '2027-01-02'], last: 'a', time: 2 };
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
