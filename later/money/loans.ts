import { term } from '../../content/terms';
import { mix, recap, seg, tag, txt, type Scene } from '../../draw';
import { bar, dot, fade, grow, J, range } from '../../stories/kit';
import { arc, axes, during, shape } from '../../stories/shapes';
import type { Page } from '..';

const LINE = '#8d76c4';
const PINK = '#d9578f';
const LOAN = 1000000;
const RATE = 0.09 / 12;
/** The same payment every month that clears the loan in `n` months. */
const emi = (n: number) => (LOAN * RATE) / (1 - (1 + RATE) ** -n);
/** What is still owed after each month, paying `pay` a month. */
const owed = (pay: number) => {
  const out = [LOAN];
  while (out[out.length - 1] > 1) out.push(Math.max(0, out[out.length - 1] * (1 + RATE) - pay));
  return out;
};
const NORMAL = owed(emi(240));
const EXTRA = owed(emi(240) + 1000);
/** The interest part of the first payment of each year. */
const SPLIT = range(20).map((y) => (NORMAL[y * 12] * RATE) / emi(240));
const curve = (v: number[], k: number, color: string, [x, y, w, h]: number[]) => {
  const last = Math.floor((v.length - 1) * k);
  const points = range(Math.floor(last / 3) + 1)
    .map((i) => i * 3)
    .concat(last)
    .map((m) => `${(x + (m / 240) * w).toFixed(1)} ${(y - (v[m] / LOAN) * h).toFixed(1)}`);
  return k > 0 && shape(`M${points.join('L')}`, 'none', { line: color, w: 4 });
};

