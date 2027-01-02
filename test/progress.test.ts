import { describe, expect, it } from 'vitest';
import { AREAS, TOPICS } from '../src/content/topics';
import { answered, empty, folds, isFree, learned, merge, missing, next, parse, played, shine, visit } from '../src/progress';

describe('progress', () => {
  const day = '2027-01-01';
  const play = (scenes: number[], p = empty(), quiz = false) => scenes.reduce((q, n) => played(q, 'lb', n, 10, day, quiz), p);
  const every = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

  it('remembers the scene to continue from', () => {
    expect(visit(empty(), 'lb', 4, 10)).toMatchObject({ part: { lb: 4 }, last: 'lb', done: [] });
  });
  it('ignores a quick look at the first scene, and opening a watched story again', () => {
    const p = { ...empty(), part: { lb: 4 }, last: 'lb' };
    expect(visit(p, 'cdn', 0, 10)).toBe(p);
    const done = { ...empty(), done: ['lb'] };
    expect(visit(done, 'lb', 5, 10)).toBe(done);
  });
  it('without a quiz, a story is learned when every scene has played', () => {
    expect(play(every.slice(1)).done).toEqual([]);
    expect(play(every.slice(1)).days).toEqual([]);
    expect(missing(play([0, 1, 5]), 'lb', 10)).toEqual({ first: 2, left: 7 });
    expect(play(every)).toMatchObject({ done: ['lb'], days: [day], lessons: { [day]: ['lb'] }, part: {}, seen: {} });
  });
  it('with a quiz, watching opens the quiz, and only the quiz lights the star', () => {
    const open = play(every, empty(), true);
    expect(open).toMatchObject({ done: [], days: [], watched: ['lb'], part: { lb: 9 } });
    expect(missing(open, 'lb', 10)).toBeUndefined();
    expect(play(every, open, true)).toBe(open);
    expect(next(open, ['cdn', 'lb'])).toEqual({ id: 'lb', resume: true });
    const done = learned(open, 'lb', day);
    expect(done).toMatchObject({ done: ['lb'], days: [day], watched: [], part: {} });
    expect(play(every, done, true)).toBe(done);
  });
  it('folds the star once for each different lesson of a day, five times at most', () => {
    const many = ['a', 'b', 'b', 'c', 'd', 'e', 'f'].reduce((p, id) => learned(p, id, day), empty());
    expect(many.days).toEqual([day]);
    expect(folds(learned(learned(empty(), 'a', day), 'a', day), day)).toBe(1);
    expect(folds(many, day)).toBe(5);
    expect(folds({ ...empty(), days: [day] }, day)).toBe(1);
  });
  it('practising an old lesson lights the star of a new day', () => {
    const again = learned(learned(empty(), 'lb', day), 'lb', '2027-01-02');
    expect(again).toMatchObject({ done: ['lb'], days: [day, '2027-01-02'] });
  });

  it('offers the open story first, then the next one not watched', () => {
    const order = ['a', 'b', 'c'];
    expect(next({ quiz: {}, watched: [], lessons: {}, done: [], part: { b: 3 }, seen: {}, days: [], last: 'b' }, order)).toEqual({ id: 'b', resume: true });
    expect(next({ quiz: {}, watched: [], lessons: {}, done: ['b'], part: {}, seen: {}, days: [], last: 'b' }, order)).toEqual({ id: 'c', resume: false });
    expect(next({ quiz: {}, watched: [], lessons: {}, done: ['b', 'c'], part: {}, seen: {}, days: [], last: 'c' }, order)).toEqual({ id: 'a', resume: false });
    expect(next({ quiz: {}, watched: [], lessons: {}, done: order, part: {}, seen: {}, days: [], last: 'c' }, order)).toBeUndefined();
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
  const phone = { quiz: {}, watched: [], lessons: {}, done: ['a'], part: { b: 2, c: 1 }, seen: {}, days: ['2027-01-02'], last: 'c', time: 1 };
  const laptop = { quiz: {}, watched: [], lessons: {}, done: ['b'], part: { a: 3 }, seen: {}, days: ['2027-01-01', '2027-01-02'], last: 'a', time: 2 };
  it('keeps everything watched, and continues from the newer one', () => {
    const both = { quiz: {}, watched: [], lessons: {}, done: ['a', 'b'], part: { c: 1 }, seen: {}, days: ['2027-01-01', '2027-01-02'], last: 'a', time: 2 };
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

it('joins the lessons and open quizzes of two devices', () => {
  const day = '2027-01-01';
  const a = learned({ ...empty(), watched: ['x', 'y'] }, 'x', day);
  const b = learned({ ...empty(), watched: ['x'] }, 'z', day);
  expect(merge(a, b)).toMatchObject({ watched: ['y'], lessons: { [day]: expect.arrayContaining(['x', 'z']) } });
  expect(parse('{"lessons":{"2027-01-01":["a"],"soon":["b"],"2027-01-02":[3]},"watched":["a",1]}')).toMatchObject({
    lessons: { [day]: ['a'] },
    watched: ['a'],
  });
});

describe('the picture', () => {
  const auto = { ...empty(), face: 'cat-1', faceAt: 0, time: 9 };
  const chosen = { ...empty(), face: 'fox-2', faceAt: 5, time: 5 };
  it('keeps the chosen one when two devices join, even if the other is newer', () => {
    expect(merge(auto, chosen).face).toBe('fox-2');
    expect(merge(chosen, auto).face).toBe('fox-2');
    expect(merge(chosen, { ...chosen, face: 'owl-0', faceAt: 8 }).face).toBe('owl-0');
  });
  it('ignores one that does not exist', () => {
    expect(parse('{"face":"<b>-1"}').face).toBeUndefined();
    expect(parse('{"face":"owl-5"}').face).toBe('owl-5');
  });
});

describe('the star of a lesson', () => {
  const after = (quiz: [number, number]) => shine({ ...empty(), done: ['a'], quiz: { a: quiz } }, 'a');
  it('shines by how well the quiz went, and is lit in any case', () => {
    expect([after([5, 5]), after([4, 5]), after([3, 5]), after([1, 5]), after([0, 5])]).toEqual([5, 3, 2, 1, 1]);
    expect(shine({ ...empty(), done: ['a'] }, 'a')).toBe(1);
  });
  it('never gets worse when the quiz is taken again', () => {
    expect(shine(answered({ ...empty(), quiz: { a: [5, 5] } }, 'a', 1, 5), 'a')).toBe(5);
  });
});

it('keeps the newest name when two devices join', () => {
  const a = { ...empty(), name: 'Mabi', nameAt: 2 };
  expect(merge(a, { ...empty(), time: 9 }).name).toBe('Mabi');
  expect(merge(a, { ...a, name: 'Mabisha', nameAt: 5 }).name).toBe('Mabisha');
  expect(parse(JSON.stringify({ name: 'x'.repeat(50) })).name).toHaveLength(30);
});
