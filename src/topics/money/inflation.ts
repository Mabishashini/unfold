import { term } from '../../content/terms';
import { mix, recap, tag, txt, type Scene } from '../../draw';
import { bar, dot, fade, grow, J, node, range } from '../../stories/kit';
import { arc, axes, during, move, plot, shape } from '../../stories/shapes';
import type { Page } from '..';

const LINE = '#8d76c4';
const PINK = '#d9578f';
const loaf = (x: number, y: number, z = 1, o = 1) =>
  `<g transform="translate(${x} ${y}) scale(${z})" opacity="${o}">${J(shape('M-27 16V-4Q-34 -20 -16 -20H16Q34 -20 27 -4V16Q27 19 23 19H-23Q-27 19 -27 16Z', '#e3b27a'), shape('M-21 13V-4Q-26 -14 -14 -14H14Q26 -14 21 -4V13Z', '#f7ddb5'))}</g>`;
const note = (x: number, y: number, w = 130, text = '₹100', o = 1) =>
  `<g opacity="${o}"><rect x="${x - w / 2}" y="${y - w * 0.24}" width="${w}" height="${w * 0.48}" rx="8" fill="var(--mint)" stroke="#7fc7a6" stroke-width="2"/><circle cx="${x - w * 0.33}" cy="${y}" r="${w * 0.09}" fill="none" stroke="#7fc7a6" stroke-width="2"/>${txt(x + w * 0.1, y + w * 0.06, text, w * 0.17)}</g>`;
const price = (year: number) => 20 * 1.06 ** year;

