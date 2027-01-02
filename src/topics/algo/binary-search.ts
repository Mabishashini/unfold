import { term } from '../../content/terms';
import { recap, tag, txt, type Scene } from '../../draw';
import { ALERT, bar, fade, grow, J, left, node, range } from '../../stories/kit';
import { arc, cell, cells, during, mark, spotX } from '../../stories/shapes';
import type { Page } from '..';

const LIST = [3, 8, 12, 19, 24, 31, 40, 52];
const x = (i: number) => spotX(i, 8, 42);
/** Each step: the part still in play, and the middle we look at. */
const STEPS = [
  { from: 0, to: 7, mid: 3 },
  { from: 4, to: 7, mid: 5 },
  { from: 6, to: 7, mid: 6 },
];

/** The same search for 33, which is not in the list. In the last step the ends have crossed. */
const MISSING = [...STEPS, { from: 6, to: 5, mid: -1 }];
/** The first 8 in a list with four of them. */
const MANY = [3, 8, 8, 8, 8, 19, 24, 31];
const REPEATS = [
  { from: 0, to: 7, mid: 3, saved: -1 },
  { from: 0, to: 2, mid: 1, saved: 3 },
  { from: 0, to: 0, mid: 0, saved: 1 },
  { from: 1, to: 0, mid: -1, saved: 1 },
];
/** git bisect: the last commit known to work, the first known to fail, and the one tested. Commit 11 is the bad one. */
const TESTS = [
  { good: 1, bad: 16, mid: 8, ok: true },
  { good: 8, bad: 16, mid: 12, ok: false },
  { good: 8, bad: 12, mid: 10, ok: true },
  { good: 10, bad: 12, mid: 11, ok: false },
];
/** The slowest speed that reads every file in time. */
const FILES = [3, 6, 7, 11];
const hours = (speed: number) => FILES.reduce((sum, f) => sum + Math.ceil(f / speed), 0);
const SPEEDS = [
  { from: 1, to: 11, mid: 6 },
  { from: 1, to: 5, mid: 3 },
  { from: 4, to: 5, mid: 4 },
  { from: 4, to: 3, mid: -1 },
];

