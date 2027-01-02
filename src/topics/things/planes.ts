import { term } from '../../content/terms';
import { clamp, recap, txt, type Point, type Scene } from '../../draw';
import { dot, fade, grow, head, J, node, range } from '../../stories/kit';
import { axes, during, shape } from '../../stories/shapes';
import type { Page } from '..';

const PINK = '#d9578f';
const LINE = '#8d76c4';
const AIR = '#4f8fd6';
const WARM = '#d98a2b';
const WING = '#b9a7e6';
const n = (v: number) => v.toFixed(1);
const arrow = (a: Point, b: Point, color = PINK, w = 4, tip = 12) =>
  Math.hypot(b[0] - a[0], b[1] - a[1]) < 5 ? '' : shape(`M${a.map(n)}L${b.map(n)}`, 'none', { line: color, w }) + head(a, b, color, tip);

/**
 * Real air flow round a wing section, not a sketch. A circle with a known flow is turned into a wing
 * (the Joukowski map), and the air must leave smoothly at the back edge (the Kutta condition).
 * Lengths are in units of about a quarter of the wing's width; the air far away moves at speed 1.
 */
type C = [number, number];
const mul = (a: C, b: C): C => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const div = (a: C, b: C): C => {
  const d = b[0] ** 2 + b[1] ** 2;
  return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d];
};
const turn = (a: number): C => [Math.cos(a), Math.sin(a)];
const MID: C = [-0.13, 0.13];
const R = Math.hypot(1 - MID[0], MID[1]);
const TILT = (9 * Math.PI) / 180;
const SPIN = 4 * Math.PI * R * Math.sin(TILT + Math.asin(MID[1] / R));
/** From the circle to the wing, tilted so that far away the air moves straight to the right. */
const toWing = (c: C): C => {
  const i = div([1, 0], c);
  return mul([c[0] + i[0], c[1] + i[1]], turn(-TILT));
};
/** How fast a point of the flow moves: in the circle's plane, and its real speed. */
const flow = (c: C): { step: C; speed: number } => {
  const d: C = [c[0] - MID[0], c[1] - MID[1]];
  const q = div([R * R * Math.cos(TILT), R * R * Math.sin(TILT)], mul(d, d));
  const v = div([0, SPIN / (2 * Math.PI)], d);
  const w: C = [Math.cos(TILT) - q[0] + v[0], -Math.sin(TILT) - q[1] + v[1]];
  const i = div([1, 0], mul(c, c));
  const dz: C = [1 - i[0], -i[1]];
  const real = div(w, dz);
  return { step: div([real[0], -real[1]], dz), speed: Math.hypot(...real) };
};
const DT = 0.02;
/** The path of a bit of air that starts far in front of the wing at height y. One point for each step in time. */
const trace = (y: number, time: number, from = -4.6): C[] => {
  const z = mul([from, y], turn(TILT));
  // Undo the map: of the two answers, take the one outside the circle.
  const q: C = [z[0] ** 2 - z[1] ** 2 - 4, 2 * z[0] * z[1]];
  const m = Math.sqrt(Math.hypot(...q));
  const a = Math.atan2(q[1], q[0]) / 2;
  const both = [1, -1].map((k): C => [(z[0] + k * m * Math.cos(a)) / 2, (z[1] + k * m * Math.sin(a)) / 2]);
  let c = Math.hypot(both[0][0] - MID[0], both[0][1] - MID[1]) > Math.hypot(both[1][0] - MID[0], both[1][1] - MID[1]) ? both[0] : both[1];
  const out: C[] = [toWing(c)];
  for (let t = 0; t < time; t += DT) {
    const k1 = flow(c).step;
    const k2 = flow([c[0] + (k1[0] * DT) / 2, c[1] + (k1[1] * DT) / 2]).step;
    c = [c[0] + k2[0] * DT, c[1] + k2[1] * DT];
    out.push(toWing(c));
  }
  return out;
};
const once = <T>(make: () => T) => {
  let v: T | undefined;
  return () => (v ??= make());
};
const Z = 43;
const at = (p: C, y = 180): Point => [180 + p[0] * Z, y - p[1] * Z];
const outline = once(() => range(121).map((i) => toWing([MID[0] + R * Math.cos((i / 60) * Math.PI), MID[1] + R * Math.sin((i / 60) * Math.PI)])));
const wing = (y = 180, c = WING) =>
  shape(
    `M${outline()
      .map((p) => at(p, y).map(n))
      .join('L')}Z`,
    c,
    { line: LINE, w: 2 },
  );
