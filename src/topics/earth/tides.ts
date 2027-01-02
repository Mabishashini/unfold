import { term } from '../../content/terms';
import { recap, type Point, type Scene } from '../../draw';
import { dot, fade, grow, head, J, range } from '../../stories/kit';
import { axes, during, shape } from '../../stories/shapes';
import type { Page } from '..';

const PINK = '#d9578f';
const WATER = '#7fb2f0';
const LAND = '#b9dfc4';
const MOON = '#fff1c9';
const n = (v: number) => v.toFixed(1);
const arrow = (a: Point, b: Point, color = PINK, w = 4) => shape(`M${a.map(n)}L${b.map(n)}`, 'none', { line: color, w }) + head(a, b, color, 12);
/** The sea around Earth: a circle that is pulled long in up to two directions. `moon` and `sun` are [height, angle]. */
const sea = (x: number, y: number, r: number, moon: [number, number], sun: [number, number] = [0, 0]) =>
  shape(
    `M${range(91)
      .map((i) => {
        const a = (i / 90) * Math.PI * 2;
        const q = r + moon[0] * Math.cos(2 * (a - moon[1])) + sun[0] * Math.cos(2 * (a - sun[1]));
        return `${n(x + q * Math.cos(a))} ${n(y - q * Math.sin(a))}`;
      })
      .join('L')}Z`,
    WATER,
  );
const moon = (x: number, y: number, r: number) =>
  J(
    dot(x, y, r, MOON),
    `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="none" stroke="var(--line)" stroke-width="1.5"/>`,
    dot(x - r * 0.3, y - r * 0.2, r * 0.25, '#8a6f92', 0.22),
    dot(x + r * 0.3, y + r * 0.25, r * 0.2, '#8a6f92', 0.22),
  );
const SUNNY = '#e0a92e';

/** Sun, Earth and Moon from above. `p` is the angle of the Moon. The Sun is on the left. */
const line = (p: number, rise: number, pull: number, o = 1) =>
  J(
    shape('M0 88A112 112 0 0 1 0 264Z', '#f5c95e'),
    `<circle cx="206" cy="176" r="118" fill="none" stroke="var(--line)" stroke-width="1.6" stroke-dasharray="3 6"/>`,
    sea(206, 176, 72, [11, p], [5 * rise, Math.PI]),
    `<circle cx="206" cy="176" r="72" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="4 6"/>`,
    dot(206, 176, 50, LAND),
    pull > 0 && arrow([206, 168], [206 + 42 * pull * Math.cos(p), 168 - 42 * pull * Math.sin(p)]),
    rise > 0.1 && arrow([206, 184], [206 - 20 * rise, 184], SUNNY),
    `<g opacity="${n(o)}">${moon(206 + 118 * Math.cos(p), 176 - 118 * Math.sin(p), 14)}</g>`,
    `<text x="206" y="34" text-anchor="middle" style="font-size:14px;font-weight:500">Not to scale</text>`,
  );

