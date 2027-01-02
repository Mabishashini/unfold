import { term } from '../../content/terms';
import { clamp, ease, recap, tag, txt, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, J, left, range } from '../../stories/kit';
import { arc, axes, ball, cells, mark, move, plot, spotX } from '../../stories/shapes';
import type { Page } from '..';

const LIST = [4, 9, 2, 7, 5, 1];
const PAIRS = LIST.flatMap((_, i) => range(LIST.length - i - 1).map((d) => [i, i + d + 1]));
const x = (i: number) => spotX(i, 6, 54);

const SCENES: Scene[] = [
  [
    'Every pair',
    10.5,
    'Is any number in this list there twice? Ravi’s code compares every pair. For 6 numbers, that is 15 checks.',
    (s) => {
      const k = Math.min(14, Math.floor((s - 0.4) / 0.5));
      const [a, b] = PAIRS[Math.max(0, k)];
      const done = s > 8;
      return J(
        cells(210, LIST, (i) => ({ w: 48, h: 48, z: 20, c: k >= 0 && !done && (i === a || i === b) ? 'hot' : 'card' }), 54),
        k >= 0 && !done && arc([x(a), 180], [x(b), 180], -50 - (b - a) * 32),
        k >= 0 && !done && txt(180, 292, `${k + 1}`, 34),
        k >= 0 && !done && txt(180, 318, 'checks so far', 15),
        done && tag(s, 8, 180, 292, '15 checks', 24),
      );
    },
  ],
  [
    'Double the list',
    8.5,
    `With 12 numbers there are 66 pairs. Twice the data, over four times the work. ${term('big-o-def', 'Big O')} describes this kind of growth.`,
    (s) =>
      J(
        range(11).flatMap((r) =>
          range(r + 1).map((c) => {
            const n = (r * (r + 1)) / 2 + c;
            const from = n < 15 ? 0.3 + n * 0.1 : 3 + (n - 15) * 0.05;
            return s > from && bar(32 + c * 27, 32 + r * 27, 23, 23, n < 15 ? 'hot' : 'lav', clamp((s - from) / 0.2));
          }),
        ),
        fade(s, 1.8, 262, 60, '6 numbers', 17),
        fade(s, 1.8, 262, 84, '15 checks', 17, 'fill:var(--hotink)'),
        fade(s, 5.6, 276, 140, '12 numbers', 17),
        fade(s, 5.6, 276, 164, '66 checks', 17, 'fill:var(--hotink)'),
      ),
  ],
  [
    'One walk instead',
    10.5,
    `Meena’s code walks once and remembers what it has seen in a ${term('big-o-set', 'set')}. Six numbers, six steps. The price is extra memory.`,
    (s) => {
      const k = Math.floor((s - 0.4) / 1.2);
      return J(
        bar(30, 190, 300, 84, 'lav'),
        txt(180, 298, 'Set: numbers seen so far', 15),
        cells(76, LIST, (i) => ({ w: 46, h: 46, z: 19, c: i < k ? 'mint' : i === k ? 'hot' : 'card' }), 54),
        k >= 0 && k < 6 && mark(x(k), 106, `step ${k + 1}`),
        LIST.map((v, i) => {
          const a = 0.9 + i * 1.2;
          const [u, w] = move(s, a, a + 0.6, [x(i), 150], [x(i) * 0.86 + 25, 232]);
          return s > a && ball(u, w, v, { c: 'butter', r: 19 });
        }),
        s > 7.8 && tag(s, 7.8, 180, 332, '6 steps, no repeats', 18),
      );
    },
    'hash-tables',
  ],
  [
    'Add or multiply',
    11,
    'Two loops, one after the other, add up: 8 + 8 steps, still O(n). A loop inside a loop multiplies: 8 × 8 steps, O(n²).',
    (s) => {
      const first = Math.max(0, Math.min(16, Math.floor((s - 0.3) / 0.15)));
      const both = Math.max(0, Math.min(64, Math.floor((s - 3.6) / 0.08)));
      return J(
        left(28, 32, 'One after the other', 17),
        range(16).map((i) => bar(28 + (i % 8) * 25, 44 + Math.floor(i / 8) * 25, 21, 21, i < first ? (i < 8 ? 'mint' : 'sky') : 'card')),
        first > 0 && txt(290, 72, `${first}`, 30),
        fade(s, 2.8, 290, 94, 'O(n)', 17, ALERT),
        left(28, 134, 'One inside the other', 17),
        range(64).map((i) => {
          const r = Math.floor(i / 8);
          return bar(28 + (i % 8) * 25, 146 + r * 25, 21, 21, i >= both ? 'card' : r === Math.floor((both - 1) / 8) && both < 64 ? 'hot' : 'lav');
        }),
        both > 0 && txt(290, 244, `${both}`, 30),
        fade(s, 8.8, 290, 268, 'O(n²)', 17, ALERT),
      );
    },
  ],
  [
    'Why halving is so cheap',
    11.5,
    `Throw away half, again and again. 16 numbers are down to 1 after 4 cuts. For 32, only one cut more. This is ${term('big-o-log', 'O(log n)')}.`,
    (s) => {
      const y = (row: number) => 50 + row * 54;
      return J(
        range(6).map((row) => {
          const n = 32 >> row;
          const a = row === 0 ? 7 : 0.2 + (row - 1) * 1.4;
          if (s < a) return '';
          const k = row === 1 || row === 0 ? 1 : ease(clamp((s - a) / 0.8));
          const cut = row === 0 ? s > 8 : s > a + 1.4;
          return J(
            range(n).map((i) => bar(20 + i * 10, y(row) - (1 - k) * 54, 8.5, 28, cut && row < 5 && i >= n / 2 ? 'card' : row === 0 ? 'hot' : 'lav')),
            row > 0 && fade(s, a + 0.5, 246, y(row) + 20, n === 1 ? '1 left' : `${n} left`, 16),
            row > 1 && fade(s, a + 0.5, 318, y(row) + 20, `cut ${row - 1}`, 16, ALERT),
          );
        }),
        fade(s, 7.2, 180, 38, '32 numbers: one cut more', 17, ALERT),
      );
    },
    'binary-search',
  ],
  [
    'Four common shapes',
    10,
    `Comparing all pairs is ${term('big-o-n2', 'O(n²)')}. One walk is O(n). Halving is O(log n). One jump is O(1).`,
    (s) => {
      const k = (a: number) => clamp((s - a) / 1.4);
      const at = { x: 44, y: 300, w: 230, h: 240 };
      const line = (f: (n: number) => number, a: number, max: number, c: string) => plot(at.x, at.y, at.w, at.h, (t) => f(t * 8) / 20, k(a) * max, c);
      return J(
        axes(at.x, at.y, at.w, at.h, 'size of the list (n)', 'steps'),
        line(() => 1, 0.3, 1, '#4a9b7f'),
        line((n) => Math.log2(1 + n) * 1.05, 2.2, 1, '#5f8fd6'),
        line((n) => n, 4.1, 1, '#8d76c4'),
        line((n) => n * n, 6, 0.555, '#d9578f'),
        fade(s, 1.5, 300, 293, 'O(1)', 17),
        fade(s, 3.4, 312, 266, 'O(log n)', 17),
        fade(s, 5.3, 302, 210, 'O(n)', 17),
        fade(s, 7.2, 208, 74, 'O(n²)', 17),
      );
    },
  ],
  [
    'With a million items',
    11,
    'Say a computer does 100 million steps a second. O(n) ends in a blink. O(n²) needs almost three hours.',
    (s) => {
      const t = clamp((s - 0.4) / 9.6) * 9;
      const rows: [string, string, string, boolean][] = [
        ['O(log n)', '20 steps', 'mint', true],
        ['O(n)', '1 million steps', 'butter', true],
        ['O(n²)', '1 trillion steps', 'hot', false],
      ];
      return J(
        rows.map(([a, b, c, quick], i) => {
          const y = 36 + i * 88;
          return J(
            left(24, y, a, 18),
            `<text x="336" y="${y}" text-anchor="end" style="font-size:15px">${b}</text>`,
            bar(24, y + 12, 312, 34, 'card'),
            bar(24, y + 12, quick ? 312 * clamp((s - 0.4) / 0.25) : t * 0.3, 34, c),
            quick && fade(s, 0.8, 180, y + 34, 'done', 16),
            !quick && txt(180, y + 34, `${(t / 100).toFixed(2)}%`, 16),
          );
        }),
        txt(120, 306, t.toFixed(1), 26),
        left(150, 305, 'seconds passed', 16),
        fade(s, 5, 180, 340, 'O(n²) ends after 2 h 47 min', 16, 'fill:var(--hotink)'),
      );
    },
  ],
  [
    'What it leaves out',
    11.5,
    'The pairs fill half a square, without its diagonal. As n grows, the diagonal fades to nothing. Big O drops halves and small parts.',
    (s) => {
      const n = [5, 10, 25, 80][Math.min(3, Math.max(0, Math.floor((s - 0.4) / 1.8)))];
      const size = 240 / n;
      const stairs = range(n - 1)
        .map((i) => `V${40 + (i + 1) * size}H${60 + (i + 1) * size}`)
        .join('');
      return J(
        `<rect x="60" y="40" width="240" height="240" rx="4" fill="var(--card)"/>`,
        `<path d="M60 ${40 + size}${stairs}V280H60Z" fill="var(--lav)"/>`,
        range(n).map((i) => `<rect x="${60 + i * size}" y="${40 + i * size}" width="${size}" height="${size}" fill="#ec7fae"/>`),
        txt(122, 240, 'pairs', 18),
        txt(180, 28, `n = ${n}`, 18),
        fade(s, 6.6, 180, 312, '(n² − n) ÷ 2', 20),
        fade(s, 8.2, 180, 342, 'is simply O(n²)', 18, 'fill:var(--hotink)'),
      );
    },
  ],
  [
    'When the “slow” one wins',
    11.5,
    'Big O also hides the cost of a step. Say each O(n) step costs 20, and each O(n²) step costs 1. Below 20 items, O(n²) wins.',
    (s) => {
      const at = { x: 40, y: 312, w: 280, h: 220 };
      const n = Math.round(clamp((s - 0.4) / 7.2) * 30);
      const px = at.x + (n / 30) * at.w;
      const py = (v: number) => at.y - (v / 900) * at.h;
      const simple = n * n;
      const other = 20 * n;
      return J(
        `<rect x="${at.x}" y="${at.y - at.h}" width="${(Math.min(n, 20) / 30) * at.w}" height="${at.h}" fill="var(--mint)" opacity=".6"/>`,
        axes(at.x, at.y, at.w, at.h, 'number of items (n)'),
        plot(at.x, at.y, at.w, at.h, (t) => (t * 600) / 900, n / 30, '#8d76c4'),
        plot(at.x, at.y, at.w, at.h, (t) => t * t, n / 30),
        n > 0 && `<path d="M${px} ${at.y}V${at.y - at.h}" stroke="var(--line)" stroke-width="1.5" stroke-dasharray="4 5"/>`,
        n > 0 && dot(px, py(simple), 7, '#d9578f') + dot(px, py(other), 7, '#8d76c4'),
        txt(54, 50, `n = ${n}`, 20),
        txt(180, 32, 'n × n', 15, ALERT),
        txt(180, 58, `${simple}`, 22, ALERT),
        txt(290, 32, '20 × n', 15),
        txt(290, 58, `${other}`, 22),
        s > 5.3 && tag(s, 5.3, 132, 120, 'Equal at 20', 17),
      );
    },
    'sorting',
  ],
  [
    'Best and worst case',
    12.3,
    `Look for a number from left to right. First place: 1 step. Not there: all 6. Big O is mostly said for the ${term('big-o-worst', 'worst case')}.`,
    (s) => {
      const rows: [find: number, from: number, steps: number, what: string][] = [
        [4, 0.3, 1, 'best case'],
        [1, 2.4, 6, 'worst case'],
        [8, 7, 6, 'worst case, not there'],
      ];
      return J(
        rows.map(([find, a, steps, what], r) => {
          const y = 70 + r * 116;
          const k = Math.min(steps, Math.floor((s - a) / 0.5) + 1);
          const hit = k === steps && LIST[steps - 1] === find;
          const end = a + steps * 0.5;
          return J(
            left(20, y - 36, `Find ${find}`, 17),
            fade(s, end, 230, y - 36, what, 16, ALERT),
            cells(
              y,
              LIST,
              (i) => ({ w: 42, h: 42, z: 18, c: i >= k ? 'card' : i === k - 1 && hit ? 'mint' : i === k - 1 && s < end ? 'hot' : 'lav' }),
              46,
              146,
            ),
            k > 0 && txt(318, y + 8, `${k}`, 28),
            k > 0 && txt(318, y + 32, k === 1 ? 'step' : 'steps', 14),
          );
        }),
      );
    },
  ],
  [
    'Recap',
    9,
    'In an interview, say what n is. Give time and memory for your first idea. Then ask: which work am I repeating?',
    recap([
      ['Loops in a row', 'add, keep the largest'],
      ['Loop in a loop', 'multiply: O(n²)'],
      ['Halving', 'O(log n): million, 20 steps'],
      ['Common trade', 'more memory, less time'],
      ['Small n', 'the simple way may win'],
      ['Say which case', 'worst, average or best'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Big O',
    summary: 'How work grows when data grows',
    scenes: SCENES,
    more: [
      ['#binary-search', 'Binary search'],
      ['#hash-tables', 'Hash tables'],
    ],
  },
  words: {
    'big-o-def': [
      'Big O',
      'A way to describe how time or memory grows when the input grows. It is usually given for the worst case. It does not tell you seconds.',
    ],
    'big-o-set': ['Set', 'A collection that can quickly say whether it already holds a value. Most are built with a hash table.', 'hash-tables'],
    'big-o-log': ['O(log n)', 'The number of times you can halve n until 1 is left. For a million that is about 20.', 'binary-search'],
    'big-o-worst': ['Worst case', 'The input that makes the code do the most work. Average case means the usual cost over many inputs.'],
    'big-o-n2': ['O(n²)', 'Said “O of n squared”. Twice as much data takes about four times as many steps. Often a loop inside a loop.'],
  },
  questions: [
    [
      'Find out if a list holds any number twice. Compare three ways.',
      [
        'Compare every pair: O(n²) time, almost no extra memory.',
        'Sort first, then equal numbers are neighbours: O(n log n) time. This changes the order of the list, or needs a copy.',
        'Keep a set of seen numbers: O(n) time on average, O(n) extra memory.',
        'Say which one you pick and why: how large is n, and is memory tight?',
      ],
    ],
    [
      'Is an O(n) program always faster than an O(n²) one?',
      [
        'No. Big O hides the cost of each step.',
        'On a small list, a simple O(n²) method can win. Many sorting libraries use insertion sort for tiny parts.',
        'As the list grows, O(n) wins sooner or later.',
      ],
    ],
    [
      'Your code sorts a list, then walks through it once. What is the total cost?',
      [
        'A good sort takes O(n log n), and the walk takes O(n).',
        'Steps done one after another are added. Keep the largest: O(n log n).',
        'A loop inside a loop is different: there you multiply.',
      ],
    ],
    [
      'Your input can hold 100,000 numbers. What does that tell you?',
      [
        'O(n²) would mean 10 billion steps, which is usually too slow.',
        'Aim for O(n log n) or O(n).',
        'With only 20 items, even O(2ⁿ) is fine: about one million cases.',
      ],
    ],
  ],
};
