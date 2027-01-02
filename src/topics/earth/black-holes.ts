import { term } from '../../content/terms';
import { recap, seg, type Point, type Scene } from '../../draw';
import { dot, fade, grow, head, J, left, range } from '../../stories/kit';
import { during, shape } from '../../stories/shapes';
import type { Page } from '..';

const PINK = '#d9578f';
const PALE = 'fill:#fff3f7';
const NIGHT = '#2f1630';
const HOLE = '#0d0410';
const GOLD = '#f5c95e';
const n = (v: number) => v.toFixed(1);
const arrow = (a: Point, b: Point, color = PINK, w = 3.5) => shape(`M${a.map(n)}L${b.map(n)}`, 'none', { line: color, w }) + head(a, b, color, 11);
const night = () => shape('M0 0H360V360H0Z', NIGHT);

// Paths of light near a black hole, worked out with Einstein’s equation: u'' = 1.5 * edge * u^2 - u, where u = 1 / distance.
const AT: Point = [140, 180];
const EDGE = 62;
const LAMP = 168;
const beam = (turn: number): Point[] => {
  const side = Math.sin(turn) < 0 ? -1 : 1;
  const points: Point[] = [[AT[0] + LAMP, AT[1]]];
  let u = 1 / LAMP;
  let w = (-Math.sqrt(1 - EDGE * u) / Math.tan(Math.abs(turn))) * u;
  for (let i = 1; i < 800; i++) {
    const d = 0.012;
    w += (1.5 * EDGE * u * u - u) * d;
    u += w * d;
    if (u <= 1 / 900) break;
    const r = Math.min(1 / u, 900);
    points.push([AT[0] + r * Math.cos(i * d), AT[1] - side * r * Math.sin(i * d)]);
    if (r < EDGE || r > 420) break;
  }
  return points;
};
const BEAMS = range(12).map((i) => beam(((i + 0.5) * Math.PI) / 6));
/** The first `long` units of a path. */
const part = (points: Point[], long: number) => {
  let rest = long;
  const out = [points[0]];
  for (let i = 1; i < points.length && rest > 0; i++) {
    const [a, b] = [points[i - 1], points[i]];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const k = Math.min(1, rest / (d || 1));
    out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]);
    rest -= d;
  }
  return `M${out.map((p) => p.map(n).join(' ')).join('L')}`;
};

/** A star on a long, thin orbit, by Kepler’s law: fast when close, slow when far. */
const LONG = 124;
const THIN = 0.88;
const starAt = (turn: number): Point => {
  const m = turn * Math.PI * 2;
  let e = m;
  for (let i = 0; i < 12; i++) e -= (e - THIN * Math.sin(e) - m) / (1 - THIN * Math.cos(e));
  return [160 + LONG * Math.cos(e), 276 + LONG * Math.sqrt(1 - THIN ** 2) * Math.sin(e)];
};