const SCENES: Scene[] = [
  [
    'The sea goes up and down',
    11,
    'On most coasts the sea rises and falls twice a day. A beach can be wide in the morning and gone by noon. What moves so much water?',
    (s) => {
      const hour = 24 * Math.min(1, Math.max(0, (s - 0.3) / 9));
      const level = 214 - 40 * Math.cos((hour / 12.42) * Math.PI * 2);
      const high = Math.cos((hour / 12.42) * Math.PI * 2);
      return J(
        shape(
          `M0 ${n(level)}${range(13)
            .map((i) => `Q${i * 30 + 15} ${n(level + (i % 2 ? 5 : -5))} ${i * 30 + 30} ${n(level)}`)
            .join('')}V360H0Z`,
          WATER,
        ),
        shape('M0 360V152L96 176L240 276Q300 300 360 304V360Z', '#f3d9a4'),
        shape('M178 130V238', 'none', { line: '#8d76c4', w: 9 }),
        range(4).map((i) => shape(`M170 ${150 + i * 24}h16`, 'none', { line: '#fff', w: 2.5 })),
        `<g transform="translate(290 ${n(level)})">${shape('M-36 -8H36L24 12H-24Z', PINK)}${shape('M0 -10V-58L28 -18H0Z', 'card', { line: '#8d76c4', w: 2 })}</g>`,
        shape('M26 24h104a12 12 0 0 1 12 12v40a12 12 0 0 1 -12 12h-104a12 12 0 0 1 -12 -12v-40a12 12 0 0 1 12 -12z', 'card'),
        `<text x="78" y="51" text-anchor="middle" style="font-size:18px;font-weight:600">${String(Math.floor(hour) % 24).padStart(2, '0')}:00</text>`,
        `<text x="78" y="75" text-anchor="middle" style="font-size:15px;font-weight:500">${high > 0.6 ? 'high tide' : high < -0.6 ? 'low tide' : Math.sin((hour / 12.42) * Math.PI * 2) > 0 ? 'falling' : 'rising'}</text>`,
      );
    },
  ],
  [
    'The near side',
    9,
    'The Moon’s gravity pulls on all of Earth, but it gets weaker with distance. The side near the Moon is pulled the most.',
    (s) =>
      J(
        sea(136, 176, 86, [0, 0]),
        dot(136, 176, 66, LAND),
        moon(326, 176, 20),
        s > 0.5 && arrow([222, 176], [222 + 64 * grow(s, 0.5, 1.5), 176]),
        s > 2.3 && arrow([136, 176], [136 + 46 * grow(s, 2.3, 3.3), 176]),
        s > 4.1 && arrow([50, 176], [50 + 32 * grow(s, 4.1, 5.1), 176]),
        fade(s, 1.2, 254, 152, 'strongest', 16),
        fade(s, 3, 136, 152, 'middle', 16),
        fade(s, 4.8, 54, 76, 'weakest', 16),
        s > 4.8 && shape('M52 84V164', 'none', { line: 'line', w: 1.6 }),
        fade(s, 0, 326, 222, 'Moon', 16),
        fade(s, 6.2, 180, 316, 'Difference drawn larger, not to scale', 14.5),
      ),
    'orbits',
  ],
  [
    'The far side too',
    9.5,
    'Near water is pulled more than Earth itself, so it moves ahead. Far water is pulled less, so it stays behind. That makes two bulges.',
    (s) => {
      const k = grow(s, 3.6, 6);
      return J(
        sea(160, 166, 82, [16 * k, 0]),
        dot(160, 166, 62, LAND),
        moon(330, 166, 18),
        s > 0.5 && arrow([226, 166], [226 + 46 * grow(s, 0.5, 1.5), 166]),
        s > 2 && arrow([94, 166], [94 - 46 * grow(s, 2, 3), 166]),
        fade(s, 1, 254, 68, 'pulled ahead', 16),
        fade(s, 2.6, 64, 68, 'left behind', 16),
        during(s, 0.6, 5.5, `<text x="160" y="300" text-anchor="middle" style="font-size:16px;font-weight:500">Compared with Earth’s centre</text>`),
        fade(s, 0, 62, 28, 'Not to scale', 14),
        fade(s, 6, 160, 300, 'Two bulges, on opposite sides', 18, 'fill:var(--hotink)'),
      );
    },
  ],
  [
    'Two high tides',
    13,
    `Earth turns, so a beach passes through both bulges. High tide comes about every ${term('tides-time', '12 hours 25 minutes')}, with low tide between.`,
    (s) => {
      const k = Math.min(1, Math.max(0, (s - 0.5) / 10));
      const a = k * Math.PI * 2;
      const c: Point = [134, 112];
      const at = (q: number): Point => [c[0] + q * Math.cos(a), c[1] - q * Math.sin(a)];
      const deep = 78 + 15 * Math.cos(2 * a);
      return J(
        sea(...c, 78, [15, 0]),
        dot(...c, 54, LAND),
        moon(318, 112, 20),
        fade(s, 0, 318, 156, 'Moon', 15),
        shape(`M${at(54).map(n)}L${at(deep).map(n)}`, 'none', { line: PINK, w: 6 }),
        dot(...at(54), 7, PINK),
        fade(s, 0, at(23)[0], at(23)[1] + 5, 'Beach', 15),
        axes(40, 320, 290, 80, '', ''),
        shape(
          `M${range(81)
            .map((i) => `${n(40 + 282 * (i / 80) * k)} ${n(280 - 30 * Math.cos((i / 80) * k * Math.PI * 4))}`)
            .join('L')}`,
          'none',
          { line: PINK, w: 4 },
        ),
        dot(40 + 282 * k, 280 - 30 * Math.cos(2 * a), 6, PINK),
        fade(s, 0, 88, 232, 'Water height', 14),
        fade(s, 0, 180, 344, 'About one day', 15),
        fade(s, 5.9, 196, 240, 'high again', 14.5, 'fill:var(--hotink)'),
      );
    },
  ],
  [
    'The Sun joins in',
    10,
    `The Sun’s effect is a bit less than half as big. At new and full moon the two work along one line, and make bigger ${term('tides-spring', 'spring tides')}.`,
    (s) => {
      const k = grow(s, 2.2, 4.6);
      const full = s > 6.2;
      return J(
        // First new moon, then full moon: the bulges stay the same.
        line(full ? 0 : Math.PI, k, full ? grow(s, 6.2, 7) : grow(s, 0.5, 1.4), full ? grow(s, 6.2, 6.8) : 1 - grow(s, 5.6, 6.1)),
        `<circle cx="${full ? 88 : 324}" cy="176" r="14" fill="var(--card)" stroke="var(--line)" stroke-width="2" stroke-dasharray="4 4"/>`,
        fade(s, 0, 24, 181, 'Sun', 16),
        fade(s, 0.4, 66, 212, 'new', 15),
        fade(s, 0.4, 338, 214, 'full', 15),
        fade(s, 4.4, 200, 338, 'Spring tide: higher highs, lower lows', 16, 'fill:var(--hotink)'),
      );
    },
    'moon-phases',
  ],
  [
    'Pulling crosswise',
    9.5,
    'A week later, at half moon, the two pulls are at right angles. They partly cancel, and the sea moves less. This is a neap tide.',
    (s) => {
      const p = Math.PI * (1 + 0.5 * grow(s, 0.5, 5));
      return J(
        line(p, 1, 1),
        fade(s, 0, 24, 181, 'Sun', 16),
        s > 5 && fade(s, 5.4, 268, 312, 'half moon', 15),
        s > 5 && during(s, 6.2, 99, fade(s, 6.2, 206, 346, 'Neap tide: a small change', 17, 'fill:var(--hotink)')),
      );
    },
  ],
  [
    'Recap',
    9,
    'Going to a beach with rocks or caves? Check the local tide table first. Times and heights differ from coast to coast.',
    recap([
      ['Main cause', 'the Moon’s gravity'],
      ['Near side', 'pulled more than Earth'],
      ['Far side', 'pulled less than Earth'],
      ['High tide', 'every 12 h 25 min'],
      ['Spring tide', 'new moon, full moon'],
      ['Neap tide', 'half moon'],
    ]),
  ],
];

