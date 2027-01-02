import { term } from '../../content/terms';
import { clamp, recap, seg, type Point, type Scene } from '../../draw';
import { bar, dot, fade, grow, head, J, range } from '../../stories/kit';
import { during, shape } from '../../stories/shapes';
import type { Page } from '..';

const SEA = '#a9cdf7';
const DEEP = '#7fb2f0';
const LAND = '#b9dfc4';
const WET = '#4a86e8';
const n = (v: number) => v.toFixed(1);

/** Longitude and latitude to a point on the picture. */
const map = (lon: number, lat: number): Point => [(lon - 68.2) * 15.6, (27.4 - lat) * 15.6];
const COAST = [
  [66, 25.3],
  [67.2, 24.3],
  [68.4, 23.5],
  [70.3, 22.9],
  [69, 22.3],
  [70.3, 20.9],
  [71.6, 20.9],
  [72.3, 21.8],
  [72.7, 21],
  [72.8, 19],
  [73.3, 17],
  [74, 15],
  [74.8, 13],
  [75.7, 11.4],
  [76.3, 9.9],
  [77, 8.4],
  [77.6, 8.1],
  [78.2, 8.9],
  [79, 9.4],
  [79.2, 10.2],
  [79.85, 10.3],
  [79.8, 11.8],
  [80.3, 13.2],
  [80.05, 15],
  [80.9, 15.9],
  [82.3, 16.7],
  [83.6, 18],
  [85.3, 19.7],
  [86.9, 20.7],
  [87.2, 21.5],
  [88.4, 21.7],
  [90, 22],
  [91.3, 22.9],
  [92, 21.2],
  [93.5, 19.5],
  [95, 16],
];
/** The coast of South Asia. The land runs off the top of the picture. */
const coast = () => {
  const p = COAST.map(([a, b]) => map(a, b).map(n).join(' '));
  return J(
    shape('M0 0H360V360H0Z', SEA),
    shape(`M${p.join('L')}L400 200V-10H-40V40Z`, LAND, { line: LAND, w: 3 }),
    shape(
      `M${map(79.9, 9.6).map(n)}Q${map(81.3, 8.6).map(n)} ${map(81.8, 7).map(n)}Q${map(81.2, 5.9).map(n)} ${map(80.3, 6).map(n)}Q${map(79.5, 7.4).map(n)} ${map(79.9, 9.6).map(n)}Z`,
      LAND,
    ),
  );
};
/** A drop or small cloud on the map. */
const cloud = (x: number, y: number, z = 1, c = '#fff', o = 1) =>
  `<g transform="translate(${n(x)} ${n(y)}) scale(${z})" opacity="${n(o)}">${shape('M-26 10a12 12 0 0 1 2 -24a16 16 0 0 1 29 -6a13 13 0 0 1 19 11a10 10 0 0 1 0 19Z', c)}</g>`;
const drops = (x: number, y: number, w: number, h: number, s: number, count: number, slant = 0) =>
  range(count).map((i) => {
    const k = (s * 1.3 + i * 0.37) % 1;
    const u = x + ((i * 0.618) % 1) * w - slant * k;
    return shape(`M${n(u)} ${n(y + k * h)}l${n(-slant * 0.12)} 9`, 'none', { line: WET, w: 2.5, o: 0.85 * (1 - k * 0.5) });
  });
/** Moving dashes along a path: the wind. */
const wind = (d: string, s: number, color = '#fff', w = 4) => {
  const [, , a, b, c, e] = d.match(/\d+/g)!.map(Number);
  const long = Math.hypot(c - a, e - b);
  const tip: Point = [c + ((c - a) / long) * 10, e + ((e - b) / long) * 10];
  return shape(d, 'none', { line: color, w, more: `stroke-dasharray="14 12" stroke-dashoffset="${n(-s * 34)}"` }) + head([a, b], tip, color, 15);
};
const sun = (x: number, y: number, r: number) => dot(x, y, r + 8, '#f5c95e', 0.3) + dot(x, y, r, '#f5c95e');
const thermometer = (x: number, y: number, k: number, c: string) =>
  J(
    shape(`M${x} ${y}V${y + 74}`, 'none', { line: 'card', w: 16 }),
    dot(x, y + 82, 14, 'var(--card)'),
    dot(x, y + 82, 9, c),
    shape(`M${x} ${y + 80}V${n(y + 76 - 70 * k)}`, 'none', { line: c, w: 7 }),
  );

