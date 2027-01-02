import { term } from '../../content/terms';
import { mix, recap, txt, type Scene } from '../../draw';
import { bar, dot, fade, grow, J, range } from '../../stories/kit';
import { axes, during, plot, shape } from '../../stories/shapes';
import type { Page } from '..';

const LINE = '#8d76c4';
const PINK = '#d9578f';
const rs = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');
/** A stack of coins from height `a` to height `b`. One coin is ₹100. */
const coins = (x: number, a: number, b: number, c: string, base = 286, w = 42, h = 15) =>
  range(Math.max(0, Math.ceil(b) - Math.floor(a))).map((i) => {
    const from = Math.max(a, Math.floor(a) + i);
    const to = Math.min(b, Math.floor(a) + i + 1);
    return (
      to - from > 0.03 &&
      `<rect x="${x - w / 2}" y="${(base - to * h).toFixed(1)}" width="${w}" height="${Math.max(1.4, (to - from) * h - 1.2).toFixed(1)}" rx="${Math.min(5, ((to - from) * h) / 2)}" fill="${c}"/>`
    );
  });
const GOLD = '#f2cf73';
const GREEN = '#9fdcc0';
const ROSE = '#ec7fae';

/** Example: ₹10,000 at the start of each year, growing 10% a year. Value in thousands at each age from 25 to 65. */
const save = (first: number, last: number) => {
  const out = [0];
  for (let age = 25; age < 65; age++) out.push((out[out.length - 1] + (age >= first && age <= last ? 10 : 0)) * 1.1);
  return out;
};
const ASHA = save(25, 34);
const RAVI = save(35, 64);
const between = (v: number[], t: number) => {
  const i = Math.min(v.length - 2, Math.floor(t * (v.length - 1)));
  return mix(v[i], v[i + 1], t * (v.length - 1) - i);
};

