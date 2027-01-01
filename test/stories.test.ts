import { describe, expect, it } from 'vitest';
import { QUESTIONS } from '../src/content/questions';
import { TERMS } from '../src/content/terms';
import { TOPICS } from '../src/content/topics';
import { PARENT, readTime, STORIES } from '../src/stories';

const topicIds = TOPICS.flatMap((section) => section[2]).map((topic) => topic[0]);

describe.each(Object.entries(STORIES))('%s story', (id, story) => {
  it('draws every scene at every moment without broken numbers', () => {
    for (const [, seconds, , draw] of story.scenes) {
      for (let s = 0; s <= seconds; s += 0.1) expect(draw(s)).not.toMatch(/NaN|undefined|Infinity/);
    }
  });

  it('starts with a chapter and ends with a readable recap', () => {
    expect(story.scenes[0][0]).not.toBe('');
    expect(story.scenes.at(-1)![3].lines).toHaveLength(6);
  });

  it('only uses words that have a meaning', () => {
    const used = story.scenes.flatMap((scene) => [...scene[2].matchAll(/data-t="([^"]+)"/g)].map((m) => m[1]));
    for (const word of used) expect(TERMS).toHaveProperty(word);
  });

  it('belongs to a topic and has questions', () => {
    const topic = PARENT[id] ?? id;
    expect(topicIds).toContain(topic);
    expect(QUESTIONS).toHaveProperty(topic);
  });
});

it('words link only to topics that exist', () => {
  for (const [, , topic] of Object.values(TERMS)) if (topic) expect(topicIds).toContain(topic);
});

it('gives enough time to read each caption, without counting hidden markup', () => {
  expect(readTime('one two three four')).toBeCloseTo(1 + 4 * 0.27);
  expect(readTime('a <button class="t" data-t="x">message queue</button>.')).toBeCloseTo(1 + 3 * 0.27);
});
