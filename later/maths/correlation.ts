import { term } from '../../content/terms';
import { mix, recap, tag, txt, type Scene } from '../../draw';
import { bar, dot, fade, grow, J, node, range } from '../../stories/kit';
import { arc, axes, during, plot, shape } from '../../stories/shapes';
import type { Page } from '..';

const LINE = '#8d76c4';
const PINK = '#d9578f';
const sun = (x: number, y: number, r: number) =>
  J(
    range(8).map((i) => {
      const t = (i * Math.PI) / 4;
      return shape(`M${x + (r + 7) * Math.cos(t)} ${y + (r + 7) * Math.sin(t)}L${x + (r + 15) * Math.cos(t)} ${y + (r + 15) * Math.sin(t)}`, 'none', {
        line: '#f5c95e',
        w: 4,
      });
    }),
    dot(x, y, r, '#f5c95e'),
  );
const ice = (x: number, y: number, z = 1, o = 1) =>
  `<g transform="translate(${x} ${y}) scale(${z})" opacity="${o}">${J(shape('M-17 2H17L0 42Z', '#e2b27c'), shape('M-21 3A21 21 0 1 1 21 3Q10 10 0 4Q-10 10 -21 3Z', 'hot'))}</g>`;
/** A sunburnt shoulder and head. */
const burnt = (x: number, y: number, z = 1, red = 1) =>
  `<g transform="translate(${x} ${y}) scale(${z})">${J(
    '<circle cy="-16" r="15" fill="#f0c9ac"/><path d="M-28 34a28 30 0 0 1 56 0z" fill="#f0c9ac"/>',
    `<g opacity="${red}"><path d="M-15 -18a15 15 0 0 1 30 0q-15 -7 -30 0z" fill="#e5605f"/><path d="M-27 24a28 30 0 0 1 54 0q-10 -9 -27 -9t-27 9z" fill="#e5605f"/></g>`,
  )}</g>`;

// The line we compare with, and 40 lines made only of fixed random numbers.
const rnd = (i: number) => {
  const v = Math.sin(i * 91.7 + 4.1) * 43758.5453;
  return v - Math.floor(v);
};
const TARGET = [0.2, 0.35, 0.3, 0.55, 0.7, 0.9];
const LINES = range(40).map((k) => range(6).map((i) => rnd(k * 6 + i)));
const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
const match = (a: number[], b: number[]) => {
  const [p, q] = [mean(a), mean(b)];
  const sum = (f: (i: number) => number) => a.reduce((t, _, i) => t + f(i), 0);
  return sum((i) => (a[i] - p) * (b[i] - q)) / Math.sqrt(sum((i) => (a[i] - p) ** 2) * sum((i) => (b[i] - q) ** 2));
};
const SCORE = LINES.map((l) => match(l, TARGET));
const BEST = SCORE.indexOf(Math.max(...SCORE));
const spark = (v: number[], x: number, y: number, w: number, h: number, color: string, size: number, o = 1) =>
  shape(`M${v.map((n, i) => `${(x + (i / 5) * w).toFixed(1)} ${(y + h - n * h).toFixed(1)}`).join('L')}`, 'none', { line: color, w: size, o });

