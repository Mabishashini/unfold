import { term } from '../../content/terms';
import { clamp, ease, mix, recap, tag, txt, type Scene } from '../../draw';
import { ALERT, bar, fade, J, left, node, range } from '../../stories/kit';
import { ball, during, mark, move } from '../../stories/shapes';
import type { Page } from '..';

/** Meetings by start time: name, start and end hour. */
const MEET: [name: string, from: number, to: number][] = [
  ['A', 9, 14],
  ['B', 10, 11],
  ['C', 10.5, 12.5],
  ['D', 12, 13],
  ['E', 12.5, 15],
  ['F', 14, 16],
];
/** The row of each meeting when sorted by end time. */
const BY_END = MEET.map((m) => MEET.filter((o) => o[2] < m[2]).length);
const X = (hour: number) => 30 + (hour - 9) * 43;
const Y = (row: number) => 42 + row * 43;
const HOURS = range(8)
  .map((i) => `<path d="M${X(9 + i)} 20V282" stroke="var(--line)" stroke-width="1" opacity=".35"/>` + txt(X(9 + i), 302, `${9 + i}`, 14))
  .join('');
const meet = (i: number, row: number, c: string, o = 1) => {
  const [name, from, to] = MEET[i];
  return node((X(from) + X(to)) / 2, Y(row), name, { c, w: X(to) - X(from) - 3, h: 34, z: 17, o });
};
/** The line that shows from when the room is free. */
const free = (hour: number) => `<path d="M${X(hour)} 18V284" stroke="#d9578f" stroke-width="3" stroke-dasharray="6 6" stroke-linecap="round"/>`;

const UNIT = 48;
/** Coins laid along a bar of 6, so their total is easy to see. They fall in one by one. */
const pay = (s: number, y: number, coins: number[], from: number, d: number, c: string) => {
  let at = 0;
  return J(
    range(6).map((i) => `<rect x="${37 + i * UNIT}" y="${y - 25}" width="${UNIT - 2}" height="50" rx="9" fill="var(--card)" opacity=".75"/>`),
    coins.map((v, i) => {
      const a = from + i * d;
      const x = 36 + at * UNIT + (v * UNIT) / 2;
      at += v;
      const [u, w] = move(s, a, a + 0.7, [x, y - 60], [x, y]);
      return (
        s > a &&
        `<g opacity="${clamp((s - a) / 0.5)}">${bar(u - (v * UNIT) / 2 + 2, w - 23, v * UNIT - 4, 46, c)}${ball(u, w, v, { c: 'butter', r: 18, z: 18 })}</g>`
      );
    }),
  );
};

