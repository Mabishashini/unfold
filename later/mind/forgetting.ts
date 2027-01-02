import { term } from '../../content/terms';
import { clamp, recap, seg, tag, txt, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, J, left, range } from '../../stories/kit';
import { arc, axes, ball, cell, during, shape } from '../../stories/shapes';
import type { Page } from '..';

const PINK = '#d9578f';
const WORDS = 'sol mar pan luz rey flor sal pez voz mes ola uva oso mano gato casa lago rojo azul tren'.split(' ');
/** The order in which the words fade. The ones not listed stay. */
const LOST = [5, 12, 0, 17, 9, 3, 14, 7, 19, 11, 1, 16, 8];

/** The curve Ebbinghaus fitted to his own results. `d` is in days. */
const kept = (d: number) => (d < 0.0008 ? 1 : 1.84 / (Math.log10(d * 1440) ** 1.25 + 1.84));
const line = (points: number[][], color = PINK, w = 4, more = '') =>
  shape(`M${points.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join('L')}`, 'none', { line: color, w, more });

/** Memory with a recall on days 1, 3 and 7. Each one makes the next fall slower. */
const RECALLS = [0, 1, 3, 7];
const SLOW = [0.9, 2.6, 7, 24];
const withRecall = (d: number) => {
  const i = RECALLS.filter((r) => r <= d).length - 1;
  return 0.18 + 0.82 * Math.exp(-(d - RECALLS[i]) / SLOW[i]);
};