const SCENES: Scene[] = [
  [
    'They rise together',
    7.5,
    `When more ice cream is sold, more people get sunburnt. Two things that move together have a ${term('correlation-word', 'correlation')}. Does one cause the other?`,
    (s) => {
      const k = grow(s, 0.3, 4);
      const hill = (t: number) => Math.exp(-((t - 0.45) ** 2) / 0.045);
      return J(
        axes(36, 270, 300, 190, 'January to December'),
        plot(36, 270, 290, 180, (t) => 0.16 + 0.76 * hill(t), k),
        plot(36, 270, 290, 180, (t) => 0.06 + 0.66 * hill(t - 0.015), k, LINE),
        s > 1.2 && ice(76, 48, 0.8),
        fade(s, 1.2, 96, 64, 'ice cream sold', 15, 'text-anchor:start'),
        s > 2.4 && burnt(240, 52, 0.7),
        fade(s, 2.4, 266, 64, 'sunburn', 15, 'text-anchor:start'),
        fade(s, 5, 180, 336, 'Is the ice cream to blame?', 19),
      );
    },
  ],
  [
    'Test the idea',
    8,
    'If ice cream caused sunburn, a day without ice cream would fix it. Close every shop, and people still burn.',
    (s) => {
      const g = grow(s, 0.1, 1.4);
      const k = grow(s, 2.4, 4);
      return J(
        bar(64, 260 - (200 - 180 * k) * g, 84, (200 - 180 * k) * g, 'hot'),
        bar(212, 260 - 170 * g, 84, 170 * g, 'lav'),
        ice(106, mix(28, 208, k), 0.62, 1 - 0.5 * k),
        burnt(254, 56, 0.72),
        txt(106, 286, 'ice cream', 17),
        txt(254, 286, 'sunburn', 17),
        s > 2.4 && arc([172, 90], [172, 236], 0, { k: grow(s, 2.4, 3.4), w: 3 }),
        s > 5 && tag(s, 5, 180, 328, 'Nothing changed here', 18),
        s > 5 && arc([318, 312], [302, 250], 20, { k: grow(s, 5.2, 5.9) }),
      );
    },
  ],
  [
    'A third thing',
    9,
    `Something else drives both: hot, sunny days. This hidden third thing is called a ${term('correlation-confounder', 'confounder')}.`,
    (s) =>
      J(
        sun(180, 74, 32 * grow(s, 0.2, 1)),
        fade(s, 0.9, 252, 80, 'Sun', 20),
        arc([146, 104], [92, 196], -18, { k: grow(s, 1.6, 2.8), w: 4 }),
        arc([214, 104], [268, 196], 18, { k: grow(s, 3.2, 4.4), w: 4 }),
        s > 2.6 && ice(80, 226, 1.05),
        s > 4.2 && burnt(280, 244, 1, grow(s, 4.2, 5.4)),
        fade(s, 2.7, 80, 306, 'ice cream', 17),
        fade(s, 4.3, 280, 306, 'sunburn', 17),
        s > 5.8 && shape('M126 244H232', 'none', { line: LINE, w: 2.5, more: 'stroke-dasharray="7 7"' }),
        s > 6.2 && shape('M170 234L190 254M190 234L170 254', 'none', { line: PINK, w: 4 }),
        fade(s, 6.4, 180, 342, 'No arrow between these two', 16),
      ),
  ],
  [
    'Or the arrow is backwards',
    11,
    'The faster a wind turbine spins, the stronger the wind. But turbines do not make wind. The cause runs the other way: wind turns the blades.',
    (s) => {
      // How far the wind has gone: gentle at first, then faster from 2.6 to 4.6 seconds.
      const u = Math.max(0, s - 2.6);
      const gust = u < 2 ? u * u * 50 : 200 + (u - 2) * 200;
      const strong = grow(s, 2.6, 4.6);
      const turn = 50 * s + gust;
      const wrong = s > 5.2 && s < 8;
      return J(
        range(8).map((i) => {
          const x = (i * 137 + 46 * s + gust) % 330;
          const y = 52 + ((i * 5) % 8) * 22;
          const long = mix(24, 58, strong);
          return shape(`M${15 + Math.max(0, x - long)} ${y}H${15 + x}`, 'none', { line: '#8fb8ea', w: 3, o: Math.min(1, x / 40, (330 - x) / 40) });
        }),
        shape('M24 262H336', 'none', { line: LINE, w: 2 }),
        shape('M175 262L178 136H182L185 262Z', 'card', { line: LINE, w: 2 }),
        `<g transform="translate(180 136) rotate(${(turn % 360).toFixed(1)})">${range(3)
          .map((i) => `<path transform="rotate(${i * 120})" d="M-3 0Q-11 -26 0 -82Q5 -30 3 0Z" fill="var(--card)" stroke="${LINE}" stroke-width="2"/>`)
          .join('')}</g>`,
        dot(180, 136, 8, LINE),
        during(s, 0.2, 2.6, txt(180, 30, 'light wind, slow blades', 16)),
        during(s, 4.2, 99, txt(180, 30, 'strong wind, fast blades', 16)),
        during(s, 4.8, 99, J(node(72, 302, 'wind', { c: 'sky', w: 92, h: 44, z: 17 }), node(284, 302, 'turbine', { c: 'lav', w: 104, h: 44, z: 17 }))),
        wrong && arc([226, 302], [124, 302], 0, { k: grow(s, 5.2, 6), w: 3.5 }),
        wrong && s > 6.2 && shape('M163 290L187 314M187 290L163 314', 'none', { line: PINK, w: 5 }),
        s > 8 && arc([124, 302], [226, 302], 0, { k: grow(s, 8, 8.8), w: 4 }),
        fade(s, 8.4, 180, 348, 'This is the real arrow', 16),
      );
    },
  ],
  [
    'Or just chance',
    10,
    'Compare enough things and some will match by luck. All 40 small lines here are random, yet one of them moves much like the big one.',
    (s) => {
      const at = Math.min(40, Math.floor(Math.max(0, s - 0.8) * 9));
      const k = grow(s, 6, 7.2);
      const bx = 22 + (BEST % 8) * 41;
      const by = 158 + Math.floor(BEST / 8) * 34;
      return J(
        '<rect x="70" y="14" width="220" height="116" rx="16" fill="var(--card)"/>',
        spark(TARGET, 90, 28, 180, 88, LINE, 4),
        LINES.map((l, i) => {
          if (i > at) return '';
          const x = 22 + (i % 8) * 41;
          const y = 158 + Math.floor(i / 8) * 34;
          const win = i === BEST && s > 5.4;
          return J(
            `<rect x="${x - 4}" y="${y - 4}" width="36" height="29" rx="6" fill="var(--${i === at && at < 40 ? 'butter' : 'card'})" opacity="${s > 5.4 && !win ? 0.4 : 0.9}"${win ? ` stroke="${PINK}" stroke-width="2.5"` : ''}/>`,
            spark(l, x, y, 28, 21, win ? PINK : LINE, 1.6, s > 5.4 && !win ? 0.35 : 1),
          );
        }),
        k > 0 && spark(LINES[BEST], mix(bx, 90, k), mix(by, 28, k), mix(28, 180, k), mix(21, 88, k), PINK, mix(1.6, 4, k)),
        fade(s, 7.4, 180, 348, 'The best of 40 random lines', 17),
      );
    },
    'confirmation-bias',
  ],
  [
    'How to find out',
    10,
    `Run a fair test. Split people by chance into two groups and change one thing for one group. This is a ${term('correlation-trial', 'randomised experiment')}.`,
    (s) =>
      J(
        range(40).map((i) => {
          const t = 0.5 + i * 0.07;
          // A fixed shuffle: each group gets 20 dots of both colours.
          const side = (i * 7 + Math.floor(i / 2)) % 2;
          const n = range(i).filter((j) => (j * 7 + Math.floor(j / 2)) % 2 === side).length;
          const k = grow(s, t, t + 1);
          return dot(
            mix(58 + (i % 10) * 27, (side ? 212 : 48) + (n % 5) * 25, k),
            mix(36 + Math.floor(i / 10) * 24, 176 + Math.floor(n / 5) * 25, k),
            8.5,
            i % 3 ? '#b9a0f0' : '#ec7fae',
          );
        }),
        s > 3.6 && shape('M26 156H170V272H26Z', 'none', { line: LINE, w: 2 }),
        s > 3.6 && shape('M190 156H334V272H190Z', 'none', { line: PINK, w: 2 }),
        during(s, 4, 99, txt(98, 142, 'same as before', 15)),
        s > 5 && node(262, 134, 'one change', { c: 'butter', w: 120, h: 34 }),
        s > 6.6 && arc([100, 284], [172, 318], 12, { k: grow(s, 6.6, 7.2), color: LINE }),
        s > 6.6 && arc([260, 284], [188, 318], -12, { k: grow(s, 6.6, 7.2), color: LINE }),
        fade(s, 7.2, 180, 342, 'compare the results', 18),
      ),
  ],
  [
    'Recap',
    9,
    'When a headline says “linked to”, try all four: a third cause, a backwards arrow, chance, or a real cause.',
    recap([
      ['Correlation', 'two things move together'],
      ['Third cause', 'sun drives both'],
      ['Backwards', 'wind spins the turbine'],
      ['Chance', 'compare many, some match'],
      ['To be sure', 'split by chance and test'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Correlation and cause',
    summary: 'Ice cream does not cause sunburn',
    scenes: SCENES,
    more: [
      ['#confirmation-bias', 'Confirmation bias'],
      ['#averages', 'Mean and median'],
    ],
  },
  words: {
    'correlation-word': ['Correlation', 'Two things tend to change together. Both rise, or one rises while the other falls. It does not say why.'],
    'correlation-confounder': ['Confounder', 'A third thing that affects both of the things you compare, so they look connected.'],
    'correlation-trial': [
      'Randomised experiment',
      'Chance decides who is in which group, so the groups are alike on average. Medicine calls it a randomised trial. Websites call it an A/B test.',
    ],
  },
  questions: [
    [
      'A study finds that people who drink coffee live longer. What could explain it, besides the coffee?',
      [
        'A third thing, such as income, could affect both coffee and health.',
        'The arrow may be backwards: people who feel ill may stop drinking coffee.',
        'It may be chance, if many foods were compared.',
        'Or coffee may really help. This kind of study alone cannot tell.',
      ],
    ],
    [
      'Fires with more firefighters have more damage. Do firefighters cause damage?',
      [
        'No. The size of the fire is a third thing that drives both.',
        'A big fire does more damage, and more firefighters are sent to it.',
        'To judge firefighters fairly, compare fires of the same size.',
      ],
    ],
    [
      'Is correlation useless, then?',
      [
        'No. It is often the first sign that something is worth testing.',
        'It can predict without explaining: high ice cream sales do tell you that sunburn is likely.',
        'But to change the result you need the real cause.',
      ],
    ],
    [
      'How do we learn about causes when an experiment is impossible?',
      [
        'Nobody can be told to smoke, so researchers use many kinds of evidence together.',
        'They compare similar people, check that the cause comes first, and see if more of it means more harm.',
        'For smoking and lung cancer, all of these agree, so the cause is well established.',
      ],
    ],
  ],
};
