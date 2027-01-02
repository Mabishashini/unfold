import { term } from '../../content/terms';
import { mix, recap, seg, tag, txt, type Scene } from '../../draw';
import { bar, dot, fade, grow, J, node, range } from '../../stories/kit';
import { arc, axes, during, shape } from '../../stories/shapes';
import type { Page } from '..';

const LINE = '#8d76c4';
const PINK = '#d9578f';
const BILL = 50000;
/** Example card: 3% interest a month, nothing new bought. Returns what is owed after each month, and the interest paid so far. */
const repay = (pay: (owed: number) => number) => {
  const owed = [BILL];
  const cost = [0];
  while (owed[owed.length - 1] > 0.5) {
    const interest = owed[owed.length - 1] * 0.03;
    const total = owed[owed.length - 1] + interest;
    owed.push(total - Math.min(total, pay(total)));
    cost.push(cost[cost.length - 1] + interest);
  }
  return { owed, cost };
};
const MINIMUM = repay((total) => Math.max(500, total * 0.05));
const FIXED = repay(() => 5000);
const curve = (v: number[], months: number, color: string, [x, y, w, h, all]: number[]) => {
  const last = Math.min(v.length - 1, Math.floor(months));
  return (
    last > 0 &&
    shape(
      `M${range(last + 1)
        .map((m) => `${(x + (m / all) * w).toFixed(1)} ${(y - (v[m] / BILL) * h).toFixed(1)}`)
        .join('L')}`,
      'none',
      { line: color, w: 4 },
    )
  );
};
const card = (x: number, y: number, z = 1, c = 'lav') =>
  `<g transform="translate(${x} ${y}) scale(${z})"><rect x="-54" y="-34" width="108" height="68" rx="11" fill="var(--${c})"/><rect x="-54" y="-20" width="108" height="13" fill="${LINE}"/><rect x="-42" y="6" width="22" height="16" rx="4" fill="#f2cf73"/></g>`;
const DAY = (d: number) => 30 + d * 6.1;
const rail = J(
  shape(`M${DAY(0)} 200H${DAY(50)}`, 'none', { line: LINE, w: 3 }),
  [5, 30, 48].map((d) => dot(DAY(d), 200, 7, LINE)),
  txt(DAY(5), 228, 'you buy', 15),
  txt(DAY(30), 228, 'the bill', 15),
  txt(DAY(48) - 8, 228, 'due date', 15),
);