const SCENES: Scene[] = [
  [
    'One day later',
    8,
    'On Monday Asha learns 20 Spanish words. She knows them all. By Tuesday, without practice, most of them are hard to bring back.',
    (s) =>
      J(
        during(s, -1, 1.2, txt(180, 46, 'Monday', 20)),
        fade(s, 1.7, 180, 46, 'Tuesday', 20),
        WORDS.map((w, i) => {
          const n = LOST.indexOf(i);
          const k = n < 0 ? 0 : seg(s, 1.4 + n * 0.3, 2.1 + n * 0.3);
          const [x, y] = [48 + (i % 5) * 66, 100 + Math.floor(i / 5) * 62];
          return cell(x, y, w, { w: 58, h: 50, z: 16, c: k > 0 ? 'card' : 'butter', o: 1 - 0.82 * k });
        }),
      ),
  ],
  [
    'The forgetting curve',
    9.5,
    `In 1885 Hermann Ebbinghaus tested himself on made-up syllables. What he ${term('forgetting-kept', 'kept')} dropped fast in the first hours, then slowly.`,
    (s) => {
      const k = clamp((s - 0.3) / 3.6);
      const at = (d: number, v: number) => [46 + (d / 6) * 270, 290 - v * 220];
      const spot = (a: number, d: number, v: number, t: string, dx: number, dy: number) => {
        const [x, y] = at(d, v);
        return s > a ? J(dot(x, y, 7, PINK), fade(s, a, x + dx, y + dy, t, 16)) : '';
      };
      return J(
        axes(46, 290, 280, 228, 'days after learning', 'kept'),
        line(
          range(121)
            .map((i) => 6 * (i / 120) ** 3)
            .filter((d) => d <= 6 * k ** 3 + 0.0001)
            .map((d) => at(d, kept(d))),
        ),
        [
          [1 / 72, 0.58, 1.6],
          [0.366, 0.36, 2.6],
          [2, 0.28, 3.9],
        ].map(([d, v, a]) => s > a && dot(at(d, v)[0], at(d, v)[1], 5, '#8d76c4')),
        fade(s, 5.4, 200, 70, 'Dots: his results', 15),
        fade(s, 5.4, 200, 92, 'Line: the curve he fitted', 15),
        spot(2, 1 / 24, 0.44, '1 hour: 44%', 66, -20),
        spot(3.2, 1, 0.34, '1 day: 34%', 52, -10),
        spot(4.4, 6, 0.25, '6 days: 25%', -28, -18),
      );
    },
  ],
  [
    'What a recall does',
    9.2,
    'Trying to remember is not only a check. Each time Asha pulls “bread” out of memory, the way to it gets stronger.',
    (s) => {
      const go = [0.5, 3.1, 5.3];
      const time = [1.9, 1.3, 0.7];
      const done = go.filter((a, i) => s > a + time[i]).length;
      const w = 2 + go.reduce((t, a, i) => t + 4.5 * seg(s, a, a + time[i]), 0);
      const now = go.findIndex((a, i) => s >= a && s <= a + time[i]);
      const k = now < 0 ? 0 : seg(s, go[now], go[now] + time[now]);
      const others: [number, number][] = [
        [60, 62],
        [300, 62],
        [136, 50],
        [300, 300],
        [60, 300],
        [224, 50],
      ];
      return J(
        others.map(([x, y], i) => J(shape(`M${i % 2 ? 288 : 72} 180L${x} ${y}`, 'none', { line: 'line', w: 1.4, o: 0.35 }), dot(x, y, 10, '#d5c4fb', 0.7))),
        arc([72, 180], [288, 180], -60, { w, tip: false }),
        ball(72, 180, 'pan', { c: 'butter', r: 36, z: 19 }),
        ball(288, 180, 'bread', { c: done ? 'mint' : 'card', r: 36, z: 19, ring: done && s < go[done - 1] + time[done - 1] + 0.5 }),
        now >= 0 && k > 0.14 && k < 0.86 && dot(72 + 216 * k, 180 - 120 * k * (1 - k), 10, '#a83a74'),
        done > 0 && txt(180, 232, `recalled ${done === 1 ? 'once' : `${done} times`}`, 18),
      );
    },
  ],
  [
    'The curve gets flatter',
    9.6,
    'Without help, the memory falls and stays low. With each recall it jumps back up, and then falls more slowly.',
    (s) => {
      const at = (d: number, v: number) => [44 + (d / 14) * 284, 290 - v * 200];
      const far = 14 * clamp((s - 0.3) / 6);
      const days = range(281)
        .map((i) => i / 20)
        .filter((d) => d <= far);
      return J(
        axes(44, 290, 290, 242, 'days', 'memory'),
        line(
          days.map((d) => at(d, 0.18 + 0.82 * Math.exp(-d / 0.9))),
          '#8d76c4',
          3,
          'stroke-dasharray="2 8"',
        ),
        line(days.map((d) => at(d, withRecall(d)))),
        [1, 3, 7].map((d, i) => far > d && J(dot(at(d, 1)[0], at(d, 1)[1], 7, PINK), txt(at(d, 1)[0] + (i ? 0 : 2), at(d, 1)[1] - 14, `${i + 1}`, 16, ALERT))),
        fade(s, 3.8, 268, 76, 'recalled 3 times', 15, ALERT),
        fade(s, 5, 262, 236, 'never recalled', 15),
      );
    },
  ],
  [
    'Spread it out',
    10.4,
    `Four short sessions in one evening, or the same four over ten days? For the test on day 14, ${term('forgetting-spacing', 'spacing')} usually wins.`,
    (s) => {
      const day = Math.floor(clamp((s - 0.6) / 4.4) * 13.99);
      const x = (d: number) => 24 + d * 24;
      const week = (y: number, c: string, sessions: number[]) =>
        J(
          range(14).map((d) => cell(x(d), y, '', { w: 21, h: 44, c: d === 13 ? 'hot' : d <= day ? 'card' : '#f8f3ff' })),
          sessions.map((d, i) => {
            const same = sessions.filter((q, j) => q === d && j < i).length;
            const many = sessions.filter((q) => q === d).length > 1;
            return s > 0.6 + (d / 14) * 4.4 + same * 0.15 && dot(x(d), many ? y - 15 + same * 10 : y, many ? 4.5 : 6.5, c);
          }),
        );
      return J(
        left(14, 38, 'One evening', 16),
        week(72, '#8d76c4', [0, 0, 0, 0]),
        left(14, 128, 'Spread out', 16),
        week(162, PINK, [0, 1, 4, 9]),
        txt(324, 38, 'test', 15, ALERT),
        fade(s, 5.3, 180, 230, 'Remembered on day 14', 16),
        s > 5.3 && J(bar(14, 250, 116 * grow(s, 5.5, 7), 34, 'lav'), bar(14, 298, 236 * grow(s, 5.5, 7.4), 34, 'hot')),
        fade(s, 6.9, 188, 273, 'one evening', 15),
        fade(s, 7.2, 298, 321, 'spread', 15),
      );
    },
  ],
  [
    'Close the book',
    9,
    `In a 2006 study, rereading looked better after 5 minutes. A week later, students who had ${term('forgetting-retrieval', 'recalled')} the text instead were ahead.`,
    (s) => {
      const col = (x: number, v: number, c: string, a: number) => {
        const h = v * 2.1 * grow(s, a, a + 1);
        return J(bar(x, 282 - h, 56, h, c), fade(s, a + 0.8, x + 28, 272 - v * 2.1, `${v}%`, 17));
      };
      return J(
        bar(30, 22, 18, 18, 'lav'),
        left(56, 37, 'read twice', 15),
        bar(166, 22, 18, 18, 'mint'),
        left(192, 37, 'read, then recall', 15),
        shape('M24 283H336', 'none', { line: 'line', w: 2 }),
        col(40, 81, 'lav', 0.3),
        col(102, 75, 'mint', 1),
        txt(99, 310, 'after 5 minutes', 15),
        s > 3.2 && J(col(202, 42, 'lav', 3.2), col(264, 56, 'mint', 4.2)),
        txt(261, 310, 'after 1 week', 15),
        s > 6 && tag(s, 6, 261, 104, 'Ahead now', 17),
      );
    },
  ],
  [
    'Recap',
    9,
    'Next time you study, close the book and write down what you remember. Feeling unsure is part of how it works.',
    recap([
      ['Forgetting', 'fast first, then slow'],
      ['Each recall', 'slows the next fall'],
      ['Spread it out', 'days, not one evening'],
      ['Test yourself', 'beats reading again'],
      ['Feels easy', 'is not the same as known'],
    ]),
    'sleep',
  ],
];

