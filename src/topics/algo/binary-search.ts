import { term } from '../../content/terms';
import { recap, tag, txt, type Scene } from '../../draw';
import { bar, fade, J, range } from '../../stories/kit';
import { axes, cells, during, mark, plot, spotX } from '../../stories/shapes';
import type { Page } from '..';

const LIST = [3, 8, 12, 19, 24, 31, 40, 52];
const x = (i: number) => spotX(i, 8, 42);
/** Each step: the part still in play, and the middle we look at. */
const STEPS = [
  { from: 0, to: 7, mid: 3 },
  { from: 4, to: 7, mid: 5 },
  { from: 6, to: 7, mid: 6 },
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
    'Why it is so quick',
    9.4,
    'Twice as many numbers costs only one more look. A million numbers needs 20 at most.',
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
  ],
  [
    'In big O',
    8.2,
    `One by one grows with the list: ${term('bs-on', 'O(n)')}. Halving grows very slowly: ${term('bs-olog', 'O(log n)')}.`,
    (s) =>
      J(
        axes(50, 280, 270, 210, 'size of the list', 'looks'),
        plot(50, 280, 270, 210, (t) => t, Math.min(1, s / 2.5), '#8d76c4'),
        plot(50, 280, 270, 210, (t) => Math.log2(1 + t * 60) / 34, Math.min(1, Math.max(0, (s - 3) / 2.5))),
        fade(s, 2.4, 244, 96, 'O(n)', 18),
        fade(s, 5.4, 262, 216, 'O(log n)', 18),
      ),
    'big-o',
  ],
  [
    'The trap',
    8,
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
        s > 5.4 && tag(s, 5.4, 180, 290, 'Sort first', 22),
      ),
  ],
  [
    'Recap',
    9,
    'In an interview, hear “sorted” and think of binary search. Then say how you move the two ends.',
    recap([
      ['Needs', 'sorted data'],
      ['Each look', 'removes half'],
      ['Cost', 'O(log n)'],
      ['A million items', 'about 20 looks'],
      ['Watch out for', 'the ends, off by one'],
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
    'bs-on': ['O(n)', 'Said “O of n”. Twice as much data takes twice as many steps.', 'big-o'],
    'bs-olog': ['O(log n)', 'Said “O of log n”. Twice as much data takes just one more step.', 'big-o'],
  },
  questions: [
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
        'Test with an empty list, one item, two items, and a value that is not there.',
      ],
    ],
  ],
};
