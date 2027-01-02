import { term } from '../../content/terms';
import { clamp, recap, seg, tag, type Point, type Scene } from '../../draw';
import { bar, dot, fade, grow, head, J, range } from '../../stories/kit';
import { shape } from '../../stories/shapes';
import type { Page } from '..';

const PINK = '#d9578f';
const LINE = '#8d76c4';
const n = (v: number) => v.toFixed(1);
const arrow = (a: Point, b: Point, color = PINK, w = 4) => shape(`M${a.map(n)}L${b.map(n)}`, 'none', { line: color, w }) + head(a, b, color, 12);

/** A piece of ground from above, with a fault down the middle. `bend` is how far the far edges have moved, `slip` is how far the fault itself has moved. */
const ground = (bend: number, slip: number, broken = false) => {
  const move = (x: number) => {
    const d = Math.abs(x - 180);
    const near = 1 - Math.exp(-d / 55);
    return (x < 180 ? -1 : 1) * (slip + (bend - slip) * near);
  };
  const edge = (from: number, to: number, y: number) =>
    range(25)
      .map((i) => from + ((to - from) * i) / 24)
      .map((x) => `${n(x)} ${n(y + move(x))}`);
  const half = (a: number, b: number, c: string) => shape(`M${edge(a, b, 54).join('L')}L${edge(b, a, 306).join('L')}Z`, c);
  const row = (y: number, color: string, w: number) =>
    J(shape(`M${edge(24, 179.5, y).join('L')}`, 'none', { line: color, w }), shape(`M${edge(180.5, 336, y).join('L')}`, 'none', { line: color, w }));
  return J(
    half(24, 179.9, 'mint'),
    half(180.1, 336, 'butter'),
    [92, 136, 224, 268].map((y) => row(y, '#fff', 2)),
    row(180, LINE, 6),
    range(12).map((i) => {
      const x = 37 + i * 26;
      return dot(x, 180 + move(x), 6, LINE);
    }),
    shape(`M180 ${n(54 - Math.abs(slip))}V${n(306 + Math.abs(slip))}`, 'none', { line: broken ? PINK : '#4b2340', w: broken ? 5 : 3 }),
  );
};
const house = (x: number, y: number, c = 'peach', z = 1) =>
  `<g transform="translate(${n(x)} ${n(y)}) scale(${z})">${shape('M-16 0V-20H16V0Z', c)}${shape('M-21 -19L0 -37L21 -19Z', PINK)}${shape('M-5 0V-11H5V0Z', 'card')}</g>`;

