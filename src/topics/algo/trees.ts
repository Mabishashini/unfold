import { term } from '../../content/terms';
import { mix, recap, tag, txt, type Point, type Scene } from '../../draw';
import { ALERT, dot, fade, grow, J } from '../../stories/kit';
import { ball, cell, during, follow, move, spotX } from '../../stories/shapes';
import type { Page } from '..';

const NUMBERS = [10, 20, 30, 40, 50, 60, 70];
const AT: Record<number, Point> = {
  40: [180, 62],
  20: [88, 146],
  60: [272, 146],
  10: [46, 230],
  30: [130, 230],
  50: [230, 230],
  70: [314, 230],
  35: [180, 312],
};
const EDGES: [number, number][] = [
  [40, 20],
  [40, 60],
  [20, 10],
  [20, 30],
  [60, 50],
  [60, 70],
];
/** A line that stops at the edge of both nodes. */
const line = (a: Point, b: Point, on = false, o = 1, r = 21) => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const [u, v] = [((b[0] - a[0]) / d) * Math.min(r, d / 2), ((b[1] - a[1]) / d) * Math.min(r, d / 2)];
  return `<path class="wire" d="M${a[0] + u} ${a[1] + v}L${b[0] - u} ${b[1] - v}" stroke="${on ? '#d9578f' : 'var(--line)'}" stroke-width="${on ? 4 : 2}" opacity="${o}"/>`;
};
const tree = (color: (v: number) => string, o: (v: number) => number = () => 1, on: (v: number) => boolean = () => false) =>
  J(
    EDGES.map(([a, b]) => line(AT[a], AT[b], on(b), Math.min(o(a), o(b)))),
    NUMBERS.map((v) => ball(...AT[v], v, { c: color(v), r: 23, z: 17, o: o(v) })),
  );
/** A marker that walks down the tree, just above each node. */
const above = (v: number): Point => [AT[v][0], AT[v][1] - 34];

/** The shapes of a tree that repairs itself: where each number is, and its parent. */
type Shape = { at: Record<number, Point>; up: Record<number, number> };
const SHAPES: Shape[] = [
  { at: { 10: [90, 56], 20: [165, 126], 30: [240, 196] }, up: { 20: 10, 30: 20 } },
  { at: { 20: [150, 56], 10: [75, 126], 30: [225, 126] }, up: { 10: 20, 30: 20 } },
  { at: { 20: [150, 56], 10: [75, 126], 30: [225, 126], 40: [275, 190], 50: [325, 254] }, up: { 10: 20, 30: 20, 40: 30, 50: 40 } },
  { at: { 20: [150, 56], 10: [75, 126], 40: [235, 126], 30: [180, 206], 50: [290, 206] }, up: { 10: 20, 40: 20, 30: 40, 50: 40 } },
];

