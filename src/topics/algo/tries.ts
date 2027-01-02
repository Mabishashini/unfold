import { term } from '../../content/terms';
import { mix, recap, tag, txt, type Point, type Scene } from '../../draw';
import { dot, fade, grow, J, node, range } from '../../stories/kit';
import { ball, cell, during, follow, move } from '../../stories/shapes';
import type { Page } from '..';

const WORDS = ['car', 'dog', 'care', 'dot', 'card', 'cat'];
/** Every node, named by the letters that lead to it. */
const AT: Record<string, Point> = {
  '': [180, 40],
  c: [104, 104],
  d: [272, 104],
  ca: [104, 172],
  do: [272, 172],
  car: [68, 240],
  cat: [156, 240],
  dog: [236, 240],
  dot: [316, 240],
  card: [34, 308],
  care: [106, 308],
};
const KEYS = Object.keys(AT);
/** A line that stops at the edge of both nodes. */
const line = (a: Point, b: Point, on = false, o = 1, r = 21, from = r) => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const [u, v] = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
  return `<path class="wire" d="M${a[0] + u * from} ${a[1] + v * from}L${b[0] - u * r} ${b[1] - v * r}" stroke="${on ? '#d9578f' : 'var(--line)'}" stroke-width="${on ? 4 : 2}" opacity="${o}"/>`;
};
/** A letter on its way passes behind the letters that stand still. */
const fly = (moving: boolean, inside: string) => (moving ? `<g class="move">${inside}</g>` : inside);
type Look = { show?: (k: string) => boolean; c?: (k: string) => string; o?: (k: string) => number; on?: (k: string) => boolean; ends?: (k: string) => boolean };
const trie = ({ show = () => true, c = () => 'lav', o = () => 1, on = () => false, ends = () => false }: Look) =>
  J(
    KEYS.map((k) => k !== '' && show(k) && line(AT[k.slice(0, -1)], AT[k], on(k), o(k), 21, k.length > 1 ? 21 : 12)),
    KEYS.map((k) => show(k) && ball(...AT[k], k.slice(-1), { r: k ? 22 : 12, z: 19, c: c(k), o: o(k), ring: ends(k) })),
  );
/** A real hash function, FNV-1a, with 11 slots. */
const slot = (w: string) => [...w].reduce((h, l) => Math.imul(h ^ l.charCodeAt(0), 16777619) >>> 0, 2166136261) % 11;