/** Heights at which the air starts. It divides into above and below at about SPLIT. */
const STARTS = [1.5, 1, 0.5, 0, -0.45, -0.9, -1.3, -1.75, -2.25, -2.75, -3.25];
const PATHS = once(() => STARTS.map((y) => trace(y, 11)));
const above = (path: C[]) => path.some((p) => Math.abs(p[0]) < 0.3 && p[1] > 0.2);

/** An airliner from the side, flying to the left. */
const jet = (x: number, y: number, z = 1, nose = 0) =>
  `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(nose)}) scale(${z})">${J(
    shape('M84 -10L112 -58H130L122 -6Z', '#f7a8c8'),
    shape('M-122 6C-118 -10 -98 -20 -76 -20H78C104 -20 122 -14 134 -6C118 10 96 20 66 20H-88C-108 20 -122 16 -122 6Z', '#fff', { line: LINE, w: 2 }),
    shape('M-112 -6C-106 -12 -100 -15 -94 -16V-6Z', '#8fb7ee'),
    range(13).map((i) => dot(-74 + i * 11.5, -5, 2.8, '#8fb7ee')),
    shape('M-46 24h34q6 0 6 9t-6 9h-34q-5 0 -5 -9t5 -9z', '#8d76c4'),
    shape('M-30 8H22L76 34H58Z', WING, { line: LINE, w: 1.5 }),
    shape('M100 -4H124L144 6H130Z', WING, { line: LINE, w: 1.5 }),
  )}</g>`;
const cloud = (x: number, y: number, z = 1) =>
  shape(
    `M${n(x - 34 * z)} ${y}a${14 * z} ${14 * z} 0 0 1 ${6 * z} ${-26 * z}a${20 * z} ${20 * z} 0 0 1 ${38 * z} ${-4 * z}a${15 * z} ${15 * z} 0 0 1 ${20 * z} ${30 * z}z`,
    '#fff',
    { o: 0.8 },
  );