// The cut through the Western Ghats: sea, a narrow coast, steep hills, then the high, dry land behind them.
const HILLS = 'M96 290L128 280Q156 262 172 196Q184 158 200 172Q216 200 250 214Q300 226 360 228V360H96Z';
const ghats = () => J(shape('M0 290H130V360H0Z', DEEP), shape(HILLS, LAND));
const over = (k: number): Point => {
  const path: Point[] = [
    [10, 244],
    [70, 242],
    [120, 226],
    [152, 170],
    [184, 122],
    [222, 142],
    [270, 180],
    [350, 192],
  ];
  const t = clamp(k) * (path.length - 1);
  const i = Math.min(path.length - 2, Math.floor(t));
  const q = t - i;
  // A smooth curve through the points.
  const p = (j: number) => path[Math.max(0, Math.min(path.length - 1, j))];
  return [0, 1].map(
    (d) =>
      0.5 *
      (2 * p(i)[d] +
        (p(i + 1)[d] - p(i - 1)[d]) * q +
        (2 * p(i - 1)[d] - 5 * p(i)[d] + 4 * p(i + 1)[d] - p(i + 2)[d]) * q * q +
        (3 * p(i)[d] - p(i - 1)[d] - 3 * p(i + 1)[d] + p(i + 2)[d]) * q * q * q),
  ) as Point;
};
/** Parcels of air that climb the hills. They lose their water on the way up. */
const parcels = (s: number, start = 0.3) =>
  range(9).map((i) => {
    const t = s - start - i * 0.55;
    const k = (t / 4.95) % 1;
    if (t < 0) return '';
    const [x, y] = over(k);
    const wet = 1 - clamp((k - 0.34) / 0.3);
    return J(dot(x, y, 8, '#fff', 0.9), wet > 0.08 && dot(x, y, 2 + 4 * wet, WET));
  });