const SCENES: Scene[] = [
  [
    'Room for one more',
    9,
    'A sorted array is quick to search. But to add 35, every bigger number must move along by one.',
    (s) => {
      const gone = [70, 60, 50, 40].filter((_, i) => s > 1.4 + i * 0.9).length;
      return J(
        during(s, 0, 4.6, txt(180, 60, 'add', 16)),
        NUMBERS.map((v, i) => {
          const t = 0.8 + (70 - v) * 0.09;
          const X = v > 35 ? mix(spotX(i, 8, 42), spotX(i + 1, 8, 42), grow(s, t, t + 0.6)) : spotX(i, 8, 42);
          return cell(X, 200, v, { w: 38, h: 44, c: v > 35 && s > t ? 'butter' : 'lav' });
        }),
        cell(...move(s, 4.8, 5.6, [180, 95], [spotX(3, 8, 42), 200]), 35, { w: 38, h: 44, c: 'hot' }),
        txt(180, 270, `${gone} moved`, 20),
        fade(s, 6.4, 180, 312, 'a million numbers: up to a million moves', 16, ALERT),
      );
    },
    'arrays-lists',
  ],
  [
    'Smaller left, bigger right',
    8,
    `Lift the middle number to the top. Now smaller numbers go left and bigger ones go right. This is a ${term('trees-bst', 'binary search tree')}.`,
    (s) => {
      const t = (v: number) => 0.5 + (v === 40 ? 0 : v % 40 === 20 ? 1.4 : 2.8);
      const at = (v: number, i: number) => move(s, t(v), t(v) + 1, [spotX(i, 7, 46), 300], AT[v]);
      return J(
        during(s, 4.2, 99, J(EDGES.map(([a, b]) => line(AT[a], AT[b])))),
        NUMBERS.map((v, i) => ball(...at(v, i), v, { r: 23, z: 17, c: v === 40 ? 'hot' : v < 40 ? 'sky' : 'butter' })),
        fade(s, 5, 95, 300, 'smaller than 40', 16),
        fade(s, 5, 265, 300, 'bigger than 40', 16),
      );
    },
  ],
  [
    'Search',
    9,
    'Find 50. At 40, go right. At 60, go left. Each step drops a whole side, like binary search.',
    (s) => {
      const step = s < 1 ? 0 : s < 3.4 ? 1 : s < 5.8 ? 2 : 3;
      const out = (v: number) => (step >= 2 && v < 50) || (step >= 3 && v !== 50);
      return J(
        tree(
          (v) => (step === 3 && v === 50 ? 'mint' : (step === 1 && v === 40) || (step === 2 && v === 60) ? 'hot' : 'lav'),
          (v) => (out(v) ? 0.3 : 1),
          (v) => (step >= 2 && v === 60) || (step >= 3 && v === 50),
        ),
        dot(...follow(s, [2.4, 3.3, 4.8, 5.7], [above(40), above(60), above(60), above(50)]), 8, '#d9578f'),
        during(s, 1.2, 3.1, txt(180, 312, '50 is bigger than 40', 19)),
        during(s, 3.5, 5.5, txt(180, 312, '50 is smaller than 60', 19)),
        s > 6 && tag(s, 6, 180, 308, '3 looks for 7 numbers', 19),
      );
    },
    'binary-search',
  ],
  [
    'Add a number',
    10,
    'To add 35, search for it. The path ends under 30, so 35 hangs there. No other number moves.',
    (s) =>
      J(
        s > 6.9 && line(AT[30], AT[35], true),
        tree(
          (v) => ((v === 40 && s > 0.6) || (v === 20 && s > 2.5) || (v === 30 && s > 4.4) ? 'hot' : 'lav'),
          undefined,
          (v) => (v === 20 && s > 2.2) || (v === 30 && s > 4.1),
        ),
        ball(...follow(s, [1.6, 2.5, 3.5, 4.4, 5.8, 6.8], [[232, 40], [147, 124], [147, 124], [182, 194], [182, 194], AT[35]]), 35, { r: 21, c: 'mint' }),
        during(s, 0.8, 1.9, txt(70, 50, 'smaller: left', 15)),
        during(s, 2.7, 3.8, txt(70, 50, 'bigger: right', 15)),
        during(s, 4.6, 5.9, txt(70, 50, 'bigger: right', 15)),
        fade(s, 7.3, 290, 318, '0 moved', 20),
      ),
  ],
  [
    'When it goes wrong',
    11,
    'Add numbers that are already in order, and each one goes right. The tree becomes a line. Search looks at everything again.',
    (s) => {
      const at = (i: number): Point => [58 + i * 50, 56 + i * 54];
      const look = Math.floor((s - 5.4) / 0.6);
      return J(
        [10, 20, 30, 40, 50].map((v, i) => {
          const t = 0.3 + i * 0.95;
          if (s < t) return '';
          return J(
            i > 0 && s > t + 0.6 && line(at(i - 1), at(i), look >= i),
            ball(...move(s, t, t + 0.6, [at(i)[0] + 46, 24], at(i)), v, { r: 23, z: 17, c: look >= i ? 'hot' : 'lav' }),
          );
        }),
        s > 5.4 && J(txt(268, 90, 'find 50', 18), txt(268, 116, `${Math.min(5, look + 1)} look${look ? 's' : ''}`, 18)),
        fade(s, 8.4, 100, 312, 'O(n), not O(log n)', 17, ALERT),
      );
    },
  ],
  [
    'Keep it balanced',
    12,
    `A ${term('trees-balanced', 'balanced tree')} repairs itself. When one side gets too deep, it turns: the middle number moves up. The order stays right.`,
    (s) => {
      const turns = [1.4, 99, 6.6];
      const now = s < 1.4 ? 0 : s < 4 ? 1 : s < 6.6 ? 2 : 3;
      const from = SHAPES[now === 1 ? 0 : now === 3 ? 2 : now];
      const t = now ? turns[now - 1] : 0;
      const k = now === 1 || now === 3 ? grow(s, t, t + 1.5) : 1;
      const pos = (v: number): Point => {
        const [a, b] = [from.at[v], SHAPES[now].at[v]];
        return [mix(a[0], b[0], k), mix(a[1], b[1], k)];
      };
      const shown = (v: number) => now !== 2 || v < 40 || s > (v === 40 ? 4.1 : 5.1);
      const up = k < 0.5 ? from.up : SHAPES[now].up;
      const all = Object.keys(SHAPES[now].at).map(Number).filter(shown);
      const turning = k < 1;
      return J(
        all.filter((v) => up[v]).map((v) => line(pos(up[v]), pos(v))),
        all.map((v) => ball(...pos(v), v, { r: 22, z: 17, c: v === (now < 2 ? 20 : 40) && (turning || now === 0 || (now === 2 && s > 5.6)) ? 'hot' : 'lav' })),
        during(s, 0.4, 3.6, txt(290, 64, '20 moves up', 16)),
        during(s, 5.7, 9, txt(290, 64, '40 moves up', 16)),
        s > 9 && tag(s, 9, 180, 272, 'Never deeper than about 2 log n', 16),
        all.map((v) => cell(spotX(v / 10 - 1, 5, 46), 325, v, { w: 42, h: 36, c: 'card', z: 16 })),
      );
    },
    'index',
  ],
  [
    'Recap',
    10,
    'In an interview, think of a tree when data changes and you also need order: the next bigger value, or all values in a range.',
    recap([
      ['The rule', 'smaller left, bigger right'],
      ['Search, add', 'O(log n) if balanced'],
      ['Line-shaped tree', 'O(n), the worst case'],
      ['Left, node, right', 'reads it in sorted order'],
      ['Memory', 'O(n), two links a node'],
      ['Order not needed', 'use a hash table'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Binary search trees',
    summary: 'Sorted data that can grow',
    scenes: SCENES,
    more: [
      ['#heaps', 'Heaps'],
      ['#hash-tables', 'Hash tables'],
    ],
  },
  words: {
    'trees-bst': [
      'Binary search tree',
      'A tree where each node has at most two children. Everything on its left side is smaller, and everything on its right side is bigger.',
    ],
    'trees-balanced': [
      'Balanced tree',
      'A tree that keeps its height near log n. AVL and red-black trees do this with small turns, called rotations. Java’s TreeMap is a red-black tree.',
    ],
  },
  questions: [
    [
      'How do you check that a tree is a valid binary search tree?',
      [
        'Checking each node against its two children is not enough.',
        'A number deep on the left may still be bigger than the top.',
        'Pass down a lowest and highest allowed value, and tighten them at each step.',
        'Or read it left, node, right: the values must keep growing.',
        'Both are O(n) time.',
      ],
    ],
    [
      'How do you delete a node that has two children?',
      [
        'Find the next bigger value: go right once, then left as far as possible.',
        'Copy that value into the node.',
        'Delete the node it came from. That one has at most one child, so it is easy.',
      ],
    ],
    [
      'When would you choose a tree over a hash table?',
      [
        'When you need order: smallest, next bigger, or all values between two limits.',
        'A hash table is faster for finding one exact key, O(1) on average.',
        'A balanced tree promises O(log n) even in the worst case.',
      ],
    ],
  ],
};
