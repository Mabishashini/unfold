import { term } from '../../content/terms';
import { mix, recap, tag, txt, type Point, type Scene } from '../../draw';
import { ALERT, dot, fade, grow, J, node, range } from '../../stories/kit';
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

/** Each word with how often people pick it. A node keeps the best two below it. */
const PICKS: Record<string, number> = { car: 90, card: 60, care: 40, cat: 75 };
const SPOT: Record<string, Point> = { ca: [180, 56], car: [122, 168], cat: [284, 168], card: [66, 282], care: [196, 282] };
const best = (k: string) =>
  Object.keys(PICKS)
    .filter((w) => w.startsWith(k))
    .sort((a, b) => PICKS[b] - PICKS[a])
    .slice(0, 2);
/** A few words, drawn large, for taking some of them out. */
const LARGE: Record<string, Point> = { '': [180, 26], c: [180, 88], ca: [180, 156], car: [106, 226], cat: [254, 226], card: [50, 302], care: [162, 302] };

/** Routes in a router, written in bits: the port for each beginning. */
const ROUTES: Record<string, string> = { '0': 'C', '10': 'A', '1011': 'B' };
const BITS: Record<string, Point> = { '': [214, 34], '0': [146, 98], '1': [282, 98], '10': [226, 164], '101': [282, 230], '1011': [226, 296] };
const ADDRESS = '10110010';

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
    'Best words first',
    12,
    'Thousands of words may start with “ca”. So each node keeps the most picked words below it. Now one read gives the answer.',
    (s) => {
      // The leaves are ready first. Then each node takes the best two from below.
      const ready: Record<string, number> = { card: 0.5, care: 0.8, cat: 1.1, car: 4, ca: 7.4 };
      const up = (t: number, from: string, to: string, word: string) =>
        s > t &&
        s < t + 1.2 &&
        fly(true, node(...move(s, t, t + 1.2, SPOT[from], [SPOT[to][0], SPOT[to][1] + 26]), `${word} ${PICKS[word]}`, { c: 'butter', w: 84, h: 32, z: 16 }));
      return J(
        ['car', 'cat', 'card', 'care'].map((k) => line(SPOT[k.slice(0, -1)], SPOT[k], false, 1, 30)),
        up(2.6, 'card', 'car', 'card'),
        up(2.6, 'care', 'car', 'care'),
        up(5.8, 'car', 'ca', 'car'),
        up(5.8, 'car', 'ca', 'card'),
        up(6, 'cat', 'ca', 'cat'),
        Object.keys(SPOT).map((k) => {
          const on = s > ready[k];
          const leaf = k !== 'ca' && k !== 'car';
          return node(...SPOT[k], k, {
            w: k === 'ca' || k === 'car' ? 126 : 100,
            h: 60,
            z: 19,
            c: k === 'ca' && s > 9.2 ? 'mint' : on && !leaf ? 'hot' : 'lav',
            sub: !on ? '' : leaf ? `${PICKS[k]} picks` : `best: ${best(k).join(', ')}`,
          });
        }),
        s > 1.4 && s < 4 && fade(s, 1.4, 122, 124, '90 picks', 15),
        s > 9.2 && tag(s, 9.2, 180, 336, '“ca” gives car, cat in 1 read', 18),
      );
    },
  ],
  [
    'Why not a hash table?',
    11,
    `A ${term('tries-hash', 'hash table')} finds a full word just as fast. But similar words land in unrelated slots, so “ca...” means checking them all.`,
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
    'Finding a word takes one step per letter, however many words there are. The price: 26 slots per node, 208 bytes, mostly empty.',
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
        during(s, 2.8, 5.5, txt(180, 306, '26 × 8 bytes, 2 slots used', 20)),
        s > 7 && tag(s, 7, 180, 272, 'Keep only the used ones', 19),
        fade(s, 7.8, 180, 320, 'a small map in each node', 17),
      );
    },
  ],
  [
    'Take a word out',
    13,
    'Delete “care”: remove its mark, then the nodes nobody needs. Delete “car”: remove only the mark, because “card” still passes through.',
    (s) => {
      const gone = grow(s, 3.6, 4.4);
      const marks = ['car', 'cat', 'card', 'care'].filter((k) => !(k === 'care' && s > 3) && !(k === 'car' && s > 9));
      const path = s < 5.4 ? ['', 'c', 'ca', 'car', 'care'] : ['', 'c', 'ca', 'car'];
      const start = s < 5.4 ? 0.5 : 6.4;
      const on = (k: string) => path.includes(k) && s > start + path.indexOf(k) * 0.6 && !(s > 4.4 && s < 6.4) && s < 10.4;
      return J(
        Object.keys(LARGE).map(
          (k) =>
            k !== '' && !(k === 'care' && gone === 1) && line(LARGE[k.slice(0, -1)], LARGE[k], on(k), k === 'care' ? 1 - gone : 1, 24, k.length > 1 ? 24 : 12),
        ),
        Object.keys(LARGE).map((k) => {
          if (k === 'care' && gone === 1) return '';
          const [x, y] = LARGE[k];
          return ball(x, y, k.slice(-1), {
            r: k ? 24 : 12,
            z: 20,
            c: marks.includes(k) ? 'butter' : on(k) ? 'hot' : 'lav',
            ring: marks.includes(k),
            o: k === 'care' ? 1 - gone : 1,
          });
        }),
        during(s, 0.3, 5.6, txt(64, 60, 'delete “care”', 18)),
        during(s, 6, 99, txt(64, 60, 'delete “car”', 18)),
        during(s, 3.1, 5.6, txt(270, 308, 'not needed: gone', 16, ALERT)),
        during(s, 9.1, 99, txt(262, 308, 'mark gone, node stays', 16, ALERT)),
      );
    },
  ],
  [
    'Join the chains',
    9,
    `“cat” and “caterpillar” make a long chain with no branches. So join each chain into one node. This is a ${term('tries-radix', 'radix tree')}. Redis uses one for its streams.`,
    (s) => {
      const word = 'caterpillar';
      const k = grow(s, 4.2, 5.8);
      const p = (i: number): Point => (i < 6 ? [40 + i * 56, 100] : [320 - (i - 6) * 56, 186]);
      const to = (i: number): Point => (i < 3 ? [70 + i * 16, 143] : [200 + (i - 3) * 13, 143]);
      const at = (i: number): Point => [mix(p(i)[0], to(i)[0], k), mix(p(i)[1], to(i)[1], k)];
      const shown = Math.floor((s - 0.3) / 0.26);
      return J(
        k === 0 && range(10).map((i) => i < shown && line(p(i), p(i + 1), false, 1, 22)),
        k === 1 && line([118, 143], [184, 143], false, 1, 0),
        k === 1 && node(86, 143, 'cat', { c: 'butter', w: 88, h: 58, z: 24 }),
        k === 1 && node(252, 143, 'erpillar', { c: 'butter', w: 148, h: 58, z: 24 }),
        k < 1 &&
          [...word].map((l, i) => {
            const end = i === 2 || i === 10;
            return i <= shown && fly(k > 0, ball(...at(i), l, { r: 22, z: mix(19, 24, k), c: end ? 'butter' : 'lav', ring: end && k === 0 }));
          }),
        during(s, 3.3, 4.4, txt(180, 268, '11 nodes', 24)),
        s > 6 && tag(s, 6, 180, 268, '2 nodes, same letters', 21),
      );
    },
  ],
  [
    'Inside a router',
    10,
    'Routers use this to send data on. Walk down the bits of the address and remember the last mark you passed. The longest match wins.',
    (s) => {
      const T = 1.6;
      const i = Math.max(0, Math.min(5, Math.floor((s - 0.6) / T) + 1));
      const here = ADDRESS.slice(0, Math.min(4, i));
      const on = (k: string) => i > 0 && here.startsWith(k);
      const last = Object.keys(ROUTES)
        .filter((k) => on(k))
        .at(-1);
      const end = s > 0.6 + 4 * T;
      return J(
        txt(54, 24, 'address', 16),
        [...ADDRESS].map((b, j) =>
          cell(54, 52 + j * 36, b, { w: 44, h: 33, z: 18, c: j < Math.min(4, i) ? (j === i - 1 && !end ? 'hot' : 'mint') : j === 4 && end ? 'alarm' : 'card' }),
        ),
        Object.keys(BITS).map((k) => k !== '' && line(BITS[k.slice(0, -1)], BITS[k], on(k), 1, 23, k.length > 1 ? 23 : 12)),
        Object.keys(BITS).map((k) =>
          ball(...BITS[k], k.slice(-1), { r: k ? 23 : 12, z: 19, c: k !== '' && on(k) ? (k in ROUTES ? 'butter' : 'hot') : 'lav', ring: k in ROUTES }),
        ),
        Object.entries(ROUTES).map(([k, port]) =>
          txt(BITS[k][0] + (k === '0' ? 0 : -56), BITS[k][1] + (k === '0' ? 44 : 6), `port ${port}`, 16, on(k) ? ALERT : ''),
        ),
        txt(
          212,
          350,
          last === undefined ? 'ring = a route ends here' : end ? 'no way on, so port B' : `best so far: port ${ROUTES[last]}`,
          18,
          end ? ALERT : '',
        ),
      );
    },
    'ip',
  ],
  [
    'Recap',
    10,
    'In an interview, hear “starts with” or “many words on a board” and think of a trie. Then offer the memory fix before they ask.',
    recap([
      ['Say first', 'one path per beginning'],
      ['Find or add', 'O(length of the word)'],
      ['Top 5 fast', 'keep the best in each node'],
      ['Common bug', 'no mark at the word end'],
      ['Memory fix', 'small maps, joined chains'],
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
    'tries-radix': [
      'Radix tree',
      'A trie in which every chain without branches is one node holding several letters. Adding a word may have to split a node in two.',
    ],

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
      'Why not keep the words in a sorted list and use binary search?',
      [
        'It works: all words with one beginning sit side by side.',
        'Finding the first one takes O(L × log n) letter checks. A trie takes O(L), where L is the length.',
        'The list uses less memory and is fast to read, so it is good when words rarely change.',
        'Adding a word in the middle of the list means moving all the later ones. A trie only adds a few nodes.',
      ],
    ],
    [
      'Find all words from a list on a board of letters. Why is a trie better than one search per word?',
      [
        'Put all the words in one trie, then walk the board and the trie together.',
        'If the letters so far are no beginning of any word, stop at once.',
        'Words that share a beginning share that part of the walk.',
        'When a word is found, remove its mark, so that it is not reported twice.',
      ],
    ],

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
