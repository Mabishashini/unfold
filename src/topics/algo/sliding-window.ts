import { term } from '../../content/terms';
import { clamp, ease, mix, recap, tag, txt, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, J, left, range } from '../../stories/kit';
import { cells, during, mark, spotX } from '../../stories/shapes';
import type { Page } from '..';

const WORD = [...'pineapple'];
const GAP = 37;
const x = (i: number) => spotX(i, 9, GAP);
const look = { w: 33, h: 44, z: 20 };
/** The frame around letters a to b. Both ends may lie between two letters while it moves. */
const frame = (a: number, b: number, y = 150) =>
  `<rect x="${x(a) - 20}" y="${y - 30}" width="${x(b) - x(a) + 40}" height="60" rx="14" fill="none" stroke="#d9578f" stroke-width="3.5"/>`;
/** Every move of the window: where it starts and ends afterwards. */
const MOVES: [a: number, b: number][] = [];
for (let a = 0, b = 0; b < WORD.length; b++) {
  MOVES.push([a, b]);
  while (WORD.slice(a, b).includes(WORD[b])) MOVES.push([++a, b]);
}
const repeats = ([a, b]: [number, number]) => WORD.slice(a, b).includes(WORD[b]);
/** Draws the window while it makes moves `from` to `to`, each taking `d` seconds. */
const run = (s: number, from: number, to: number, d: number) => {
  const t = Math.max(0, s - 0.1);
  const k = Math.min(to, from + Math.floor(t / d));
  const was = MOVES[Math.max(from, k - 1)];
  const now = MOVES[k];
  const q = ease(clamp((t - (k - from) * d) / 0.35));
  const bad = repeats(now);
  const pic = J(
    cells(
      150,
      WORD,
      (i) => ({ ...look, c: i < now[0] || i > now[1] ? 'card' : bad && WORD[i] === WORD[now[1]] ? 'alarm' : 'mint', o: i < now[0] ? 0.35 : 1 }),
      GAP,
    ),
    frame(mix(was[0], now[0], q), mix(was[1], now[1], q)),
  );
  return { pic, now, bad };
};
/** How far we get from each letter before one repeats. */
const REACH = WORD.map((_, a) => {
  let b = a;
  while (b + 1 < 9 && !WORD.slice(a, b + 1).includes(WORD[b + 1])) b++;
  return b;
});

