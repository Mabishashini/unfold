import { term } from '../../content/terms';
import { mix, recap, seg, tag, txt, type Scene } from '../../draw';
import { bar, dot, fade, grow, J, range } from '../../stories/kit';
import { axes, during, plot, shape } from '../../stories/shapes';
import type { Page } from '..';

const LINE = '#8d76c4';
const PINK = '#d9578f';
/** How many pickers land in each step away from the market, on either side. 30 on each side. */
const BELL = [10, 9, 6, 3, 2];
const PICKERS = BELL.flatMap((n, step) => range(n).map((up) => ({ step, up }))).flatMap((p) => [
  { ...p, side: -1 },
  { ...p, side: 1 },
]);
const wiggle = (v: number[], k: number, color: string, w = 4, [x, y, wide, h] = [30, 270, 296, 210]) => {
  const end = k * (v.length - 1);
  const i = Math.floor(end);
  const at = (j: number, n: number) => `${(x + (j / (v.length - 1)) * wide).toFixed(1)} ${(y - n * h).toFixed(1)}`;
  const points = v.slice(0, i + 1).map((n, j) => at(j, n));
  if (i < v.length - 1) points.push(at(end, mix(v[i], v[i + 1], end - i)));
  return shape(`M${points.join('L')}`, 'none', { line: color, w });
};
const A = [0.4, 0.44, 0.41, 0.5, 0.56, 0.52, 0.64, 0.72, 0.7, 0.86];
const B = [0.4, 0.38, 0.42, 0.4, 0.46, 0.43, 0.45, 0.42, 0.47, 0.46];
const C = [0.4, 0.5, 0.6, 0.57, 0.66, 0.5, 0.36, 0.2, 0.05, 0];
/** Where each company sits in the basket, and how big its part is. */
const PARTS = [
  [48, 158, 94, 136, 'hot'],
  [144, 158, 66, 78, 'lav'],
  [144, 238, 66, 56, 'butter'],
  [212, 158, 52, 56, 'sky'],
  [212, 216, 52, 44, 'mint'],
  [266, 158, 46, 44, 'peach'],
  [212, 262, 52, 32, 'hot'],
  [266, 204, 46, 36, 'lav'],
  [266, 242, 46, 28, 'sky'],
  [266, 272, 46, 22, 'butter'],
] as const;

