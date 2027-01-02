import { term } from '../../content/terms';
import { clamp, ease, mix, recap, tag, txt, type Point, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, head, J, left, range, wire } from '../../stories/kit';
import { arc, ball, cell, cells, during, mark, move, spotX } from '../../stories/shapes';
import type { Page } from '..';

const LIST = [2, 5, 8, 11, 14, 19, 23];
const x = (i: number) => spotX(i, 7, 48);
/** Where the two pointers stand at each step, looking for a pair that adds up to 22. */
const STEPS = [
  [0, 6],
  [0, 5],
  [1, 5],
  [1, 4],
  [2, 4],
];
const TARGET = 22;
const PAIRS = LIST.flatMap((_, i) => range(6 - i).map((d) => [i, i + d + 1]));
const size = { w: 44, h: 48, z: 19 };

/** Three numbers that add up to 0: the first is held, and the walk looks for 7. */
const TRIO = [-7, -4, -1, 2, 3, 5, 9];
const THREES = [
  [1, 6],
  [2, 6],
  [2, 5],
  [3, 5],
];
/** Walls that hold water. They are not sorted. */
const WALLS = [4, 7, 3, 8, 5, 6];
const W = (i: number) => 40 + i * 56;
const pool = ([a, b]: number[]) => (b - a) * Math.min(WALLS[a], WALLS[b]);
const POOLS = [[0, 5]];
while (POOLS.length < 5) {
  const [a, b] = POOLS[POOLS.length - 1];
  POOLS.push(WALLS[a] < WALLS[b] ? [a + 1, b] : [a, b - 1]);
}
/** A linked list whose last node points back to place 2. */
const ring = (i: number) => (i < 2 ? i : 2 + ((i - 2) % 6));
const NODES: Point[] = [
  [36, 290],
  [70, 222],
  ...range(6).map((i): Point => [232 + 92 * Math.cos(Math.PI + (i * Math.PI) / 3), 192 + 92 * Math.sin(Math.PI + (i * Math.PI) / 3)]),
];
/** Two sorted lists, and every look at their fronts. */
const ONE = [2, 5, 8, 12, 15, 21];
const TWO = [3, 5, 9, 12, 20, 21];
const JOINS: { a: number; b: number }[] = [];
for (let a = 0, b = 0; a < 6 && b < 6;) {
  JOINS.push({ a, b });
  const [v, w] = [ONE[a], TWO[b]];
  if (v <= w) a++;
  if (w <= v) b++;
}