const SCENES: Scene[] = [
  [
    'Free if you pay in full',
    11,
    `The bank pays the shop first. Later you get a bill with a due date. Pay the full bill by then, and purchases cost no interest.`,
    (s) => {
      const day = 5 + 43 * grow(s, 0.8, 6);
      return J(
        card(180, 76, 1.15),
        rail,
        shape(`M${DAY(5)} 200H${DAY(day)}`, 'none', { line: '#7fc7a6', w: 7 }),
        dot(DAY(day), 200, 10, '#7fc7a6'),
        fade(s, 2, 180, 172, 'days without interest', 16),
        during(s, 6.2, 99, node(106, 284, 'Bill: ₹50,000', { c: 'card', w: 150, h: 46, z: 17 })),
        during(s, 7.2, 99, node(262, 284, 'Paid: ₹50,000', { c: 'mint', w: 150, h: 46, z: 17 })),
        s > 8.4 && tag(s, 8.4, 180, 334, 'Interest: ₹0', 20),
      );
    },
  ],
  [
    'Leave a part unpaid',
    11,
    `Pay less than the full bill, and the free days are gone. Interest usually counts ${term('credit-cards-back', 'back')} to the purchase day. New purchases are charged from day one too.`,
    (s) => {
      const back = grow(s, 2.4, 5);
      return J(
        card(180, 76, 1.15),
        rail,
        s > 0.5 && arc([DAY(48), 118], [DAY(48), 184], 0, { k: grow(s, 0.5, 1.2), w: 3 }),
        fade(s, 0.5, 318, 108, 'part paid', 15),
        back > 0 && shape(`M${DAY(48)} 200H${DAY(48 - 43 * back)}`, 'none', { line: PINK, w: 7 }),
        back > 0 && dot(DAY(48 - 43 * back), 200, 10, PINK),
        fade(s, 3.6, 164, 172, 'interest on all these days', 16, 'fill:var(--hotink)'),
        s > 6 &&
          during(
            s,
            6,
            99,
            J(shape(`M${DAY(0)} 300H${DAY(50)}`, 'none', { line: LINE, w: 3 }), dot(DAY(8), 300, 7, LINE), txt(DAY(8) + 14, 330, 'a new purchase', 15)),
          ),
        s > 7 && shape(`M${DAY(8)} 300H${DAY(8 + 42 * grow(s, 7, 9))}`, 'none', { line: PINK, w: 7 }),
        fade(s, 7.8, 226, 282, 'charged at once', 15, 'fill:var(--hotink)'),
      );
    },
  ],
  [
    'The minimum due',
    10,
    `The bill also shows a small ${term('credit-cards-minimum', 'minimum due')}. Example: 3% interest a month and a 5% minimum. Pay ₹2,575, and ₹1,500 of it is only interest.`,
    (s) => {
      const w = 300;
      const cut = (1500 / 2575) * w;
      const d = grow(s, 6, 7.2);
      return J(
        node(180, 40, 'You owe ₹50,000', { c: 'butter', w: 190, h: 44, z: 18 }),
        fade(s, 1, 180, 92, 'plus 3% interest: ₹1,500', 16),
        fade(s, 1.9, 180, 130, 'minimum due: ₹2,575', 18),
        s > 2.4 && bar(30, 144, w * grow(s, 2.4, 3.2), 56, 'mint'),
        s > 3.6 && bar(30, 144, cut * grow(s, 3.6, 4.6), 56, 'hot'),
        fade(s, 4.5, 30 + cut / 2, 178, 'interest ₹1,500', 16),
        fade(s, 5.2, 30 + cut + (w - cut) / 2, 178, 'debt ₹1,075', 16),
        bar(30, 246, w, 46, 'card'),
        bar(30, 246, w * (1 - 0.0215 * d), 46, 'butter'),
        txt(180, 275, `₹${Math.round(mix(50000, 48925, d)).toLocaleString('en-IN')}`, 19),
        fade(s, 5.8, 180, 234, 'still owed', 15),
        s > 7.6 && tag(s, 7.6, 180, 326, 'Paid ₹2,575, owe ₹1,075 less', 16),
      );
    },
  ],
  [
    'One year later',
    9,
    'Keep paying only the minimum and buy nothing new. After a year you have paid ₹27,496. You still owe ₹38,521.',
    (s) => {
      const m = Math.min(12, Math.floor(Math.max(0, s - 0.5) * 2));
      const paid = BILL + MINIMUM.cost[m] - MINIMUM.owed[m];
      const z = 210 / BILL;
      return J(
        shape('M26 272H334', 'none', { line: LINE, w: 2 }),
        bar(56, 272 - paid * z, 96, paid * z, 'hot'),
        bar(208, 272 - MINIMUM.owed[m] * z, 96, MINIMUM.owed[m] * z, 'butter'),
        shape('M200 62H312', 'none', { line: LINE, w: 2, more: 'stroke-dasharray="6 6"' }),
        txt(256, 50, 'at the start', 15),
        m > 0 && txt(104, 262 - paid * z, `₹${Math.round(paid).toLocaleString('en-IN')}`, 18),
        txt(256, 292 - MINIMUM.owed[m] * z + 6, `₹${Math.round(MINIMUM.owed[m]).toLocaleString('en-IN')}`, 18),
        txt(104, 296, 'paid so far', 16),
        txt(256, 296, 'still owed', 16),
        txt(180, 338, `month ${m}`, 20),
      );
    },
  ],
  [
    'The full cost',
    11.5,
    'At this example rate, the minimum takes almost 9 years and costs ₹61,286 in interest. A steady ₹5,000 a month takes 13 months and costs ₹10,338.',
    (s) => {
      const months = seg(s, 0.4, 7) * 105;
      const box = [34, 216, 296, 168, 108];
      const costs: [string, number, string, number][] = [
        ['minimum', 61286, 'hot', 7.2],
        ['₹5,000', 10338, 'mint', 8.2],
      ];
      return J(
        axes(34, 216, 302, 180, 'about 9 years', 'still owed'),
        curve(MINIMUM.owed, months, PINK, box),
        curve(FIXED.owed, months, LINE, box),
        fade(s, 2, 210, 110, 'only the minimum', 16, 'fill:var(--hotink)'),
        costs.map(([name, cost, c, t], i) =>
          during(
            s,
            t,
            99,
            J(
              txt(20, 282 + i * 46, name, 15, 'text-anchor:start'),
              bar(92, 262 + i * 46, (cost / 61286) * 170 * grow(s, t, t + 1), 32, c),
              txt(i ? 176 : 306, 284 + i * 46, `₹${cost.toLocaleString('en-IN')}`, 16),
            ),
          ),
        ),
        fade(s, 7.2, 306, 250, 'interest', 14),
      );
    },
  ],
  [
    '3% is not small',
    10,
    'If interest stays unpaid, it can join the debt and be charged too. Then 3% a month is not 36% a year, but about 42.6%.',
    (s) => {
      const m = Math.min(12, Math.floor(Math.max(0, s - 0.4) * 2));
      return J(
        axes(30, 276, 306, 222, '12 months', 'added to ₹100'),
        range(m).map((i) => {
          const simple = 3 * (i + 1) * 4.6;
          const all = (1.03 ** (i + 1) - 1) * 100 * 4.6;
          const x = 38 + i * 24;
          return J(
            `<rect x="${x}" y="${276 - all}" width="18" height="${all}" rx="4" fill="#ec7fae"/>`,
            `<rect x="${x}" y="${276 - simple}" width="18" height="${simple}" rx="4" fill="var(--lav)"/>`,
          );
        }),
        fade(s, 6.6, 226, 66, '₹42.60', 20, 'fill:var(--hotink)'),
        fade(s, 7.2, 60, 110, 'interest on interest', 15, 'text-anchor:start'),
        s > 7.2 && dot(48, 105, 5, '#ec7fae'),
        fade(s, 4.4, 60, 136, '12 × 3 = 36', 15, 'text-anchor:start'),
        s > 4.4 && dot(48, 131, 5, '#b9a0f0'),
      );
    },
    'compound-interest',
  ],
  [
    'Recap',
    9,
    'An automatic payment can be set for the full bill or only for the minimum. Only the full one keeps purchases free of interest.',
    recap([
      ['Full bill paid', 'no interest on purchases'],
      ['Part unpaid', 'the free days are gone'],
      ['Minimum due', 'only avoids being late'],
      ['3% a month', 'about 42.6% a year'],
      ['Pay more', 'finish years earlier'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Credit card interest',
    summary: 'What paying the minimum really costs',
    scenes: SCENES,
    more: [
      ['#compound-interest', 'Compound interest'],
      ['#loans', 'How loan EMIs work'],
    ],
  },
  words: {
    'credit-cards-back': [
      'Counted back',
      'Many banks charge from the purchase date, not from the due date. The exact rules differ by bank and country, and are in the card’s terms.',
    ],
    'credit-cards-minimum': ['Minimum due', 'The smallest payment that keeps the account from being marked late. Interest is still charged on the rest.'],
  },
  questions: [
    [
      'I always pay the minimum on time. Why does my debt hardly fall?',
      [
        'Most of a minimum payment can be interest. In our example, ₹1,500 of ₹2,575.',
        'The minimum is a percentage, so it shrinks with the debt and stretches the time.',
        'Any new purchase adds to the debt again.',
        'In India, tax (GST) is added on the interest as well, so the real cost is a little higher than in our example.',
      ],
    ],
    [
      'Is taking cash from a cash machine with a credit card the same as a purchase?',
      [
        'Usually not. Interest normally starts on the same day, with no free days.',
        'There is often a separate cash fee too.',
        'So paying the bill in full does not make it free.',
      ],
    ],
    [
      'The card says 3% and a loan says 14%. Which is cheaper?',
      [
        'First bring both to the same period.',
        '3% a month is about 42.6% a year. Loan rates are normally given for a year.',
        'So the loan is much cheaper here, before fees.',
      ],
    ],
  ],
};