const SCENES: Scene[] = [
  [
    'Rain with a date',
    11,
    'Around the start of June, wet wind from the south-west reaches Kerala, then spreads north. It brings India most of its rain.',
    (s) => {
      const k = seg(s, 1.4, 8.4);
      const spot = (lon: number, lat: number, a: number, z = 1) => {
        const [x, y] = map(lon, lat);
        const o = clamp((k - a) / 0.1);
        return o > 0 && J(drops(x - 16 * z, y + 8, 32 * z, 24, s, 5), cloud(x, y, 0.72 * z, '#fff', o));
      };
      return J(
        coast(),
        wind('M4 330Q70 316 116 262', s),
        wind('M4 262Q56 246 84 192', s),
        wind('M4 190Q40 168 66 126', s),
        wind('M170 350Q250 300 262 196', s),
        spot(76.9, 11, 0.02),
        spot(75.2, 15.2, 0.2),
        spot(74.6, 19.2, 0.38),
        spot(84.5, 21.6, 0.5),
        spot(79, 20.5, 0.6),
        spot(74, 24.6, 0.9),
        spot(80.3, 25.3, 0.78),
        fade(s, 0.6, 54, 347, 'Arabian Sea', 15),
        fade(s, 0.6, 292, 338, 'Bay of Bengal', 15),
      );
    },
  ],
  [
    'Land heats faster',
    11,
    'The same Sun shines on both, but land gets hot much faster. Water needs more heat to warm up, and the sea mixes it deep down.',
    (s) => {
      const k = seg(s, 0.6, 7.6);
      return J(
        sun(180, 52, 26),
        [
          [150, 82, 84, 196],
          [210, 82, 276, 196],
        ].map(([a, b, c, d]) =>
          J(
            shape(`M${a} ${b}L${c} ${d}`, 'none', { line: '#e0a92e', w: 3.5, more: `stroke-dasharray="10 9" stroke-dashoffset="${n(-s * 26)}"` }),
            head([a, b], [c, d + 6], '#e0a92e', 14),
          ),
        ),
        shape('M0 216H180V360H0Z', DEEP),
        shape('M180 216L196 208H360V360H180Z', LAND),
        // Heat in the sea goes deep and thin. Heat in the land stays in a thin, hot layer.
        shape(`M0 216H180V${n(216 + 92 * k)}H0Z`, '#f7a8c8', { o: 0.45 }),
        shape(`M188 212L196 208H360V${n(212 + 20 * k)}H184Z`, '#e5484d', { o: 0.25 + 0.5 * k }),
        thermometer(38, 96, 0.3 + 0.1 * k, WET),
        thermometer(322, 88, 0.3 + 0.62 * k, '#e5484d'),
        fade(s, 0.4, 90, 342, 'Sea', 18),
        fade(s, 0.4, 272, 342, 'Land', 18),
        fade(s, 5.6, 90, 266, 'a little warmer', 15),
        fade(s, 5.6, 272, 266, 'hot', 17, 'fill:var(--hotink)'),
      );
    },
  ],
  [
    'Wind towards the land',
    12,
    `Hot air over the land expands and rises. So the ${term('monsoon-pressure', 'air pressure')} near the ground gets low. Cooler, wet air from the sea flows in below.`,
    (s) => {
      const loop = (k: number): Point => {
        // Along the ground to the land, up, back high above, and down over the sea.
        const [l, r, t, b] = [62, 292, 78, 240];
        const long = [r - l, b - t, r - l, b - t];
        let d = (k % 1) * (long[0] * 2 + long[1] * 2);
        if (d < long[0]) return [l + d, b];
        d -= long[0];
        if (d < long[1]) return [r, b - d];
        d -= long[1];
        if (d < long[2]) return [r - d, t];
        return [l, t + d - long[2]];
      };
      return J(
        shape('M0 272H180V360H0Z', DEEP),
        shape('M180 272L196 264H360V360H180Z', LAND),
        shape('M200 264H360V276H192Z', '#e5484d', { o: 0.5 }),
        shape('M62 78H292V240H62Z', 'none', { line: 'line', w: 1.6, more: 'stroke-dasharray="3 7"' }),
        range(20).map((i) => {
          const k = i / 20 + s * 0.055 + 0.02;
          const [x, y] = loop(k);
          const over = x > 230;
          return dot(x, y, 8, y > 230 && !over ? WET : over && y > 90 ? '#f08c3a' : '#cbb8f5', clamp(s / 0.6));
        }),
        fade(s, 1.4, 180, 222, 'wet sea wind', 17),
        fade(s, 3.4, 236, 160, 'hot air up', 16),
        fade(s, 5.4, 278, 306, 'Low pressure', 17, 'fill:var(--hotink)'),
        fade(s, 5.4, 88, 306, 'Higher pressure', 17),
        fade(s, 7, 180, 58, 'back to the sea, high up', 15),
      );
    },
    'seasons',
  ],
  [
    'Up the Western Ghats',
    12,
    `Near the west coast, hills called the Western Ghats block the wind. Air that climbs gets cooler. Its ${term('monsoon-vapour', 'water vapour')} turns to cloud and rain.`,
    (s) =>
      J(
        s > 3.4 && drops(104, 122, 76, 140, s, 18, -8),
        ghats(),
        parcels(s),
        s > 2.6 && J(cloud(150, 96, 1.5 * grow(s, 2.6, 4.2), '#b7a5dd'), cloud(186, 84, 1.3 * grow(s, 3, 4.6), '#cdbfee')),
        fade(s, 0.5, 56, 218, 'wet wind', 16),
        fade(s, 4.4, 166, 42, 'cooler air, cloud, rain', 17),
        fade(s, 1, 50, 338, 'Arabian Sea', 15),
        fade(s, 1, 232, 318, 'Western Ghats', 17),
      ),
  ],
  [
    'Behind the hills',
    11,
    'Air that comes down the other side has lost much of its water. So Mumbai, on the coast, gets about three times as much rain as Pune.',
    (s) => {
      const gauge = (x: number, y: number, k: number, name: string, a: number) =>
        J(
          bar(x - 17, y - 92, 34, 92, 'card'),
          shape(`M${x - 13} ${y - 4}V${n(y - 4 - 82 * k * grow(s, a, a + 3.6))}H${x + 13}V${y - 4}Z`, WET, { o: 0.8 }),
          fade(s, a, x, y + 22, name, 17),
        );
      return J(
        drops(104, 118, 76, 140, s, 18, -8),
        ghats(),
        parcels(s, -6),
        cloud(150, 92, 1.5, '#b7a5dd'),
        cloud(186, 80, 1.3, '#cdbfee'),
        shape('M60 180L112 284M302 150V222', 'none', { line: 'line', w: 1.6 }),
        dot(112, 285, 6, '#a83a74') + dot(302, 223, 6, '#a83a74'),
        gauge(60, 176, 0.96, '', 0.8),
        gauge(302, 146, 0.32, '', 0.8),
        fade(s, 0.4, 60, 72, 'Mumbai', 17),
        fade(s, 0.4, 302, 42, 'Pune', 17),
        fade(s, 5, 262, 290, 'The dry side', 18),
      );
    },
  ],
  [
    'The wind turns round',
    13,
    'From October, the land is cooler than the sea, and the wind turns. Over the Bay of Bengal it picks up water. Tamil Nadu gets its main rain.',
    (s) => {
      const [x, y] = map(79.2, 11.9);
      const wet = clamp((s - 4.6) / 1);
      return J(
        coast(),
        wind('M160 40Q128 96 100 150', s),
        wind('M232 28Q190 92 158 138', s),
        s > 1.4 && during(s, 1.4, 99, J(wind('M352 84Q292 170 212 226', s, WET), wind('M352 160Q300 218 220 262', s, WET))),
        s > 4.6 && J(drops(x - 24, y + 10, 46, 34, s, 9), cloud(x, y, 1.05, '#fff', wet)),
        fade(s, 0.5, 142, 24, 'dry wind', 16),
        fade(s, 2.6, 300, 268, 'picks up water', 16),
        fade(s, 5.4, 62, 262, 'Tamil Nadu', 17, 'fill:var(--hotink)'),
        fade(s, 6.4, 62, 286, 'October to', 15),
        fade(s, 6.4, 62, 306, 'December', 15),
      );
    },
  ],
  [
    'Recap',
    9,
    'Hear “monsoon” and think of a wind, not only of rain. It is a wind that changes direction with the season.',
    recap([
      ['The driver', 'land heats faster than sea'],
      ['June to Sept', 'wet south-west wind'],
      ['Western Ghats', 'air climbs, rain falls'],
      ['Behind them', 'much drier land'],
      ['Oct to Dec', 'north-east, Tamil Nadu'],
    ]),
  ],
];