const SCENES: Scene[] = [
  [
    'You typed “ca”',
    9,
    'You type “ca”, and the phone should suggest words. Checking every word it knows is slow, and it happens at each letter.',
    (s) => {
      const at = Math.floor((s - 0.8) / 0.75);
      return J(
        node(180, 44, s > 0.5 ? 'ca' : s > 0.2 ? 'c' : '', { c: 'card', w: 200, h: 48, z: 21 }),
        WORDS.map((w, i) => {
          const hit = w.startsWith('ca');
          const c = i === at ? 'hot' : i < at ? (hit ? 'mint' : 'card') : 'lav';
          return node(100 + (i % 2) * 160, 120 + Math.floor(i / 2) * 64, w, { c, w: 136, h: 50, z: 19, o: i < at && !hit ? 0.45 : 1 });
        }),
        txt(180, 312, `${Math.max(0, Math.min(6, at + 1))} checks`, 20),
        fade(s, 5.8, 180, 342, '500,000 words: 500,000 checks', 16),
      );
    },
  ],
  [
    'Share the beginning',
    10,
    `A ${term('tries-trie', 'trie')} keeps one letter per step. First add “car”. Then “card” follows the same path and adds only one new letter.`,
    (s) => {
      const P: Record<string, Point> = { '': [180, 36], c: [180, 104], ca: [180, 172], car: [180, 240], card: [180, 308] };
      const t: Record<string, number> = { '': 0, c: 0.5, ca: 1.3, car: 2.1, card: 7 };
      const walk = follow(s, [3.9, 4.6, 5.3, 6, 6.7], [P[''], P.c, P.ca, P.car, P.car]);
      const list = Object.keys(P);
      return J(
        list.map((k) => k !== '' && s > t[k] && line(P[k.slice(0, -1)], P[k], s > 3.9 && walk[1] > P[k][1] - 20, 1, 21, k.length > 1 ? 21 : 12)),
        list.map(
          (k) =>
            s >= t[k] &&
            s > 0 &&
            fly(
              s < t[k] + 0.5 && k !== '',
              ball(...(k ? move(s, t[k], t[k] + 0.5, P[k.slice(0, -1)], P[k]) : P[k]), k.slice(-1), { r: k ? 27 : 13, z: 22, c: k === 'card' ? 'hot' : 'lav' }),
            ),
        ),
        s > 0.3 && node(70, 120, 'car', { c: 'sky', w: 84, h: 46, z: 20 }),
        during(s, 3.3, 99, node(70, 190, 'card', { c: 'butter', w: 84, h: 46, z: 20 })),
        s > 3.9 && s < 7 && dot(walk[0] + 42, walk[1], 8, '#d9578f'),
        fade(s, 4.2, 288, 178, 'already there', 16),
        fade(s, 7.5, 272, 314, '1 new letter', 16),
      );
    },
  ],
  [
    'Mark the ends',
    10,
    '“car” is a word, but “ca” is not. So the last letter of each word gets a mark. Forgetting this mark is a common bug.',
    (s) => {
      const order = ['', 'c', 'ca', 'car', 'card', 'care', 'cat', 'd', 'do', 'dog', 'dot'];
      const ends = ['car', 'card', 'care', 'cat', 'dog', 'dot'];
      return J(
        trie({
          show: (k) => s > order.indexOf(k) * 0.28,
          ends: (k) => ends.includes(k) && s > 3.8 + ends.indexOf(k) * 0.55,
          c: (k) => (ends.includes(k) && s > 3.8 + ends.indexOf(k) * 0.55 ? 'butter' : 'lav'),
        }),
        fade(s, 7.4, 238, 314, 'ring = a word ends here', 15),
      );
    },
  ],
  [
    'Find the suggestions',
    10,
    'Now type “ca”. Walk two steps down. Every marked word below that point is a suggestion. The “d” side is never touched.',
    (s) => {
      const found = ['car', 'card', 'care', 'cat'].filter((_, i) => s > 4 + i * 1.1);
      return J(
        trie({
          on: (k) => (k === 'c' && s > 1.2) || (k === 'ca' && s > 2.4) || found.some((f) => f.startsWith(k) && k.length > 2),
          c: (k) => (found.includes(k) ? 'mint' : (k === 'c' && s > 1.2) || (k === 'ca' && s > 2.4) ? 'hot' : 'lav'),
          o: (k) => (k.startsWith('d') && s > 1.4 ? 0.3 : 1),
        }),
        s < 4 &&
          dot(
            ...follow(
              s,
              [0.5, 1.2, 1.7, 2.4],
              [
                [134, 30],
                [70, 104],
                [70, 104],
                [70, 172],
              ],
            ),
            8,
            '#d9578f',
          ),
        found.map((f, i) => during(s, 4 + i * 1.1, 99, txt(210 + (i % 2) * 70, 300 + Math.floor(i / 2) * 32, f, 20))),
      );
    },
  ],
  [
    'Why not a hash table?',
    11,
    `A ${term('tries-hash', 'hash table')} finds a full word just as fast. But similar words land in unrelated slots. To find “ca...”, you must check them all.`,
    (s) => {
      const Y = (i: number) => 26 + i * 30.5;
      const at = Math.floor((s - 5.2) / 0.3);
      return J(
        range(11).map((i) => {
          const has = WORDS.some((w, j) => slot(w) === i && s > 1.2 + j * 0.65);
          return cell(262, Y(i), '', { w: 130, h: 27, c: i === at ? 'hot' : i < at && !has ? 'lav' : 'card', o: has || at >= 0 ? 1 : 0.7 });
        }),
        WORDS.map((w, j) => {
          const t = 0.5 + j * 0.65;
          const k = grow(s, t, t + 0.7);
          const done = at > slot(w) && w.startsWith('ca');
          const c = w.startsWith('ca') ? (done ? 'mint' : 'butter') : 'sky';
          return cell(mix(62, 262, k), mix(56 + j * 48, Y(slot(w)), k), w, { w: mix(80, 130, k), h: mix(38, 27, k), c, z: 17 });
        }),
        during(s, 5.2, 99, J(txt(92, 160, 'find “ca...”', 18), txt(92, 190, `${Math.max(0, Math.min(11, at + 1))} slots checked`, 17))),
      );
    },
    'hash-tables',
  ],
  [
    'The price',
    11,
    'The time to find a word depends on its length, not on how many words there are. The price is memory: 26 slots per node, mostly empty.',
    (s) => {
      const spot = (i: number): Point => [48 + (i % 7) * 44, 104 + Math.floor(i / 7) * 46];
      const k = grow(s, 5.6, 6.8);
      return J(
        txt(180, 42, 'after “car”, the next letter can be', 17),
        range(26).map((i) => {
          const used = i === 3 || i === 4;
          const shown = s > 0.3 + i * 0.07;
          const p = spot(i);
          const q: Point = [i === 3 ? 150 : 210, 170];
          return (
            shown &&
            (used
              ? cell(mix(p[0], q[0], k), mix(p[1], q[1], k), 'de'[i - 3], { w: mix(40, 52, k), h: mix(40, 52, k), z: 20, c: s > 2.5 ? 'hot' : 'card' })
              : k < 1 && cell(...p, String.fromCharCode(97 + i), { c: 'card', o: (s > 2.5 ? 0.4 : 1) * (1 - k) }))
          );
        }),
        during(s, 2.8, 5.5, txt(180, 306, '2 used, 24 empty', 20)),
        s > 7 && tag(s, 7, 180, 272, 'Keep only the used ones', 19),
        fade(s, 7.8, 180, 320, 'a small map in each node', 17),
      );
    },
  ],
  [
    'Recap',
    10,
    'In an interview, think of a trie when many words share beginnings: suggestions, spell check, or a word search on a board.',
    recap([
      ['A path', 'spells a beginning'],
      ['A mark', 'says a word ends here'],
      ['Find or add', 'O(length of the word)'],
      ['All with “ca”', 'walk, then read below'],
      ['Memory', 'up to one node a letter'],
      ['Whole words only', 'a hash set is simpler'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Tries',
    summary: 'Words that share their beginnings',
    scenes: SCENES,
    more: [
      ['#trees', 'Binary search trees'],
      ['#backtracking', 'Backtracking'],
    ],
  },
  words: {
    'tries-trie': [
      'Trie',
      'Usually said “try”. A tree where each step adds one letter. Also called a prefix tree, because a prefix is the beginning of a word.',
    ],
    'tries-hash': [
      'Hash table',
      'Turns a key into a slot number with a sum, then goes straight to that slot. Similar keys get very different slots.',
      'hash-tables',
    ],
  },
  questions: [
    [
      'Design search suggestions that show the 5 most popular words. How does a trie help?',
      [
        'Walk down the typed letters, then collect the words below.',
        'For a short beginning, that could be a huge part of the tree.',
        'So store the best 5 words in each node, ready to read.',
        'The price is more memory, and more work when popularity changes.',
      ],
    ],
    [
      'How do you delete a word from a trie?',
      [
        'Walk to its last letter and remove the end mark.',
        'Then go back up, removing nodes with no children and no mark.',
        'Stop at the first node that another word still uses.',
      ],
    ],
    [
      'How can a trie use less memory?',
      [
        'Keep children in a small map instead of 26 slots.',
        'Join chains with a single child into one node with several letters. This is a radix tree.',
        'The path is then shorter, but adding a word may split a node.',
      ],
    ],
  ],
};