const SCENES: Scene[] = [
  [
    'Year by year',
    11,
    `Asha puts ₹1,000 in at an example rate of 10% a year. Year 1 earns ₹100. Year 2 earns ₹110, because the ${term('compound-interest-word', 'interest')} earns too.`,
    (s) =>
      J(
        range(6).map((y) => {
          const t = 0.2 + y * 1.5;
          const x = 42 + y * 55;
          const total = 10 * 1.1 ** y;
          const k = grow(s, t, t + 0.9);
          return J(
            k > 0 && coins(x, 0, 10 * (y ? 1 : k), GOLD),
            y > 0 && k > 0 && coins(x, 10, 10 + y * k, GREEN),
            y > 1 && k > 0.5 && coins(x, 10 + y, 10 + y + (total - 10 - y) * (k - 0.5) * 2, ROSE),
            during(s, t + 0.5, 99, J(txt(x, 306, y ? `year ${y}` : 'start', 14), txt(x, 274 - total * 15, rs(total * 100), 14))),
          );
        }),
        s > 2 && dot(50, 335, 6, GREEN),
        fade(s, 2, 62, 340, 'interest', 15, 'text-anchor:start'),
        s > 3.8 && dot(162, 335, 6, ROSE),
        fade(s, 3.8, 174, 340, 'interest on interest', 15, 'text-anchor:start'),
      ),
  ],
  [
    'Give it 30 years',
    9,
    `${term('compound-interest-simple', 'Simple interest')} pays only on the first ₹1,000. At the same 10%, 30 years gives ₹4,000. Compound interest gives ₹17,449.`,
    (s) => {
      const k = grow(s, 0.3, 5.5);
      return J(
        axes(30, 290, 306, 240, '30 years'),
        plot(30, 290, 290, 230, (t) => (1 + 3 * t) / 17.449, k, LINE),
        plot(30, 290, 290, 230, (t) => 1.1 ** (30 * t) / 17.449, k),
        s > 5.6 && dot(320, 290 - (4 / 17.449) * 230, 7, LINE),
        s > 5.6 && dot(320, 60, 7, PINK),
        fade(s, 5.8, 262, 268, 'simple: ₹4,000', 16),
        fade(s, 6.4, 210, 66, 'compound: ₹17,449', 17, 'fill:var(--hotink)'),
      );
    },
    'exponential',
  ],
  [
    'Time beats amount',
    10.5,
    'Example, 10% a year: Asha saves ₹10,000 a year for only ten years, from age 25. Ravi starts at 35 and saves for thirty.',
    (s) => {
      const k = grow(s, 0.4, 7);
      const age = 25 + Math.floor(k * 40);
      const paidA = Math.min(10, Math.max(0, age - 24));
      const paidR = Math.max(0, Math.min(30, age - 34));
      return J(
        axes(28, 250, 300, 200, 'age 25 to 65'),
        plot(28, 250, 286, 190, (t) => between(ASHA, t) / 3060, k),
        plot(28, 250, 286, 190, (t) => between(RAVI, t) / 3060, k, LINE),
        fade(s, 7.2, 218, 66, 'Asha: ₹30.6 lakh', 17, 'fill:var(--hotink)'),
        fade(s, 7.8, 284, 239, 'Ravi: ₹18.1 lakh', 17),
        txt(20, 308, 'Asha pays', 14, 'text-anchor:start'),
        txt(20, 338, 'Ravi pays', 14, 'text-anchor:start'),
        range(paidA).map((i) => dot(98 + i * 8.4, 303, 3.9, ROSE)),
        range(paidR).map((i) => dot(98 + i * 8.4, 333, 3.9, LINE)),
      );
    },
  ],
  [
    'The rule of 72',
    11.5,
    `How long until money doubles? Divide 72 by the yearly rate. At 6% it takes about 12 years. At 12%, about 6.`,
    (s) => {
      const X = (y: number) => 36 + (y / 24) * 290;
      return J(
        [
          [6, 12, 'mint'],
          [8, 9, 'lav'],
          [12, 6, 'hot'],
        ].map(([rate, years, c], r) => {
          const t = 0.3 + r * 2.8;
          const y = 88 + r * 96;
          const k = grow(s, t, t + 2.2);
          return (
            s > t &&
            J(
              txt(30, y - 40, `${rate}% a year: doubles in about ${years} years`, 16, 'text-anchor:start'),
              shape(`M${X(0)} ${y}H${X(24)}`, 'none', { line: LINE, w: 2, o: 0.5 }),
              shape(`M${X(0)} ${y}H${X(24 * k)}`, 'none', { line: PINK, w: 3.5 }),
              range(5).map((i) => {
                const at = i * Number(years);
                return at <= 24 * k + 0.01 && `<circle cx="${X(at)}" cy="${y}" r="${13 + i * 2.2}" fill="var(--${c})"/>${txt(X(at), y + 5, `×${2 ** i}`, 14)}`;
              }),
            )
          );
        }),
        fade(s, 9, 180, 344, 'In 24 years: 4 times, or 16 times', 16),
      );
    },
  ],
  [
    'Where the rule slips',
    9,
    'It is a shortcut, not a law. It is very close for rates near 8%, and quite wrong for big ones.',
    (s) =>
      J(
        txt(30, 34, 'years to double', 16, 'text-anchor:start'),
        dot(182, 29, 6, GOLD),
        txt(194, 34, 'rule', 15, 'text-anchor:start'),
        dot(252, 29, 6, LINE),
        txt(264, 34, 'true', 15, 'text-anchor:start'),
        (
          [
            [2, '36', '35.0'],
            [8, '9', '9.0'],
            [36, '2', '2.3'],
            [72, '1', '1.3'],
          ] as const
        ).map(([rate, rule, real], i) => {
          const t = 0.3 + i * 1.7;
          const y = 58 + i * 74;
          const exact = Math.log(2) / Math.log(1 + rate / 100);
          const k = grow(s, t, t + 1);
          return (
            s > t &&
            J(
              txt(48, y + 32, `${rate}%`, 19),
              `<rect x="88" y="${y}" width="${200 * (72 / rate / exact) * k}" height="23" rx="8" fill="${GOLD}"/>`,
              `<rect x="88" y="${y + 27}" width="${200 * k}" height="23" rx="8" fill="#b9a0f0"/>`,
              fade(s, t + 0.9, 322, y + 17, rule, 15),
              fade(s, t + 0.9, 322, y + 44, real, 15),
            )
          );
        }),
      ),
  ],
  [
    'It works against you too',
    8.5,
    'A debt compounds in the same way, and often faster. Example: ₹1,000 saved at 10%, and ₹1,000 owed at 36%, after five years.',
    (s) => {
      const year = Math.min(5, Math.max(0, (s - 0.8) / 1.1));
      const y = Math.floor(year);
      const h = (r: number) => (r ** y * 1000 * 232) / 4653;
      return J(
        shape('M30 280H330', 'none', { line: LINE, w: 2 }),
        bar(62, 280 - h(1.1), 92, h(1.1), 'mint'),
        bar(206, 280 - h(1.36), 92, h(1.36), 'alarm'),
        txt(108, 268 - h(1.1), rs(1000 * 1.1 ** y), 18),
        txt(252, 268 - h(1.36), rs(1000 * 1.36 ** y), 18),
        txt(108, 304, 'saved, 10%', 16),
        txt(252, 304, 'owed, 36%', 16),
        txt(180, 340, y ? `after ${y} ${y === 1 ? 'year' : 'years'}` : 'at the start', 18),
      );
    },
    'credit-cards',
  ],
  [
    'Recap',
    9,
    'For money you save, time is the strongest part. For money you owe, it is the most expensive part.',
    recap([
      ['Compound', 'interest earns interest'],
      ['₹1,000, 30 years', '₹17,449 at 10% a year'],
      ['Start early', 'more years of growth'],
      ['Rule of 72', '72 ÷ rate, to double'],
      ['Debt', 'grows the same way'],
      ['Real returns', 'vary, and can be negative'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Compound interest',
    summary: 'Interest that earns interest',
    scenes: SCENES,
    more: [
      ['#inflation', 'Inflation'],
      ['#loans', 'How loan EMIs work'],
    ],
  },
  words: {
    'compound-interest-word': ['Interest', 'The price of using money. A bank pays it to you for savings. You pay it on a loan.'],
    'compound-interest-simple': ['Simple interest', 'Interest counted only on the first amount, never on interest already earned.'],
  },
  questions: [
    [
      'Asha paid in ₹1 lakh (₹1,00,000) in total and Ravi ₹3 lakh. Why did Asha end up with more?',
      [
        'Asha’s money had more years to grow. By 35 it was already about ₹1.75 lakh.',
        'After that it grew by 10% a year for 30 more years, with nothing added.',
        'This uses a steady example rate. Real returns go up and down, and higher returns bring more risk.',
      ],
    ],
    [
      'What does the rule of 72 tell you about prices that rise 6% a year?',
      ['72 ÷ 6 = 12, so prices double in about 12 years.', 'The same rule works for anything that grows by a steady percentage.'],
    ],
    [
      'Does it matter how often interest is added?',
      [
        'A little. ₹1,000 at 10% added once a year becomes ₹1,100.',
        'Added every month, it becomes about ₹1,104.71.',
        'So compare what you get after a full year, called the effective yearly rate.',
      ],
    ],
  ],
};
