import { term } from '../../content/terms';
import { mix, recap, tag, txt, type Scene } from '../../draw';
import { bar, dot, fade, grow, J, node, range } from '../../stories/kit';
import { arc, axes, during, move, person, shape } from '../../stories/shapes';
import type { Page } from '..';

const LINE = '#8d76c4';
const PINK = '#d9578f';
const house = (x: number, y: number, z = 1, c = 'lav') =>
  `<g transform="translate(${x} ${y}) scale(${z})">${J(shape('M-26 -4H26V30H-26Z', c), shape('M-34 -2L0 -32L34 -2Z', 'hot'), shape('M-7 30V10H7V30Z', 'card'))}</g>`;
const flame = (x: number, y: number, z: number) =>
  `<g transform="translate(${x} ${y}) scale(${z})">${shape('M0 0C-22 0 -24 -22 -12 -34C-10 -26 -4 -26 -4 -32C-4 -44 2 -50 8 -56C8 -42 24 -34 22 -16C21 -5 12 0 0 0Z', '#f2913d')}${shape('M1 0C-9 0 -11 -12 -3 -22C0 -14 11 -14 10 -6C9 -2 6 0 1 0Z', '#f9d36b')}</g>`;
const spot = (i: number): [number, number] => [25 + (i % 40) * 8, 26 + Math.floor(i / 40) * 9];
/** 1,000 tiny houses in one path. */
const TOWN = range(1000)
  .map((i) => `M${spot(i)[0] - 2.6} ${spot(i)[1] + 3}v-4l2.6 -2.6l2.6 2.6v4z`)
  .join('');
const LOST = 537;
const rnd = (i: number) => {
  const v = Math.sin(i * 57.3 + 9.1) * 43758.5453;
  return v - Math.floor(v);
};
/** Losses in each of 12 years, for a group of `n` homes that each have a 1 in 20 chance. Shown as a share of the group. */
const years = (n: number, from: number) => range(12).map((y) => range(n).filter((i) => rnd(from + y * n + i) < 0.05).length / n);
const SMALL = years(10, 481);
const LARGE = years(1000, 5000);