const SCENES: Scene[] = [
  [
    'What holds it up?',
    9,
    'A full airliner can weigh 70 tonnes, and in the sky only air touches it. So the air must push up equally hard. This push is called lift.',
    (s) => {
      const k = grow(s, 0.8, 2.2);
      const l = grow(s, 3.4, 4.8);
      return J(
        shape('M0 0H360V360H0Z', '#d7e8ff'),
        [
          [60, 76, 1],
          [250, 330, 1.2],
          [330, 130, 0.8],
        ].map(([x, y, z], i) => cloud(((x + s * 22 * z + i * 30) % 460) - 50, y, z)),
        arrow([176, 158], [176, 158 - 88 * l], '#3a9d6a', 8, 20),
        jet(176, 180 + Math.sin(s * 1.5) * 2, 1.1),
        arrow([176, 222], [176, 222 + 88 * k], PINK, 8, 20),
        during(s, 1.8, 99, J(node(262, 284, '70 tonnes', { c: 'hot', w: 110, h: 40, z: 17 }))),
        during(s, 4.4, 99, J(node(240, 90, 'lift', { c: 'mint', w: 76, h: 40, z: 18 }))),
      );
    },
    'orbits',
  ],
  [
    'Turn the air down',
    10.5,
    `The wing is tilted. Air above and below follows its surface, and leaves moving downwards. The wing pushes the air down, so ${term('planes-newton', 'the air pushes the wing up')}.`,
    (s) => {
      const k = clamp(s / 1.2);
      return J(
        PATHS().map((p) =>
          shape(
            `M${p
              .filter((_, i) => i % 6 === 0)
              .map((q) => at(q).map(n))
              .join('L')}`,
            'none',
            { line: AIR, w: 1.6, o: 0.3 },
          ),
        ),
        // Every dot moves at the true speed of the air at that place.
        PATHS().flatMap((p, j) =>
          range(9).map((i) => {
            const t = (s * 1.5 + i * (11 / 9) + j * 0.37) % 11;
            const [x, y] = at(p[Math.min(p.length - 1, Math.floor(t / DT))]);
            return x > -6 && x < 366 && dot(x, y, 4, AIR, k);
          }),
        ),
        wing(),
        s > 2.6 && arrow([318, 206], [318 + 20 * grow(s, 2.6, 3.8), 206 + 58 * grow(s, 2.6, 3.8)], WARM, 7, 18),
        s > 5 && arrow([150, 156], [150, 156 - 92 * grow(s, 5, 6.2)], '#3a9d6a', 8, 20),
        during(s, 3.4, 99, `<rect x="226" y="290" width="124" height="34" rx="17" fill="var(--card)"/>${txt(288, 312.5, 'air goes down', 16)}`),
        during(s, 5.9, 99, `<rect x="166" y="50" width="146" height="34" rx="17" fill="var(--card)"/>${txt(239, 72.5, 'wing pushed up', 16)}`),
      );
    },
  ],
  [
    'Pressure does the pushing',
    11,
    `Up close: pressure falls above the wing and rises a little below it. The difference lifts the wing. Usually, the upper side does more.`,
    (s) => {
      // The true pressure at each place on the surface, from the speed of the air there.
      const spots = range(44).map((i) => {
        const a = ((i + 0.5) / 44) * 2 * Math.PI;
        const c: C = [MID[0] + R * Math.cos(a), MID[1] + R * Math.sin(a)];
        const p = toWing(c);
        const q = toWing([c[0] + 0.01 * Math.cos(a), c[1] + 0.01 * Math.sin(a)]);
        const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
        return { p, out: [(q[0] - p[0]) / d, (q[1] - p[1]) / d], cp: 1 - flow([c[0] * 1.0001, c[1] * 1.0001]).speed ** 2, a };
      });
      const [x0, x1] = [at([-2.1, 0])[0], at([2.1, 0])[0]];
      return J(
        wing(190),
        spots.map(({ p, out, cp, a }) => {
          const [x, y] = at(p, 190);
          if (x < x0 || x > x1 - 8) return '';
          const top = cp < 0 && a < 3.6;
          const k = top ? grow(s, 0.5, 2.4) : grow(s, 3.6, 5);
          const long = Math.min(78, Math.abs(cp) * 36) * k;
          if (long < 7) return '';
          const a1: Point = [x + out[0] * 5, y - out[1] * 5];
          const b1: Point = [x + out[0] * (5 + long), y - out[1] * (5 + long)];
          return cp < 0 ? arrow(a1, b1, AIR, 2.5, 9) : arrow(b1, a1, WARM, 2.5, 9);
        }),
        fade(s, 2, 250, 66, 'Low pressure', 17, 'fill:#2f6cb0'),
        fade(s, 5, 120, 286, 'Higher pressure', 17, 'fill:#9a5a10'),
        fade(s, 6.6, 180, 334, 'Arrows: compared with normal air', 16),
      );
    },
  ],
  [
    'The famous wrong story',
    10.6,
    'Many books say air split at the front must meet again at the back, so the top air hurries. Nothing makes them meet. The top air arrives first.',
    (s) => {
      const t = clamp((s - 0.5) / 7.4) * 5;
      const paths = COLUMN();
      const spot = (p: C[], u: number) => at(p[Math.min(p.length - 1, Math.floor(u / DT))], 184);
      const c = (i: number) => (paths[i].up ? PINK : WARM);
      return J(
        paths.map(({ p }) =>
          shape(
            `M${p
              .filter((_, i) => i % 6 === 0)
              .map((q) => at(q, 184).map(n))
              .join('L')}`,
            'none',
            { line: AIR, w: 1.4, o: 0.22 },
          ),
        ),
        wing(184),
        // Lines of dots that started together, drawn at three earlier moments as well.
        [2.1, 1.4, 0.7].flatMap((d, i) => (t - d > 0 ? paths.map(({ p }, j) => dot(...spot(p, t - d), 3, c(j), 0.16 + i * 0.1)) : [])),
        paths.map(({ p }, j) => dot(...spot(p, t), 5.5, c(j))),
        during(s, 0.2, 2.8, txt(180, 330, 'These dots start together', 17)),
        fade(s, 7.9, 258, 62, 'above: already past', 17, 'fill:var(--hotink)'),
        fade(s, 7.9, 206, 330, 'below: still on its way', 17, 'fill:#9a5a10'),
      );
    },
  ],
  [
    'Speed makes lift',
    11.5,
    'At the same tilt, twice the speed gives four times the lift. So a plane runs along the ground until lift is greater than its weight.',
    (s) => {
      const v = s < 4 ? 135 * grow(s, 0.3, 3) : 135 + 135 * grow(s, 4.6, 7.4);
      // Distance covered so far, for the marks on the runway.
      const gone = range(60).reduce((a, i) => {
        const u = (s * (i + 0.5)) / 60;
        return a + ((u < 4 ? 135 * grow(u, 0.3, 3) : 135 + 135 * grow(u, 4.6, 7.4)) * s) / 60;
      }, 0);
      const up = grow(s, 7.6, 9.6);
      // Raising the nose adds a little more, which starts the climb.
      const lift = (v / 270) ** 2 + 0.09 * Math.sin(Math.PI * up);
      return J(
        shape('M0 0H360V262H0Z', '#d7e8ff'),
        shape('M0 262H360V360H0Z', '#cfe3d2'),
        shape('M0 266H360V318H0Z', '#8a7fa8'),
        range(6).map((i) => shape(`M${n(((i * 80 + gone * 0.9) % 480) - 70)} 292h40`, 'none', { line: '#fff', w: 5 })),
        cloud(((70 + gone * 0.12) % 460) - 50, 64, 0.9),
        `<g transform="rotate(${n(9 * up)} 150 ${n(214 - 56 * up)})">${J(
          [-54, 20].map((x) => J(shape(`M${118 + x} ${n(232 - 56 * up)}v20`, 'none', { line: '#4b3a6b', w: 4 }), dot(118 + x, 256 - 56 * up, 9, '#4b3a6b'))),
          jet(132, 214 - 56 * up, 0.8),
        )}</g>`,
        // Lift beside the weight.
        `<rect x="296" y="84" width="40" height="160" rx="10" fill="var(--card)"/>`,
        `<rect x="296" y="${n(244 - 140 * lift)}" width="40" height="${n(140 * lift)}" rx="${n(Math.min(10, 70 * lift))}" fill="#3a9d6a"/>`,
        shape('M288 104H344', 'none', { line: PINK, w: 4 }),
        txt(314, 76, 'weight', 16, 'fill:var(--hotink)'),
        txt(316, 258, 'lift', 16),
        `<text x="180" y="346" text-anchor="middle" style="font-size:20px;font-weight:600">${Math.round(v)} km/h</text>`,
        during(s, 3, 5, txt(274, 217, '¼', 26, 'fill:#2b7a50')),
      );
    },
  ],
  [
    'Too much tilt',
    11,
    `More tilt gives more lift. But at about 15 degrees on many wings, the air above can no longer follow the surface. Lift drops: this is a ${term('planes-stall', 'stall')}.`,
    (s) => {
      const a = s < 6 ? 2 + 12 * grow(s, 0.5, 5) : 14 + 6 * grow(s, 6, 7);
      const off = clamp((a - 14.5) / 4);
      const t = (a * Math.PI) / 180;
      const nose: Point = [180 - 84 * Math.cos(t), 104 - 84 * Math.sin(t)];
      const tail: Point = [180 + 84 * Math.cos(t), 104 + 84 * Math.sin(t)];
      // A smooth path above or below a tilted wing. When the air lets go, the upper lines stay high.
      const line = (gap: number) => {
        const up = gap > 0;
        const f = (x: number) => {
          const u = clamp((x - nose[0]) / (tail[0] - nose[0]));
          const on = nose[1] + (tail[1] - nose[1]) * u - gap - (up ? 15 * Math.sin(Math.PI * Math.sqrt(u)) : -4);
          const free = nose[1] - gap - 16 * Math.sin((Math.PI / 2) * clamp(u * 2));
          const body = up ? on + (free - on) * off : on;
          const before = clamp((nose[0] - x) / 90);
          const after = clamp((x - tail[0]) / 100);
          return body + (before > 0 ? 26 * Math.sin(t) * before * 2 : 0) + (after > 0 ? 70 * Math.sin(t) * after * (up ? 1 - off : 1) : 0);
        };
        return shape(
          `M${range(61)
            .map((i) => `${i * 6} ${n([-24, -12, 0, 12, 24].reduce((q, d) => q + f(i * 6 + d) / 5, 0))}`)
            .join('L')}`,
          'none',
          { line: AIR, w: 2.6, o: 0.85, more: `stroke-dasharray="14 9" stroke-dashoffset="${n(-s * 46)}"` },
        );
      };
      const force = (d: number) =>
        d <= 14.5 ? 0.12 + 0.058 * d - 0.0008 * Math.max(0, d - 9) ** 3 * 1.1 : 0.12 + 0.058 * 14.5 - 0.0008 * 5.5 ** 3 * 1.1 - 0.075 * (d - 14.5);
      const px = (d: number): Point => [60 + (d / 20) * 264, 330 - 100 * force(d)];
      return J(
        [36, 18].map(line),
        [-14, -30].map(line),
        `<g transform="translate(180 104) rotate(${n(a)})">${shape('M-84 2C-84 -14 -50 -17 -20 -14C20 -10 56 -3 84 3C40 6 -40 9 -66 9C-78 9 -84 7 -84 2Z', WING, { line: LINE, w: 2 })}</g>`,
        off > 0 &&
          range(4).map((i) => {
            const u = (i * 0.25 + s * 0.16) % 1;
            const [x, y] = [nose[0] + 62 + u * 185, nose[1] - 1 + u * 40];
            const r = 7 + u * 9;
            return shape(
              `M${range(15)
                .map((q) => `${n(x + ((r * q) / 14) * Math.cos(q * 0.62 + s * 5))} ${n(y + ((r * q) / 14) * Math.sin(q * 0.62 + s * 5))}`)
                .join('L')}`,
              'none',
              { line: PINK, w: 2.6, o: off * clamp(u * 6) * clamp((1 - u) * 5) },
            );
          }),
        axes(60, 330, 270, 106, '', ''),
        shape(
          `M${range(61)
            .filter((i) => i / 3 <= a + 0.01)
            .map((i) => px(i / 3).map(n))
            .join('L')}`,
          'none',
          { line: PINK, w: 4 },
        ),
        dot(...px(a), 7, PINK),
        txt(34, 232, 'lift', 16),
        txt(195, 352, 'tilt of the wing', 15),
        during(s, 6.8, 99, txt(286, 218, 'stall', 18, 'fill:var(--hotink)')),
      );
    },
  ],
  [
    'Recap',
    9.5,
    'In your seat, watch the back of the wing at landing. Flaps slide out and bend down, to turn more air while the plane flies slowly.',
    recap([
      ['Lift', 'from turning air down'],
      ['Above the wing', 'faster air, low pressure'],
      ['Equal time', 'a wrong story'],
      ['Twice the speed', 'four times the lift'],
      ['Too much tilt', 'the air lets go: a stall'],
    ]),
  ],
];

