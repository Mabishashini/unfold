import { term } from '../../content/terms';
import { clamp, mix, recap, txt, type Point, type Scene } from '../../draw';
import { dot, fade, grow, J, range } from '../../stories/kit';
import { during, follow, shape } from '../../stories/shapes';
import type { Page } from '..';

const PINK = '#d9578f';
const INK = '#4b2340';
const n = (v: number) => v.toFixed(1);
/** Three decimals, so that a fade is smooth. */
const soft = (v: number) => v.toFixed(3);
const blend = (a: string, b: string, k: number) =>
  `#${[1, 3, 5]
    .map((i) =>
      Math.round(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), k))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;
const poly = (points: Point[], c: string, o = 1) => shape(`M${points.map((p) => p.map(n).join(' ')).join('L')}Z`, c, { o });
/** Draws a line from `a` towards `b`, as far as `k` says. */
const ray = (a: Point, b: Point, k = 1, line = PINK, w = 2, dash = '') =>
  k > 0 && shape(`M${a.map(n)}L${n(mix(a[0], b[0], k))} ${n(mix(a[1], b[1], k))}`, 'none', { line, w, more: dash && `stroke-dasharray="${dash}"` });
const cross = ([a, b]: Point[], [c, d]: Point[]): Point => {
  const t = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / ((b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]));
  return [mix(a[0], b[0], t), mix(a[1], b[1], t)];
};
const onLine = (a: Point, b: Point, x: number): Point => [x, mix(a[1], b[1], (x - a[0]) / (b[0] - a[0]))];

const HAZE = '#dfe6f6';
/** A slim tree. `m` is the number of pixels in one metre where it stands. It is 5 metres tall. */
const tree = (x: number, y: number, m: number, far = 0, o = 1) =>
  J(
    `<g opacity="${soft(o)}">`,
    `<ellipse cx="${n(x + 0.5 * m)}" cy="${n(y)}" rx="${n(1.1 * m)}" ry="${n(0.14 * m)}" fill="${INK}" opacity=".16"/>`,
    shape(`M${n(x - 0.1 * m)} ${n(y)}V${n(y - 1.6 * m)}H${n(x + 0.1 * m)}V${n(y)}Z`, blend('#7b5242', HAZE, far)),
    shape(
      `M${n(x)} ${n(y - 5 * m)}C${n(x + 0.9 * m)} ${n(y - 3.8 * m)} ${n(x + 1.15 * m)} ${n(y - 1.1 * m)} ${n(x)} ${n(y - 0.9 * m)}C${n(x - 1.15 * m)} ${n(y - 1.1 * m)} ${n(x - 0.9 * m)} ${n(y - 3.8 * m)} ${n(x)} ${n(y - 5 * m)}Z`,
      blend('#4f9468', HAZE, far),
    ),
    shape(
      `M${n(x)} ${n(y - 5 * m)}C${n(x + 0.9 * m)} ${n(y - 3.8 * m)} ${n(x + 1.15 * m)} ${n(y - 1.1 * m)} ${n(x)} ${n(y - 0.9 * m)}C${n(x + 0.42 * m)} ${n(y - 2 * m)} ${n(x + 0.35 * m)} ${n(y - 3.6 * m)} ${n(x)} ${n(y - 5 * m)}Z`,
      '#2f6650',
      { o: 0.5 * (1 - far) },
    ),
    `</g>`,
  );

/** A camera that looks straight down the street. `eye` is its height in metres, `hor` where the horizon is in the picture. */
type Cam = { eye: number; hor: number; x: number; zoom: number };
const CAM: Cam = { eye: 1.6, hor: 176, x: 180, zoom: 250 };
const see = (c: Cam, X: number, Y: number, Z: number): Point => [c.x + (c.zoom * X) / Z, c.hor + (c.zoom * (c.eye - Y)) / Z];
const far = (Z: number) => clamp((Z - 6) / 50) * 0.75;
const TREES = [6, 9, 13.5, 20, 30];
const ground = (c: Cam) =>
  J(
    shape(`M0 0H360V${n(c.hor)}H0Z`, '#d3e4fb'),
    dot(c.x + 76, c.hor - 104, 20, '#fff3cf'),
    shape(
      `M0 ${n(c.hor)}V${n(c.hor - 16)}Q50 ${n(c.hor - 40)} 104 ${n(c.hor - 18)}Q160 ${n(c.hor - 34)} 214 ${n(c.hor - 14)}Q280 ${n(c.hor - 38)} 360 ${n(c.hor - 12)}V${n(c.hor)}Z`,
      '#c3c9ea',
    ),
    shape(`M0 ${n(c.hor)}H360V360H0Z`, '#c3dda6'),
  );
const road = (c: Cam) =>
  J(
    poly([see(c, -2.9, 0, 1), see(c, -2.9, 0, 400), see(c, 2.9, 0, 400), see(c, 2.9, 0, 1)], '#eadfd2'),
    poly([see(c, -2.3, 0, 1), see(c, -2.3, 0, 400), see(c, 2.3, 0, 400), see(c, 2.3, 0, 1)], '#8f87ad'),
    range(14).map((i) =>
      poly([see(c, -0.08, 0, 1.5 + i * 2.4), see(c, -0.08, 0, 2.7 + i * 2.4), see(c, 0.08, 0, 2.7 + i * 2.4), see(c, 0.08, 0, 1.5 + i * 2.4)], '#fff7e8'),
    ),
  );
const HOUSES: [number, number, number, string][] = [
  [17, 26, 5.6, '#e9a487'],
  [11, 17, 4.6, '#f2cf8d'],
  [6.5, 11, 5.4, '#dd8d8f'],
  [2, 6.5, 4.5, '#efb98f'],
];
/** Houses on the left side of the street, far ones first. `show` from 0 to 1 per house. */
const houses = (c: Cam, show: (i: number) => number = () => 1) =>
  HOUSES.map(([a, b, h, col], i) => {
    const o = show(3 - i);
    if (o <= 0) return '';
    const wall = (y0: number, y1: number, z0: number, z1: number): Point[] => [
      see(c, -3.6, y0, z0),
      see(c, -3.6, y1, z0),
      see(c, -3.6, y1, z1),
      see(c, -3.6, y0, z1),
    ];
    const f = far((a + b) / 2);
    const w = (b - a) / 3;
    return J(
      `<g opacity="${soft(o)}">`,
      poly([see(c, -3.6, 0, a), see(c, -3.6, h, a), see(c, -14, h, a), see(c, -14, 0, a)], blend(blend(col, '#5b3a62', 0.28), HAZE, f)),
      poly(wall(0, h, a, b), blend(col, HAZE, f)),
      poly(wall(h - 0.28, h, a, b), blend('#9a5a66', HAZE, f)),
      range(3).map((j) =>
        J(
          poly(wall(2.9, 3.9, a + w * (j + 0.28), a + w * (j + 0.72)), blend('#fff3d6', HAZE, f)),
          j === 1
            ? poly(wall(0, 2, a + w * 1.28, a + w * 1.72), blend('#8a4a5f', HAZE, f))
            : poly(wall(0.9, 1.9, a + w * (j + 0.28), a + w * (j + 0.72)), blend('#fff3d6', HAZE, f)),
        ),
      ),
      `</g>`,
    );
  });
const trees = (c: Cam, show: (i: number) => number = () => 1) =>
  range(5).map((q) => {
    const i = 4 - q;
    const o = show(i);
    const [x, y] = see(c, 4, 0, TREES[i]);
    return o > 0 && tree(x, y, (c.zoom / TREES[i]) * mix(0.7, 1, o), far(TREES[i]), o);
  });

/** Someone 1.7 metres tall, with eyes at 1.6 metres. */
const walker = (c: Cam, X: number, Z: number, col: string) => {
  const [x, y] = see(c, X, 0, Z);
  const m = c.zoom / Z;
  return J(
    `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(0.42 * m)}" ry="${n(0.07 * m)}" fill="${INK}" opacity=".22"/>`,
    shape(`M${n(x - 0.1 * m)} ${n(y)}V${n(y - 0.8 * m)}M${n(x + 0.1 * m)} ${n(y)}V${n(y - 0.8 * m)}`, 'none', { line: '#54406f', w: 0.14 * m }),
    shape(`M${n(x - 0.25 * m)} ${n(y - 0.66 * m)}Q${n(x - 0.3 * m)} ${n(y - 1.44 * m)} ${n(x)} ${n(y - 1.44 * m)}T${n(x + 0.25 * m)} ${n(y - 0.66 * m)}Z`, col),
    dot(x, y - 1.57 * m, 0.14 * m, '#9a5f48'),
    shape(`M${n(x - 0.15 * m)} ${n(y - 1.57 * m)}a${n(0.15 * m)} ${n(0.15 * m)} 0 0 1 ${n(0.3 * m)} 0Z`, '#3a2346'),
  );
};

