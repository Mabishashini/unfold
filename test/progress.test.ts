import { describe, expect, it } from 'vitest';
import { AREAS, TOPICS } from '../src/content/topics';
import { empty, next, parse, visit } from '../src/progress';

describe('progress', () => {
  it('remembers the scene, and counts the last scene as watched', () => {
    const half = visit(empty(), 'lb', 4, 10);
    expect(half).toEqual({ done: [], part: { lb: 4 }, last: 'lb' });
    const full = visit(half, 'lb', 9, 10);
    expect(full).toEqual({ done: ['lb'], part: {}, last: 'lb' });
    expect(visit(full, 'lb', 9, 10).done).toEqual(['lb']);
  });

  it('keeps a story watched when it is played again', () => {
    expect(visit({ done: ['lb'], part: {} }, 'lb', 2, 10).done).toEqual(['lb']);
  });

  it('offers the open story first, then the next one not watched', () => {
    const order = ['a', 'b', 'c'];
    expect(next({ done: [], part: { b: 3 }, last: 'b' }, order)).toEqual({ id: 'b', resume: true });
    expect(next({ done: ['b'], part: {}, last: 'b' }, order)).toEqual({ id: 'c', resume: false });
    expect(next({ done: ['b', 'c'], part: {}, last: 'c' }, order)).toEqual({ id: 'a', resume: false });
    expect(next({ done: order, part: {}, last: 'c' }, order)).toBeUndefined();
  });

  it('starts fresh when the saved text is broken', () => {
    for (const bad of [null, '', '{', '5', 'null']) expect(parse(bad).done).toEqual([]);
    expect(parse('{"done":["a",3],"part":{"b":2,"c":"x"}}')).toEqual({ done: ['a'], part: { b: 2 }, last: undefined });
  });
});

it('no two topics or areas share an id', () => {
  const topics = TOPICS.flatMap((section) => section[2]).map(([id]) => id);
  expect(new Set(topics).size).toBe(topics.length);
  expect(new Set(AREAS.map((a) => a.id)).size).toBe(AREAS.length);
});