/** A line of dots just in front of the wing, which the wing then splits. */
const COLUMN = once(() =>
  range(16).map((i) => {
    const p = trace(-2.1 + i * 0.2, 7, -3.6);
    return { p, up: above(p) };
  }),
);

export const page: Page = {
  story: {
    title: 'How planes fly',
    summary: 'Pushing air down',
    scenes: SCENES,
    more: [
      ['#orbits', 'Why satellites do not fall'],
      ['#noise-cancelling', 'Noise cancelling'],
    ],
  },
  words: {
    'planes-newton': [
      'Push and push back',
      'Newton’s third law: if one thing pushes another, it is pushed back just as hard in the opposite direction. A rocket uses the same law, but brings its own gas to push.',
      'orbits',
    ],
    'planes-stall': [
      'Stall',
      'Here it does not mean that an engine stops. It means that the air has come away from the top of the wing. Pilots lower the nose, so that the air follows the wing again.',
    ],
  },
  questions: [
    [
      'What is wrong with the “equal transit time” story?',
      [
        'It says that air above and below the wing must arrive at the back together. No law says so.',
        'In wind tunnels, the air above arrives clearly earlier.',
        'It cannot explain thin, flat wings, such as on a paper plane. They fly too.',
        'It is true that air above is faster and its pressure is lower. Only the reason given is wrong.',
      ],
    ],
    [
      'How can some planes fly upside down?',
      [
        'Lift depends on the tilt of the wing against the air, not only on its shape.',
        'Upside down, the pilot holds the nose higher, so the wing still turns air down.',
        'If the curved shape alone made lift, the plane would be pulled to the ground.',
      ],
    ],
    [
      'Is lift explained by Newton or by Bernoulli?',
      [
        'By both. They describe the same event in two ways.',
        'Newton: air is pushed down, so the wing is pushed up.',
        'Bernoulli links speed and pressure: here, faster air has lower pressure. Added up over the wing, this pressure gives the same lift.',
        'You do not add the two together.',
      ],
    ],
    [
      'What happens if all engines stop in the air?',
      [
        'The plane does not drop like a stone. It becomes a glider.',
        'By going slowly downhill, it keeps its speed, so the wings still make lift.',
        'From cruising height, an airliner can usually glide for more than 100 km.',
      ],
    ],
  ],
};