// The fence: posts at equal distances along a straight line. The last point is where that line vanishes.
const FV: Point = [326, 150];
const post = (i: number): [Point, Point] => {
  const k = 3 / (3 + i);
  return [
    [mix(FV[0], 44, k), mix(FV[1], 62, k)],
    [mix(FV[0], 44, k), mix(FV[1], 306, k)],
  ];
};

// The house with two vanishing points.
const L: Point = [12, 196];
const R: Point = [348, 196];
const CT: Point = [176, 128];
const CB: Point = [176, 270];
const [LT, LB] = [onLine(CT, L, 92), onLine(CB, L, 92)];
const [RT, RB] = [onLine(CT, R, 272), onLine(CB, R, 272)];
/** The middle of the right wall, found with two diagonals. */
const MIDDLE = cross([CT, RB], [CB, RT]);
const TIP: Point = [MIDDLE[0], 62];
const FOOT = onLine(CB, R, MIDDLE[0]);
const BACK = onLine(TIP, L, cross([FOOT, L], [LB, R])[0]);
/** Part of a wall. `u` and `v` are measured along the wall on the page, `p` and `q` up the corner. */
const patch = (v: Point, x0: number, x1: number, p: number, q: number, c: string) => {
  const [a, b]: Point[] = [
    [176, mix(CB[1], CT[1], p)],
    [176, mix(CB[1], CT[1], q)],
  ];
  return poly([onLine(a, v, x0), onLine(b, v, x0), onLine(b, v, x1), onLine(a, v, x1)], c);
};

