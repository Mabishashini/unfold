import { QUESTIONS } from '../content/questions';
import { TERMS } from '../content/terms';
import type { Story } from '../draw';

/** Everything about one topic, in one file. The name of the file is its id and its address. */
export type Page = {
  story: Story;
  /** Words to tap: title, short meaning, and the topic to open next. Start each key with the topic's id, such as `docker-layer`. */
  words?: Record<string, [title: string, meaning: string, topic?: string]>;
  /** Questions, each with the points a strong answer covers. */
  questions: [question: string, points: string[]][];
};

const files = import.meta.glob<{ page: Page }>('./*/*.ts', { eager: true });
export const PAGES: Record<string, Story> = {};
export const PAGE_FILES: Record<string, string> = {};
for (const [path, { page }] of Object.entries(files)) {
  const id = path.split('/').pop()!.replace('.ts', '');
  PAGES[id] = page.story;
  PAGE_FILES[id] = path.replace('./', '/src/topics/');
  QUESTIONS[id] = page.questions;
  Object.assign(TERMS, page.words);
}