const SCENES: Scene[] = [
  [
    'Getting away',
    9.5,
    `Throw a ball up, and it falls back. To leave Earth for good, it must start at about 11 km a second. This is the ${term('black-holes-escape', 'escape speed')}.`,
    (s) => {
      const up = (a: number, high: number, long: number) => {
        const k = seg(s, a, a + long);
        return 4 * k * (1 - k) * high;
      };
      const third = s > 5 ? 130 * (s - 5) : 0;
      const ball = (x: number, y: number, top: number, color: string) =>
        J(
          top > 4 && shape(`M${x} ${y}V${n(y - top)}`, 'none', { line: color, w: 2, more: 'stroke-dasharray="2 7"' }),
          dot(x, Math.max(-20, y - top - 9), 9, color),
        );
      return J(
        dot(180, 620, 340, '#9cc3f5'),
        shape('M70 318Q130 290 190 300Q230 326 200 360H60Z', '#a9dcc2'),
        ball(74, 298, up(0.4, 90, 1.8), '#8d76c4'),
        ball(180, 280, up(2.3, 200, 2.6), '#c77bb5'),
        ball(286, 298, third, PINK),
        fade(s, 0.4, 74, 340, '4 km/s', 16),
        fade(s, 2.3, 180, 340, '8 km/s', 16),
        fade(s, 5, 288, 340, '11.2 km/s', 16),
        fade(s, 6.6, 250, 60, 'Gone', 18, 'fill:var(--hotink)'),
      );
    },
  ],
  [
    'Squeeze it',
    10,
    'Press the same mass into a smaller ball, and the escape speed grows. Make it small enough, and not even light is fast enough.',
    (s) => {
      const r = 100 - 62 * grow(s, 2.4, 4) - 33 * grow(s, 6, 7.6);
      const step = s < 3.2 ? 0 : s < 6.8 ? 1 : 2;
      const x = 180;
      const y = 124;
      return J(
        r > 6
          ? J(
              dot(x, y, r, '#9cc3f5'),
              `<g transform="translate(${x} ${y}) scale(${n(r)})">${shape('M-.62 -.58Q-.3 -.86 .04 -.74Q.18 -.52 -.08 -.4Q-.16 -.18 -.38 -.16Q-.66 -.28 -.62 -.58ZM.22 -.12Q.54 -.3 .74 -.08Q.7 .3 .46 .52Q.26 .4 .28 .18Q.14 .06 .22 -.12Z', '#a9dcc2')}</g>`,
            )
          : dot(x, y, 6, HOLE),
        [0, 1, 2, 3].map((i) => {
          const a = (i * Math.PI) / 2 + Math.PI / 4;
          const moving = (s > 2.2 && s < 4) || (s > 5.8 && s < 7.6);
          const at = (q: number): Point => [x + q * Math.cos(a), y + q * Math.sin(a)];
          return moving && arrow(at(r + 42), at(r + 12));
        }),
        shape('M36 244h288a14 14 0 0 1 14 14v72a14 14 0 0 1 -14 14h-288a14 14 0 0 1 -14 -14v-72a14 14 0 0 1 14 -14z', 'card'),
        left(40, 280, 'Distance to the centre', 15),
        left(40, 320, 'Escape speed', 15),
        `<text x="322" y="280" text-anchor="end" style="font-size:17px;font-weight:600">${['6,371 km', '64 km', '9 mm'][step]}</text>`,
        `<text x="322" y="320" text-anchor="end" style="font-size:17px;font-weight:600${step === 2 ? ';fill:var(--hotink)' : ''}">${['11 km/s', '112 km/s', 'speed of light'][step]}</text>`,
      );
    },
  ],
  [
    'The point of no return',
    12,
    `Some light from a lamp outside still gets away, though gravity bends it. Inside the edge, the ${term('black-holes-horizon', 'event horizon')}, every path leads inwards.`,
    (s) => {
      const out = s < 6;
      const k = grow(s, 5.9, 7);
      const r = EDGE + 58 * k;
      const mid: Point = [AT[0] + 40 * k, AT[1] - 16 * k];
      const inner: Point = [mid[0] + 76, mid[1] - 20];
      return J(
        night(),
        dot(mid[0], mid[1], r, HOLE),
        during(
          s,
          0,
          5.5,
          J(
            BEAMS.map((b) => shape(part(b, Math.max(0, s - 0.5) * 130), 'none', { line: GOLD, w: 2.5 })),
            dot(AT[0], AT[1], EDGE - 1, HOLE),
            dot(AT[0] + LAMP, AT[1], 8, '#fff3f7'),
          ),
        ),
        `<circle cx="${n(mid[0])}" cy="${n(mid[1])}" r="${n(r)}" fill="none" stroke="#f7a8c8" stroke-width="2.5" stroke-dasharray="4 7"/>`,
        s > 7 &&
          during(
            s,
            7,
            99,
            J(
              range(9).map((i) => {
                const a = (i / 9) * Math.PI * 2;
                const go = grow(s, 7.5, 9.8);
                const c: Point = [inner[0] + 56 * Math.cos(a) - 24, inner[1] + 62 * Math.sin(a)];
                const q = (t: number, j: 0 | 1) => (1 - t) ** 2 * inner[j] + 2 * t * (1 - t) * c[j] + t * t * mid[j];
                return shape(
                  `M${range(21)
                    .map((m) => `${n(q((m / 20) * go, 0))} ${n(q((m / 20) * go, 1))}`)
                    .join('L')}`,
                  'none',
                  { line: GOLD, w: 2.5 },
                );
              }),
              dot(inner[0], inner[1], 8, '#fff3f7'),
            ),
          ),
        during(s, 0.6, 5.5, `<text x="${AT[0]}" y="${AT[1] + 5}" text-anchor="middle" style="font-size:16px;font-weight:500;${PALE}">Event horizon</text>`),
        out ? fade(s, 0, 72, 36, 'Lamp outside', 16, PALE) : fade(s, 7, 62, 36, 'Lamp inside', 16, PALE),
        s > 8.6 && fade(s, 8.6, 180, 328, 'No light comes out', 17, PALE),
      );
    },
  ],
  [
    'How one is made',
    12,
    'A very heavy star runs out of fuel. Nothing holds its core up, and it falls in. If the core weighs over about three Suns, nothing stops it.',
    (s) => {
      const fuel = 1 - grow(s, 2.6, 4);
      const fall = grow(s, 4.2, 5.4);
      const shell = seg(s, 5.3, 9);
      const ring = (q: number, a: number): Point => [180 + q * Math.cos(a), 165 + q * Math.sin(a)];
      return J(
        shell > 0 &&
          range(3).map(
            (i) =>
              `<circle cx="180" cy="165" r="${n(102 - i * 30 + shell * (44 - i * 4))}" fill="none" stroke="${[PINK, '#f08c3a', GOLD][i]}" stroke-width="${n(16 * (1 - shell) + 3)}" opacity="${n(0.75 - shell * 0.35)}"/>`,
          ),
        shell === 0 && dot(180, 165, 104, '#f7c98f'),
        shell === 0 && dot(180, 165, 70, GOLD),
        s < 5.4 && dot(180, 165, 36 - 24 * fall, '#fff3c9'),
        s >= 5.3 && dot(180, 165, 13, HOLE),
        s < 4.4 &&
          range(4).map((i) => {
            const a = (i * Math.PI) / 2;
            return J(
              arrow(ring(146, a), ring(112, a)),
              fuel > 0.05 && `<g opacity="${n(fuel)}">${arrow(ring(40, a + 0.785), ring(94, a + 0.785), '#fff', 4)}</g>`,
            );
          }),
        s < 2.6
          ? fade(s, 0.5, 180, 342, 'Gravity in, pressure out', 17)
          : s < 5.3
            ? fade(s, 2.9, 180, 342, 'No fuel, no push outwards', 17)
            : fade(s, 5.8, 180, 342, 'The core is now a black hole', 17),
      );
    },
    'stars-life',
  ],
  [
    'Not a vacuum cleaner',
    11,
    'Black holes do not suck everything in. Swap the Sun for one of the same mass, and Earth would circle as before.',
    (s) => {
      const k = grow(s, 3.4, 4.8);
      const a = 0.6 - s * 0.95;
      return J(
        k > 0 && shape('M0 0H360V360H0Z', NIGHT, { o: k }),
        `<circle cx="180" cy="165" r="122" fill="none" stroke="${k > 0.5 ? '#c9b6f2' : '#8d76c4'}" stroke-width="2" stroke-dasharray="3 6"/>`,
        k < 1 && dot(180, 165, 44 * (1 - k) + 4, GOLD),
        k > 0.9 && dot(180, 165, 9, HOLE) + '<circle cx="180" cy="165" r="10" fill="none" stroke="#f7a8c8" stroke-width="2"/>',
        dot(180 + 122 * Math.cos(a), 165 + 122 * Math.sin(a), 13, '#8fb8f0'),
        fade(s, 0, 62, 28, 'Not to scale', 14, k > 0.5 ? PALE : ''),
        s < 3.4 ? fade(s, 0, 180, 336, 'Around the Sun', 17) : s > 5 && fade(s, 5, 180, 336, 'Dark and cold, same path', 17, PALE),
      );
    },
    'orbits',
  ],
  [
    'How we see them',
    12,
    'We see what is near them. Gas glows as it spirals in. In the centre of our galaxy, stars race around something dark and heavy.',
    (s) => {
      const turn = (s * 0.13 + 0.3) % 1;
      const disc = (front: boolean) =>
        range(5).map((i) => {
          const rx = 62 + i * 15;
          const ry = rx * 0.27;
          const color = ['#fff1c9', '#ffd98a', '#f5b45e', '#f08c3a', '#d9673a'][i];
          return J(
            `<path d="M${180 - rx} 92A${rx} ${n(ry)} 0 0 ${front ? 0 : 1} ${180 + rx} 92" fill="none" stroke="${color}" stroke-width="11" opacity=".75"/>`,
            range(3).map((j) => {
              const a = (j * 2.1 + i * 1.3 + s * 3.4 * (62 / rx) ** 1.5) % (Math.PI * 2);
              return Math.sin(a) > 0 === front && dot(180 + rx * Math.cos(a), 92 + ry * Math.sin(a), 4, '#fff', 0.85);
            }),
          );
        });
      return J(
        night(),
        disc(false),
        dot(180, 92, 40, HOLE),
        disc(true),
        fade(s, 0.8, 180, 176, 'Hot, glowing gas', 16, PALE),
        s > 4 &&
          during(
            s,
            4,
            99,
            J(
              `<ellipse cx="160" cy="276" rx="${LONG}" ry="${n(LONG * Math.sqrt(1 - THIN ** 2))}" fill="none" stroke="#c9b6f2" stroke-width="1.8" stroke-dasharray="3 6"/>`,
              dot(160 + LONG * THIN, 276, 7, HOLE),
              `<circle cx="${n(160 + LONG * THIN)}" cy="276" r="8" fill="none" stroke="#f7a8c8" stroke-width="2"/>`,
              range(5).map((i) => dot(...starAt(turn - i * 0.008), 7 - i, GOLD, 1 - i * 0.18)),
              fade(s, 5, 196, 281, '4 million Suns', 15, PALE),
            ),
          ),
      );
    },
  ],
  [
    'Recap',
    9,
    'The first picture of a black hole came in 2019. It shows a dark shadow inside a ring of glowing gas, in a galaxy called M87.',
    recap([
      ['Escape speed', 'needed to get away'],
      ['Event horizon', 'light cannot leave'],
      ['Made from', 'cores of heavy stars'],
      ['From far away', 'ordinary gravity'],
      ['We see', 'glowing gas, racing stars'],
    ]),
  ],
];