const SCENES: Scene[] = [
  [
    'The same ₹100',
    12,
    'Today ₹100 buys five loaves at ₹20. Say prices rise 6% every year. Watch what the same note buys after 12 years.',
    (s) => {
      const year = Math.min(12, Math.max(0, Math.floor((s - 1.6) * 1.5)));
      const buys = Math.floor(100 / price(year));
      return J(
        note(104, 74, 150),
        txt(262, 62, year ? `year ${year}` : 'today', 18),
        txt(262, 94, `₹${price(year).toFixed(2)} a loaf`, 20),
        range(5).map((i) => {
          const x = i < 3 ? 80 + i * 100 : 130 + (i - 3) * 100;
          const y = i < 3 ? 176 : 250;
          return loaf(x, y, 1.25 * grow(s, 0.2 + i * 0.15, 0.6 + i * 0.15), i < buys ? 1 : 0.14);
        }),
        txt(180, 328, `₹100 buys ${buys} loaves`, 22),
      );
    },
  ],
  [
    'What the note is worth',
    9,
    `The note still says ₹100. But its ${term('inflation-power', 'buying power')} falls. At 6% a year, it is like ₹56 after 10 years and ₹31 after 20.`,
    (s) =>
      J(
        [
          [0, 100],
          [10, 56],
          [20, 31],
        ].map(([y, v], i) => {
          const t = 0.2 + i * 2.2;
          const x = 68 + i * 112;
          const from = i ? [100, 56][i - 1] : 0;
          return (
            s > t &&
            J(
              bar(x - 40, 60, 80, 200, 'card'),
              bar(x - 40, 260 - 2 * mix(from, v, grow(s, t, t + 1.3)), 80, 2 * mix(from, v, grow(s, t, t + 1.3)), i ? 'hot' : 'mint'),
              txt(x, 46, '₹100', 17),
              fade(s, t + 1.2, x, 288, `buys ₹${v}`, 17),
              txt(x, 314, y ? `${y} years` : 'today', 15),
            )
          );
        }),
        fade(s, 6.6, 180, 346, 'measured in today’s prices', 15),
      ),
  ],
  [
    'How it is measured',
    8.5,
    `Nobody tracks only bread. A price index follows a ${term('inflation-basket', 'basket')} of things people buy. Here it costs 6% more than a year ago.`,
    (s) => {
      const items = [
        ['food', 400, 430, 'butter'],
        ['rent', 300, 315, 'lav'],
        ['travel', 180, 192, 'sky'],
        ['health', 120, 123, 'hot'],
      ] as const;
      const k = grow(s, 3.4, 5);
      let a = 0;
      let b = 0;
      return J(
        items.map(([name, was, now, c], i) => {
          const t = 0.3 + i * 0.6;
          const g = grow(s, t, t + 0.6);
          const h1 = was * 0.235;
          const h2 = now * 0.235;
          const y1 = 276 - a - h1;
          const y2 = 276 - b - mix(h1, h2, k);
          a += h1;
          b += mix(h1, h2, k);
          return (
            g > 0 &&
            J(
              `<g opacity="${g}">${J(bar(40, y1, 120, h1 - 2, c), txt(100, y1 + h1 / 2 + 5, name, 15))}</g>`,
              s > 3.2 && J(bar(200, y2, 120, mix(h1, h2, k) - 2, c), txt(260, y2 + h1 / 2 + 5, name, 15)),
            )
          );
        }),
        fade(s, 2.6, 100, 300, 'last year: ₹1,000', 15),
        fade(s, 5, 260, 300, 'now: ₹1,060', 15),
        s > 6 && tag(s, 6, 180, 336, 'Inflation: 6%', 19),
      );
    },
  ],
  [
    'Did you really earn?',
    10,
    `Savings grow 7%, but prices grow 6%. You can buy only about 1% more: that is the ${term('inflation-real', 'real return')}. At 4%, you would go backwards.`,
    (s) =>
      J(
        [
          [7, 'about +1%', 'mint'],
          [4, 'about −2%', 'alarm'],
        ].map(([rate, result, c], r) => {
          const t = 0.3 + r * 4.6;
          const y = 46 + r * 158;
          const r1 = Number(rate);
          return (
            s > t &&
            J(
              during(s, t, 99, J(txt(24, y + 27, 'savings', 15, 'text-anchor:start'), txt(24, y + 73, 'prices', 15, 'text-anchor:start'))),
              bar(92, y + 4, r1 * 29 * grow(s, t + 0.2, t + 1.4), 34, 'mint'),
              bar(92, y + 50, 6 * 29 * grow(s, t + 1.2, t + 2.4), 34, 'hot'),
              fade(s, t + 1.3, 92 + r1 * 29 + 26, y + 27, `${rate}%`, 18),
              fade(s, t + 2.3, 92 + 6 * 29 + 26, y + 73, '6%', 18),
              s > t + 2.8 && node(180, y + 114, `real: ${result}`, { c: String(c), w: 190, h: 40, z: 17 }),
            )
          );
        }),
      ),
    'compound-interest',
  ],
  [
    'Why prices rise',
    11,
    'Two common reasons. People want to buy more than there is to sell. Or making things costs more, such as when fuel gets dearer.',
    (s) => {
      const a = grow(s, 2.4, 4);
      const b = grow(s, 7, 8.6);
      const label = (x: number, p: number) => node(x, 74, `₹${p}`, { c: 'butter', w: 84, h: 42, z: 20 });
      return J(
        shape('M180 40V300', 'none', { line: LINE, w: 1.5, o: 0.5 }),
        label(94, Math.round(mix(20, 26, a))),
        [0, 1].map((i) => loaf(64 + i * 60, 140, 0.9)),
        range(8).map((i) => {
          const [x, y] = move(s, 0.4 + i * 0.3, 1.6 + i * 0.3, [30 + i * 18, 320], [40 + (i % 4) * 36, 200 + Math.floor(i / 4) * 34]);
          return s > 0.4 + i * 0.3 && dot(x, y, 12, '#f2cf73') + txt(x, y + 5, '₹', 14);
        }),
        fade(s, 2.6, 94, 290, 'many buyers,', 15),
        fade(s, 2.6, 94, 309, 'few loaves', 15),
        s > 4.8 &&
          during(
            s,
            4.8,
            99,
            J(
              label(266, Math.round(mix(20, 26, b))),
              loaf(266, 140, 0.9),
              // The cost of one loaf: the fuel part grows and pushes the price up.
              bar(226, 250 - 40, 80, 40, 'lav'),
              bar(226, 208 - 22 - 20 * b, 80, 22 + 20 * b, 'hot'),
              txt(266, 235, 'flour, pay', 14),
              txt(266, 202 - 10 * b, 'fuel', 14),
            ),
          ),
        s > 7 && arc([326, 204], [326, 78], 0, { k: b, w: 3 }),
        fade(s, 7.4, 266, 290, 'higher costs', 15),
      );
    },
  ],
  [
    'Slowing it down',
    10,
    'Most central banks aim for low, steady inflation, not zero. To slow prices, they raise interest rates. Loans cost more, so people spend less.',
    (s) => {
      const k = grow(s, 2, 3.4);
      return J(
        txt(92, 42, 'interest rate', 16),
        shape('M92 62V156', 'none', { line: '#d5c4fb', w: 12 }),
        dot(92, mix(146, 76, k), 15, PINK),
        txt(262, 42, 'loans and spending', 16),
        range(8).map((i) => {
          const gone = i >= 4 && s > 3.4 + (i - 4) * 0.35;
          return dot(208 + (i % 4) * 36, 86 + Math.floor(i / 4) * 42, 14, '#f2cf73', gone ? 0.25 : 1);
        }),
        s > 2.2 && arc([118, 110], [182, 110], 0, { k: grow(s, 2.6, 3.4), w: 3 }),
        axes(40, 306, 290, 104, 'time', 'prices'),
        plot(40, 306, 280, 100, (t) => 0.06 + 0.95 * t, Math.min(1, grow(s, 0.3, 7.5)) * 0.95, '#c9b8ee', 3),
        plot(40, 306, 280, 100, (t) => (t < 0.45 ? 0.06 + 0.95 * t : 0.4875 + 0.22 * (t - 0.45)), grow(s, 0.3, 7.5)),
        fade(s, 7.6, 272, 272, 'rising more slowly', 15),
      );
    },
    'loans',
  ],
  [
    'Recap',
    9,
    'When you compare your pay or savings over the years, take inflation off first. Then see what is left.',
    recap([
      ['Inflation', 'prices rise in general'],
      ['Same ₹100', 'buys less each year'],
      ['Basket', 'many prices, one number'],
      ['Real return', 'your gain minus inflation'],
      ['Lower inflation', 'rising slower, not falling'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Inflation',
    summary: 'The same note buys less',
    scenes: SCENES,
    more: [
      ['#compound-interest', 'Compound interest'],
      ['#percentages', 'Percentage traps'],
    ],
  },
  words: {
    'inflation-power': ['Buying power', 'How much you can really buy with an amount of money. Also called purchasing power.'],
    'inflation-basket': [
      'Basket',
      'A fixed list of goods and services, each counted by how much people spend on it. Your own spending may be different, so your own inflation may be too.',
    ],
    'inflation-real': ['Real return', 'What you gain after prices have risen. The number the bank shows, before inflation, is called the nominal return.'],
  },
  questions: [
    [
      'Inflation falls from 8% to 4%. Are prices going down?',
      [
        'No. They still rise, only more slowly.',
        'Something at ₹100 costs ₹108 after the first year, and about ₹112 after the second.',
        'Falling prices are called deflation.',
      ],
    ],
    [
      'Why not aim for zero inflation?',
      [
        'If prices fall, people may wait to buy, shops sell less, and jobs can be lost.',
        'Debts also become harder to repay when prices and pay fall.',
        'A small positive number leaves some room before that happens.',
      ],
    ],
    [
      'Who gains and who loses when inflation is higher than expected?',
      [
        'People holding cash lose buying power.',
        'People with a fixed-rate loan can gain, because they repay with money that is worth less.',
        'Anyone whose pay rises more slowly than prices loses.',
      ],
    ],
  ],
};
