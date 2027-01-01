import { term } from '../../content/terms';
import { clamp, recap, tag, txt, type Scene } from '../../draw';
import { bar, fade, J, left, range } from '../../stories/kit';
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
    'Recap',
    9,
    'In an interview, say time and memory for your first idea. Then ask: which work am I repeating?',
    recap([
      ['O(1)', 'same work at any size'],
      ['O(log n)', 'double n, one more step'],
      ['O(n)', 'double n, double work'],
      ['O(n²)', 'double n, four times work'],
      ['Common trade', 'more memory, less time'],
      ['Not a stopwatch', 'it shows growth only'],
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
    'big-o-n2': ['O(n²)', 'Said “O of n squared”. Twice as much data takes about four times as many steps. Often a loop inside a loop.'],
  },
  questions: [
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
