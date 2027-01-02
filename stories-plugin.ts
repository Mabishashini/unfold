import { runnerImport, type Plugin } from 'vite';
import type * as Everything from './src/stories';

const LIBRARY = 'virtual:library';
const SEARCH = 'virtual:search';
const STORY = 'virtual:story/';
const json = (x: unknown) => JSON.stringify(x);

/**
 * Cuts the stories into one small file each, so a phone downloads only what it opens.
 * At build time it reads every story, and makes:
 *   virtual:library      a light list of all stories, and how to fetch each one
 *   virtual:search       the words of each story, for the search
 *   virtual:story/<id>   one story with its words, questions and quiz
 *   files.json           the names of all files of this version, so the service worker can drop old ones
 */
export function stories(): Plugin {
  let root = '';
  let read: Promise<typeof Everything> | undefined;
  const everything = () =>
    (read ??= runnerImport<typeof Everything>(`${root}/src/stories/index.ts`, { root, configFile: false, logLevel: 'error' }).then((r) => r.module));
  const keysIn = (text: string) => [...new Set([...text.matchAll(/data-t=\\?"([a-z0-9-]+)|\bterm\('([a-z0-9-]+)'/gi)].map((m) => m[1] ?? m[2]))];

  return {
    name: 'unfold-stories',
    configResolved(config) {
      root = config.root;
    },
    resolveId: (id) => (id === LIBRARY || id === SEARCH || id.startsWith(STORY) ? `\0${id}` : undefined),
    async load(id) {
      if (!id.startsWith('\0virtual:')) return;
      const name = id.slice(1);
      const { STORIES, FILES, TERMS, QUESTIONS, CHECKS, GUESSES } = await everything();
      const words = (keys: string[]) => Object.fromEntries(keys.map((key) => [key, TERMS[key]]).filter(([, word]) => word));
      if (name === LIBRARY) {
        const list = Object.entries(STORIES).map(([key, { title, scenes }]) => {
          const reading = scenes.reduce((sum, [, , caption]) => sum + 1 + caption.replace(/<[^>]+>/g, '').split(/\s+/).length * 0.27, 0);
          const playing = scenes.reduce((sum, [, seconds]) => sum + seconds, 0);
          return [
            key,
            {
              title,
              reading: +reading.toFixed(1),
              playing: +playing.toFixed(1),
              scenes: scenes.length,
              quiz: !!CHECKS[key]?.length,
              questions: !!QUESTIONS[key],
            },
          ];
        });
        // Words on the pages that are part of the app itself.
        const pages = await Promise.all(
          ['index.html', 'src/play/break.ts', 'src/play/failures.ts'].map((f) => this.fs.readFile(`${root}/${f}`, { encoding: 'utf8' })),
        );
        const loaders = Object.keys(STORIES).map((key) => `${json(key)}: () => import(${json(STORY + key)})`);
        return `export const CATALOG = ${json(Object.fromEntries(list))};\nexport const WORDS = ${json(words(keysIn(pages.join(''))))};\nexport const FETCH = {${loaders.join(',')}};`;
      }
      if (name === SEARCH) {
        const said = Object.entries(STORIES).map(([key, { scenes }]) => [
          key,
          scenes.flatMap(([chapter, , caption]) => [chapter, ...keysIn(caption).map((word) => TERMS[word]?.[0] ?? '')]).join(' '),
        ]);
        return `export const SAID = ${json(Object.fromEntries(said))};`;
      }
      const key = name.slice(STORY.length);
      const story = STORIES[key];
      const used = words(keysIn(json([story.scenes.map((scene) => scene[2]), QUESTIONS[key] ?? []])));
      const file = json(root + FILES[key]);
      const quiz = `export const quiz = ${json(CHECKS[key] ?? [])};\nexport const guess = ${json(GUESSES[key])};`;
      if (FILES[key].includes('/topics/')) {
        return `import { page } from ${file};\n${quiz}\nexport const { story, questions } = page;\nexport const words = { ...page.words, ...${json(Object.fromEntries(Object.entries(used).filter(([word]) => !word.startsWith(`${key}-`))))} };`;
      }
      return `export { story } from ${file};\n${quiz}\nexport const questions = ${json(QUESTIONS[key] ?? [])};\nexport const words = ${json(used)};`;
    },
    generateBundle(_, bundle) {
      this.emitFile({ type: 'asset', fileName: 'files.json', source: json(Object.keys(bundle).filter((file) => file.startsWith('assets/'))) });
    },
  };
}
