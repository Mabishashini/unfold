import { CATALOG, FETCH, WORDS } from 'virtual:library';
import type { Check } from './checks';
import type { Guess } from './content/guesses';
import { still } from './dom';
import type { Story } from './draw';

/** One story and everything that belongs to it. Each is its own small file, fetched when somebody opens it. */
export type Pack = {
  story: Story;
  words: Record<string, [title: string, meaning: string, topic?: string]>;
  questions: [question: string, points: string[]][];
  quiz: Check[];
  guess?: Guess;
};

/** The light list of all stories. It is always here. */
export { CATALOG };
export const title = (id: string) => CATALOG[id].title;
export const length = (id: string) => CATALOG[id].playing + (still ? 0 : CATALOG[id].reading);
export const hasCheck = (id: string) => !!CATALOG[id]?.quiz;

/** Words to tap, of the app itself and of every story fetched so far. */
export const TERMS = { ...WORDS };
const here = new Map<string, Pack>();
const coming = new Map<string, Promise<Pack>>();

/** A story that has been fetched. */
export const pack = (id: string) => here.get(id)!;
export const isHere = (id: string) => here.has(id);
/** Fetches a story, once. It fails without a connection, if this phone has never opened it. */
export function fetchStory(id: string): Promise<Pack> {
  const known = coming.get(id);
  if (known) return known;
  const wait = FETCH[id]().then((found) => {
    Object.assign(TERMS, found.words);
    here.set(id, found);
    return found;
  });
  coming.set(id, wait);
  wait.catch(() => coming.delete(id));
  return wait;
}
/** Fetches stories that will probably be opened next, when the phone has nothing better to do. */
export function fetchSoon(ids: string[]) {
  setTimeout(() => ids.forEach((id) => fetchStory(id).catch(() => {})), 2500);
}
