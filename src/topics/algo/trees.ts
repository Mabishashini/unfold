import { term } from '../../content/terms';
import { mix, recap, tag, txt, type Point, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, J, range } from '../../stories/kit';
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
const tree = (
  color: (v: number) => string,
  o: (v: number) => number = () => 1,
  on: (v: number) => boolean = () => false,
  name: (v: number) => number = (v) => v,
) =>
  J(
    EDGES.map(([a, b]) => line(AT[a], AT[b], on(b), Math.min(o(a), o(b)))),
    NUMBERS.map((v) => ball(...AT[v], name(v), { c: color(v), r: 23, z: 17, o: o(v) })),
  );
/** A marker that walks down the tree, just above each node. */
const above = (v: number): Point => [AT[v][0], AT[v][1] - 34];

/** Left, node, right: where the reader goes, and whether it takes the number there. */
const WALK: [v: number, take: boolean][] = [];
const read = (v: number, step: number) => {
  WALK.push([v, !step]);
  if (!step) return;
  const next = step === 20 ? 10 : 0;
  read(v - step, next);
  WALK.push([v, true]);
  read(v + step, next);
  WALK.push([v, false]);
};
read(40, 20);
WALK.length = 11; // The way back up at the end is not shown.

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
    'Read it in order',
    11.5,
    'Go all the way left first, then the node, then its right side. The smaller numbers always come first, so the list comes out sorted.',
    (s) => {
      const t = (i: number) => 0.3 + i * 0.75;
      const out = WALK.filter(([, take], i) => take && s >= t(i)).map(([v]) => v);
      return J(
        tree(
          (v) => (out.at(-1) === v && s < 8.6 ? 'hot' : out.includes(v) ? 'mint' : 'lav'),
          () => 1,
        ),
        s < 8.8 &&
          dot(
            ...follow(
              s,
              WALK.map((_, i) => t(i)),
              WALK.map(([v]) => above(v)),
            ),
            8,
            '#d9578f',
          ),
        NUMBERS.map((_, i) => i >= out.length && cell(spotX(i, 7, 46), 308, '', { w: 42, h: 40, o: 0.45 })),
        out.map((v, i) => {
          const from = t(WALK.findIndex(([w, take]) => take && w === v));
          const g = cell(...move(s, from, from + 0.5, AT[v], [spotX(i, 7, 46), 308]), v, { w: 42, h: 40, c: 'mint' });
          return s < from + 0.5 ? `<g class="move">${g}</g>` : g;
        }),
      );
    },
    'recursion',
  ],
  [
    'Is this tree valid?',
    13.5,
    '45 is bigger than 20, its parent. But it is left of 40, where no search finds it. Check every limit from above, not only the parent.',
    (s) => {
      const on = (v: number) => s > 4.2 && s < 9.2 && ((v === 60 && s > 5.1) || (v === 50 && s > 6.6));
      return J(
        tree(
          (v) =>
            v === 30 && (s < 3.4 || s > 7.6)
              ? s < 3.4
                ? 'mint'
                : 'alarm'
              : v === 20 && s < 3.4 && s > 0.4
                ? 'mint'
                : on(v) || (v === 40 && s > 4.2 && s < 9.2)
                  ? 'hot'
                  : 'lav',
          () => 1,
          (v) => (v === 30 && s > 0.4 && s < 3.4) || on(v),
          (v) => (v === 30 ? 45 : v),
        ),
        during(s, 0.5, 3.2, txt(180, 304, '45 is bigger than 20: looks fine', 19)),
        s > 3.8 &&
          s < 9 &&
          dot(...follow(s, [4.4, 5.2, 5.9, 6.7, 7.3, 7.8], [above(40), above(60), above(60), above(50), above(50), [200, 262]]), 8, '#d9578f'),
        during(s, 3.8, 7.3, txt(180, 304, 'search for 45', 19)),
        during(s, 7.8, 9, txt(180, 304, 'nothing here: 45 is lost', 19, ALERT)),
        during(s, 9.3, 99, J(txt(296, 48, 'any number', 15), txt(40, 112, 'below 40', 15), txt(130, 274, '20 to 40', 15, ALERT))),
        during(s, 10.6, 99, txt(180, 318, '45 breaks the limit 20 to 40', 19, ALERT)),
      );
    },
  ],
  [
    'Remove a number',
    12.5,
    'Remove 40, which has two children. The next bigger number must take its place: go right once, then left to the end. 50 moves up.',
    (s) => {
      const gone = grow(s, 1, 1.8);
      const up = grow(s, 6.4, 7.6);
      const top = AT[40];
      const P = (v: number): Point => (v === 50 ? [mix(AT[50][0], top[0], up), mix(AT[50][1], top[1], up)] : AT[v]);
      return J(
        EDGES.filter(([, b]) => b !== 50 || s < 6.4).map(([a, b]) => line(AT[a], AT[b], (b === 60 && s > 3.2 && s < 7.6) || (b === 50 && s > 4.9))),
        up < 1 && `<circle cx="${top[0]}" cy="${top[1]}" r="23" fill="none" stroke="var(--line)" stroke-width="2" stroke-dasharray="5 5"/>`,
        ball(...top, 40, { c: 'alarm', r: 23, z: 17, o: 1 - gone }),
        NUMBERS.filter((v) => v !== 40).map((v) =>
          ball(...P(v), v, { r: 23, z: 17, c: v === 50 && s > 4.9 ? 'mint' : v === 60 && s > 3.2 && s < 7.6 ? 'hot' : 'lav' }),
        ),
        s > 2.2 && s < 6.2 && dot(...follow(s, [2.4, 3.2, 4.1, 4.9], [above(40), above(60), above(60), above(50)]), 8, '#d9578f'),
        during(s, 2.4, 3.8, txt(180, 300, 'right once', 19)),
        during(s, 4.2, 6, txt(180, 300, 'then left to the end: 50', 19)),
        during(s, 7.8, 99, txt(180, 296, 'bigger than all on the left', 18)),
        during(s, 8.8, 99, txt(180, 324, 'smaller than all on the right', 18)),
      );
    },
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
  ],
  [
    'Why databases use wide nodes',
    13,
    `On a disk, each step down can be a slow read. So databases use a ${term('trees-btree', 'B-tree')}. With 100 links in each node, 3 steps reach a million rows.`,
    (s) => {
      const k = Math.min(20, Math.floor(Math.max(0, s - 0.4) / 0.28));
      const n = Math.min(3, Math.floor(Math.max(0, s - 6.6) / 1));
      const Z = (i: number): Point => [84 + (i % 2 ? 22 : -22) * (i % 4 < 2 ? 1 : 0.4), 66 + i * 10.4];
      const wide = (x: number, y: number, w: number, on: boolean) =>
        J(
          bar(x - w / 2, y - 17, w, 34, on ? 'hot' : 'lav'),
          range(Math.floor(w / 9) - 1).map((i) => `<path d="M${x - w / 2 + 9 + i * 9} ${y - 8}V${y + 8}" stroke="var(--ink)" stroke-width="1" opacity=".45"/>`),
        );
      return J(
        txt(84, 36, 'two links each', 16),
        range(19).map((i) => line(Z(i), Z(i + 1), i + 1 < k, 1, 5)),
        range(20).map((i) => dot(...Z(i), 5.5, i < k ? '#d9578f' : '#b9a0f0')),
        txt(84, 306, `${k}`, 30),
        txt(84, 332, 'reads', 16),
        during(
          s,
          6,
          99,
          J(
            txt(256, 36, '100 links each', 16),
            [0, 1, 2].map((r) =>
              J(
                r < 2 && [-1, 0, 1].map((d) => line([256 + d * 20, 88 + r * 80], [256 + d * 52, 124 + r * 80], n > r + 1 && d === 0, 1, 0)),
                r === 0 ? wide(256, 72, 120, n > 0) : [-1, 0, 1].map((d) => wide(256 + d * 62, 72 + r * 80, 54, n > r && d === 0)),
              ),
            ),
            txt(256, 306, `${n}`, 30),
            txt(256, 332, n === 1 ? 'read' : 'reads', 16),
          ),
        ),
        during(s, 10, 99, txt(256, 270, '100³ = 1,000,000', 17)),
      );
    },
    'index',
  ],
  [
    'Recap',
    10,
    'In an interview, think of a tree when data changes and you also need order: the next bigger value, or all values in a range.',
    recap([
      ['Search, add', 'O(log n) if balanced'],
      ['Sorted input', 'a line: O(n), so balance it'],
      ['Left, node, right', 'reads it in sorted order'],
      ['Valid tree', 'check limits, not parents'],
      ['On a disk', 'wide nodes: a B-tree'],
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
    'trees-btree': [
      'B-tree',
      'A balanced tree whose nodes hold many sorted keys, often hundreds. One node fills one disk page. PostgreSQL and MySQL use this kind of tree for their usual indexes.',
      'index',
    ],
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
      'How do you find all values between 25 and 55 without reading the whole tree?',
      [
        'Read left, node, right, but skip what cannot match.',
        'If a node is smaller than 25, skip its left side. If it is bigger than 55, skip its right side.',
        'In a balanced tree this takes O(log n + k) for k results.',
        'A hash table cannot do this: it would check every key.',
      ],
    ],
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
      'What do you do differently when the node to delete has no child, or only one?',
      [
        'No child: cut the link from its parent.',
        'One child: let the parent point straight to that child.',
        'Two children: copy in the next bigger value, then delete the node it came from.',
        'That one never has a left child, so it falls into the first two cases.',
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