export const page: Page = {
  story: { title: 'Black holes', summary: 'Where not even light gets out', scenes: SCENES, more: [['#stars-life', 'The life of a star']] },
  words: {
    'black-holes-escape': ['Escape speed', 'The speed a thing needs at the start to never fall back, with no engine and no air in the way.', 'orbits'],
    'black-holes-horizon': [
      'Event horizon',
      'The edge of a black hole. It is not a hard surface. It is the distance from which light can no longer get out. For the mass of the Sun, it is 3 km from the centre.',
    ],
  },
  questions: [
    [
      'Will the Sun become a black hole?',
      [
        'No. It is far too light.',
        'In about 5 billion years it will swell, lose its outer gas, and end as a white dwarf.',
        'A star usually needs about 20 times the mass of the Sun or more to leave a black hole.',
      ],
    ],
    [
      'If nothing gets out, how do we know that black holes exist?',
      [
        'Stars move fast around a small, dark spot, so something very heavy must be there.',
        'Gas around it gets extremely hot and shines in X-rays.',
        'When two of them join, they shake space itself. We have measured these gravitational waves since 2015.',
        'Telescopes have pictured the dark shadow in a ring of glowing gas.',
      ],
    ],
    [
      'Does a black hole pull harder than the star it came from?',
      [
        'At the same distance, the same mass pulls equally hard.',
        'The difference is that you can get much closer to the centre.',
        'Close to it, gravity becomes extremely strong.',
      ],
    ],
  ],
};