export const page: Page = {
  story: { title: 'Tides', summary: 'The Moon pulls the sea', scenes: SCENES, more: [['#moon-phases', 'Phases of the Moon']] },
  words: {
    'tides-time': [
      '12 hours 25 minutes',
      'While Earth turns once, the Moon also moves on. Earth needs about 50 minutes more to catch up with it, which is 25 minutes for each of the two tides.',
    ],
    'tides-spring': ['Spring tide', 'The name has nothing to do with the season. It comes from the older meaning of spring: to jump up.'],
  },
  questions: [
    [
      'Why is there a high tide on the side facing away from the Moon?',
      [
        'The Moon’s pull gets weaker with distance.',
        'The far water is pulled less than the centre of Earth.',
        'So Earth is pulled away from that water a little, and it is left behind.',
        'What counts is the difference in pull, not the pull itself.',
      ],
    ],
    [
      'The Sun’s gravity on Earth is far stronger than the Moon’s. Why does the Moon make bigger tides?',
      [
        'Tides depend on how much the pull changes from one side of Earth to the other.',
        'The Sun is so far away that its pull is almost equal on both sides.',
        'The Moon is close, so the difference is larger.',
        'The Sun’s effect is a bit less than half of the Moon’s.',
      ],
    ],
    [
      'Why is the tide small in Chennai but very large in parts of Gujarat?',
      [
        'The two smooth bulges are a simple model. Real water is blocked by land.',
        'The shape and depth of the coast change the height a lot.',
        'A bay that gets narrow and shallow, such as the Gulf of Khambhat, pushes the water higher.',
        'An open coast, such as Chennai, sees only about a metre.',
      ],
    ],
  ],
};
