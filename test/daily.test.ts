import { expect, it } from 'vitest';
import LEDGER from '../src/content/added.json' with { type: 'json' };
import { WORDS } from '../src/content/office';
import { AREAS } from '../src/content/topics';
import { daily, type Ledger } from '../src/daily';
import { STORIES } from '../src/stories';

const date = (n: number) => new Date(Date.UTC(2027, 0, 2 + n)).toISOString().slice(0, 10);
const days = (n: number) => Array.from({ length: n }, (_, i) => date(i));
const entries = Object.values(LEDGER as Ledger);
const concepts = entries.flatMap((x) => x.concepts);
const words = entries.flatMap((x) => x.words);

it('knows the day every concept and word joined. If this fails, run: npm run dates', () => {
  const topics = AREAS.flatMap((area) => area.sections.flatMap((section) => section[2].map(([id]) => id))).filter((id) => STORIES[id]);
  expect(new Set(concepts)).toEqual(new Set(topics));
  expect(new Set(words)).toEqual(new Set(WORDS.map(([word]) => word)));
});

it('shows each one once before any comes back', () => {
  expect(new Set(days(concepts.length).map((d) => daily('concepts', d))).size).toBe(concepts.length);
  expect(new Set(days(words.length).map((d) => daily('words', d))).size).toBe(words.length);
});

it('never changes a day because of something added later', () => {
  const more: Ledger = { ...(LEDGER as Ledger), [date(40)]: { concepts: ['new-1', 'new-2', 'new-3'], words: ['New'] } };
  for (const d of days(40)) {
    expect(daily('concepts', d, more)).toBe(daily('concepts', d));
    expect(daily('words', d, more)).toBe(daily('words', d));
  }
  // The new ones then get their turn in the same round.
  const round = days(concepts.length + 3).map((d) => daily('concepts', d, more));
  expect(new Set(round).size).toBe(concepts.length + 3);
});

it('keeps working for years, quickly', () => {
  const begin = performance.now();
  expect(concepts).toContain(daily('concepts', '2037-01-01'));
  expect(performance.now() - begin).toBeLessThan(500);
  expect(daily('concepts', '2020-01-01')).toBe('saga');
});
