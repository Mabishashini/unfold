import { term } from '../../content/terms';
import { mix, recap, tag, txt, type Scene } from '../../draw';
import { bar, dot, fade, grow, J, node, range } from '../../stories/kit';
import { arc, during, shape } from '../../stories/shapes';
import type { Page } from '..';

const LINE = '#8d76c4';
const PINK = '#d9578f';
const column = (x: number, h: number, c: string, w = 70, base = 270) =>
  `<rect x="${x - w / 2}" y="${base - h}" width="${w}" height="${Math.max(0, h)}" rx="10" fill="var(--${c})"/>`;
const many = (n: number) =>
  range(n)
    .map((i) => `M${30 + (i % 100) * 3.02} ${18 + Math.floor(i / 100) * 2.6}h1.7v1.7h-1.7z`)
    .join('');
const TEN_THOUSAND = many(10000);

const SCENES: Scene[] = [
  [
    'Down 50, up 50',
    9,
    'Asha has ₹100 in shares. They fall by 50%, then rise by 50%. Is it ₹100 again? No, only ₹75.',
    (s) => {
      const a = grow(s, 0.2, 1);
      const b = grow(s, 1.8, 3);
      const c = grow(s, 4.4, 5.6);
      return J(
        shape('M20 70H340', 'none', { line: LINE, w: 1.8, more: 'stroke-dasharray="6 6"' }),
        column(70, 200 * a, 'lav'),
        s > 1 && txt(70, 296, '₹100', 20),
        s > 1.8 && column(180, mix(200, 100, b), 'hot'),
        s > 3 && txt(180, 296, '₹50', 20),
        s > 1.8 && arc([110, 58], [172, 58], -26, { k: b }),
        fade(s, 2, 142, 32, '50% down', 15),
        s > 4.4 && column(290, mix(100, 150, c), 'butter'),
        s > 5.6 && txt(290, 296, '₹75', 20),
        s > 4.4 && arc([208, 58], [280, 58], -26, { k: c }),
        fade(s, 4.6, 246, 32, '50% up', 15),
        s > 6.6 && tag(s, 6.6, 180, 334, '₹25 is missing', 19),
      );
    },
    'shares',
  ],
  [
    'Percent of what?',
    9,
    `A percentage is always a part of something, called the ${term('percentages-base', 'base')}. The fall was half of ₹100. The rise was half of ₹50.`,
    (s) => {
      const block = (x: number, base: number, label: string, t: number, c: string) =>
        s > t &&
        J(
          during(s, t, 99, J(column(x, base, 'card', 92, 262), txt(x, 290, label, 17))),
          s > t + 1 && column(x, (base / 2) * grow(s, t + 1, t + 2), c, 92, 262),
          fade(s, t + 2, x, 262 - base / 4 + 7, `50% = ₹${base / 4}`, 14),
        );
      return J(
        block(96, 200, 'base: ₹100', 0.2, 'hot'),
        block(264, 100, 'base: ₹50', 3.4, 'butter'),
        s > 6.6 && tag(s, 6.6, 180, 332, 'Same 50%, smaller base', 18),
      );
    },
  ],
  [
    'The way back',
    9,
    'After a loss, the base is smaller, so getting back takes a bigger percentage. Lose 90% and you need to grow by 900%.',
    (s) =>
      J(
        txt(56, 40, 'lose', 16),
        txt(216, 40, 'to get back, gain', 16),
        [
          [10, 11.1, '11%'],
          [20, 25, '25%'],
          [50, 100, '100%'],
          [90, 900, '900%'],
        ].map(([lost, need, label], i) => {
          const t = 0.4 + i * 1.7;
          const y = 64 + i * 66;
          const w = Math.min(244, Number(need) * 1.2);
          return (
            s > t &&
            J(
              during(s, t, 99, node(56, y + 20, `${lost}%`, { c: 'hot', w: 74, h: 42, z: 18 })),
              bar(108, y, w * grow(s, t + 0.3, t + 1.2), 40, i === 3 ? 'alarm' : 'butter'),
              i === 3 ? fade(s, t + 1, 222, y + 27, '900%, off the page', 18) : fade(s, t + 1, 108 + w + 32, y + 26, String(label), 18),
            )
          );
        }),
      ),
  ],
  [
    'Points or percent',
    9,
    `A rate moves from 4% to 6%. Is that up 2 or up 50? Both: 2 ${term('percentages-points', 'percentage points')}, and also 50% more than before.`,
    (s) =>
      J(
        range(100).map((i) => {
          const x = 62 + (i % 10) * 26;
          const y = 30 + Math.floor(i / 10) * 22;
          const k = i < 4 ? grow(s, 0.4 + i * 0.25, 0.8 + i * 0.25) : i < 6 ? grow(s, 2.8 + (i - 4) * 0.5, 3.3 + (i - 4) * 0.5) : 0;
          return J(dot(x, y, 8, '#fff', 0.9), k > 0 && dot(x, y, 9 * k, i < 4 ? '#8d76c4' : '#ec7fae'));
        }),
        fade(s, 1.4, 180, 268, s > 3.8 ? 'from 4 in 100 to 6 in 100' : '4 in 100', 17),
        s > 4.8 && node(96, 314, '+2 points', { c: 'lav', w: 140, h: 48, z: 19 }),
        s > 6.6 && node(262, 314, '+50%', { c: 'hot', w: 140, h: 48, z: 19 }),
      ),
    'inflation',
  ],
  [
    '“Doubles the risk”',
    8.5,
    '“Risk doubles” sounds frightening. But if it goes from 1 to 2 people in 10,000, that is one more person. Ask for both numbers.',
    (s) => {
      const p = [134, 96];
      const q = [238, 190];
      return J(
        shape(TEN_THOUSAND, '#b9a0f0', { o: 0.75 }),
        s > 0.8 && dot(p[0], p[1], 5, PINK),
        s > 0.8 && `<circle cx="${p[0]}" cy="${p[1]}" r="${mix(40, 13, grow(s, 0.8, 1.6))}" fill="none" stroke="${PINK}" stroke-width="3"/>`,
        s > 3 && dot(q[0], q[1], 5, PINK),
        s > 3 && `<circle cx="${q[0]}" cy="${q[1]}" r="${mix(40, 13, grow(s, 3, 3.8))}" fill="none" stroke="${PINK}" stroke-width="3"/>`,
        fade(s, 0.2, 180, 300, '10,000 people', 16),
        s > 4.6 && node(96, 330, 'twice the risk', { c: 'hot', w: 148, h: 38 }),
        s > 6.2 && node(262, 330, '1 more in 10,000', { c: 'mint', w: 156, h: 38 }),
      );
    },
  ],
  [
    'Discounts do not add up',
    8.5,
    '20% off, then another 20% off, is not 40% off. The second cut is taken from the smaller price.',
    (s) => {
      const a = grow(s, 1, 2);
      const b = grow(s, 3.6, 4.6);
      const w = (v: number) => (v / 1000) * 300;
      return J(
        bar(30, 50, w(1000), 52, 'lav'),
        txt(180, 83, '₹1,000', 20),
        s > 1 && bar(30, 136, w(mix(1000, 800, a)), 52, 'lav'),
        s > 2 && bar(30 + w(800), 136, w(200), 52, 'hot'),
        s > 2 && txt(150, 169, '₹800', 20),
        s > 2 && txt(300, 168, '₹200', 16),
        s > 3.6 && bar(30, 222, w(mix(800, 640, b)), 52, 'lav'),
        s > 4.6 && bar(30 + w(640), 222, w(160), 52, 'hot'),
        s > 4.6 && txt(126, 255, '₹640', 20),
        s > 4.6 && txt(246, 254, '₹160', 15),
        s > 6 && tag(s, 6, 180, 322, '36% off, not 40%', 20),
      );
    },
  ],
  [
    'Recap',
    9,
    'Every time you meet a percentage, ask one question: percent of what?',
    recap([
      ['Down 50, up 50', '₹100 becomes ₹75'],
      ['After a loss', 'you need a bigger gain'],
      ['4% to 6%', '2 points, or 50% more'],
      ['“Twice the risk”', 'ask: twice of what?'],
      ['20% and 20% off', 'makes 36% off'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Percentage traps',
    summary: 'Down 50, up 50, not the same',
    scenes: SCENES,
    more: [
      ['#averages', 'Mean and median'],
      ['#inflation', 'Inflation'],
    ],
  },
  words: {
    'percentages-base': ['Base', 'The amount that counts as 100%. Change the base, and the same percentage means a different amount.'],
    'percentages-points': ['Percentage points', 'The plain difference between two percentages. From 4% to 6% is 2 percentage points.'],
  },
  questions: [
    [
      'A price rises 20% and then falls 20%. Is it back where it began?',
      ['No. ₹100 becomes ₹120, then ₹96.', 'The fall is taken from the bigger number.', 'The order does not matter: first down, then up, also gives ₹96.'],
    ],
    [
      'A medicine “cuts the risk by 50%”. What else should you ask?',
      [
        'From what to what. From 20 in 100 to 10 in 100 is a big change.',
        'From 2 in 10,000 to 1 in 10,000 is also 50%, but helps 1 person in 10,000.',
        'The first kind of number is the relative risk. The plain difference is the absolute risk.',
      ],
    ],
    [
      'A tax goes from 10% to 12%. One paper says “up 2%”, another says “up 20%”. Who is right?',
      ['“Up 20%” is right: 2 is 20% of 10.', '“Up 2 percentage points” is right too.', '“Up 2%” is wrong, because 2% of 10 is only 0.2.'],
    ],
  ],
};