const SCENES: Scene[] = [
  [
    'One room, six meetings',
    7,
    'There is one meeting room, and six requests. Two meetings cannot overlap. How many can we fit at most?',
    (s) =>
      J(
        HOURS,
        MEET.map((_, i) => {
          const k = ease(clamp((s - 0.3 - i * 0.7) / 0.5));
          return k > 0 && `<g transform="translate(${(1 - k) * 40} 0)">${meet(i, i, 'lav', k)}</g>`;
        }),
        txt(180, 334, 'hour of the day', 15),
      ),
  ],
  [
    'A tempting rule',
    9.2,
    `A ${term('greedy-def', 'greedy')} method takes what looks best now, and never goes back. First try: take the meeting that starts first.`,
    (s) => {
      const out = (i: number) => i > 0 && i < 5 && s > 2 + (i - 1) * 0.6;
      return J(
        HOURS,
        s > 1 && free(mix(9, 14, ease(clamp((s - 1) / 0.9)))),
        MEET.map((_, i) => meet(i, i, (i === 0 && s > 0.5) || (i === 5 && s > 5) ? 'hot' : out(i) ? 'card' : 'lav', out(i) ? 0.45 : 1)),
        s > 6.6 && tag(s, 6.6, 180, 334, 'Only 2 fit: A blocks four', 18),
      );
    },
  ],
  [
    'Earliest end first',
    12.6,
    'Better rule: sort by end time. Take each meeting that starts once the last one has ended. Now three fit, and no plan has more.',
    (s) => {
      const k = ease(clamp((s - 0.4) / 1.2));
      const order = [1, 2, 3, 0, 4, 5];
      const ends = [11, 11, 13, 13, 13, 16];
      const good = [1, 3, 5];
      const at = Math.min(6, Math.floor((s - 2.2) / 1.3));
      const fits = good.includes(order[at]);
      return J(
        HOURS,
        at >= 0 && free(ends[Math.min(5, at)]),
        MEET.map((_, i) => {
          const seen = at >= order.indexOf(i);
          const ok = good.includes(i);
          return meet(i, mix(i, BY_END[i], k), seen ? (ok ? 'mint' : 'card') : 'lav', seen && !ok ? 0.5 : 1);
        }),
        at >= 0 && at < 6 && txt(180, 336, `${MEET[order[at]][0]} ${fits ? 'fits' : 'overlaps, skip'}`, 19, fits ? '' : ALERT),
        at > 5 && tag(s, 10, 180, 332, 'B, D and F: 3 fit', 20),
      );
    },
    'sorting',
  ],
  [
    'Why it is safe',
    9.5,
    `Take any best plan. Swap its first meeting for the one that ends earliest. It ends no later, so the rest still fits. Then repeat.`,
    (s) => {
      const out = clamp((s - 1.6) / 1);
      return J(
        left(24, 44, 'Any best plan', 17),
        `<path d="M24 170H340" stroke="var(--line)" stroke-width="2"/>`,
        txt(310, 192, 'time', 15),
        out < 1 && node(...move(s, 0.6, 2.6, [94, 138], [94, 84]), 'first', { c: 'lav', w: 136, h: 50, z: 16, o: 1 - out }),
        node(212, 138, 'second', { c: 'lav', w: 88, h: 50, z: 16 }),
        node(304, 138, 'third', { c: 'lav', w: 72, h: 50, z: 16 }),
        node(...move(s, 3, 4.2, [74, 252], [74, 138]), 'ends first', { c: 'mint', w: 96, h: 50, z: 16 }),
        during(
          s,
          4.8,
          99,
          J(
            `<rect x="126" y="115" width="38" height="46" rx="8" fill="none" stroke="#d9578f" stroke-width="2.5" stroke-dasharray="5 5"/>`,
            txt(145, 212, 'more room, never less', 17, ALERT),
          ),
        ),
        s > 6.8 && tag(s, 6.8, 180, 290, 'Still three meetings', 22),
      );
    },
  ],
  [
    'The same idea fails',
    9.2,
    'Pay exactly 6 with the fewest coins. This made-up money has coins of 1, 3 and 4. Greedy takes the largest first: 4, then 1, then 1.',
    (s) =>
      J(
        [1, 3, 4].map((v, i) =>
          ball(100 + i * 80, 52, v, { c: 'butter', r: 28, z: 24, ring: (v === 4 && s > 0.4 && s < 2.4) || (v === 1 && s > 2.6 && s < 6) }),
        ),
        txt(180, 108, 'coins you may use', 15),
        pay(s, 214, [4, 1, 1], 0.9, 2, 'hot'),
        txt(180, 268, 'total needed: 6', 16),
        s > 6.6 && tag(s, 6.6, 180, 318, '3 coins', 24),
      ),
  ],
  [
    'What greedy missed',
    9,
    `3 and 3 is better: two coins. Taking 4 first closed that door, and greedy never looks back. Here you need ${term('greedy-dp', 'dynamic programming')}.`,
    (s) =>
      J(
        left(36, 46, 'Greedy', 17),
        pay(99, 86, [4, 1, 1], 0, 0, 'hot'),
        txt(290, 46, '3 coins', 17, ALERT),
        left(36, 196, 'Best', 17),
        pay(s, 236, [3, 3], 0.5, 1.4, 'mint'),
        fade(s, 2.8, 290, 196, '2 coins', 17, ALERT),
        during(s, 4.4, 99, mark(276, 116, 'after 4, only 1s fit')),
        s > 6.4 && tag(s, 6.4, 180, 314, 'One counterexample is enough', 18),
      ),
    'dynamic-programming',
  ],
  [
    'Recap',
    9.5,
    'In an interview, never just say “greedy”. Try to break your rule with a tiny example. Then explain why a swap cannot hurt.',
    recap([
      ['Greedy', 'best now, no going back'],
      ['Works for', 'meetings, by end time'],
      ['Fails for', 'coins 1, 3, 4 to make 6'],
      ['Time', 'O(n log n), mostly sorting'],
      ['Proof', 'swap in the greedy choice'],
      ['If it fails', 'dynamic programming'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Greedy',
    summary: 'Take the best now, and when that fails',
    scenes: SCENES,
    more: [
      ['#dynamic-programming', 'Dynamic programming'],
      ['#shortest-path', 'Shortest path'],
    ],
  },
  words: {
    'greedy-def': ['Greedy', 'A method that makes the choice that looks best right now, and never changes it later.'],
    'greedy-dp': ['Dynamic programming', 'Solve every smaller amount once, save the answers, and build the best answer from them.', 'dynamic-programming'],
  },
  questions: [
    [
      'For the meeting room, why not take the shortest meeting first?',
      [
        'A short meeting can sit across the end of one meeting and the start of another.',
        'For example 9 to 12, 11:30 to 12:30, and 12 to 15. The shortest one blocks both others.',
        'The shortest-first rule gives 1. The best plan has 2.',
      ],
    ],
    [
      'Does greedy work for Indian coins of ₹1, ₹2, ₹5, ₹10 and ₹20?',
      [
        'Yes. For this set, largest first always gives the fewest coins.',
        'That depends on the values. It is not a general rule.',
        'With unknown coin values, use dynamic programming: O(amount × number of coins).',
      ],
    ],
    [
      'Name some well-known greedy algorithms.',
      [
        'Dijkstra’s shortest path: always settle the nearest node. It can fail with negative edges.',
        'Kruskal’s minimum spanning tree: take the cheapest edge that does not make a loop.',
        'Huffman coding: join the two rarest symbols again and again.',
        'Each has a proof. The proof is what makes greedy safe.',
      ],
    ],
  ],
};