export const page: Page = {
  story: { title: 'The monsoon', summary: 'Hot land, wet wind', scenes: SCENES, more: [['#seasons', 'Why we have seasons']] },
  words: {
    'monsoon-pressure': [
      'Air pressure',
      'The weight of the air above you. Near the ground, air moves from high pressure to low pressure. That moving air is wind.',
    ],
    'monsoon-vapour': [
      'Water vapour',
      'Water as an invisible gas in the air. Warm air can hold more of it. When air cools, part of it turns into tiny drops: a cloud.',
    ],
  },
  questions: [
    [
      'Why does the summer wind come from the south-west, and not straight from the south?',
      [
        'The wind starts south of the equator and moves north towards the low pressure.',
        'Earth spins, and this bends moving air to the right in the northern half.',
        'So the wind turns and arrives from the south-west.',
      ],
    ],
    [
      'Why is Chennai fairly dry in July, when Mumbai is flooded?',
      [
        'In July the wet wind comes from the south-west.',
        'It drops much of its rain on the Western Ghats, and Chennai is behind them.',
        'Chennai’s rain comes from October to December, when the wind arrives over the Bay of Bengal.',
      ],
    ],
    [
      'Is hot land the whole explanation?',
      [
        'No. It is the main idea, but there is more.',
        'The belt of tropical rain moves north in summer and comes over India.',
        'The Himalaya and the high land of Tibet help, by keeping cold, dry air out and by changing winds high up.',
        'Sea temperatures far away, such as El Niño in the Pacific, can make a year drier.',
      ],
    ],
  ],
};
