import { term } from '../../content/terms';
import { mix, recap, tag, txt, type Scene } from '../../draw';
import { dot, fade, grow, J } from '../../stories/kit';
import { axes, during, mark, person, plot, shape, spotX } from '../../stories/shapes';
import type { Page } from '..';

/** Monthly pay, in thousands of rupees. */
const PAY = [30, 32, 35, 38, 40];
const RICH = 900;
const block = (x: number, base: number, h: number, c: string, w = 40) =>
  `<rect x="${x - w / 2}" y="${base - h}" width="${w}" height="${Math.max(0, h)}" rx="6" fill="var(--${c})"/>`;

const SCENES: Scene[] = [
  [
    'The mean',
    8,
    `Five people earn ₹30,000 to ₹40,000 a month. Put all the pay together, share it equally, and you get the ${term('averages-mean', 'mean')}: ₹35,000.`,
    (s) => {
      const k = grow(s, 3, 5);
      return J(
        PAY.map((p, i) => {
          const x = spotX(i, 5, 64);
          const t = 0.2 + i * 0.3;
          const now = mix(p, 35, k);
          return J(
            person(x, 262, '', 'peach', 0.62),
            block(x, 250, now * 5 * grow(s, t, t + 0.7), k > 0.95 ? 'hot' : 'lav', 46),
            s > t + 0.6 && k < 0.05 && txt(x, 240 - p * 5, `${p}k`, 16),
            k > 0.95 && txt(x, 65, '35k', 16),
          );
        }),
        s > 5 && shape('M20 75H340', 'none', { line: '#d9578f', w: 2, more: 'stroke-dasharray="6 6"' }),
        fade(s, 5.2, 180, 336, 'Mean: ₹35,000', 21),
      );
    },
  ],
  [
    'One rich person',
    8.5,
    'Now someone who earns ₹9,00,000 walks in. The mean jumps to about ₹1,79,000. Nobody in the room earns that.',
    (s) => {
      const z = 250 / RICH;
      const walk = grow(s, 0.5, 1.8);
      const up = grow(s, 2, 3.4);
      const line = mix(35, 179.17, grow(s, 4, 5.6));
      return J(
        PAY.map((p, i) => J(block(36 + i * 48, 276, p * z, 'lav', 34), person(36 + i * 48, 284, '', 'peach', 0.5))),
        person(mix(390, 308, walk), 284, '', 'butter', 0.5),
        up > 0 && block(308, 276, RICH * z * up, 'butter', 46),
        up > 0.9 && txt(258, 44, '₹9,00,000', 16, 'text-anchor:end'),
        s > 4 && shape(`M14 ${276 - line * z}H346`, 'none', { line: '#d9578f', w: 3, more: 'stroke-dasharray="7 6"' }),
        fade(s, 5.8, 130, 214, 'Mean: ₹1,79,000', 20, 'fill:var(--hotink)'),
        fade(s, 2.4, 132, 346, 'five ordinary salaries', 15),
      );
    },
  ],
  [
    'The median',
    9.5,
    `The ${term('averages-median', 'median')} is the person in the middle when everyone stands in order. With six people, take the point between the middle two.`,
    (s) => {
      const order = [3, 0, 4, 1, 2];
      const k = grow(s, 0.6, 2.2);
      const late = s > 5.4;
      const shift = grow(s, 5.4, 6.4);
      return J(
        PAY.map((p, i) => {
          const from = spotX(order[i], 5, 60);
          const to = mix(spotX(i, 5, 60), spotX(i, 6, 56), shift);
          const x = mix(from, to, k);
          const mid = s > 2.8 && (late ? i === 2 || i === 3 : i === 2);
          return J(person(x, 110, '', mid ? 'hot' : 'peach', 0.82), txt(x, 196, `${p}k`, 16));
        }),
        late && J(person(mix(400, spotX(5, 6, 56), shift), 110, '', 'butter', 0.82), shift > 0.9 && txt(spotX(5, 6, 56), 196, '900k', 16)),
        s > 2.8 && !late && mark(180, 210, 'middle'),
        during(s, 3.2, 5.3, txt(180, 300, 'Median: ₹35,000', 22)),
        s > 6.6 && shape('M124 210V220H236V210', 'none', { line: '#d9578f' }),
        fade(s, 6.6, 180, 244, 'halfway between these two', 15),
        s > 7.2 && tag(s, 7.2, 180, 300, 'Median: ₹36,500', 21),
      );
    },
  ],
  [
    'Why the mean moves',
    9,
    'The mean is a balance point: far away values pull hard. Such a far value is called an outlier. The median only counts heads.',
    (s) => {
      const slide = grow(s, 1.6, 3);
      const X = (v: number) => 34 + (v / 900) * 290;
      const c = mix(35, 179.17, grow(s, 3.2, 4.8));
      const tilt = slide * (1 - grow(s, 3.2, 4.8)) * 7;
      return J(
        `<g transform="rotate(${tilt} ${X(c)} 180)">${J(
          '<rect x="14" y="174" width="332" height="10" rx="5" fill="var(--lav)"/>',
          PAY.map((_, i) => dot(X(35), 164 - i * 21, 10, '#ec7fae')),
          slide > 0 && dot(X(900), mix(60, 162, slide), 12, '#e0b040'),
        )}</g>`,
        shape(`M${X(c)} 188l17 32h-34z`, 'hot'),
        fade(s, 0.5, 108, 126, 'five people', 15),
        s > 2.8 && fade(s, 2.8, 300, 130, '900k', 15),
        s > 5 && txt(X(179), 246, 'Mean', 18),
        s > 5 && shape(`M${X(36.5)} 190V262`, 'none', { line: '#8d76c4', w: 2, more: 'stroke-dasharray="5 5"' }),
        fade(s, 5.6, 54, 282, 'Median', 18),
        fade(s, 6.6, 210, 322, 'One outlier moved the balance', 16),
      );
    },
  ],
  [
    'Where it happens',
    9.5,
    'Pay and house prices have a long tail: many normal ones, a few huge ones. There the mean sits above the median.',
    (s) => {
      const f = (t: number) => (t <= 0 ? 0 : Math.exp(-((Math.log(t / 0.2) + 0.25) ** 2) / (2 * 0.5)));
      // A log-normal curve. Half of its people are below MED, and its mean is further right.
      const MED = 0.2 * Math.exp(0.25);
      const MEAN = 0.2 * Math.exp(0.5);
      const X = (t: number) => 30 + t * 300;
      return J(
        axes(30, 280, 304, 200, 'pay', 'how many people'),
        plot(30, 280, 300, 190, f, grow(s, 0.3, 3), '#8d76c4'),
        s > 3.4 && shape(`M${X(MED)} 280V${280 - 190 * f(MED)}`, 'none', { line: '#8d76c4', w: 3 }),
        fade(s, 3.4, X(MED) + 70, 104, 'Median: typical', 16),
        s > 5.2 && shape(`M${X(MEAN)} 280V${280 - 190 * f(MEAN)}`, 'none', { line: '#d9578f', w: 3 }),
        fade(s, 5.2, 228, 158, 'Mean: pulled right', 16, 'fill:var(--hotink)'),
        fade(s, 7, 270, 236, 'the long tail', 15),
      );
    },
  ],
  [
    'What both hide',
    9.5,
    'Two bus routes both take 30 minutes on average. One is steady, the other is a gamble. So also ask about the spread.',
    (s) => {
      const A = [26, 28, 30, 32, 34];
      const B = [10, 18, 30, 42, 50];
      const X = (m: number) => 30 + m * 5;
      return J(
        [
          [A, 110, 'Route A: 26 to 34 minutes', 'mint'],
          [B, 236, 'Route B: 10 to 50 minutes', 'peach'],
        ].map(([v, y, name], r) => {
          const t = 0.3 + r * 3;
          return (
            s > t &&
            J(
              txt(30, Number(y) - 40, String(name), 17, 'text-anchor:start'),
              shape(`M30 ${Number(y) + 12}H330`, 'none', { line: '#8d76c4', w: 2 }),
              (v as number[]).map((m, i) => {
                const k = grow(s, t + 0.2 + i * 0.35, t + 0.7 + i * 0.35);
                return k > 0 && dot(mix(30, X(m), k), Number(y), r ? 9 : 5, r ? '#ec7fae' : '#8d76c4');
              }),
            )
          );
        }),
        s > 6.6 && shape('M180 90V130M180 216V262', 'none', { line: '#d9578f', w: 2, more: 'stroke-dasharray="6 6"', o: 0.7 }),
        s > 6.8 && tag(s, 6.8, 180, 320, 'Same mean: 30', 19),
      );
    },
    'estimate',
  ],
  [
    'Recap',
    9,
    'When you read “average”, ask which one it is. If a few values are huge, look for the median.',
    recap([
      ['Mean', 'share it all equally'],
      ['Median', 'the middle one, in order'],
      ['Outlier', 'pulls only the mean hard'],
      ['Use the mean', 'when the total matters'],
      ['Use the median', 'for what is typical'],
      ['Also ask', 'how spread out is it?'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Mean and median',
    summary: 'One rich person in the room',
    scenes: SCENES,
    more: [
      ['#percentages', 'Percentage traps'],
      ['#correlation', 'Correlation and cause'],
    ],
  },
  words: {
    'averages-mean': ['Mean', 'Add everything up, then divide by how many there are. In daily talk, “average” usually means this.'],
    'averages-median': [
      'Median',
      'Put the values in order and take the middle one. With an even number of values, take the point halfway between the middle two.',
    ],
  },
  questions: [
    [
      'A company says its average pay is ₹1 lakh (₹1,00,000). Do most people there earn about that?',
      [
        'Not always. A few very high salaries can lift the mean.',
        'Most of the staff could earn well below it.',
        'Ask for the median, and for how spread out the pay is.',
      ],
    ],
    [
      'When is the mean the better choice?',
      [
        'When the total matters: mean sales per day × days = total sales.',
        'When values are spread evenly on both sides, mean and median are close anyway.',
        'The median cannot give you back the total.',
      ],
    ],
    [
      'Can more than half the people earn less than the average?',
      ['Yes, if average is the mean: in our room, 5 of the 6 did.', 'No, if it is the median: at most half are below it.'],
    ],
  ],
};