const SCENES: Scene[] = [
  [
    'The slow way',
    9,
    'Find 40 in this list. Checking one by one works, but it may look at every number.',
    (s) => {
      const at = Math.min(6, Math.floor((s - 0.6) / 0.8));
      return J(
        cells(150, LIST, (i) => ({ w: 38, c: i < at ? 'lav' : i === at ? (i === 6 ? 'mint' : 'hot') : 'card' }), 42),
        at >= 0 && mark(x(at), 178, `check ${at + 1}`),
        s > 6.2 && tag(s, 6.2, 180, 272, '7 checks', 20),
      );
    },
  ],
  [
    'Use the order',
    7.3,
    `But this list is ${term('bs-sorted', 'sorted')}. So look at the middle first. Is 40 bigger or smaller than 19?`,
    (s) =>
      J(
        cells(130, LIST, (i) => ({ w: 38, c: i === 3 && s > 0.8 ? 'hot' : 'card', o: s > 4 && i <= 3 ? 0.25 : 1 }), 42),
        s > 0.8 && mark(x(3), 158, 'middle'),
        during(s, 2.2, 99, txt(180, 236, '40 is bigger than 19', 19)),
        fade(s, 4.2, 180, 272, 'So it cannot be in the left half', 17),
      ),
  ],
  [
    'Again, and again',
    9.6,
    'Two markers, low and high, hold what is left. Each look throws away half of it. Three looks, and we have 40.',
    (s) => {
      const step = Math.min(2, Math.max(0, Math.floor((s - 0.4) / 2.6)));
      const { from, to, mid } = STEPS[step];
      const found = s > 7;
      return J(
        cells(130, LIST, (i) => ({ w: 38, c: i === mid ? (found ? 'mint' : 'hot') : 'card', o: i < from || i > to ? 0.25 : 1 }), 42),
        mark(x(from), 102, 'low', true),
        mark(x(to), 102, 'high', true),
        mark(x(mid), 158, `look ${step + 1}`),
        !found && txt(180, 238, `${to - from + 1} left`, 20),
        found && tag(s, 7, 180, 290, 'Found it', 22),
      );
    },
  ],
  [
    'If it is not there',
    12,
    'Now look for 33, which is missing. The two ends cross, and that ends the search. Low stops exactly where 33 would belong.',
    (s) => {
      const k = Math.min(3, Math.floor(Math.max(0, s - 0.4) / 2.2));
      const t = 0.4 + k * 2.2;
      const now = MISSING[k];
      const was = MISSING[Math.max(0, k - 1)];
      const slide = (a: number, b: number) => x(a) + (x(b) - x(a)) * grow(s, t, t + 0.6);
      return J(
        cells(130, LIST, (i) => ({ w: 38, c: k < 3 && i === now.mid ? 'hot' : 'card', o: i < now.from || i > now.to ? 0.25 : 1 }), 42),
        mark(slide(was.from, now.from), 102, 'low', true),
        mark(slide(was.to, now.to), 102, 'high', true),
        k < 3 && mark(x(now.mid), 158, `look ${k + 1}`),
        k < 3 && txt(180, 244, `33 is ${33 > LIST[now.mid] ? 'bigger' : 'smaller'} than ${LIST[now.mid]}`, 20),
        k < 3 && txt(180, 276, 33 > LIST[now.mid] ? 'low moves past it' : 'high moves before it', 17),
        during(s, 7.8, 99, J(arc([180, 226], [(x(5) + x(6)) / 2, 158], 26), cell(160, 240, 33, { w: 38, c: 'mint' }))),
        s > 7.8 && tag(s, 7.8, 180, 308, 'Crossed: 33 is missing', 20),
      );
    },
  ],
  [
    'Why it is so quick',
    9.4,
    `Twice as many numbers costs only one more look. A million needs 20 at most. That is ${term('bs-olog', 'O(log n)')}. One by one is ${term('bs-on', 'O(n)')}.`,
    (s) => {
      // Each row is what is still in play before a look. The row of 16 joins last, on top.
      const from = [4.2, 0.3, 1, 1.7, 2.4];
      return J(
        [16, 8, 4, 2, 1].map((n, r) =>
          during(
            s,
            from[r],
            99,
            J(
              range(n).map((i) => bar(16 + i * 16.5, 30 + r * 44, 14.5, 30, r === 0 ? 'hot' : n === 1 ? 'mint' : 'lav')),
              txt(314, 51 + r * 44, `${n} left`, 16),
            ),
          ),
        ),
        during(s, 2.8, 4.9, txt(180, 282, '8 numbers: 4 looks at most', 18)),
        fade(s, 5.3, 180, 282, '16 numbers: one more, 5', 18),
        s > 7 && tag(s, 7, 180, 326, '1,000,000 numbers: 20', 19),
      );
    },
    'big-o',
  ],
  [
    'The trap',
    9,
    'It only works on sorted data. Here the middle says “go right”, but 40 was on the left.',
    (s) =>
      J(
        cells(
          130,
          [40, 8, 52, 19, 3, 31, 12, 24],
          (i) => ({ w: 38, c: i === 3 && s > 0.8 ? 'hot' : i === 0 && s > 5 ? 'alarm' : 'card', o: s > 3 && i <= 3 && !(i === 0 && s > 5) ? 0.25 : 1 }),
          42,
        ),
        s > 0.8 && mark(x(3), 158, 'middle'),
        fade(s, 3, 180, 236, 'We threw away the answer', 18),
        fade(s, 5.4, 180, 282, 'One search: check one by one', 18),
        fade(s, 6.4, 180, 312, 'Many searches: sort once first', 18),
      ),
  ],
  [
    'The loop that never ends',
    12.5,
    'Two numbers are left, and we want 52. The middle rounds down to 40. If low moves only to the middle, nothing changes, again and again.',
    (s) => {
      const turn = Math.min(9, 1 + Math.floor(Math.max(0, s - 0.6) / 1));
      const hop = Math.abs(Math.sin(Math.max(0, s - 0.6) * Math.PI)) * (turn < 9 ? 9 : 0);
      const down = grow(s, 6.6, 7.4);
      const X = (i: number) => 76 + i * 78;
      const pair = (y: number, c: (i: number) => string, o: (i: number) => number) =>
        [40, 52].map((v, i) => cell(X(i), y, v, { w: 70, h: 54, z: 22, c: c(i), o: o(i) }));
      return J(
        mark(X(0), 64 - hop, 'low', true),
        pair(
          98,
          (i) => (i ? 'card' : 'hot'),
          () => 1,
        ),
        left(206, 82, 'low = mid', 19, ALERT),
        left(206, 110, `look ${turn}`, 19),
        left(206, 136, turn < 9 ? 'still 2 left' : 'and so on', 16),
        during(
          s,
          4.6,
          99,
          J(
            mark(X(down), 232, 'low', true),
            pair(
              266,
              (i) => (i ? (s > 7.6 ? 'mint' : 'card') : s < 6.6 ? 'hot' : 'card'),
              (i) => (i || s < 6.6 ? 1 : 0.3),
            ),
            left(206, 250, 'low = mid + 1', 19),
            left(206, 278, s < 7.6 ? 'look 1' : 'look 2: found', 19),
          ),
        ),
        `<path d="M24 176H336" stroke="var(--line)" stroke-width="1.5" stroke-dasharray="5 6"/>`,
        fade(s, 8.6, 180, 334, 'The middle was checked, so skip it', 17),
      );
    },
  ],
  [
    'The first of many',
    12.5,
    'Where is the first 8? Finding one is not enough. Save its place, then keep searching on the left. Still O(log n).',
    (s) => {
      const k = Math.min(3, Math.floor(Math.max(0, s - 0.4) / 2.6));
      const now = REPEATS[k];
      return J(
        cells(
          130,
          MANY,
          (i) => ({
            w: 38,
            c: k === 3 ? (i === 1 ? 'mint' : 'card') : i === now.mid ? 'hot' : 'card',
            o: i < now.from || i > now.to ? (i === now.saved ? (k === 3 ? 1 : 0.7) : 0.25) : 1,
          }),
          42,
        ),
        MANY.map((_, i) => txt(x(i), 166, `${i}`, 14, 'fill:var(--dim)')),
        k < 3 && mark(x(now.mid), 176, `look ${k + 1}`),
        k < 3 && now.from !== now.to && J(mark(x(now.from), 102, 'low', true), mark(x(now.to), 102, 'high', true)),
        k < 3 && now.from === now.to && mark(x(now.from), 102, '', true),
        k < 3 && now.from === now.to && txt(x(now.from) + 10, 85, 'low, high', 15, ALERT),
        k < 3 && txt(180, 252, MANY[now.mid] === 8 ? 'an 8: save it, go left' : '3 is too small: go right', 18),
        node(180, 306, k ? `saved: place ${now.saved}` : s > 1.6 ? 'saved: place 3' : 'saved: none yet', {
          c: k === 3 ? 'mint' : 'butter',
          w: 190,
          h: 50,
          z: 19,
        }),
        k === 3 && fade(s, 8.4, 180, 246, 'Stepping back one by one could be O(n)', 16),
      );
    },
  ],
  [
    'Find the bad commit',
    12.5,
    `The app worked at commit 1 and fails at 16. Which one broke it? ${term('bs-bisect', 'git bisect')} tests the middle one, then drops half.`,
    (s) =>
      J(
        txt(160, 28, 'commits 1 to 16', 15),
        TESTS.map(({ good, bad, mid, ok }, r) => {
          const t = 0.3 + r * 2;
          const y = 62 + r * 52;
          const known = s > t + 0.9;
          const g = known && ok ? mid : good;
          const b = known && !ok ? mid : bad;
          return during(
            s,
            t,
            99,
            J(
              range(16).map((i) => {
                const n = i + 1;
                const hit = n === mid;
                return `<circle cx="${20 + i * 18.4}" cy="${y}" r="${hit ? 12 : 7.5}" fill="var(--${n <= g ? 'mint' : n >= b ? 'alarm' : 'card'})"${hit ? ' stroke="#d9578f" stroke-width="3"' : ''}/>`;
              }),
              txt(20 + (mid - 1) * 18.4, y + 27, `${mid}`, 14),
              known && txt(332, y + 5, ok ? 'works' : 'fails', 15, ok ? '' : ALERT),
            ),
          );
        }),
        fade(s, 8.5, 180, 282, 'Commit 11 broke it: 4 tests', 19),
        s > 9.7 && tag(s, 9.7, 180, 326, '1,000 commits: about 10', 19),
      ),
  ],
  [
    'Search for an answer',
    13,
    'Four files, 8 hours, and each hour goes to one file only. More speed never hurts, so binary search finds the slowest speed that works.',
    (s) => {
      const k = Math.min(3, Math.floor(Math.max(0, s - 1.4) / 2.5));
      const { from, to } = SPEEDS[k];
      const X = (v: number) => spotX(v - 1, 11, 30.5);
      return J(
        txt(50, 35, 'files, GB', 15),
        FILES.map((f, i) => cell(122 + i * 56, 30, f, { w: 48, h: 32, c: 'lav' })),
        `<path d="M14 156H346" stroke="#d9578f" stroke-width="2" stroke-dasharray="6 5"/>`,
        txt(310, 148, '8 hours', 15, ALERT),
        SPEEDS.slice(0, 3).map(({ mid }, i) => {
          const t = 1.4 + i * 2.5;
          const tall = hours(mid) * 15 * grow(s, t, t + 0.9);
          const ok = hours(mid) <= 8;
          return s > t && J(bar(X(mid) - 13, 276 - tall, 26, tall, ok ? 'mint' : 'alarm'), s > t + 0.9 && txt(X(mid), 268 - tall, `${hours(mid)} h`, 15));
        }),
        range(11).map((i) =>
          cell(X(i + 1), 296, i + 1, {
            w: 28,
            h: 32,
            z: 15,
            c: k === 3 ? (i === 3 ? 'mint' : 'card') : s > 1.4 && i + 1 === SPEEDS[k].mid ? 'hot' : 'card',
            o: k < 3 ? (i + 1 < from || i + 1 > to ? 0.35 : 1) : i === 3 ? 1 : 0.35,
          }),
        ),
        k < 3 ? txt(180, 340, 'speed, GB an hour', 16) : fade(s, 9, 180, 342, 'Slowest that works: 4, after 3 tests', 18),
      );
    },
  ],
  [
    'Recap',
    9,
    'In an interview, look for a yes or no question that changes only once. Say what low and high promise, then test it with two items.',
    recap([
      ['Needs', 'order, or one no-to-yes flip'],
      ['Cost', 'O(log n), a million: 20'],
      ['Loop', 'while low <= high'],
      ['Move past mid', 'mid + 1 or mid − 1'],
      ['Repeats', 'save it, keep going left'],
      ['Not for', 'one search in unsorted data'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Binary search',
    summary: 'Throw away half, every time',
    scenes: SCENES,
    more: [
      ['#big-o', 'Big O'],
      ['#trees', 'Binary search trees'],
    ],
  },
  words: {
    'bs-sorted': ['Sorted', 'In order, such as from small to large. Binary search depends on it.'],
    'bs-bisect': [
      'git bisect',
      'A real Git command. You name one good and one bad commit. It picks the commit to test next, until the first bad one is found.',
    ],
    'bs-on': ['O(n)', 'Said “O of n”. Twice as much data takes twice as many steps.', 'big-o'],
    'bs-olog': ['O(log n)', 'Said “O of log n”. Twice as much data takes just one more step.', 'big-o'],
  },
  questions: [
    [
      'A sorted list was rotated, such as 24, 31, 40, 3, 8, 12. How do you still search it in O(log n)?',
      [
        'Cut at the middle. At least one of the two halves is still in order.',
        'Compare the first and middle numbers to see which one.',
        'If your number lies inside the ordered half, go there. If not, take the other half.',
        'With many equal numbers you may not be able to tell, and it can become O(n).',
      ],
    ],
    [
      'When would you not use binary search on sorted data?',
      [
        'On a linked list: you cannot jump to the middle without walking there.',
        'When you look up exact keys again and again: a hash table gives O(1) on average.',
        'When numbers are added often: each one makes the others move in an array. Use a balanced tree.',
      ],
    ],
    [
      'How do you find the first time a value appears in a sorted list with repeats?',
      [
        'Use binary search, but do not stop when you find the value.',
        'Save that place, then keep looking in the left half.',
        'It is still O(log n).',
        'Do not step back one by one: with many repeats, that becomes O(n).',
      ],
    ],
    [
      'Your loop never ends. What is the usual cause?',
      [
        'The ends stop moving, often when only two items are left.',
        'Move past the middle: low = mid + 1, or high = mid - 1.',
        'Keep going while low <= high when both ends are included.',
        'In Java or C++, low + high can pass the largest int. Write low + (high - low) / 2.',
        'Test with an empty list, one item, two items, and a value that is not there.',
      ],
    ],
  ],
};
