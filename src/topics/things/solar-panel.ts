import { term } from '../../content/terms';
import { clamp, mix, recap, txt, type Point, type Scene } from '../../draw';
import { dot, fade, grow, head, J, range } from '../../stories/kit';
import { during, shape } from '../../stories/shapes';
import type { Page } from '..';

const PINK = '#d9578f';
const LINE = '#8d76c4';
const SUN = '#f5c95e';
const RAY = '#e0a92e';
const ELECTRON = '#4a86e8';
const CELL = '#3f5fa8';
const TOP = '#b9d6ff';
const BASE = '#ffd9bf';
const WIRE = '#5c5578';
const n = (v: number) => v.toFixed(1);
const along = (points: Point[], k: number): Point => {
  const sizes = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]));
  let rest = clamp(k) * sizes.reduce((a, b) => a + b, 0);
  for (let i = 0; i < sizes.length; i++) {
    if (rest <= sizes[i]) return [mix(points[i][0], points[i + 1][0], rest / sizes[i]), mix(points[i][1], points[i + 1][1], rest / sizes[i])];
    rest -= sizes[i];
  }
  return points[points.length - 1];
};
const electron = (x: number, y: number, r = 9, o = 1) =>
  `<g opacity="${n(o)}">${dot(x, y, r, ELECTRON)}${shape(`M${n(x - r * 0.45)} ${n(y)}h${n(r * 0.9)}`, 'none', { line: '#fff', w: 2.2 })}</g>`;
/** A hole: the empty place an electron leaves behind. */
const hole = (x: number, y: number, r = 9, o = 1) =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="#fff" stroke="${PINK}" stroke-width="3" opacity="${n(o)}"/>`;
/** A small packet of light, flying from `a` to `b`. */
const photon = (a: Point, b: Point, k: number, s: number) => {
  if (k <= 0 || k >= 1) return '';
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ux, uy] = [(b[0] - a[0]) / long, (b[1] - a[1]) / long];
  const end = k * long;
  if (end < 18) return '';
  const points = range(25).map((i): Point => {
    const d = Math.max(0, end - 46 + (i / 24) * 46);
    const side = Math.sin(d / 3 - s * 4) * 6 * Math.sin((i / 24) * Math.PI);
    return [a[0] + ux * d - uy * side, a[1] + uy * d + ux * side];
  });
  return shape(`M${points.map((p) => p.map(n)).join('L')}`, 'none', { line: RAY, w: 4 }) + head(a, [a[0] + ux * (end + 6), a[1] + uy * (end + 6)], RAY, 12);
};
const sun = (x: number, y: number, r: number) => dot(x, y, r + 9, SUN, 0.3) + dot(x, y, r, SUN);
/** A piece of silicon: a thin top of one kind, and a thick base of the other kind. */
const silicon = (x = 20, w = 320, y = 80, mid = 158, end = 288) =>
  J(
    shape(`M${x} ${y}h${w}v${mid - y}h-${w}z`, TOP),
    shape(`M${x} ${mid}h${w}v${end - mid}h-${w}z`, BASE),
    shape(`M${x} ${mid}h${w}`, 'none', { line: LINE, w: 1.6, more: 'stroke-dasharray="5 6"' }),
  );
const sign = (x: number, y: number, plus: boolean, o = 1) =>
  shape(`M${x - 6} ${y}h12${plus ? `M${x} ${y - 6}v12` : ''}`, 'none', { line: plus ? '#a83a74' : '#2f62bd', w: 3, o });
/** The border: fixed plus charges above, fixed minus charges below. */
const border = (o: number, xs = [44, 98, 152, 206, 260, 314], mid = 158) => xs.map((x) => sign(x, mid - 16, true, o) + sign(x, mid + 16, false, o));
const fan = (x: number, y: number, r: number, turn: number, foot = true) =>
  J(
    foot && shape(`M${x} ${y}V${y + r * 1.75}M${x - r * 0.55} ${y + r * 1.75}H${x + r * 0.55}`, 'none', { line: WIRE, w: 6 }),
    `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${LINE}" stroke-width="3"/>`,
    range(3).map(
      (i) =>
        `<g transform="rotate(${n((turn * 180) / Math.PI + i * 120)} ${x} ${y})">${shape(`M${x} ${y}C${x - r * 0.5} ${y - r * 0.4} ${x - r * 0.3} ${y - r * 0.9} ${x + r * 0.1} ${y - r * 0.85}C${x + r * 0.45} ${y - r * 0.7} ${x + r * 0.2} ${y - r * 0.2} ${x} ${y}Z`, '#b9a0e8')}</g>`,
    ),
    dot(x, y, r * 0.16, WIRE),
  );

