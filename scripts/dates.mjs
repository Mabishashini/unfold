// Writes down the day each new concept and word joined, so the daily picks never change because of them.
// Run it with `npm run dates` after adding some. They take part from the next day.
import { readFileSync, writeFileSync } from 'node:fs';
import { runnerImport } from 'vite';

const FILE = 'src/content/added.json';
const load = async (path) => (await runnerImport(path)).module;
const { AREAS } = await load('./src/content/topics.ts');
const { STORIES } = await load('./src/stories/index.ts');
const { WORDS } = await load('./src/content/office.ts');

const ledger = JSON.parse(readFileSync(FILE, 'utf8'));
const known = (kind) => new Set(Object.values(ledger).flatMap((day) => day[kind]));
const fresh = (kind, all) => all.filter((x) => !known(kind).has(x));
const topics = AREAS.flatMap((area) => area.sections.flatMap((section) => section[2].map((topic) => topic[0])));
const concepts = fresh(
  'concepts',
  [...new Set(topics)].filter((id) => STORIES[id]),
);
const words = fresh(
  'words',
  WORDS.map((word) => word[0]),
);

if (concepts.length || words.length) {
  // Tomorrow in the earliest time zone that matters, so nobody has started that day yet.
  const day = new Date(Date.now() + 14 * 3_600_000 + 86_400_000).toISOString().slice(0, 10);
  const old = ledger[day] ?? { concepts: [], words: [] };
  ledger[day] = { concepts: [...old.concepts, ...concepts], words: [...old.words, ...words] };
  writeFileSync(FILE, JSON.stringify(ledger, null, 2) + '\n');
}
console.log(`${concepts.length} new concepts, ${words.length} new words`);