const SCENES: Scene[] = [
  [
    'All the pairs',
    9.5,
    'Which two numbers add up to 22? The simple way tries every pair. 7 numbers have 21 pairs. 1,000 have almost 500,000.',
    (s) => {
      const k = Math.min(21, Math.floor((s - 0.4) / 0.32));
      const bow = ([a, b]: number[], look: object) => arc([x(a), 206], [x(b), 206], -30 - (b - a) * 44, { tip: false, ...look });
      return J(
        PAIRS.slice(0, Math.max(0, k)).map((p) => bow(p, { color: '#b9a0f0', w: 1.6 })),
        k >= 0 && k < 21 && bow(PAIRS[k], { w: 3.5 }),
        cells(234, LIST, (i) => ({ ...size, c: k >= 0 && k < 21 && PAIRS[k].includes(i) ? 'hot' : 'card' }), 48),
        txt(180, 304, `${Math.max(0, k)}`, 32),
        txt(180, 332, 'pairs', 16),
      );
    },
    'big-o',
  ],
  [
    'Start at both ends',
    10.3,
    'The list is sorted, so use that. 2 and 23 make 25: too big. Even the smallest partner is too big for 23, so 23 is out.',
    (s) =>
      J(
        txt(180, 48, 'We want 22', 20),
        cells(150, LIST, (i) => ({ ...size, c: (i === 0 || i === 6) && s > 0.5 ? 'hot' : 'card', o: i === 6 && s > 5 ? 0.25 : 1 }), 48),
        mark(x(0), 180, 'left'),
        mark(move(s, 7, 7.8, [x(6), 0], [x(5), 0])[0], 180, 'right'),
        fade(s, 1.2, 180, 266, '2 + 23 = 25', 24),
        fade(s, 2.6, 180, 296, 'too big', 18, ALERT),
        fade(s, 5, 180, 332, '23 fits with nobody', 17),
      ),
  ],
  [
    'Walk towards the middle',
    11.7,
    `Too big: move the right ${term('two-pointers-ptr', 'pointer')} to a smaller number. Too small: move the left one to a larger number.`,
    (s) => {
      const k = Math.min(4, Math.floor(s / 2.1));
      const [a, b] = STEPS[k];
      const sum = LIST[a] + LIST[b];
      const slide = (side: number) => mix(x(STEPS[Math.max(0, k - 1)][side]), x(STEPS[k][side]), clamp((s - k * 2.1) / 0.4));
      const hit = sum === TARGET;
      return J(
        txt(180, 48, 'We want 22', 20),
        cells(150, LIST, (i) => ({ ...size, c: i === a || i === b ? (hit ? 'mint' : 'hot') : 'card', o: i < a || i > b ? 0.25 : 1 }), 48),
        mark(slide(0), 180, 'left'),
        mark(slide(1), 180, 'right'),
        txt(180, 268, `${LIST[a]} + ${LIST[b]} = ${sum}`, 26),
        !hit && txt(180, 304, sum > TARGET ? 'too big: right moves' : 'too small: left moves', 18, ALERT),
        hit && tag(s, 8.9, 180, 316, 'Found, after 5 sums', 20),
      );
    },
  ],
  [
    'Why it is O(n)',
    10,
    'Each step removes one number for good. So n numbers need at most n − 1 steps. Only two positions are stored: O(1) memory.',
    (s) =>
      J(
        STEPS.map(([a, b], k) => {
          const y = 50 + k * 52;
          return during(
            s,
            0.3 + k * 1.3,
            99,
            J(
              range(7).map((i) =>
                i >= a && i <= b
                  ? bar(28 + i * 34, y - 17, 31, 34, i === a || i === b ? (k === 4 ? 'mint' : 'hot') : 'lav')
                  : bar(28 + i * 34, y - 17, 31, 34, 'card', 0.45),
              ),
              txt(308, y + 6, `${b - a + 1} left`, 17),
            ),
          );
        }),
        s > 7.4 && tag(s, 7.4, 180, 326, '6 steps at most, not 21', 18),
      ),
  ],
  [
    'The trap',
    10.4,
    'Not sorted? Then “too small” does not tell you which side to move. Sort first, or use a hash table and spend memory.',
    (s) => {
      const MIX = [8, 2, 23, 5, 19, 14, 11];
      const gone = s > 2.6;
      return J(
        txt(180, 40, 'We want 22', 20),
        cells(
          112,
          MIX,
          (i) => ({
            ...size,
            c: s > 4.4 ? (i === 0 || i === 5 ? 'mint' : 'card') : i === (gone ? 1 : 0) || i === 6 ? 'hot' : 'card',
            o: gone && s < 4.4 && i === 0 ? 0.25 : 1,
          }),
          48,
        ),
        during(
          s,
          -1,
          4,
          J(mark(move(s, 2.6, 3.2, [x(0), 0], [x(1), 0])[0], 142, 'left'), mark(x(6), 142, 'right'), txt(180, 216, '8 + 11 = 19, so 8 is dropped', 18)),
        ),
        during(s, 4.5, 99, J(arc([x(0), 142], [x(5), 142], 70, { tip: false }), txt(180, 216, 'But 8 + 14 is the answer', 18, ALERT))),
        during(s, 6.4, 99, J(bar(22, 246, 152, 82, 'lav'), txt(98, 282, 'Sort first', 17), txt(98, 306, 'O(n log n) time', 15))),
        during(s, 7.6, 99, J(bar(186, 246, 152, 82, 'butter'), txt(262, 282, 'Hash table', 17), txt(262, 306, 'O(n) memory', 15))),
      );
    },
    'hash-tables',
  ],
  [
    'Three numbers',
    12.5,
    'Which three numbers add up to 0? Hold one still, here −7. The other two must make 7, and that is the same walk again.',
    (s) => {
      const k = Math.min(3, Math.floor(Math.max(0, s - 1.2) / 2));
      const [a, b] = THREES[k];
      const was = THREES[Math.max(0, k - 1)];
      const slide = (side: number) => mix(x(was[side]), x(THREES[k][side]), clamp((s - 1.2 - k * 2) / 0.4));
      const sum = TRIO[a] + TRIO[b];
      const on = s > 1.2;
      return J(
        mark(x(0), 92, 'held', true),
        cells(
          124,
          TRIO.map((v) => `${v}`.replace('-', '−')),
          (i) => ({
            ...size,
            c: i === 0 ? 'butter' : on && (i === a || i === b) ? (sum === 7 ? 'mint' : 'hot') : 'card',
            o: on && i && (i < a || i > b) ? 0.25 : 1,
          }),
          48,
        ),
        on && J(mark(slide(0), 154, 'left'), mark(slide(1), 154, 'right')),
        on && txt(180, 230, `${`${TRIO[a]}`.replace('-', '−')} + ${TRIO[b]} = ${sum}`, 24),
        on && txt(180, 260, sum > 7 ? 'over 7: right moves' : sum < 7 ? 'under 7: left moves' : '−7 + 2 + 5 = 0', 18, sum === 7 ? '' : ALERT),
        fade(s, 8.6, 180, 302, 'Then hold −4, then −1, and so on', 17),
        s > 9.8 && tag(s, 9.8, 180, 336, 'n walks: O(n²), not O(n³)', 18),
      );
    },
  ],
  [
    'Safe without order',
    14,
    'Which two walls hold the most water? The shorter wall sets the level, and every closer partner is narrower. So the shorter wall is used up. Move it.',
    (s) => {
      const k = Math.min(4, Math.floor(Math.max(0, s - 0.3) / 2.2));
      const t = 0.3 + k * 2.2;
      const [a, b] = POOLS[k];
      const level = Math.min(WALLS[a], WALLS[b]);
      const Y = (h: number) => 254 - h * 24;
      const rise = clamp((s - t) / 0.7);
      const best = Math.max(...POOLS.slice(0, k + 1).map(pool));
      const end = s > 11.4;
      const [p, q] = end ? POOLS[1] : [a, b];
      const top = end ? Math.min(WALLS[p], WALLS[q]) : level * rise;
      return J(
        bar(W(p), Y(top), W(q) - W(p), top * 24, 'sky'),
        WALLS.map((h, i) => {
          const c = i === p || i === q ? (end ? 'mint' : h === level && WALLS[a] !== WALLS[b] ? 'hot' : 'butter') : 'lav';
          return J(bar(W(i) - 11, Y(h), 22, h * 24, c, end || (i >= a && i <= b) ? 1 : 0.35), txt(W(i), 274, `${h}`, 16));
        }),
        `<path d="M20 255H340" stroke="var(--line)" stroke-width="2"/>`,
        !end && txt(180, 306, `${b - a} wide × ${level} high = ${pool(POOLS[k])}`, 20),
        !end && txt(180, 336, `best so far: ${best}`, 16),
        end && tag(s, 11.4, 180, 316, 'Best: 24, after 5 looks', 20),
      );
    },
  ],
  [
    'Both can walk the same way',
    13,
    'Remove repeats from a sorted list, in place. One pointer reads every number. The other marks where the next new number is written.',
    (s) => {
      const IN = [1, 1, 2, 2, 2, 5, 7];
      const at = Math.min(6, Math.max(0, Math.floor((s - 0.1) / 1.4)));
      const now = [...IN];
      let w = 1;
      for (let i = 1; i <= at; i++) if (IN[i] !== IN[i - 1]) now[w++] = IN[i];
      const end = s > 10;
      const wrote = at > 0 && IN[at] !== IN[at - 1];
      return J(
        !end && mark(x(at), 126, 'read', true),
        cells(160, now, (i) => ({ ...size, c: i < w ? 'mint' : i === at && !end ? 'hot' : 'card', o: end && i >= w ? 0.25 : 1 }), 48),
        wrote && !end && arc([x(at), 190], [x(w - 1) + 4, 190], -34, { k: clamp((s - 0.1 - at * 1.4) / 0.5) }),
        !end && mark(x(Math.min(6, w)), 226, 'write next'),
        end && tag(s, 10, 180, 240, '4 numbers kept: O(n)', 20),
        fade(s, 0.4, 180, 320, 'Green: the finished part', 16),
      );
    },
  ],
  [
    'Slow and fast',
    13.5,
    `Does this ${term('two-pointers-linked', 'linked list')} loop? One pointer takes 1 step, the other 2. The gap in a circle shrinks by 1 each time, until they meet.`,
    (s) => {
      const k = Math.min(6, Math.floor(Math.max(0, s - 0.3) / 1.55));
      const q = k < 6 ? clamp((s - 0.3 - k * 1.55) / 0.9) : 0;
      const on = (from: number, steps: number, out: number): Point => {
        const d = steps * ease(q);
        const i = Math.min(steps - 1, Math.floor(d));
        const [a, b] = [NODES[ring(from + i)], NODES[ring(from + i + 1)]];
        const f = d - i;
        return [mix(a[0], b[0], f), mix(a[1], b[1], f) + out];
      };
      const slow = ring(k);
      const seen = k + (q >= 1 ? 1 : 0);
      const gap = (((ring(seen) - ring(2 * seen)) % 6) + 6) % 6;
      const met = k === 6;
      return J(
        NODES.map((p, i) => {
          const to = NODES[ring(i + 1)];
          const d = Math.hypot(to[0] - p[0], to[1] - p[1]);
          const cut = (r: number): Point => [p[0] + ((to[0] - p[0]) / d) * r, p[1] + ((to[1] - p[1]) / d) * r];
          return J(wire(cut(22), cut(d - 24)), head(p, cut(d - 23), '#8d76c4'));
        }),
        NODES.map((p, i) => ball(...p, '', { r: 22, c: met && i === slow ? 'mint' : 'card' })),
        dot(...on(k, 1, met || k === 0 ? -8 : 0), 9, '#7a5fc0'),
        dot(...on(2 * k, 2, met || k === 0 ? 8 : 0), 9, '#d9578f'),
        dot(28, 30, 9, '#7a5fc0'),
        left(44, 35, 'slow, 1 step', 16),
        dot(28, 58, 9, '#d9578f'),
        left(44, 63, 'fast, 2 steps', 16),
        seen >= 2 && seen < 6 && J(txt(232, 188, `${gap}`, 32), txt(232, 212, 'behind', 16)),
        seen >= 6 && J(txt(232, 186, 'They', 18), txt(232, 210, 'meet', 18)),
        met && tag(s, 9.6, 180, 330, 'A loop, found in O(1) memory', 18),
      );
    },
  ],
  [
    'Two lists at once',
    13.5,
    `Which user ids are in both sorted lists? Equal: keep it. If not, move past the smaller one. Databases call this a ${term('two-pointers-join', 'merge join')}.`,
    (s) => {
      const k = Math.min(JOINS.length - 1, Math.floor(Math.max(0, s - 0.3) / 1.2));
      const t = 0.3 + k * 1.2;
      const { a, b } = JOINS[k];
      const was = JOINS[Math.max(0, k - 1)];
      const X = (i: number) => 88 + i * 48;
      const slide = (p: number, q: number) => mix(X(p), X(q), clamp((s - t) / 0.35));
      const same = ONE[a] === TWO[b];
      const color = (i: number, now: number) => (i === now ? (same ? 'mint' : 'hot') : 'card');
      const met = JOINS.filter(({ a, b }) => ONE[a] === TWO[b]);
      return J(
        txt(32, 107, 'list A', 16),
        txt(32, 183, 'list B', 16),
        ONE.map((v, i) => cell(X(i), 102, v, { ...size, c: color(i, a), o: i < a ? 0.3 : 1 })),
        TWO.map((v, i) => cell(X(i), 178, v, { ...size, c: color(i, b), o: i < b ? 0.3 : 1 })),
        mark(slide(was.a, a), 70, '', true),
        mark(slide(was.b, b), 210, ''),
        txt(180, 46, same ? `${ONE[a]} = ${TWO[b]}: keep it` : `${Math.min(ONE[a], TWO[b])} is smaller: move past it`, 19),
        txt(50, 283, 'in both', 16),
        range(3).map((i) => cell(128 + i * 56, 278, '', { ...size, o: 0.4 })),
        met.map(({ a, b }, i) => {
          const from = 0.3 + JOINS.findIndex((j) => j.a === a && j.b === b) * 1.2 + 0.4;
          return s > from && cell(...move(s, from, from + 0.6, [X(b), 178], [128 + i * 56, 278]), ONE[a], { ...size, c: 'mint' });
        }),
        fade(s, 11.1, 180, 334, '9 looks, not 6 × 6 = 36', 18),
      );
    },
  ],
  [
    'Recap',
    9,
    'In an interview, always say why a move is safe: which numbers did you just rule out? If you cannot say it, the method does not fit.',
    recap([
      ['From both ends', 'pair sum, most water'],
      ['Same direction', 'remove repeats, find a loop'],
      ['On two lists', 'merge, or find what matches'],
      ['Three numbers', 'hold one: O(n²)'],
      ['Cost', 'O(n) time, O(1) memory'],
      ['Not sorted', 'O(n log n) sort, or a hash'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Two pointers',
    summary: 'Two markers instead of two loops',
    scenes: SCENES,
    more: [
      ['#sliding-window', 'Sliding window'],
      ['#sorting', 'Sorting'],
    ],
  },
  words: {
    'two-pointers-linked': ['Linked list', 'Items where each one only knows the next one. You cannot jump to a place, only follow the links.', 'arrays-lists'],
    'two-pointers-join': ['Merge join', 'A way to match rows of two tables when both are already in order. PostgreSQL is one database that uses it.', 'index'],
    'two-pointers-ptr': ['Pointer', 'Here it is just a position in the list, kept in a variable. It is not a memory address.'],
  },
  questions: [
    [
      'Find three numbers in a list that add up to zero.',
      [
        'Sort the list. Fix one number, then use two pointers on the rest.',
        'Each fixed number costs O(n), so the total is O(n²), instead of O(n³) for three loops.',
        'Skip equal neighbours for all three numbers, so the same answer does not appear twice.',
      ],
    ],
    [
      'The pointer leaves a number for good. How do you know you did not miss an answer?',
      [
        'If left + right is too big, right is too big with every number still in play, because left is the smallest.',
        'So right can be removed safely.',
        'The same holds the other way: if the sum is too small, left is too small even with the largest.',
      ],
    ],
    [
      'You found a loop with a slow and a fast pointer. How do you find the node where the loop starts?',
      [
        'Put one pointer back at the head, and leave the other where they met.',
        'Now move both one step at a time.',
        'They meet again exactly at the start of the loop.',
        'Why: where they met, the slow one had taken a whole number of laps. So both now need the same number of steps to reach the start.',
        'It is known as Floyd’s cycle detection.',
      ],
    ],
    [
      'For a pair sum, when would you choose a hash table over two pointers?',
      [
        'When the list is not sorted and you have memory: one pass, O(n) on average.',
        'When you must return the original positions, which sorting would mix up.',
        'Choose two pointers when the list is already sorted, or when extra memory must stay O(1).',
      ],
    ],
  ],
};