export const page: Page = {
  story: {
    title: 'Why we forget',
    summary: 'And how to remember for longer.',
    scenes: SCENES,
    more: [
      ['#sleep', 'Sleep cycles'],
      ['#habits', 'How habits form'],
    ],
  },
  words: {
    'forgetting-kept': [
      'Kept',
      'Ebbinghaus measured how much time he saved when he learned the same list again. If relearning took a third less time, he counted 34% as kept. Real, meaningful material usually lasts better than made-up syllables.',
    ],
    'forgetting-spacing': [
      'Spacing',
      'Leaving time between study sessions. The best gap depends on how long you need to remember: longer goals suit longer gaps.',
    ],
    'forgetting-retrieval': ['Recall', 'Bringing something back from memory without looking. Researchers call the benefit the testing effect.'],
  },
  questions: [
    [
      'Why does rereading feel so useful when it is not the best way?',
      [
        'The second time, the words are familiar and easy to read.',
        'We mistake “I recognise this” for “I can remember this”.',
        'In the 2006 study, rereading really was better for a test 5 minutes later.',
        'Only a test without the book shows what you can bring back.',
      ],
    ],
    [
      'Does everyone forget two thirds of everything in one day?',
      [
        'No. Those numbers come from one man learning meaningless syllables.',
        'Things you understand, care about or already know something about last longer.',
        'The shape is what repeats in later studies: fast at first, then slower.',
      ],
    ],
    [
      'When is the best moment to recall something?',
      [
        'When it has become a little hard, but is still possible.',
        'If you cannot find it, look up the answer and try again later.',
        'Make the gaps longer each time it goes well.',
      ],
    ],
  ],
};
