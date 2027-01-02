import { describe, expect, it } from 'vitest';
import { TOPICS } from '../src/content/topics';
import { search } from '../src/search';
import { skyAt } from '../src/theme';
import { CATALOG, fetchStory, hasCheck, length, TERMS as FETCHED } from '../src/library';
import { PARENT, readTime } from '../src/reading';
import { CHECKS, QUESTIONS, STORIES, TERMS, GUESSES } from '../src/stories';

const topicIds = TOPICS.flatMap((section) => section[2]).map((topic) => topic[0]);

describe.each(Object.entries(STORIES))('%s story', (id, story) => {
  it('draws every scene at every moment without broken numbers', () => {
    for (const [, seconds, , draw] of story.scenes) {
      for (let s = 0; s <= seconds; s += 0.1) expect(draw(s)).not.toMatch(/NaN|undefined|Infinity/);
    }
  });

  it('starts with a chapter and ends with a readable recap', () => {
    expect(story.scenes[0][0]).not.toBe('');
    const lines = story.scenes.at(-1)![3].lines!;
    expect(lines.length).toBeGreaterThanOrEqual(4);
    expect(lines.length).toBeLessThanOrEqual(6);
  });

  it('only uses words that have a meaning', () => {
    const used = story.scenes.flatMap((scene) => [...scene[2].matchAll(/data-t="([^"]+)"/g)].map((m) => m[1]));
    for (const word of used) expect(TERMS).toHaveProperty([word]);
  });

  it('belongs to a topic and has questions', () => {
    expect(topicIds).toContain(id);
    expect(QUESTIONS).toHaveProperty([PARENT[id] ?? id]);
  });

  it('ends with a fair quiz about its own scenes', () => {
    const quiz = CHECKS[id];
    if (!quiz) return;
    expect(quiz.length).toBeGreaterThanOrEqual(3);
    for (const [question, answers, why, scene] of quiz) {
      expect(question).not.toBe('');
      expect(why).not.toBe('');
      expect(answers.length).toBeGreaterThanOrEqual(3);
      expect(new Set(answers).size).toBe(answers.length);
      expect(story.scenes[scene - 1]).toBeDefined();
      // The right answer comes first here, and must not stand out as the longest.
      if (answers[0].length > 24) expect(answers[0].length).toBeLessThan(1.35 * Math.max(...answers.slice(1).map((a) => a.length)));
    }
  });

  it('asks for one guess about a scene in the middle', () => {
    const [scene, question, right, wrong] = GUESSES[id];
    expect(story.scenes[scene - 1]).toBeDefined();
    expect(scene).toBeGreaterThan(1);
    expect(scene).toBeLessThan(story.scenes.length);
    expect(question.split(' ').length).toBeLessThan(26);
    expect(right).not.toBe(wrong);
  });

  it('goes deeper only into other stories', () => {
    const links = [...story.scenes.map((scene) => scene[4]), ...story.more.map(([href]) => href.slice(1).replace(/-interview$/, ''))].filter(Boolean);
    for (const to of links) if (!/^caching-(why|inside|break|evict)$/.test(to!)) expect(topicIds).toContain(to);
  });
});

it('words link only to topics that exist', () => {
  for (const [, , topic] of Object.values(TERMS)) if (topic) expect(topicIds).toContain(topic);
});

it('gives enough time to read each caption, without counting hidden markup', () => {
  expect(readTime('one two three four')).toBeCloseTo(1 + 4 * 0.27);
  expect(readTime('a <button class="t" data-t="x">message queue</button>.')).toBeCloseTo(1 + 3 * 0.27);
});

it('has no topic twice', () => {
  expect(new Set(topicIds).size).toBe(topicIds.length);
});

it('finds topics by title, summary and the words inside', () => {
  const list = TOPICS.flatMap((section) => section[2]);
  expect(search('load bal', list)[0][0]).toBe('lb');
  expect(search('Dijkstra', list)[0][0]).toBe('shortest-path');
  expect(search('kafka', list)[0][0]).toBe('event-log');
  expect(search('pods', list)[0][0]).toBe('k8s');
  expect(search('zzz', list)).toEqual([]);
  expect(search('  ', list)).toEqual([]);
});

it('shows a light sky by day and a night sky after dark', () => {
  expect([5, 6, 17, 18, 23].map(skyAt)).toEqual(['night', 'light', 'light', 'night', 'night']);
});

it('fetches every story on its own, with all the words, questions and quiz it needs', async () => {
  expect(Object.keys(CATALOG)).toEqual(Object.keys(STORIES));
  for (const id of Object.keys(CATALOG)) {
    const pack = await fetchStory(id);
    expect(pack.story.scenes.map((scene) => scene[2])).toEqual(STORIES[id].scenes.map((scene) => scene[2]));
    expect(pack.quiz).toEqual(CHECKS[id] ?? []);
    expect(hasCheck(id)).toBe(pack.quiz.length > 0);
    if (!PARENT[id]) expect(pack.questions).toEqual(QUESTIONS[id]);
    const text = JSON.stringify([pack.story.scenes.map((scene) => scene[2]), pack.questions]);
    for (const [, word] of text.matchAll(/data-t=\\"([^"\\]+)/g)) expect(pack.words[word]).toEqual(TERMS[word]);
    expect(length(id)).toBeCloseTo(
      STORIES[id].scenes.reduce((sum, scene) => sum + readTime(scene[2]) + scene[1], 0),
      0,
    );
  }
  for (const word of ['db', 'evict', 'hit', 'miss', 'ttl', 'stampede', 'inval', 'queue', 'replica']) expect(FETCHED[word]).toEqual(TERMS[word]);
});