const SCENES: Scene[] = [
  [
    'Moving plates',
    10,
    `Earth’s hard outer shell is broken into huge ${term('earthquakes-plate', 'plates')}. India’s plate pushes north under Asia, and lifts the Himalaya.`,
    (s) => {
      const k = grow(s, 0.3, 8);
      const d = 34 * k;
      const up = 1 + 0.45 * k;
      const top = (v: number) => n(170 - v * up);
      return J(
        shape('M0 236H360V360H0Z', '#f4b48f'),
        shape(`M160 176L${n(184 + d * 0.2)} ${top(34)}L204 ${top(20)}L224 ${top(62)}L244 ${top(34)}L262 ${top(50)}L288 ${top(12)}L360 158V250H200Z`, 'mint'),
        shape(`M224 ${top(62)}L214 ${top(41)}L223 ${top(46)}L229 ${top(41)}L234 ${top(48)}Z`, '#fff'),
        shape(`M0 176H${n(150 + d * 0.3)}Q180 180 ${n(226 + d)} ${n(262 + d * 0.5)}L${n(200 + d)} ${n(292 + d * 0.5)}Q160 240 130 236H0Z`, LINE),
        // Marks on the plate, so that we see it move.
        [-34, 16, 66].map((x) => shape(`M${n(x + d)} 186V226`, 'none', { line: '#fff', w: 3, o: 0.6 })),
        s > 0.6 && arrow([40, 148], [40 + 62 * grow(s, 0.6, 1.6), 148]),
        fade(s, 1.4, 133, 153, 'north', 15),
        fade(s, 1.8, 92, 286, 'hot, solid rock', 15),
        fade(s, 1, 62, 124, 'India', 18),
        fade(s, 1, 322, 142, 'Asia', 18),
        fade(s, 2.6, 232, 52, 'Himalaya', 17),
        fade(s, 4.4, 180, 342, 'about 5 cm a year', 17),
      );
    },
  ],
  [
    'Stuck',
    11,
    `The two sides of a ${term('earthquakes-fault', 'fault')} are being pushed past each other. But rough rock holds them. So for years the rock bends, and the fence bends too.`,
    (s) => {
      const k = seg(s, 0.6, 8);
      return J(
        ground(22 * k, 0),
        arrow([52, 262 - 22 * k], [52, 214 - 22 * k]),
        arrow([308, 98 + 22 * k], [308, 146 + 22 * k]),
        fade(s, 0, 180, 28, 'Seen from above', 15),
        fade(s, 2.2, 180, 350, `Stuck here for ${Math.max(10, Math.round(k * 10) * 15)} years`, 16),
      );
    },
  ],
  [
    'The slip',
    8.5,
    'Then the rock cannot bend any more. It breaks loose, and both sides spring back in seconds. That sudden slip is the earthquake.',
    (s) => {
      const t = s - 2.2;
      const bend = 22 + 4 * seg(s, 0.2, 2.2);
      const snap = t < 0 ? 0 : 1 - Math.exp(-t * 3.2) * Math.cos(t * 13);
      return J(
        ground(bend, bend * snap, t > 0),
        t > 0 &&
          t < 3.4 &&
          range(3).map((i) => {
            const q = t * 105 - i * 40;
            return (
              q > 4 && q < 160 && `<circle cx="180" cy="180" r="${n(q)}" fill="none" stroke="${PINK}" stroke-width="3" opacity="${n(clamp(1 - q / 170))}"/>`
            );
          }),
        t < 0 ? fade(s, 0.3, 180, 18, 'Bent as far as it can go', 15) : fade(s, 2.6, 180, 18, 'The fence is now in two parts', 15),
      );
    },
  ],
  [
    'Two kinds of waves',
    13,
    `Waves run out through the rock. ${term('earthquakes-p', 'P waves')} are fast, and squeeze. S waves are slower, shake from side to side, and do more damage.`,
    (s) => {
      const t = (s - 0.4) % 6.2;
      const hump = (x: number, v: number) => {
        const d = (x - (v * t - 20)) / 26;
        return Math.exp(-d * d);
      };
      const grid = (top: number, v: number, side: boolean) =>
        range(5).map((j) =>
          range(23).map((i) => {
            const x = 26 + i * 14;
            const h = hump(x, v) * Math.sin((x - v * t) / 9);
            return dot(x + (side ? 0 : h * 9), top + j * 15 + (side ? h * 20 : 0), 4, hump(x, v) > 0.25 ? PINK : '#a78be0');
          }),
        );
      return J(
        fade(s, 0, 100, 40, 'P wave: squeeze', 17),
        grid(66, 104, false).flat(),
        fade(s, 0, 108, 196, 'S wave: side to side', 17),
        grid(238, 60, true).flat(),
        arrow([290, 35], [334, 35], LINE, 3),
        arrow([290, 191], [334, 191], LINE, 3),
        fade(s, 2, 256, 40, '6 km/s', 15),
        fade(s, 2, 252, 196, '3.5 km/s', 15),
        fade(s, 3.6, 180, 346, 'Typical speeds in hard rock', 15),
      );
    },
  ],
  [
    'A few seconds of warning',
    12,
    'A detector feels the weaker P wave first. Its radio warning is faster than any wave in rock. So a distant town gets some seconds.',
    (s) => {
      // 1.2 points are 1 km, and 1 second of film is 8 real seconds.
      const from: Point = [62, 272];
      const near: Point = [104, 244];
      const town: Point = [262, 134];
      const real = Math.min(72, Math.max(0, s - 0.5) * 8);
      const p = real * 6 * 1.2;
      const q = real * 3.5 * 1.2;
      const gone = Math.hypot(town[0] - from[0], town[1] - from[1]);
      const warn = Math.hypot(near[0] - from[0], near[1] - from[1]) / 1.2 / 6 + 5;
      const sent = clamp((real - warn) / 4);
      const hit = q > gone;
      const shake = hit ? Math.sin(s * 45) * 4 * Math.exp(-(q - gone) / 90) : 0;
      return J(
        shape('M24 8H336A16 16 0 0 1 352 24V336A16 16 0 0 1 336 352H24A16 16 0 0 1 8 336V24A16 16 0 0 1 24 8Z', '#e4f4ea'),
        `<clipPath id="eq-map"><rect x="8" y="8" width="344" height="344" rx="16"/></clipPath><g clip-path="url(#eq-map)">${J(
          q > 1 && `<circle cx="${from[0]}" cy="${from[1]}" r="${n(q)}" fill="#f7a8c8" opacity=".28"/>`,
          p > 1 && p < 560 && `<circle cx="${from[0]}" cy="${from[1]}" r="${n(p)}" fill="none" stroke="${LINE}" stroke-width="3"/>`,
          q > 1 && `<circle cx="${from[0]}" cy="${from[1]}" r="${n(q)}" fill="none" stroke="${PINK}" stroke-width="5"/>`,
        )}</g>`,
        shape(`M${from[0] - 9} ${from[1] - 9}l18 18m0 -18l-18 18`, 'none', { line: '#a83a74', w: 4 }),
        shape(`M${near[0]} ${near[1] - 11}l11 19h-22z`, LINE),
        sent > 0 &&
          shape(`M${near.map(n)}L${n(near[0] + (town[0] - 22 - near[0]) * sent)} ${n(near[1] + (town[1] + 8 - near[1]) * sent)}`, 'none', {
            line: '#e0a92e',
            w: 3,
            more: 'stroke-dasharray="3 7"',
          }),
        house(town[0] - 20 + shake, town[1], 'peach', 0.9),
        house(town[0] + 20 + shake, town[1] + 4, 'butter', 0.9),
        fade(s, 0.8, 68, 308, 'Slip', 15),
        fade(s, 0.8, 152, 262, 'Detector', 15),
        sent >= 1 && !hit && tag(s, 0.5 + (warn + 4) / 8, 262, 66, 'Warning arrives', 15),
        hit && tag(s, 0.5 + gone / 1.2 / 3.5 / 8, 262, 66, 'Strong shaking', 15),
        bar(226, 303, 104, 32, 'card'),
        bar(16, 24, 100, 32, 'card'),
        fade(s, 0.8, 268, 325, 'P', 17, `fill:${LINE}`),
        fade(s, 0.5, 66, 46, `${Math.round(real)} seconds`, 16),
        fade(s, 0.8, 313, 325, 'S', 17, 'fill:var(--hotink)'),
        shape('M238 319h16', 'none', { line: LINE, w: 3 }),
        shape('M286 319h16', 'none', { line: PINK, w: 5 }),
      );
    },
  ],
  [
    'Magnitude',
    10,
    `${term('earthquakes-mag', 'Magnitude')} says how much energy came out. One step up means about 32 times more energy. Two steps mean about 1,000 times more.`,
    (s) => {
      // The area of each circle is the energy.
      const r = 4.6;
      const six = r * Math.sqrt(31.6) * grow(s, 2.4, 3.8);
      const seven = r * Math.sqrt(1000) * grow(s, 5, 7.6);
      return J(
        seven > 1 && shape(`M${n(180 - seven)} 180a${n(seven)} ${n(seven)} 0 0 1 ${n(2 * seven)} 0a${n(seven)} ${n(seven)} 0 0 1 ${n(-2 * seven)} 0Z`, 'lav'),
        six > 1 && dot(104, 176, six, 'var(--peach)'),
        dot(104, 104, r * grow(s, 0.2, 0.7), PINK),
        fade(s, 0.5, 192, 109, 'Magnitude 5', 17),
        fade(s, 3.2, 200, 172, 'Magnitude 6', 17),
        fade(s, 3.6, 200, 195, '32 times more', 15),
        fade(s, 7, 180, 256, 'Magnitude 7', 19, 'fill:var(--hotink)'),
        fade(s, 7.4, 180, 281, '1,000 times more', 15),
      );
    },
    'exponential',
  ],
  [
    'Recap',
    9,
    'If the ground shakes and you are inside, get down, take cover under a strong table, and hold on. Stay away from glass.',
    recap([
      ['Plates', 'move a few cm a year'],
      ['A stuck fault', 'rock bends for years'],
      ['The slip', 'seconds, then waves'],
      ['P, then S', 'fast first, strong second'],
      ['One magnitude', '32 times the energy'],
      ['Exact date', 'nobody can predict it'],
    ]),
  ],
];