const SCENES: Scene[] = [
  [
    'Counting again and again',
    10.5,
    'Find the longest run of letters with no letter twice. The slow way starts fresh at every letter, and reads the same letters again.',
    (s) =>
      J(
        cells(52, WORD, () => look, GAP),
        REACH.map((b, a) => {
          const t = clamp((s - 0.4 - a * 0.75) / 0.6);
          return t > 0 && bar(x(a) - 16, 92 + a * 23, ((b - a) * GAP + 32) * t, 16, a === 0 ? 'hot' : 'lav');
        }),
        fade(s, 7.6, 180, 332, 'Each bar reads letters again', 17),
      ),
  ],
  [
    'Grow the window',
    9.2,
    `Keep a ${term('sliding-window-def', 'window')} on the word instead. Move its right end, one letter at a time, while every letter is new.`,
    (s) => {
      const { pic, now } = run(s, 0, 4, 1.3);
      return J(
        pic,
        mark(x(now[1]), 186, 'right'),
        txt(180, 272, `${now[1] + 1}`, 34),
        txt(180, 300, 'letters, no repeats', 16),
        s > 6.6 && tag(s, 6.6, 180, 74, 'Best so far: 5', 20),
      );
    },
  ],
  [
    'A repeat: shrink it',
    9.6,
    'The next letter is a second p. Do not start again. Move the left end until the old p is out. The rest is still good.',
    (s) => {
      const k = s < 0.6 ? 4 : s < 4.2 ? 5 : 6;
      const [from, to] = MOVES[k];
      const a = ease(clamp((s - 4.2) / 0.6));
      return J(
        cells(150, WORD, (i) => ({ ...look, c: i < from || i > to ? 'card' : k === 5 && WORD[i] === 'p' ? 'alarm' : 'mint', o: i < from ? 0.35 : 1 }), GAP),
        frame(a, mix(4, 5, ease(clamp((s - 0.4) / 0.5)))),
        during(s, 1, 4, txt(180, 74, 'p is in there twice', 19, ALERT)),
        mark(x(0) + GAP * a, 186, 'left'),
        fade(s, 5.2, 180, 262, 'i, n, e, a are kept', 20),
        fade(s, 6.8, 180, 292, 'not read again', 17),
      );
    },
  ],
  [
    'To the end',
    12,
    `Another p comes. This time five letters must go before the old p is out. Then the window grows again. The best stays 5.`,
    (s) => {
      const { pic, now, bad } = run(s, 6, MOVES.length - 1, 1.15);
      return J(
        pic,
        mark(x(now[0]), 186, 'left'),
        txt(180, 74, bad ? 'repeat: shrink' : 'all new: grow', 19, bad ? ALERT : ''),
        txt(100, 276, `${now[1] - now[0] + 1}`, 32),
        txt(100, 304, 'letters now', 15),
        txt(260, 276, '5', 32),
        txt(260, 304, 'best', 15),
      );
    },
  ],
  [
    'Why it is O(n)',
    10.8,
    'Two loops, yet still O(n). Each letter enters the window once, and leaves at most once. The left end never goes back.',
    (s) => {
      const [a, b] = MOVES[Math.min(MOVES.length - 1, Math.floor(Math.max(0, s - 0.3) / 0.5))];
      const line = (y: number, n: number, c: string, name: string) =>
        J(
          left(24, y - 24, name, 16),
          range(9).map((i) => dot(x(i), y, 12, i < n ? c : '#ffffff', i < n ? 1 : 0.8)),
          `<text x="336" y="${y - 23}" text-anchor="end" style="font-size:20px;font-weight:600">${n}</text>`,
        );
      return J(
        cells(74, WORD, (i) => ({ ...look, c: i < a || i > b ? 'card' : 'mint', o: i < a ? 0.4 : 1 }), GAP),
        frame(a, b, 74),
        line(172, b + 1, '#7ccdaa', 'Letters in'),
        line(246, a, '#ec7fae', 'Letters out'),
        s > 8.2 && tag(s, 8.2, 180, 314, 'At most 2 × n moves', 20),
      );
    },
    'big-o',
  ],
  [
    'When it does not work',
    9,
    `A window works when growing always pushes one way. With negative numbers, a longer window can have a smaller sum. Then try ${term('sliding-window-prefix', 'prefix sums')}.`,
    (s) => {
      const k = Math.min(3, Math.max(0, Math.floor((s - 0.2) / 1.9)));
      const sums = [4, 7, 2, 8];
      const at = (i: number) => spotX(i, 4, 72);
      const h = mix(k ? sums[k - 1] : 0, sums[k], ease(clamp((s - 0.2 - k * 1.9) / 0.6)));
      return J(
        cells(66, [4, 3, '−5', 6], (i) => ({ w: 62, h: 56, z: 24, c: i > k ? 'card' : i === 2 ? 'alarm' : 'mint' }), 72),
        `<rect x="${at(0) - 37}" y="29" width="${at(k) - at(0) + 74}" height="74" rx="16" fill="none" stroke="#d9578f" stroke-width="3.5"/>`,
        sums.map((v, i) => {
          const tall = (i === k ? h : v) * 20;
          return i <= k && J(bar(at(i) - 24, 306 - tall, 48, tall, i === 2 ? 'alarm' : 'lav'), txt(at(i), 298 - tall, `${v}`, 20));
        }),
        `<path d="M40 307H320" stroke="var(--line)" stroke-width="2"/>`,
        txt(180, 336, 'sum of the window', 16),
      );
    },
  ],
  [
    'Recap',
    9,
    'In an interview, hear “longest”, “shortest” or “at most k” about neighbours in a list. Then ask if a window fits.',
    recap([
      ['Think of it for', 'substring, run of items'],
      ['Right end', 'adds one each time'],
      ['Left end', 'moves until valid again'],
      ['Time', 'O(n)'],
      ['Memory', 'the letters in the window'],
      ['Check first', 'does growing push one way?'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Sliding window',
    summary: 'Keep what you already counted',
    scenes: SCENES,
    more: [
      ['#two-pointers', 'Two pointers'],
      ['#hash-tables', 'Hash tables'],
    ],
  },
  words: {
    'sliding-window-def': [
      'Window',
      'A part of the list with no gaps, from a left end to a right end. We store only the two ends, and a set of the letters inside.',
    ],
    'sliding-window-prefix': ['Prefix sums', 'Save the sum from the start up to each place. The sum of any part is then one subtraction.'],
  },
  questions: [
    [
      'Find the largest sum of k neighbours in a list.',
      [
        'Add up the first k numbers.',
        'For each move, add the new number and subtract the one that leaves.',
        'This is a window of fixed size: O(n) time and O(1) memory.',
        'Negative numbers are fine here, because the size never depends on the sum.',
      ],
    ],
    [
      'Can the left end jump, instead of moving one letter at a time?',
      [
        'Yes. Store the last position of each letter in a hash table.',
        'On a repeat, jump to one place after the old position.',
        'Never move left backwards: keep the larger of the two positions.',
        'It is still O(n), with fewer moves.',
      ],
    ],
    [
      'Substring or subsequence: why does the difference matter?',
      [
        'A substring has no gaps. A subsequence may skip letters.',
        'A window can only describe something without gaps.',
        'For subsequences, think of dynamic programming or two pointers.',
      ],
    ],
  ],
};