const SCENES: Scene[] = [
  [
    'Which one?',
    10.5,
    'Three companies, all doing fine today. One will do very well and one will fail. Nobody can be sure which, not even experts.',
    (s) => {
      const k = seg(s, 1.6, 7);
      return J(
        axes(30, 270, 306, 220, 'years', 'price'),
        during(s, 0.2, 1.5, txt(180, 120, 'Pick one of these', 19)),
        [A, B, C].map((v, i) => J(wiggle(v, k, [LINE, '#e0b040', PINK][i]))),
        s < 1.7 && dot(30, 270 - 0.4 * 210, 9, PINK),
        fade(s, 7, 256, 80, 'grows well', 15),
        fade(s, 7, 270, 156, 'not much', 15),
        fade(s, 7, 224, 252, 'fails', 15, 'fill:var(--hotink)'),
        fade(s, 7.8, 180, 336, 'One share is one big bet', 18),
      );
    },
    'shares',
  ],
  [
    'Buy the whole list',
    9.5,
    `An ${term('index-funds-index', 'index')} is a list of companies, such as the 50 in the Nifty 50. An index fund buys them all, usually more of the bigger ones.`,
    (s) =>
      J(
        txt(180, 34, 'the list', 17),
        range(10).map((i) => J(shape(`M${40 + i * 29} 50h22v22h-22z`, PARTS[i][4]))),
        shape('M38 146V302H322V146', 'none', { line: LINE, w: 4 }),
        PARTS.map(([x, y, w, h, c], i) => {
          const t = 0.8 + i * 0.5;
          const k = grow(s, t, t + 0.9);
          return (
            k > 0 && `<rect x="${mix(40 + i * 29, x, k)}" y="${mix(50, y, k)}" width="${mix(22, w, k)}" height="${mix(22, h, k)}" rx="6" fill="var(--${c})"/>`
          );
        }),
        fade(s, 2.4, 95, 232, 'biggest', 15),
        fade(s, 7, 180, 334, 'One fund, a part of every company', 17),
      ),
  ],
  [
    'When one fails',
    9.5,
    `Say a fund holds 50 companies in equal parts. One goes to zero. ₹100 in that one share is gone. ₹100 in the fund becomes ₹98.`,
    (s) => {
      const dead = grow(s, 2, 3.2);
      return J(
        range(50).map((i) => {
          const x = 36 + (i % 10) * 32;
          const y = 34 + Math.floor(i / 10) * 32;
          return i === 23
            ? `<rect x="${x - 13}" y="${y - 13}" width="26" height="26" rx="6" fill="var(--card)"/><rect x="${x - 13 * (1 - dead)}" y="${y - 13 * (1 - dead)}" width="${26 * (1 - dead)}" height="${26 * (1 - dead)}" rx="${6 * (1 - dead)}" fill="var(--alarm)"/>${dead > 0.9 ? shape(`M${x - 7} ${y - 7}l14 14M${x + 7} ${y - 7}l-14 14`, 'none', { line: PINK, w: 3 }) : ''}`
            : `<rect x="${x - 13}" y="${y - 13}" width="26" height="26" rx="6" fill="var(--lav)"/>`;
        }),
        txt(24, 224, 'only that share', 15, 'text-anchor:start'),
        bar(24, 234, 250, 34, 'card'),
        bar(24, 234, 250 * (1 - grow(s, 3.8, 5)), 34, 'hot'),
        fade(s, 5, 314, 257, '₹0', 20),
        txt(24, 300, 'the fund', 15, 'text-anchor:start'),
        bar(24, 310, 250, 34, 'card'),
        bar(24, 310, 250 * (1 - 0.02 * grow(s, 6, 7)), 34, 'mint'),
        fade(s, 7, 314, 333, '₹98', 20),
      );
    },
  ],
  [
    'Why fees matter',
    10,
    'Example: ₹1,00,000 grows 10% a year for 30 years before fees. With a 0.2% yearly fee you keep ₹16.5 lakh. With 2%, only ₹10.1 lakh.',
    (s) => {
      const k = grow(s, 0.3, 5.5);
      return J(
        axes(30, 290, 306, 240, '30 years'),
        k > 0.98 && shape('M320 62V' + (290 - (10.06 / 16.52) * 228), 'none', { line: '#e0b040', w: 5 }),
        plot(30, 290, 290, 228, (t) => 1.098 ** (30 * t) / 16.522, k),
        plot(30, 290, 290, 228, (t) => 1.08 ** (30 * t) / 16.522, k, LINE),
        fade(s, 5.6, 214, 76, '0.2% fee: ₹16.5 lakh', 16, 'fill:var(--hotink)'),
        fade(s, 6.4, 270, 266, '2% fee: ₹10.1 lakh', 16),
        fade(s, 7.4, 256, 122, '₹6.5 lakh less', 15, 'text-anchor:end'),
        s > 7.4 && shape('M262 117H312', 'none', { line: '#e0b040', w: 2 }),
      );
    },
    'compound-interest',
  ],
  [
    'Is picking not better?',
    9,
    `All investors together own the market. So before costs, the average ${term('index-funds-active', 'picker')} gets the market’s return. After higher fees, the average falls behind.`,
    (s) => {
      const shift = grow(s, 5, 6.6) * 40;
      return J(
        shape('M20 262H340', 'none', { line: LINE, w: 2 }),
        txt(20, 288, 'worse', 15, 'text-anchor:start'),
        txt(340, 288, 'better', 15, 'text-anchor:end'),
        PICKERS.map(({ step, up, side }, i) => {
          const t = 0.4 + ((i * 23) % 60) * 0.045;
          const k = grow(s, t, t + 0.8);
          const x = side * (step + 0.5) * 20 - shift;
          return k > 0 && dot(188 + x, mix(68, 252 - up * 18, k), 8, x > 0 ? '#9fdcc0' : '#ec7fae');
        }),
        shape('M188 64V262', 'none', { line: PINK, w: 2.5, more: 'stroke-dasharray="6 6"' }),
        txt(188, 52, 'the market', 16),
        during(s, 3.6, 4.9, txt(180, 326, 'Before fees: half and half', 18)),
        s > 6.6 && tag(s, 6.6, 180, 324, 'After fees, most are behind', 18),
      );
    },
  ],
  [
    'It still falls',
    10.5,
    'A wide basket protects you from one bad company, not from a bad market. When most shares fall, the fund falls with them, sometimes for years.',
    (s) => {
      const v = [0.5, 0.56, 0.54, 0.64, 0.7, 0.66, 0.5, 0.42, 0.45, 0.43, 0.5, 0.56, 0.62, 0.71, 0.78];
      const k = seg(s, 0.3, 8);
      const now = k * 14;
      const i = Math.min(13, Math.floor(now));
      const size = mix(v[i], v[i + 1], now - i) / 0.7;
      return J(
        axes(30, 224, 306, 176, 'years', 'value of the fund'),
        wiggle(v, k, PINK, 4, [30, 224, 296, 210]),
        s > 4.6 && fade(s, 4.6, 178, 172, '40% down', 17, 'fill:var(--hotink)'),
        range(20).map((j) => {
          const x = 35 + (j % 10) * 32;
          const y = 280 + Math.floor(j / 10) * 34;
          const r = Math.min(15, 12 * size);
          return `<rect x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}" rx="5" fill="var(--${size < 0.85 ? 'alarm' : 'lav'})"/>`;
        }),
        txt(180, 352, 'every company in the basket', 15),
      );
    },
  ],
  [
    'Recap',
    9,
    'Before choosing any fund, people usually ask three things: what is in it, what does it cost each year, and how long can I leave the money?',
    recap([
      ['Index', 'a list made by a rule'],
      ['Index fund', 'buys the whole list'],
      ['Many companies', 'one failure hurts little'],
      ['Fees', 'small numbers, big effect'],
      ['Still a risk', 'falls with the market'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Index funds',
    summary: 'A little of everything',
    scenes: SCENES,
    more: [
      ['#shares', 'What a share is'],
      ['#compound-interest', 'Compound interest'],
    ],
  },
  words: {
    'index-funds-index': [
      'Index',
      'A list of companies chosen by a fixed rule, often by size. Its value shows how those companies do together. The Nifty 50 and the S&P 500 are examples.',
    ],
    'index-funds-active': [
      'Picker',
      'An investor or a fund manager who chooses shares and tries to do better than the market. This is called active investing.',
    ],
  },
  questions: [
    [
      'An index fund holds many companies. Does that make it safe?',
      [
        'It removes most of the risk of one company failing.',
        'It does not remove the risk of the whole market falling. Falls of 40% or more have happened.',
        'An index can also be narrow: one industry, or a few giant companies that make up most of it.',
      ],
    ],
    [
      'Some fund managers do beat the market. Why not just choose those?',
      [
        'Some do, for a while.',
        'It is hard to know in advance which ones, and past winners often do not stay winners.',
        'Their higher fee is charged in good and bad years.',
      ],
    ],
    [
      'A 2% fee sounds small. Why does it cost so much?',
      [
        'It is taken every year from the whole amount, not only from the gain.',
        'The money taken can no longer grow.',
        'In our example, 1.8% more in fees takes away about 39% of the final amount.',
      ],
    ],
  ],
};