const SCENES: Scene[] = [
  [
    'A rare, huge loss',
    11,
    'Take 1,000 homes. In this example, one burns down each year, a ₹20 lakh loss. Nobody knows whose it will be.',
    (s) => {
      const k = grow(s, 2.6, 4);
      const [x, y] = spot(LOST);
      return J(
        shape(TOWN, '#b9a0f0', { o: grow(s, 0.1, 1) }),
        // A search light runs over the town, then stops.
        s > 0.6 &&
          `<circle cx="${mix(60 + 110 * (1 + Math.sin(s * 2.4)), x, k)}" cy="${mix(70 + 50 * (1 + Math.cos(s * 3.1)), y, k)}" r="${mix(22, 15, k)}" fill="none" stroke="${PINK}" stroke-width="3"/>`,
        s > 4 && flame(x, y + 5, 0.34 * (1 + 0.06 * Math.sin(s * 9))),
        fade(s, 0.4, 180, 282, '1,000 homes', 17),
        s > 5 && tag(s, 5, 180, 326, 'One family loses ₹20 lakh', 18),
      );
    },
  ],
  [
    'Share the risk',
    13,
    `Now every home pays ₹2,000 into one pot. 1,000 × ₹2,000 = ₹20 lakh, enough for the one that burns. What each pays is called a ${term('insurance-premium', 'premium')}.`,
    (s) =>
      J(
        range(6).map((i) => house(50 + i * 52, 58, 0.62, i === 4 && s > 7 ? 'alarm' : 'lav')),
        s > 6.6 && flame(258, 70, 0.62 * (1 + 0.06 * Math.sin(s * 9))),
        txt(180, 22, 'and 994 more', 15),
        shape('M112 190V270Q112 286 128 286H232Q248 286 248 270V190', 'card', { line: LINE, w: 3 }),
        // The pot fills up, then empties for the one home.
        bar(118, mix(mix(280, 200, grow(s, 1.4, 5)), 274, grow(s, 7.4, 9)), 124, mix(mix(0, 80, grow(s, 1.4, 5)), 6, grow(s, 7.4, 9)), 'butter'),
        range(18).map((i) => {
          const t = 0.5 + i * 0.25;
          const [x, y] = move(s, t, t + 0.9, [50 + (i % 6) * 52, 86], [140 + (i % 5) * 20, 210]);
          return s > t && s < t + 0.95 && dot(x, y, 8, '#f2cf73') + txt(x, y + 5, '₹', 13);
        }),
        s < 7.4 && during(s, 5, 7, txt(180, 248, '₹20 lakh', 20)),
        s > 7.4 && arc([248, 214], [262, 92], 60, { k: grow(s, 7.4, 8.6), w: 4 }),
        fade(s, 8.4, 300, 240, '₹20 lakh', 17),
        fade(s, 2.6, 180, 316, 'a small, certain cost for all', 17),
      ),
  ],
  [
    'Why you pay more than that',
    8.5,
    'The premium must cover more than the average loss: running costs, bad years, and usually some profit. So on average, people pay in more than they get.',
    (s) =>
      J(
        (
          [
            [2000, 'average loss', 'lav'],
            [300, 'running costs', 'butter'],
            [200, 'bad years', 'peach'],
            [100, 'profit', 'hot'],
          ] as const
        ).map(([v, name, c], i, all) => {
          const below = all.slice(0, i).reduce((a, [n]) => a + n, 0);
          const t = 0.3 + i * 1.4;
          const k = grow(s, t, t + 0.8);
          const z = 0.094;
          const y = 290 - (below + v) * z - i * 3;
          return (
            k > 0 &&
            J(
              bar(44, mix(y - 40, y, k), 120, v * z, c, k),
              fade(s, t + 0.5, 182, y + (v * z) / 2 + [5, 7, 2, -6][i], `${name}: ₹${v.toLocaleString('en-IN')}`, 15, 'text-anchor:start'),
            )
          );
        }),
        fade(s, 6, 104, 316, 'example premium', 15),
        s > 6 && tag(s, 6.2, 262, 312, '₹2,600', 22),
      ),
  ],
  [
    'Why it needs many people',
    10.5,
    `Ten people cannot predict their losses: some years none, some years a lot. With 1,000 people, the share is much steadier. This is the ${term('insurance-large', 'law of large numbers')}.`,
    (s) =>
      J(
        (
          [
            [SMALL, 'a group of 10', 'hot', 0.3, 148],
            [LARGE, 'a group of 1,000', 'mint', 4.6, 306],
          ] as const
        ).map(
          ([v, name, c, t, base]) =>
            s > t &&
            J(
              during(
                s,
                t,
                99,
                J(
                  axes(34, base, 300, 100),
                  txt(34, base - 110, name, 16, 'text-anchor:start'),
                  txt(334, base - 110, 'average: 5%', 15, 'text-anchor:end;fill:var(--hotink)'),
                ),
              ),
              v.map((share, i) => {
                const k = grow(s, t + 0.2 + i * 0.25, t + 0.7 + i * 0.25);
                const h = Math.max(3, share * 420) * k;
                return k > 0 && `<rect x="${42 + i * 24.5}" y="${base - h}" width="17" height="${h}" rx="3" fill="var(--${c})"/>`;
              }),
              shape(`M34 ${base - 21}H334`, 'none', { line: PINK, w: 1.8, more: 'stroke-dasharray="5 5"' }),
            ),
        ),
        fade(s, 0.5, 180, 336, 'share with a loss, 12 years', 15),
      ),
    'averages',
  ],
  [
    'Making a claim',
    10.5,
    `Asha’s pipe bursts: ₹50,000 of damage. Asha sends a claim. The first ₹5,000, the ${term('insurance-deductible', 'deductible')}, is Asha’s to pay. The insurer pays ₹45,000.`,
    (s) => {
      const [x, y] = move(s, 1, 2.6, [96, 78], [214, 78]);
      const w = 300;
      return J(
        person(58, 46, 'Asha', 'mint', 0.85),
        node(290, 82, 'Insurer', { c: 'lav', w: 104, h: 74, z: 18 }),
        s > 1 &&
          s < 2.9 &&
          J(
            `<rect x="${x - 15}" y="${y - 20}" width="30" height="40" rx="5" fill="var(--card)" stroke="${LINE}" stroke-width="2"/>`,
            shape(`M${x - 8} ${y - 8}h16M${x - 8} ${y}h16M${x - 8} ${y + 8}h10`, 'none', { line: LINE, w: 2 }),
          ),
        during(s, 1.2, 4, txt(160, 46, 'claim', 16)),
        fade(s, 3, 180, 176, 'damage: ₹50,000', 17),
        s > 3 && bar(30, 190, w * grow(s, 3, 4), 56, 'card'),
        s > 4.4 && bar(30, 190, 30 * grow(s, 4.4, 5), 56, 'hot'),
        s > 5.6 && bar(62, 190, 268 * grow(s, 5.6, 6.8), 56, 'butter'),
        fade(s, 4.8, 30, 272, 'Asha: ₹5,000', 15, 'text-anchor:start'),
        fade(s, 6.6, 196, 224, 'insurer: ₹45,000', 17),
        s > 7.2 && arc([236, 100], [102, 100], 20, { k: grow(s, 7.2, 8.2), w: 3.5 }),
        fade(s, 8, 180, 324, 'A higher deductible lowers the premium', 16),
      );
    },
  ],
  [
    'What is worth insuring',
    10,
    'Insurance helps most with losses that are rare but too big to bear. For small losses, savings usually do the same job for less.',
    (s) => {
      const items: [number, number, string, number][] = [
        [94, 96, 'house fire', 0.5],
        [116, 142, 'hospital stay', 1.7],
        [254, 232, 'broken cup', 3.2],
        [248, 196, 'cracked phone', 4.4],
      ];
      return J(
        axes(36, 270, 300, 218, 'how often', 'how big the loss is'),
        s > 6 && `<rect x="42" y="64" width="150" height="100" rx="18" fill="var(--mint)" opacity="${grow(s, 6, 6.6)}"/>`,
        s > 7.4 && `<rect x="186" y="172" width="142" height="86" rx="18" fill="var(--butter)" opacity="${grow(s, 7.4, 8)}"/>`,
        items.map(([x, y, name, t]) => {
          const k = grow(s, t, t + 0.6);
          return k > 0 && J(dot(x - 40, mix(y - 40, y, k), 6, PINK, k), fade(s, t + 0.2, x - 28, y + 5, name, 15, 'text-anchor:start'));
        }),
        fade(s, 6.2, 262, 104, 'insure', 18),
        fade(s, 7.6, 110, 222, 'use savings', 18),
        s > 6.2 && shape('M232 98H200', 'none', { line: LINE, w: 2 }),
        s > 7.6 && shape('M160 216H178', 'none', { line: LINE, w: 2 }),
      );
    },
  ],
  [
    'Recap',
    9,
    'Before you need it, read what a policy does not cover. Many nasty surprises are in the exclusions, the list of what is left out.',
    recap([
      ['The idea', 'many share one big loss'],
      ['Premium', 'what each person pays in'],
      ['Claim', 'asking for the money'],
      ['Deductible', 'the first part you pay'],
      ['Best for', 'rare losses, too big alone'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'How insurance works',
    summary: 'Many people share one big risk',
    scenes: SCENES,
    more: [
      ['#bayes', 'What a positive test means'],
      ['#averages', 'Mean and median'],
    ],
  },
  words: {
    'insurance-premium': ['Premium', 'The price of the insurance, paid every month or year. Usually you do not get it back when nothing happens.'],
    'insurance-large': [
      'Law of large numbers',
      'The more separate cases you have, the closer the result comes to the average. One coin toss is a guess. Of 10,000 tosses, about half are heads.',
    ],
    'insurance-deductible': ['Deductible', 'The first part of a loss, which you pay yourself. Also called the excess.'],
  },
  questions: [
    [
      'Nothing happened to me for ten years. Was the insurance a waste?',
      [
        'No. You bought protection for those years, and you had it.',
        'Nobody knew at the start who would need the money.',
        'It is a bad deal only if you could easily have paid the loss yourself.',
      ],
    ],
    [
      'Why is a flood harder to insure than a house fire?',
      [
        'House fires mostly happen one at a time, so many pay for a few.',
        'A flood hits thousands of homes on the same day.',
        'Sharing works best when losses are separate. So insurers spread over many places, and buy insurance themselves, called reinsurance.',
      ],
    ],
    [
      'Why do insurers ask so many questions before you buy?',
      [
        'People who expect a loss are more likely to buy. This is called adverse selection.',
        'If the price ignores that, it becomes too low, then rises, and careful people leave.',
        'If you answer wrongly, a claim can be refused.',
      ],
    ],
  ],
};