export const page: Page = {
  story: { title: 'Earthquakes', summary: 'Plates that stick, then slip', scenes: SCENES, more: [['#exponential', 'Exponential growth']] },
  words: {
    'earthquakes-plate': [
      'Plates',
      'Large slabs of rock, often about 100 km thick, that carry the land and the sea floor. The hot rock below is solid too, but it creeps very slowly. Most earthquakes happen where two plates meet.',
    ],
    'earthquakes-fault': ['Fault', 'A crack in the rock where the two sides can move past each other.'],
    'earthquakes-p': [
      'P and S waves',
      'P is for primary, because it arrives first. S is for secondary. S waves cannot travel through liquid, which is how we know Earth’s outer core is liquid. Slower waves along the surface come last, and can shake the most.',
    ],
    'earthquakes-mag': [
      'Magnitude',
      'One number for the whole earthquake. Intensity is different: it says how strong the shaking was at one place, so it changes from town to town.',
    ],
  },
  questions: [
    [
      'What is the difference between magnitude and intensity?',
      [
        'Magnitude is the size of the earthquake itself. There is one number for the whole event.',
        'Intensity is how strong the shaking is at one place.',
        'It is lower far away, and higher on soft ground.',
        'A smaller earthquake that is shallow and close can do more harm than a bigger one far away.',
      ],
    ],
    [
      'How can one station tell how far away an earthquake was?',
      [
        'P waves arrive before S waves.',
        'The farther away it was, the longer the gap between them.',
        'One station gives a distance. Three stations give the place.',
      ],
    ],
    [
      'Can scientists predict earthquakes?',
      [
        'No. Nobody can tell the day, place and size in advance.',
        'They can say how likely strong shaking is over the next decades, and rules for buildings use this.',
        'Early warning is different: the earthquake has already started, and the signal wins some seconds.',
      ],
    ],
  ],
};
