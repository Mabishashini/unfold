import { term } from '../../content/terms';
import { clamp, recap, seg, type Point, type Scene } from '../../draw';
import { dot, fade, grow, J, left } from '../../stories/kit';
import { arc, during, shape } from '../../stories/shapes';
import type { Page } from '..';

const SUN = '#f5c95e';
const NIGHT = '#4b2340';
const n = (v: number) => v.toFixed(1);
const glow = (x: number, y: number, r: number) => dot(x, y, r + 9, SUN, 0.3) + dot(x, y, r, SUN);
/** A ball lit from the left by the Sun at `from`. */
const lit = ([x, y]: Point, r: number, light: string, dark: string, from: Point) => {
  const a = Math.atan2(from[1] - y, from[0] - x);
  const p = (q: number) => `${n(x + r * Math.cos(q))} ${n(y + r * Math.sin(q))}`;
  return dot(x, y, r, dark) + shape(`M${p(a - Math.PI / 2)}A${r} ${r} 0 0 1 ${p(a + Math.PI / 2)}Z`, light);
};
/** The full shadow (`full`) or the wider part shadow behind a ball. The edges are the real straight lines that touch the Sun and the ball. */
const shadow = (sun: Point, big: number, [x, y]: Point, r: number, long: number, full = true) => {
  const dx = x - sun[0];
  const dy = y - sun[1];
  const d = Math.hypot(dx, dy);
  const turn = Math.atan2(dy, dx);
  const lean = Math.asin((full ? big - r : -(big + r)) / d);
  const end = full && big > r ? Math.min(long, (r * d) / (big - r)) : long;
  const at = (along: number, side: number) =>
    `${n(x + along * Math.cos(turn) - side * Math.sin(turn))} ${n(y + along * Math.sin(turn) + side * Math.cos(turn))}`;
  const wide = (r * 1) / Math.cos(lean) - end * Math.tan(lean);
  return `M${at(r * Math.sin(lean), r * Math.cos(lean))}L${at(end, wide)}L${at(end, -wide)}L${at(r * Math.sin(lean), -r * Math.cos(lean))}Z`;
};
const blend = (a: number[], b: number[], k: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',')})`;

const S1: Point = [44, 180];
const SCENES: Scene[] = [
  [
    'Dark at midday',
    10,
    'Sometimes the Sun goes black in the middle of the day, for a few minutes. Something is standing in front of it.',
    (s) => {
      const x = 180 + 150 * (1 - seg(s, 0.3, 4.6)) - 130 * seg(s, 7.2, 10.4);
      // Seen from India, looking south: the Moon comes in from the right (west).
      const off = Math.abs(x - 180);
      const dark = clamp(1 - off / 60) ** 2;
      const sky = blend([185, 214, 255], [47, 22, 48], dark);
      return J(
        `<path d="M0 0H360V360H0Z" fill="${sky}"/>`,
        // The thin outer gas of the Sun, which we can only see now.
        off < 3 &&
          J(
            dot(180, 160, 104, '#fff3f7', 0.1),
            dot(180, 160, 86, '#fff3f7', 0.16),
            shape('M128 132Q66 138 30 150Q72 176 128 188ZM232 132Q290 124 330 138Q296 170 232 188Z', '#fff3f7', { o: 0.2 }),
          ),
        dot(180, 160, 66, off < 3 ? '#fff3f7' : SUN, 0.4),
        dot(180, 160, 56, SUN),
        `<circle cx="${n(x)}" cy="160" r="58" fill="${blend([160, 190, 236], [30, 12, 32], dark)}"/>`,
        `<path d="M0 360V300Q90 276 180 298T360 288V360Z" fill="${blend([150, 212, 184], [24, 10, 28], dark)}"/>`,
      );
    },
  ],
  [
    'A solar eclipse',
    9,
    `It is the Moon. It passes between the Sun and Earth, and its shadow falls on us. Only inside the ${term('eclipses-umbra', 'full shadow')} is the Sun all gone.`,
    (s) => {
      const moon: Point = [206, 60 + 120 * grow(s, 0.3, 4.5)];
      return J(
        shape(shadow(S1, 46, moon, 14, 150, false), NIGHT, { o: 0.14 }),
        shape(shadow(S1, 46, moon, 14, 150), NIGHT, { o: 0.5 }),
        glow(S1[0], S1[1], 34),
        dot(S1[0], S1[1], 46, SUN),
        shape('M360 86.600A94 94 0 0 0 360 273.400Z', '#8fb8f0'),
        shape('M352 130Q322 138 318 160Q330 176 322 194Q334 214 360 218V130Z', '#a9dcc2'),
        // The shadow on the ground: dark in the middle, pale around it.
        s > 4.5 && shape('M282.600 147A94 94 0 0 0 282.600 213Q298 180 282.600 147Z', NIGHT, { o: 0.22 * clamp((s - 4.5) / 0.6) }),
        s > 4.5 && dot(279, 180, 6, NIGHT, clamp((s - 4.5) / 0.6)),
        lit(moon, 14, '#fff1c9', '#6b5a8e', S1),
        fade(s, 0, 44, 262, 'Sun', 16),
        fade(s, 0.6, 206, moon[1] - 24, 'Moon', 16),
        fade(s, 5.4, 190, 318, 'Full shadow: a dark spot', 16),
        s > 5.4 && arc([236, 300], [273, 190], -20, { k: clamp((s - 5.4) / 0.8) }),
        fade(s, 0, 322, 240, 'Earth', 16),
        fade(s, 0, 62, 32, 'Not to scale', 14),
      );
    },
  ],
  [
    'A lucky fit',
    11.5,
    'The Sun is about 400 times wider than the Moon. It is also about 400 times farther away. So both look the same size.',
    (s) => {
      const k = grow(s, 0.3, 2.4);
      const t = Math.asin(64 / 262);
      const far = (long: number, side: number) => `${n(20 + long * Math.cos(t))} ${n(165 + side * long * Math.sin(t))}`;
      const long = 262 * Math.cos(t) * k;
      return J(
        dot(282, 165, 64, SUN),
        shape(`M20 165L${far(long, -1)}M20 165L${far(long, 1)}`, 'none', { line: '#d9578f', w: 2.5 }),
        s > 2.8 && during(s, 2.8, 99, dot(94, 165, (74 * 64) / 262, '#8d76c4')),
        dot(20, 165, 7, '#d9578f'),
        fade(s, 0, 28, 196, 'You', 16),
        fade(s, 3, 100, 132, 'Moon', 16),
        fade(s, 0, 282, 171, 'Sun', 18),
        fade(s, 4.4, 116, 286, '400 times wider', 17),
        fade(s, 5.8, 116, 316, '400 times farther', 17),
        fade(s, 0, 62, 32, 'Not to scale', 14),
        // What the eye sees: two discs of the same size.
        s > 6.8 && during(s, 6.8, 99, dot(276, 290, 26, SUN) + dot(276 + 50 * (1 - grow(s, 7.4, 9.4)), 290, 26, '#8d76c4', 0.88)),
        fade(s, 6.8, 276, 342, 'What you see', 15),
      );
    },
  ],
  [
    'A lunar eclipse',
    10,
    'With Earth in the middle, our shadow falls on the full moon. It turns dark red, lit only by sunlight that bent through our air.',
    (s) => {
      const y = 298 - 118 * grow(s, 0.3, 4.6);
      const inside = clamp(1 - (Math.abs(y - 180) - 8) / 20);
      const earth: Point = [176, 180];
      return J(
        dot(38, 180, 47, SUN, 0.3),
        dot(38, 180, 38, SUN),
        shape(shadow([38, 180], 38, earth, 34, 176), NIGHT, { o: 0.4 }),
        lit(earth, 34, '#8fb8f0', '#4a5590', [38, 180]),
        shape('M176 146a34 34 0 0 0 0 68', 'none', { line: '#d5ecff', w: 4 }),
        // Light that grazes the air is bent into the shadow, and only red is left.
        s > 4.8 &&
          [-1, 1].map((d) =>
            during(
              s,
              4.8,
              99,
              shape(`M58 ${180 + d * 34}L176 ${180 + d * 37}`, 'none', { line: '#e0a92e', w: 2.5 }) +
                shape(`M176 ${180 + d * 37}L${n(176 + 108 * seg(s, 4.8, 6.2))} ${n(180 + d * (37 - 32 * seg(s, 4.8, 6.2)))}`, 'none', {
                  line: '#d6513f',
                  w: 2.5,
                }),
            ),
          ),
        lit([292, y], 13, '#fff1c9', '#6b5a8e', [-3000, y]),
        inside > 0 && `<g opacity="${n(inside)}">${lit([292, y], 13, '#c2492f', '#5a2430', [-3000, y])}</g>`,
        fade(s, 0, 62, 32, 'Not to scale', 14),
        fade(s, 0, 38, 250, 'Sun', 16),
        fade(s, 0, 176, 250, 'Earth', 16),
        fade(s, 5, 292, 250, 'Red moon', 16),
      );
    },
    'sky-blue',
  ],
  [
    'Why not every month?',
    10.5,
    `The Moon’s path is tilted by about ${term('eclipses-tilt', '5 degrees')}. So in most months the Moon passes a little above or below the line, and the shadows miss.`,
    (s) => {
      const k = grow(s, 4.6, 7.2);
      // Seen from the side: the Moon swings from one end of its tilted path to the other.
      const at: Point = [200 - 84 * Math.cos(Math.PI * k), 180 - 46 * Math.cos(Math.PI * k)];
      // The real Sun is so far away that its light arrives almost level everywhere.
      const sun: Point = [-9000, 180];
      return J(
        shape('M26 180H352', 'none', { line: 'line', w: 1.6, more: 'stroke-dasharray="3 6"' }),
        dot(26, 180, 18, SUN),
        shape('M100 125L300 235', 'none', { line: '#d9578f', w: 2.5 }),
        k < 0.05 && shape(`M116 124H${n(116 + 236 * grow(s, 0.3, 1.6))}V144H116Z`, NIGHT, { o: 0.35 }),
        k > 0.95 && shape('M200 158L352 161V199L200 202Z', NIGHT, { o: 0.35 * clamp((s - 7.2) / 0.8) }),
        lit([200, 180], 22, '#8fb8f0', '#4a5590', sun),
        lit(at, 10, '#fff1c9', '#6b5a8e', sun),
        during(s, 1.6, 4.4, J(fade(s, 0, 236, 84, 'Shadow passes above', 16))),
        during(s, 7.6, 99, fade(s, 0, 236, 278, 'Moon passes below', 16)),
        fade(s, 0, 26, 220, 'Sun', 15),
        fade(s, 0.4, 124, 320, 'Tilt drawn larger, not to scale', 14),
      );
    },
    'moon-phases',
  ],
  [
    'Twice a year',
    12.5,
    'The tilt keeps its direction all year. About every six months, the line where the Moon crosses our level points at the Sun. Then eclipses can happen.',
    (s) => {
      const t = (Math.PI / 2) * (1 + grow(s, 0.3, 3.4)) + Math.PI * grow(s, 5.8, 10.2);
      const at: Point = [180 + 118 * Math.cos(t), 165 - 118 * Math.sin(t)];
      const near = (s > 3.3 && s < 5.9) || s > 10;
      const pair = (x: number, y: number, o = 1, on = false) =>
        `<g opacity="${o}"><path d="M${n(x - 28)} ${n(y)}a28 28 0 0 1 56 0" fill="#f7a8c8" fill-opacity=".45" stroke="#d9578f" stroke-width="2"/><path d="M${n(x - 28)} ${n(y)}a28 28 0 0 0 56 0" fill="#d5c4fb" fill-opacity=".6" stroke="#8d76c4" stroke-width="2"/><path d="M${n(x - 36)} ${n(y)}h72" stroke="${on ? '#d9578f' : '#8d76c4'}" stroke-width="${on ? 4 : 2}" stroke-linecap="round"/><circle cx="${n(x)}" cy="${n(y)}" r="11" fill="#8fb8f0"/></g>`;
      return J(
        `<circle cx="180" cy="165" r="118" fill="none" stroke="var(--line)" stroke-width="1.6" stroke-dasharray="3 6"/>`,
        glow(180, 165, 24),
        shape('M12 30a10 10 0 0 1 20 0Z', '#f7a8c8', { line: '#d9578f', w: 1.5 }) + left(38, 31, 'Moon above', 14),
        shape('M12 46a10 10 0 0 0 20 0Z', '#d5c4fb', { line: '#8d76c4', w: 1.5 }) + left(38, 57, 'Moon below', 14),
        [0, 1, 2, 3].map((i) => pair(180 + 118 * Math.cos((i * Math.PI) / 2), 165 - 118 * Math.sin((i * Math.PI) / 2), 0.3)),
        near &&
          shape(`M${at[0] > 180 ? 210 : 150} 165H${n(at[0] + (at[0] > 180 ? -44 : 44))}`, 'none', { line: '#d9578f', w: 3, more: 'stroke-dasharray="2 7"' }),
        pair(at[0], at[1], 1, near),
        near ? fade(s, 0, 180, 338, 'Lined up: eclipses can happen', 17, 'fill:var(--hotink)') : fade(s, 0, 180, 338, 'Not lined up: no eclipse', 17),
      );
    },
  ],
  [
    'Recap',
    9,
    'A lunar eclipse is safe to watch. Never look at the Sun without proper eclipse glasses. Sunglasses are not enough.',
    recap([
      ['Solar eclipse', 'Moon in the middle'],
      ['Lunar eclipse', 'Earth in the middle'],
      ['Total solar', 'seen from a narrow strip'],
      ['Total lunar', 'seen by the night side'],
      ['Not monthly', 'the path is tilted'],
    ]),
  ],
];

export const page: Page = {
  story: { title: 'Eclipses', summary: 'Three things in one line', scenes: SCENES, more: [['#moon-phases', 'Phases of the Moon']] },
  words: {
    'eclipses-umbra': ['Full shadow', 'Also called the umbra. Around it is a wider, paler shadow, the penumbra, where the Moon covers only part of the Sun.'],
    'eclipses-tilt': ['5 degrees', 'It sounds small. But the Moon is so far away that it can pass almost three Earth widths above or below the line.'],
  },
  questions: [
    [
      'There is a new moon every month. Why is there no solar eclipse every month?',
      [
        'The Moon’s path is tilted by about 5 degrees to Earth’s path round the Sun.',
        'At most new moons, its shadow passes above or below Earth.',
        'An eclipse needs a new or full moon while the Moon is also crossing Earth’s level.',
        'That is possible in two short seasons, about six months apart.',
      ],
    ],
    [
      'Why do far more people see a given lunar eclipse than a given total solar eclipse?',
      [
        'Earth’s shadow is bigger than the Moon, and everyone on the night side sees the same Moon.',
        'The Moon’s full shadow on Earth is usually less than 300 km wide.',
        'So a total solar eclipse is seen only along a narrow track.',
      ],
    ],
    [
      'In some solar eclipses a bright ring stays around the Moon. Why?',
      [
        'The Moon’s distance from Earth changes a little.',
        'When it is farther away, it looks smaller than the Sun and cannot cover it.',
        'This is called an annular eclipse. Annulus means ring.',
      ],
    ],
  ],
};