const SCENES: Scene[] = [
  [
    'No steam, no moving parts',
    9.5,
    'Sunlight falls on Ravi’s roof, and a fan turns inside. Nothing burns or spins in the panel. How does light become an electric current?',
    (s) => {
      const k = grow(s, 1.4, 3);
      const turn = s < 1.4 ? 0 : (s - 1.4) * 5 * clamp((s - 1.4) / 3);
      const down: Point[] = [
        [180, 102],
        [208, 120],
        [208, 300],
        [236, 300],
      ];
      const back: Point[] = [
        [236, 313],
        [188, 313],
        [188, 126],
        [166, 112],
      ];
      return J(
        sun(46, 44, 22),
        shape('M8 340H352', 'none', { line: LINE, w: 3 }),
        shape('M56 190H300V340H56z', '#fff'),
        shape('M34 190L178 96L322 190z', 'peach'),
        // The panel lies on the left side of the roof, cells seen at an angle.
        shape('M62 158L168 88L180 104L74 174z', CELL),
        range(5).map((i) => shape(`M${n(62 + (i + 1) * 17.7)} ${n(158 - (i + 1) * 11.7)}l12 16`, 'none', { line: '#a9c2f2', w: 2 })),
        shape('M68 166L174 96', 'none', { line: '#a9c2f2', w: 2 }),
        range(4).map((i) => {
          const q = (s * 0.75 + i * 0.27) % 1;
          const a: Point = [62 + i * 9, 70 - i * 13];
          return s > 0.2 && photon(a, [84 + i * 24, 142 - i * 16], q, s);
        }),
        [down, back].map((w) => shape(`M${w.map((p) => p.join(' ')).join('L')}`, 'none', { line: WIRE, w: 3.5 })),
        k > 0 && [down, back].flatMap((w) => range(4).map((i) => electron(...along(w, (i / 4 + s * 0.22) % 1), 6, k))),
        fan(250, 248, 36, turn),
        fade(s, 2, 124, 262, 'fan runs', 17),
        fade(s, 5, 124, 288, 'on light', 17, 'fill:var(--hotink)'),
      );
    },
  ],
  [
    'Light frees an electron',
    11,
    `The panel is made of silicon. A packet of light can knock an electron free, and leave a ${term('solar-panel-hole', 'hole')}. Alone, the electron just falls back.`,
    (s) => {
      const round = s < 5.4 ? s : s - 5.4 + 0.3;
      const late = s >= 5.4;
      const home: Point = late ? [226, 210] : [134, 142];
      const path: Point[] = late ? [home, [272, 170], [300, 226], [250, 262], home] : [home, [88, 104], [64, 166], [110, 206], home];
      const k = clamp((round - 1.5) / 2.8);
      const free = round > 1.5 && k < 1;
      const X = [42, 134, 226, 318];
      const Y = [74, 142, 210, 278];
      return J(
        shape('M8 40H352V312H8z', '#e6ecfb'),
        X.map((x) => shape(`M${x} 46V306`, 'none', { line: '#b5c3e6', w: 7 })),
        Y.map((y) => shape(`M12 ${y}H348`, 'none', { line: '#b5c3e6', w: 7 })),
        X.flatMap((x) => Y.map((y) => dot(x, y, 17, '#8fa5d8'))),
        photon([home[0] - 90, 8], home, clamp((round - 0.3) / 1.2), s),
        free && hole(...home, 10),
        free && electron(...along(path, k), 10),
        k >= 1 &&
          round < 5.2 &&
          `<circle cx="${home[0]}" cy="${home[1]}" r="${n(18 + 26 * clamp((round - 4.3) / 0.8))}" fill="none" stroke="#f08c3a" stroke-width="3" opacity="${n(1 - clamp((round - 4.3) / 0.8))}"/>`,
        during(s, 1.8, 4.2, fade(s, 1.8, 180, 338, 'free electron, and its hole', 17)),
        fade(s, 4.5, 180, 338, 'It falls back: no current', 18, 'fill:var(--hotink)'),
      );
    },
  ],
  [
    'Two kinds of silicon',
    11.5,
    `A little phosphorus gives the top spare electrons. Boron gives the base spare holes. At the border they join, leaving fixed charges: a ${term('solar-panel-field', 'built-in field')}.`,
    (s) => {
      const k = (i: number) => grow(s, 2.2 + i * 0.3, 3.8 + i * 0.3);
      const o = grow(s, 4, 6);
      const xs = [44, 98, 152, 206, 260, 314];
      return J(
        silicon(),
        // Away from the border, nothing much changes.
        range(6).map((i) => electron(70 + i * 46 + Math.sin(s * 1.3 + i * 2) * 7, 100 + Math.cos(s * 1.7 + i) * 5, 8)),
        range(6).map((i) => hole(70 + i * 46 + Math.sin(s * 1.1 + i * 2.4) * 7, 246 + (i % 2) * 20 + Math.cos(s * 1.4 + i) * 5, 8)),
        border(o),
        xs.map((x, i) => {
          const q = k(i);
          return q < 1 && hole(x, 176, 8) + electron(x, mix(138, 176, q), 8);
        }),
        s > 6.4 &&
          [71, 179, 287].map(
            (x) =>
              shape(`M${x} 140V${n(140 + 30 * grow(s, 6.4, 7.2))}`, 'none', { line: PINK, w: 4 }) + head([x, 140], [x, 140 + 40 * grow(s, 6.4, 7.2)], PINK, 13),
          ),
        txt(180, 30, 'Not to scale: the real top is far thinner', 14.5),
        fade(s, 0.2, 180, 62, 'top: spare electrons', 17, 'fill:#2f62bd'),
        fade(s, 0.9, 180, 312, 'base: spare holes', 17, 'fill:var(--hotink)'),
        fade(s, 6.8, 180, 342, 'A field across the border', 17),
      );
    },
  ],
  [
    'A one-way push',
    11,
    'Now light frees an electron near the border. Before it can fall back, the field pushes the electron up and the hole down. They are kept apart.',
    (s) => {
      const hit: Point[] = [
        [105, 158],
        [213, 158],
        [159, 158],
      ];
      return J(
        silicon(),
        border(0.85),
        hit.map((p, i) => {
          const a = 0.3 + i * 2.5;
          const q = grow(s, a + 1.3, a + 3);
          const spot = [-40, 40, 0][i];
          return J(
            photon([p[0] - 60, 10], p, clamp((s - a) / 1.2), s),
            s > a + 1.2 && electron(mix(p[0] - 8, p[0] + spot * 0.6, q), mix(p[1] - 4, 98, q), 11),
            s > a + 1.2 && hole(mix(p[0] + 8, p[0] + spot * 0.6, q), mix(p[1] + 4, 256, q), 11),
          );
        }),
        fade(s, 2.8, 302, 104, 'electrons', 15.5, 'fill:#2f62bd'),
        fade(s, 2.8, 302, 262, 'holes', 15.5, 'fill:var(--hotink)'),
        txt(180, 52, 'Not to scale', 14.5),
        fade(s, 7.6, 180, 328, 'More electrons above, more holes below', 16.5),
      );
    },
  ],
  [
    'Around the wire',
    12,
    `Connect top and base with a wire. Electrons flow out of the top, run the fan, and fill holes in the base. No silicon is used up.`,
    (s) => {
      const loop: Point[] = [
        [102, 176],
        [102, 92],
        [102, 58],
        [306, 58],
        [306, 304],
        [102, 304],
        [102, 250],
      ];
      const on = grow(s, 1.6, 3);
      const turn = s < 2 ? 0 : (s - 2) * 5 * clamp((s - 2) / 3);
      return J(
        silicon(20, 220, 104, 168, 276),
        border(0.8, [42, 76, 144, 184, 220], 168),
        range(4).map((i) => shape(`M${34 + i * 58} 96h20v8h-20z`, WIRE)),
        shape('M20 276h220v9H20z', WIRE),
        shape('M44 100V58H306V304H102V285', 'none', { line: WIRE, w: 5 }),
        shape('M102 100V58M160 100V58M218 100V58', 'none', { line: WIRE, w: 5 }),
        range(3).map((i) => {
          const q = (s * 0.42 + i / 3) % 1;
          return photon([36 + i * 62, 12], [66 + i * 62, 168], q, s);
        }),
        range(10).map((i) => {
          const q = (i / 10 + Math.max(0, s - 1) * 0.1) % 1;
          const p = along(loop, q);
          return s > 1 && electron(...p, 8, on);
        }),
        range(3).map((i) => hole(60 + i * 64, 246 + Math.sin(s * 2 + i * 2) * 4, 8)),
        fan(306, 176, 38, turn, false),
        fade(s, 3, 180, 346, 'One cell gives only about 0.6 volts', 17),
      );
    },
    'battery',
  ],
  [
    'Light, not heat',
    11,
    'Panels do not run on the Sun’s heat. With equal sunlight, a typical panel makes about 10 to 16% less power at 65 °C than at 25 °C.',
    (s) => {
      const side = (x: number, a: number, power: number, temp: string, hot: boolean) => {
        const k = grow(s, a, a + 1.6);
        return J(
          sun(x, 38, 16),
          range(3).map((i) => photon([x - 30 + i * 30, 62], [x - 30 + i * 30, 106], (s * 0.8 + i * 0.33) % 1, s)),
          shape(`M${x - 62} 112h124v62h-124z`, hot ? '#8a5a8e' : CELL, { line: '#fff', w: 3 }),
          range(3).map((i) => shape(`M${x - 31 + i * 31} 112v62`, 'none', { line: '#a9c2f2', w: 2 })),
          shape(`M${x - 62} 143h124`, 'none', { line: '#a9c2f2', w: 2 }),
          shape(`M${x - 34} 204h68v106h-68z`, '#fff', { o: 0.7 }),
          shape(`M${x - 34} ${n(310 - 106 * power * k)}h68V310h-68z`, hot ? '#f08c3a' : '#4caf72'),
          fade(s, a, x, 197, temp, 18, hot ? 'fill:var(--hotink)' : ''),
        );
      };
      return J(
        side(94, 0.3, 1, '25 °C', false),
        side(266, 2.4, 0.86, '65 °C', true),
        s > 4.4 && shape('M132 204H302', 'none', { line: LINE, w: 2, more: 'stroke-dasharray="5 6"' }),
        fade(s, 1.8, 94, 338, 'power', 17),
        fade(s, 4.6, 266, 338, 'less power', 17, 'fill:var(--hotink)'),
      );
    },
  ],
  [
    'Recap',
    9.5,
    'Shade, dust and heat all cut the output, so keep panels clean and unshaded. Good ones turn a bit more than a fifth of the sunlight into electricity.',
    recap([
      ['Light', 'frees an electron'],
      ['Border', 'has a built-in field'],
      ['Field', 'pushes electrons one way'],
      ['Wire', 'lets them go around'],
      ['Many cells', 'in a row add up volts'],
      ['Heat', 'lowers the power'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Solar panels',
    summary: 'Light that pushes electrons',
    scenes: SCENES,
    more: [
      ['#battery', 'Batteries'],
      ['#sky-blue', 'Why the sky is blue'],
    ],
  },
  words: {
    'solar-panel-hole': [
      'Hole',
      'An empty place where an electron is missing. A neighbour electron can move in, so the hole seems to travel, like a positive charge.',
    ],
    'solar-panel-field': [
      'Built-in field',
      'The border between the two kinds of silicon is called a p-n junction. Its plus charges pull electrons towards the top, and its minus charges push them away from the base. Many newer cells use the two kinds the other way round, and the idea is the same.',
    ],
  },
  questions: [
    [
      'Light frees electrons in plain silicon too. Why is a junction needed?',
      [
        'In plain silicon the freed electron has no fixed direction. It soon meets a hole and falls back.',
        'At the junction there is a built-in electric field.',
        'The field sends electrons to one side and holes to the other.',
        'This gives a voltage, and a current when a wire connects the two sides.',
      ],
    ],
    [
      'Why can a silicon panel not use all of the sunlight?',
      [
        'Light with too little energy, such as much of the infrared, passes through without freeing an electron.',
        'Blue light has more energy than needed. The extra part becomes heat.',
        'Some light is reflected, and some electrons fall back before they get out.',
        'For one simple junction, theory sets a limit of about a third.',
      ],
    ],
    [
      'Does a solar panel need hot weather?',
      [
        'No. It needs light. Heat lowers its voltage.',
        'In the same sunlight, a cool panel gives more power than a hot one.',
        'A cloudy day gives less because there is less light, not because it is cool.',
      ],
    ],
    [
      'Why does a home system need an inverter?',
      [
        'Cells push electrons in one direction only: direct current, or DC.',
        'Homes and the grid use alternating current, or AC.',
        'The inverter changes DC into AC.',
      ],
    ],
  ],
};