const SCENES: Scene[] = [
  [
    'Borrow 10, pay 21.6',
    10,
    `Ravi borrows ₹10 ${term('loans-lakh', 'lakh')} for 20 years at an example 9% a year. The ${term('loans-emi', 'EMI')} is ₹8,997. In total, Ravi pays ₹21.6 lakh.`,
    (s) => {
      const k = grow(s, 2.4, 6.6);
      const paid = 21.593 * k;
      const base = 282;
      const z = 10.6;
      return J(
        shape(`M30 ${base}H330`, 'none', { line: LINE, w: 2 }),
        bar(56, base - 10 * z * grow(s, 0.2, 1.2), 92, 10 * z * grow(s, 0.2, 1.2), 'lav'),
        fade(s, 1.2, 102, base - 10 * z - 12, '₹10 lakh', 18),
        txt(102, 306, 'borrowed', 16),
        bar(212, base - Math.min(10, paid) * z, 92, Math.min(10, paid) * z, 'lav'),
        paid > 10 && bar(212, base - paid * z, 92, (paid - 10) * z, 'hot'),
        txt(258, 306, 'paid back', 16),
        fade(s, 6.6, 258, base - 21.593 * z - 12, '₹21.6 lakh', 18),
        fade(s, 7.4, 258, base - 15.8 * z + 6, 'interest', 16),
        fade(s, 7.4, 258, base - 5 * z + 6, 'the loan', 16),
        s > 2.4 && txt(180, 340, `${Math.round(240 * k)} EMIs of ₹8,997`, 18),
      );
    },
  ],
  [
    'Inside the first EMI',
    9.5,
    'Interest for one month is ₹10,00,000 × 9% ÷ 12 = ₹7,500. So only ₹1,497 of the first EMI makes the loan smaller.',
    (s) => {
      const w = 300;
      const cut = (7500 / 8997.26) * w;
      const k = grow(s, 2.2, 3.4);
      const d = grow(s, 5, 6.4);
      return J(
        txt(180, 52, 'EMI 1: ₹8,997', 20),
        bar(30, 72, w * grow(s, 0.2, 1.2), 62, 'lav'),
        k > 0 && bar(30, 72, cut * k, 62, 'hot'),
        fade(s, 3.4, 30 + cut / 2, 109, 'interest ₹7,500', 17),
        fade(s, 4.2, 306, 158, '₹1,497', 17),
        s > 5 && arc([304, 168], [304, 226], 0, { k: d, w: 3 }),
        fade(s, 4.8, 180, 216, 'What Ravi still owes', 16),
        bar(30, 236, w, 52, 'card'),
        bar(30, 236, w * (1 - 0.0015 * d), 52, 'butter'),
        txt(180, 268, `₹${Math.round(mix(LOAN, LOAN - 1497.26, d)).toLocaleString('en-IN')}`, 19),
        s > 7.2 && tag(s, 7.2, 180, 324, 'The loan hardly moved', 18),
      );
    },
  ],
  [
    'Month after month',
    10,
    `Owe a little less, and the next month’s interest is less. So each EMI pays more of the ${term('loans-principal', 'principal')}. Here both are equal only in year 13.`,
    (s) =>
      J(
        txt(28, 32, 'inside one EMI, year by year', 16, 'text-anchor:start'),
        SPLIT.map((share, y) => {
          const t = 0.3 + y * 0.32;
          const k = grow(s, t, t + 0.5);
          const x = 27 + y * 15.5;
          return k > 0 && J(bar(x, 262 - 210 * k, 13, 210 * k, 'mint'), bar(x, 262 - 210 * k, 13, 210 * share * k, 'hot'));
        }),
        shape('M24 157H340', 'none', { line: LINE, w: 1.5, more: 'stroke-dasharray="5 5"', o: s > 7.4 ? 1 : 0 }),
        s > 7.4 && shape('M219.5 268V282', 'none', { line: PINK, w: 3 }),
        fade(s, 7.4, 219, 300, 'year 13', 15, 'fill:var(--hotink)'),
        txt(34, 282, '1', 15),
        txt(328, 282, '20', 15),
        dot(66, 330, 7, '#ec9cbf'),
        txt(80, 335, 'interest', 16, 'text-anchor:start'),
        dot(196, 330, 7, '#9fdcc0'),
        txt(210, 335, 'principal', 16, 'text-anchor:start'),
      ),
  ],
  [
    'Halfway is not half',
    11,
    'After 10 of the 20 years, Ravi has paid half of the EMIs. But ₹7.1 lakh of the ₹10 lakh is still owed.',
    (s) => {
      const k = seg(s, 0.3, 6) * 0.5 + seg(s, 7, 9) * 0.5;
      return J(
        axes(36, 286, 300, 232, '20 years', 'still owed'),
        shape('M36 64L326 286', 'none', { line: LINE, w: 2, o: 0.5, more: 'stroke-dasharray="6 6"' }),
        curve(NORMAL, k, PINK, [36, 286, 290, 222]),
        s > 5.6 && shape(`M181 286V${286 - 0.7103 * 222}H36`, 'none', { line: LINE, w: 1.8, more: 'stroke-dasharray="4 5"' }),
        s > 5.6 && dot(181, 286 - 0.7103 * 222, 8, PINK),
        fade(s, 5.8, 252, 112, '10 years: ₹7.1 lakh', 17),
        fade(s, 1.4, 104, 196, 'what you', 15),
        fade(s, 1.4, 104, 214, 'might expect', 15),
      );
    },
  ],
  [
    'A little extra',
    9.5,
    'Extra money goes straight to the principal. Paying ₹1,000 more each month from the start ends this loan in 15½ years and saves ₹3 lakh of interest.',
    (s) => {
      const k = seg(s, 0.3, 6);
      return J(
        axes(36, 250, 300, 196, '20 years', 'still owed'),
        curve(NORMAL, k, LINE, [36, 250, 290, 188]),
        curve(EXTRA, Math.min(1, (k * 240) / (EXTRA.length - 1)), PINK, [36, 250, 290, 188]),
        s > 5 && dot(36 + (186 / 240) * 290, 250, 7, PINK),
        fade(s, 2.6, 268, 84, 'only the EMI', 16),
        fade(s, 3.4, 114, 224, '₹1,000 extra', 16, 'fill:var(--hotink)'),
        s > 6.2 && shape(`M${36 + (186 / 240) * 290} 262V268H326V262`, 'none', { line: PINK }),
        fade(s, 6.2, 292, 292, '54 months', 15),
        s > 7.2 && tag(s, 7.2, 150, 326, '₹3.03 lakh less interest', 17),
      );
    },
  ],
  [
    'A smaller EMI costs more',
    9.5,
    'Stretch the same loan, and each EMI gets smaller. But you pay interest for longer, so the total grows a lot.',
    (s) =>
      J(
        txt(66, 36, 'EMI', 16),
        txt(216, 36, 'interest in total', 16),
        (
          [
            [10, '₹12,668', 5.2, '₹5.2 lakh'],
            [20, '₹8,997', 11.59, '₹11.6 lakh'],
            [30, '₹8,046', 18.97, '₹19 lakh'],
          ] as const
        ).map(([years, pay, total, label], i) => {
          const t = 0.3 + i * 2.6;
          const y = 58 + i * 96;
          const k = grow(s, t + 0.5, t + 1.8);
          return during(
            s,
            t,
            99,
            J(
              txt(66, y + 24, `${years} years`, 16),
              bar(66 - 48, y + 34, 96, 34, 'card'),
              txt(66, y + 57, pay, 17),
              bar(134, y + 20, total * 10.8 * k, 48, 'hot'),
              k > 0.95 && (i ? txt(134 + (total * 10.8) / 2, y + 50, label, 17) : txt(134 + total * 10.8 + 46, y + 50, label, 17)),
            ),
          );
        }),
      ),
    'compound-interest',
  ],
  [
    'Recap',
    9,
    'When you compare loans, look at the total you will pay, not only at the EMI. Also ask about fees and about paying early.',
    recap([
      ['EMI', 'interest plus principal'],
      ['Early years', 'mostly interest'],
      ['Each month', 'interest falls a little'],
      ['Extra payment', 'cuts the principal itself'],
      ['Longer loan', 'smaller EMI, bigger total'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'How loan EMIs work',
    summary: 'Why the first years are mostly interest',
    scenes: SCENES,
    more: [
      ['#compound-interest', 'Compound interest'],
      ['#credit-cards', 'Credit card interest'],
    ],
  },
  words: {
    'loans-lakh': ['Lakh', 'One lakh is 100,000, written ₹1,00,000. Ten lakh is one million.'],
    'loans-emi': ['EMI', 'Equated monthly instalment: the same amount every month until the loan is finished.'],
    'loans-principal': ['Principal', 'The borrowed money itself, without interest. Interest is charged on the part you still owe.'],
  },
  questions: [
    [
      'Is the bank tricking you by taking the interest first?',
      [
        'No. Each month you pay interest on what you owe that month.',
        'At the start you owe the most, so the interest is the largest.',
        'The EMI is fixed, so whatever is left goes to the principal, and that part grows.',
      ],
    ],
    [
      'Why does an extra payment help more in an early year than in a late one?',
      [
        'It removes principal that would be charged interest for all the remaining months.',
        'Near the end, few months are left, so there is little interest to save.',
        'Some loans charge a fee for paying early. In India, RBI rules stop lenders charging individuals one on floating-rate loans given or renewed from January 2026, unless the loan is for business.',
      ],
    ],
    [
      'What happens if the loan has a floating rate and the rate goes up?',
      [
        'More of each EMI is interest.',
        'The EMI goes up, the loan gets longer, or both. RBI rules say borrowers in India must be offered this choice.',
        'If the loan gets longer, the EMI looks the same but the total cost grows.',
      ],
    ],
  ],
};
