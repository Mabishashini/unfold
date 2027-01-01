import { term } from '../../content/terms';
import { clamp, mix, recap, tag, txt, type Scene } from '../../draw';
import { ALERT, bar, fade, J, range } from '../../stories/kit';
import { arc, cells, during, mark, move, spotX } from '../../stories/shapes';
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
    'Recap',
    9,
    'In an interview, always say why a move is safe: which numbers did you just rule out?',
    recap([
      ['Think of it for', 'sorted data, pairs'],
      ['From both ends', 'pair sum, palindrome'],
      ['Same direction', 'remove repeats in place'],
      ['Time', 'O(n), plus any sorting'],
      ['Extra memory', 'O(1)'],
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
      'How do you find whether a linked list has a loop, with O(1) memory?',
      [
        'Use a slow pointer that moves one step, and a fast one that moves two.',
        'If there is a loop, the fast one catches the slow one inside it.',
        'If the fast one reaches the end, there is no loop.',
        'It takes O(n) time. It is known as Floyd’s cycle detection.',
      ],
    ],
  ],
};