const SCENES: Scene[] = [
  [
    'A flat street',
    9.5,
    'These trees are equally tall, and the road is equally wide. Draw them that way, and the street stands up like a ladder. How do we add depth?',
    (s) => {
      const k = grow(s, 2.8, 5.8);
      const c = CAM;
      const [a, b] = [see(c, -2.3, 0, 1.35), see(c, 2.3, 0, 1.35)];
      const edge = (X: number, t: number) => mix(180 + X * 30, see(c, X, 0, t ? 400 : 1.35)[0], k);
      const low = mix(360, a[1], k);
      const up = mix(20, c.hor, k);
      return J(
        shape('M0 0H360V360H0Z', '#c3dda6'),
        k > 0 &&
          `<g opacity="${soft(k)}"><clipPath id="perspective-sky"><rect width="360" height="${c.hor}"/></clipPath><g clip-path="url(#perspective-sky)">${ground(c)}</g></g>`,
        shape(`M${n(edge(-2.3, 0))} ${n(low)}L${n(edge(-2.3, 1))} ${n(up)}H${n(edge(2.3, 1))}L${n(edge(2.3, 0))} ${n(Math.max(low, b[1] * k))}Z`, '#8f87ad'),
        k < 1 && shape(`M180 ${n(mix(360, 360, k))}V${n(up + 6)}`, 'none', { line: '#fff7e8', w: 3, o: 1 - k, more: 'stroke-dasharray="16 16"' }),
        k > 0 &&
          `<g opacity="${soft(k)}">${range(14)
            .map((i) =>
              poly(
                [see(c, -0.08, 0, 1.5 + i * 2.4), see(c, -0.08, 0, 2.7 + i * 2.4), see(c, 0.08, 0, 2.7 + i * 2.4), see(c, 0.08, 0, 1.5 + i * 2.4)],
                '#fff7e8',
              ),
            )
            .join('')}</g>`,
        range(5).map((q) => {
          const i = 4 - q;
          return J(
            [-1, 1].map((side) => {
              const [x, y] = see(c, side * 4, 0, TREES[i]);
              const born = grow(s, 0.1 + i * 0.25, 0.5 + i * 0.25);
              return tree(mix(180 + side * 122, x, k), mix(342 - i * 66, y, k), mix(12 * born, c.zoom / TREES[i], k), far(TREES[i]) * k);
            }),
          );
        }),
        during(s, 1.6, 2.9, J(`<rect x="129" y="160" width="102" height="36" rx="18" fill="#fff"/>`, txt(180, 184, 'No depth', 17))),
        fade(s, 6.2, 180, 34, 'Now it goes far away', 18),
      );
    },
  ],
  [
    'Why far looks small',
    11.5,
    'Think of the picture as a sheet of glass. Light from each tree comes through it to your eye. A tree twice as far covers half the height.',
    (s) => {
      const E: Point = [38, 190];
      const G = 108;
      const base = 250;
      const top = 110;
      const one = (x: number, from: number, c: string, off: number) => {
        const k = clamp((s - from) / 1.3);
        const ends: Point[] = [
          [x, top],
          [x, base],
        ];
        const hit = ends.map((p) => onLine(E, p, G)[1]);
        return J(
          ends.map((p) => ray(p, E, k, c, 2, '5 5')),
          k === 1 && shape(`M${G + off} ${n(hit[0])}V${n(hit[1])}`, 'none', { line: c, w: 8 }),
        );
      };
      return J(
        shape('M0 0H360V250H0Z', '#dfeafc'),
        shape('M0 250H360V360H0Z', '#c3dda6'),
        s > 0.1 && tree(178, base, 28 * grow(s, 0.1, 0.8)),
        s > 4 && tree(318, base, 28 * grow(s, 4, 4.7)),
        shape(`M${G - 3} 76H${G + 3}V268H${G - 3}Z`, '#fff', { o: 0.75, line: '#8d76c4', w: 1.6 }),
        one(178, 1.4, PINK, 0),
        one(318, 5, '#3b6fc0', 0),
        shape(`M${E[0] - 20} ${E[1]}Q${E[0]} ${E[1] - 22} ${E[0] + 20} ${E[1]}Q${E[0]} ${E[1] + 22} ${E[0] - 20} ${E[1]}Z`, 'card', {
          line: '#8d76c4',
          w: 2.5,
        }),
        dot(E[0] + 7, E[1], 8, INK),
        fade(s, 0, E[0], 228, 'eye', 15),
        fade(s, 0, G, 62, 'glass', 15),
        // Distances, measured from the eye.
        s > 2.8 && J(shape(`M${E[0]} 284H178M${E[0]} 278v12M178 278v12`, 'none', { line: PINK, w: 2 }), fade(s, 2.8, G, 304, '1 step: 70 tall', 14.5)),
        s > 6.4 && J(shape(`M${E[0]} 326H318M${E[0]} 320v12M318 320v12`, 'none', { line: '#3b6fc0', w: 2 }), fade(s, 6.4, 178, 346, '2 steps: 35 tall', 14.5)),
      );
    },
  ],
  [
    'One vanishing point',
    12,
    `All lines that run straight away from you seem to meet at one ${term('perspective-point', 'vanishing point')}. Here it sits on the ${term('perspective-horizon', 'horizon')}, at the height of your eyes.`,
    (s) => {
      const c = CAM;
      const V: Point = [c.x, c.hor];
      const guides: [Point, number][] = [
        [see(c, -2.3, 0, 1.4), 1.8],
        [see(c, 2.3, 0, 1.4), 2],
        [see(c, 4, 0, 2.2), 2.8],
        [see(c, 4, 5, 2.2), 3],
        [see(c, -3.6, 0, 2), 3.8],
        [see(c, -3.6, 4.5, 2), 4],
      ];
      const paint = grow(s, 5, 6);
      const pale = 1 - 0.55 * grow(s, 9, 9.8);
      return J(
        `<g opacity="${soft(mix(0.35, 1, paint))}">${ground(c)}</g>`,
        paint > 0 && `<g opacity="${soft(paint)}">${road(c)}</g>`,
        houses(c, (i) => grow(s, 5.4 + i * 0.5, 6 + i * 0.5)),
        trees(c, (i) => grow(s, 7.2 + i * 0.35, 7.8 + i * 0.35)),
        `<g opacity="${soft(pale)}">${J(
          ray([0, c.hor], [360, c.hor], clamp(s / 1), '#3b6fc0', 2.5),
          guides.map(([p, from]) => ray(V, p, grow(s, from, from + 0.9), PINK, 2.2)),
        )}</g>`,
        s > 1 &&
          J(
            dot(...V, 7, PINK),
            `<circle cx="${V[0]}" cy="${V[1]}" r="${n(8 + 12 * ((s * 0.8) % 1))}" fill="none" stroke="${PINK}" stroke-width="2" opacity="${soft(1 - ((s * 0.8) % 1))}"/>`,
          ),
        during(s, 0.5, 4.8, `<text x="342" y="${c.hor - 46}" text-anchor="end" style="font-size:16px;font-weight:500">horizon</text>`),
        during(s, 1.2, 3.9, txt(120, c.hor - 46, 'vanishing point', 16)),
      );
    },
  ],
  [
    'Space the posts',
    13,
    'Equal gaps must shrink too. From the top of one post, draw through the middle of the next. You land at the foot of the third.',
    (s) => {
      const mid = (i: number): Point => [post(i)[0][0], (post(i)[0][1] + post(i)[1][1]) / 2];
      const up = (i: number, k: number) => k > 0 && ray(post(i)[1], post(i)[0], k, '#a86a4a', mix(13, 4, clamp(i / 5)));
      const born = [0.2, 1, 4, 6.4, 7.6, 8.5, 9.2, 9.7];
      const line = (i: number, a: number, b: number) => ray(post(i)[0], post(i + 2)[1], clamp((s - a) / (b - a)), PINK, 3);
      const rails = grow(s, 9.6, 10.8);
      return J(
        shape(`M0 0H360V${FV[1]}H0Z`, '#ffe3cf'),
        dot(250, 96, 22, '#fff6df'),
        shape(`M0 ${FV[1]}Q70 112 150 138Q230 108 360 ${FV[1]}Z`, '#d9b6d3'),
        shape(`M0 ${FV[1]}H360V360H0Z`, '#cfd99a'),
        shape(`M0 ${FV[1]}H360V178Q200 176 0 236Z`, '#dfe3ae'),
        ray(FV, [-20, mix(FV[1], 62, 346 / 282)], 1, '#8d76c4', 1.6, '4 6'),
        ray(FV, [-20, mix(FV[1], 306, 346 / 282)], 1, '#8d76c4', 1.6, '4 6'),
        rails > 0 &&
          [0.2, 0.62].map((q) => {
            const at = (i: number): Point => [post(i)[0][0], mix(post(i)[0][1], post(i)[1][1], q)];
            const at2 = (i: number): Point => [post(i)[0][0], mix(post(i)[0][1], post(i)[1][1], q + 0.09)];
            const end = (f: (i: number) => Point): Point => [mix(f(0)[0], f(7)[0], rails), mix(f(0)[1], f(7)[1], rails)];
            return poly([at(0), end(at), end(at2), at2(0)], '#c48a63');
          }),
        range(8).map((q) => up(7 - q, grow(s, born[7 - q], born[7 - q] + 0.6))),
        dot(...FV, 5, PINK),
        during(s, 1.8, 9.4, J(dot(...mid(1), 6, '#fff'), dot(...mid(1), 4, PINK))),
        during(s, 2.4, 9.4, J(line(0, 2.4, 3.9))),
        during(s, 5, 9.4, J(dot(...mid(2), 5, PINK), line(1, 5, 6.3))),
        during(
          s,
          0.6,
          9.4,
          J(
            txt(post(0)[0][0], 42, '1', 18),
            fade(s, 1.4, post(1)[0][0], 66, '2', 18),
            fade(s, 4.4, post(2)[0][0], 84, '3', 17),
            fade(s, 6.8, post(3)[0][0], 97, '4', 16),
          ),
        ),
        during(s, 1.8, 9.4, txt(224, 336, 'middle of post 2', 16)),
        during(s, 1.8, 9.4, shape(`M${n(mid(1)[0] + 8)} ${n(mid(1)[1] + 10)}L206 316`, 'none', { line: INK, w: 1.5 })),
        fade(s, 10.8, 224, 336, 'Equal steps, all along', 18),
      );
    },
  ],
  [
    'Two vanishing points',
    13,
    'Facing the corner of a house? Each side now runs to its own vanishing point, and both sit on the horizon. Upright lines stay upright.',
    (s) => {
      const g = (a: number, b: number) => grow(s, a, b);
      const paint = g(8.4, 9.6);
      const line = 1 - 0.75 * g(9.6, 10.4);
      return J(
        shape('M0 0H360V196H0Z', blend('#f3ebff', '#cfe2fb', paint)),
        shape('M0 196H360V360H0Z', blend('#f3ebff', '#bcd9a4', paint)),
        paint > 0 &&
          J(
            `<g opacity="${soft(paint)}">`,
            shape('M0 196Q60 160 128 186Q230 150 360 180V196Z', '#b9c6e6'),
            poly([CB, RB, [RB[0] + 64, RB[1] + 20], [CB[0] + 82, CB[1] + 30]], INK, 0.16),
            poly([CT, CB, LB, LT], '#f7d9a8'),
            poly([CT, CB, RB, RT], '#e2a777'),
            poly([CT, TIP, RT], '#e2a777'),
            poly([CT, TIP, BACK, LT], '#b9505c'),
            poly([CT, TIP, [TIP[0] + 5, TIP[1] + 1], [CT[0] + 4, CT[1] + 5]], '#8f3a4b'),
            poly([TIP, RT, [RT[0] - 1, RT[1] + 7], [TIP[0], TIP[1] + 9]], '#8f3a4b'),
            // Equal widths on the wall look narrower further back.
            patch(L, 152.4, 129.2, 0.42, 0.74, '#fff6df'),
            patch(L, 112.6, 100.1, 0.42, 0.74, '#fff6df'),
            patch(R, 229.8, 252.9, 0, 0.62, '#7c3f58'),
            dot(TIP[0], 116, 8, '#fff6df'),
            `</g>`,
          ),
        `<g opacity="${soft(line)}">${J(
          ray([0, 196], [360, 196], clamp(s / 0.8), '#3b6fc0', 2.5),
          ray(CB, CT, g(1.8, 2.5), INK, 4),
          [CT, CB].map((p) => J(ray(p, L, g(2.8, 3.7), PINK, 2), ray(p, R, g(3.7, 4.6), PINK, 2))),
          ray(LB, LT, g(4.8, 5.3), INK, 3),
          ray(RB, RT, g(5, 5.5), INK, 3),
          ray(CT, RB, g(5.8, 6.3), '#8d76c4', 1.8, '4 5'),
          ray(CB, RT, g(5.8, 6.3), '#8d76c4', 1.8, '4 5'),
          ray(FOOT, TIP, g(6.3, 7), '#8d76c4', 1.8, '4 5'),
          ray(CT, TIP, g(7, 7.5), INK, 3),
          ray(RT, TIP, g(7, 7.5), INK, 3),
          ray(TIP, L, g(7.5, 8.1), PINK, 2),
          ray(LT, BACK, g(7.9, 8.3), INK, 3),
        )}</g>`,
        s > 0.9 && J(dot(...L, 7, PINK), dot(...R, 7, PINK)),
        during(s, 1, 8, J(txt(40, 158, 'point 1', 15), txt(320, 158, 'point 2', 15))),
        during(s, 6.3, 8, fade(s, 6.3, 250, 322, 'Diagonals find the middle', 15)),
        fade(s, 9.8, 180, 336, 'Both sides, one horizon', 18),
      );
    },
  ],
  [
    'Move your eyes',
    13,
    'The horizon follows your eye height. Sit low, and people rise above it. Stand on flat ground, and the eyes of people your height touch it.',
    (s) => {
      const stops = [0.6, 3.2, 5, 8.6, 10.4];
      const eye = follow(s, stops, [
        [0.7, 236],
        [0.7, 236],
        [1.6, 176],
        [1.6, 176],
        [4.6, 86],
      ]);
      const c: Cam = { ...CAM, eye: eye[0], hor: eye[1] };
      const label = (a: number, b: number, t: string) =>
        during(
          s,
          a,
          b,
          J(`<rect x="${180 - t.length * 4.6 - 16}" y="14" width="${t.length * 9.2 + 32}" height="34" rx="17" fill="#fff"/>`, txt(180, 37, t, 17)),
        );
      return J(
        ground(c),
        road(c),
        houses(c),
        trees(c),
        walker(c, 0.5, 15, '#6a7fd0'),
        walker(c, -1.25, 8.5, '#f2b84b'),
        walker(c, 1.35, 5, '#d9578f'),
        shape(`M0 ${n(c.hor)}H360`, 'none', { line: '#3b6fc0', w: 2.5, more: 'stroke-dasharray="9 6"' }),
        label(0, 3.2, 'Sitting low'),
        label(5, 8.6, 'Standing'),
        label(10.4, 99, 'On a balcony'),
      );
    },
    'composition',
  ],
  [
    'Recap',
    9,
    'Try it on a photo of a street. Lay a ruler along the kerbs and rooftops. Where the lines cross, you find the height of the camera.',
    recap([
      ['Twice as far', 'half as tall'],
      ['Horizon', 'your eye height'],
      ['Seen straight on', 'one vanishing point'],
      ['Seen at a corner', 'two vanishing points'],
      ['Equal gaps', 'shrink with distance'],
      ['Upright lines', 'upright, if you look level'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Perspective',
    summary: 'Depth on flat paper',
    scenes: SCENES,
    more: [
      ['#composition', 'Composition'],
      ['#value-contrast', 'Light and dark'],
    ],
  },
  words: {
    'perspective-point': [
      'Vanishing point',
      'The spot in a picture where parallel lines seem to meet. Each direction has its own. Level lines vanish on the horizon. A road going uphill vanishes above it.',
    ],
    'perspective-horizon': ['Horizon', 'In a drawing, a level line at the height of the viewer’s eyes. It is there even when houses or hills hide it.'],
  },
  questions: [
    [
      'Is the vanishing point always in the middle of the picture?',
      [
        'No. It is where the lines point to, and that depends on where you stand and look.',
        'In one-point perspective it is straight ahead of the viewer, but the picture can be cropped to either side.',
        'With two points, one or both often lie outside the paper.',
        'If the two points are very close together, the corner of a box looks stretched and too sharp.',
      ],
    ],
    [
      'When do upright lines stop being upright in a picture?',
      [
        'When you tilt your head or camera up or down.',
        'Looking up at a tall building makes its sides lean towards each other.',
        'This adds a third vanishing point, high above or far below.',
        'With a level view, upright lines stay parallel.',
      ],
    ],
    [
      'You draw two people of the same height on flat ground, one near and one far. Where do their heads go?',
      [
        'If your eyes are as high as theirs, both pairs of eyes touch the horizon.',
        'Only their feet move: nearer feet stand lower in the picture.',
        'If you look from a balcony, both heads are below the horizon.',
        'A head drawn far above the line makes that person look like a giant, or as if standing on something.',
      ],
    ],
  ],
};
