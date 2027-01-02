import { term } from '../../content/terms';
import { clamp, mix, recap, seg, type Point, type Scene } from '../../draw';
import { dot, fade, grow, head, J, range } from '../../stories/kit';
import { arc, during, shape } from '../../stories/shapes';
import type { Page } from '..';

const n = (v: number) => v.toFixed(1);
/** Three decimals, so that a fade is smooth. */
const soft = (v: number) => v.toFixed(3);
/** The colour between two colours. */
const blend = (a: string, b: string, k: number) =>
  `#${[1, 3, 5]
    .map((i) =>
      Math.round(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), k))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;

/** The painters’ wheel, clockwise from red at the top. */
const WHEEL = ['#dc4440', '#e8692f', '#f08c2e', '#f5ae2e', '#f7d038', '#a9c646', '#4fa65a', '#2f9a94', '#3b76c9', '#5b5fc0', '#8653b0', '#b8467f'];
const [RED, , ORANGE, , YELLOW, , GREEN, , BLUE] = WHEEL;
const at = (x: number, y: number, r: number, i: number): Point => [x + r * Math.sin((i * Math.PI) / 6), y - r * Math.cos((i * Math.PI) / 6)];
const wedge = (x: number, y: number, r: number, hole: number, i: number, o = 1) =>
  shape(
    `M${at(x, y, hole, i - 0.47).map(n)}L${at(x, y, r, i - 0.47).map(n)}A${r} ${r} 0 0 1 ${at(x, y, r, i + 0.47).map(n)}L${at(x, y, hole, i + 0.47).map(n)}A${hole} ${hole} 0 0 0 ${at(x, y, hole, i - 0.47).map(n)}Z`,
    WHEEL[i],
    { o },
  );
/** The ring of twelve. `out` says how far each part is pulled out, `o` how strong it is. */
const wheel = (x: number, y: number, r: number, hole: number, out: (i: number) => number = () => 0, o: (i: number) => number = () => 1) =>
  range(12).map((i) => wedge(x, y, r + out(i), hole, i, o(i)));

const fruit = (x: number, y: number, r: number, c: string) =>
  J(
    dot(x, y, r, c),
    // The shaded side, then the light.
    shape(
      `M${x + r * 0.45} ${y - r * 0.89}A${r} ${r} 0 1 1 ${x - r * 0.89} ${y + r * 0.45}A${r * 1.15} ${r * 1.15} 0 0 0 ${x + r * 0.45} ${y - r * 0.89}Z`,
      '#8c2d10',
      { o: 0.2 },
    ),
    `<ellipse cx="${x - r * 0.36}" cy="${y - r * 0.4}" rx="${r * 0.22}" ry="${r * 0.15}" fill="#fff" opacity=".55" transform="rotate(-38 ${x - r * 0.36} ${y - r * 0.4})"/>`,
    shape(`M${x - 3} ${y - r * 0.72}l3 3l3 -3`, 'none', { line: '#7a4a1e', w: 2 }),
  );
type Paint = { wall: string; cloth: string; bowl: string; fruit?: string; leaf?: string };
/** A bowl of oranges on a table. */
const still = ({ wall, cloth, bowl, fruit: c = ORANGE, leaf = '#4f8f54' }: Paint) =>
  J(
    shape('M0 0H360V252H0Z', wall),
    shape('M0 252H360V360H0Z', cloth),
    shape('M0 252H360V258H0Z', '#3a1a30', { o: 0.14 }),
    `<ellipse cx="206" cy="318" rx="112" ry="13" fill="#3a1a30" opacity=".2"/>`,
    fruit(128, 176, 38, c),
    fruit(236, 178, 37, c),
    shape('M184 116C176 92 190 76 222 74C222 98 208 114 184 116Z', leaf),
    shape('M184 116C196 104 206 92 216 80', 'none', { line: '#dff0c8', w: 1.6, o: 0.8 }),
    fruit(182, 152, 41, c),
    shape('M72 196H292C290 262 242 302 182 302S74 262 72 196Z', bowl),
    shape('M292 196C290 262 242 302 182 302C160 302 142 297 127 289C196 288 246 254 254 196Z', '#3a1a30', { o: 0.14 }),
    shape('M84 214C90 244 106 264 124 276', 'none', { line: '#fff', w: 5, o: 0.5 }),
    shape('M144 298H220L226 316H138Z', bowl),
    shape('M144 298H220L226 316H138Z', '#3a1a30', { o: 0.18 }),
    shape('M68 192H296a5 5 0 0 1 0 10H68a5 5 0 0 1 0 -10Z', blend(bowl, '#ffffff', 0.35)),
  );

const TAN = '#e59a55';
const eye = (x: number, y: number) =>
  J(
    shape(`M${x - 28} ${y}Q${x} ${y - 30} ${x + 28} ${y}Q${x} ${y + 30} ${x - 28} ${y}Z`, 'card', { line: '#8d76c4', w: 2.5 }),
    dot(x, y, 11, '#8d76c4'),
    dot(x, y, 5, '#4b2340'),
  );
/** Where a paint soaks up a ray: a few rings that fade away. */
const soak = (s: number, a: number, x: number, y: number, c: string) =>
  s > a &&
  range(3)
    .map(
      (i) =>
        `<circle cx="${x}" cy="${y}" r="${n(5 + 7 * i * clamp((s - a) / 1))}" fill="none" stroke="${c}" stroke-width="2.5" opacity="${soft(0.9 - i * 0.28)}"/>`,
    )
    .join('');

/** Where the edges of two equal circles cross: first the point nearer to `m`, then the other one. */
const meet = (p: Point, q: Point, r: number, m: Point): Point[] => {
  const [dx, dy] = [q[0] - p[0], q[1] - p[1]];
  const d = Math.hypot(dx, dy);
  const h = Math.sqrt(Math.max(0, r * r - (d * d) / 4));
  const side = (e: number): Point => [(p[0] + q[0]) / 2 - (e * h * dy) / d, (p[1] + q[1]) / 2 + (e * h * dx) / d];
  return [side(1), side(-1)].sort((a, b) => Math.hypot(a[0] - m[0], a[1] - m[1]) - Math.hypot(b[0] - m[0], b[1] - m[1]));
};
/** Red, green and blue light, `far` from the middle. Every overlap is drawn as its own shape, in the colour that the lights add up to. */
const lamps = (x: number, y: number, far: number, r: number) => {
  const c = [0, 4, 8].map((i) => at(x, y, far, i));
  const pairs = [0, 1, 2].map((i) => meet(c[i], c[(i + 1) % 3], r, [x, y]));
  const to = (p: Point) => `A${n(r)} ${n(r)} 0 0 1 ${p.map(n)}`;
  return J(
    c.map((p, i) => dot(p[0], p[1], r, ['#ff2a2a', '#2aff2a', '#2a2aff'][i])),
    far * Math.sqrt(3) < 2 * r && pairs.map(([p, q], i) => shape(`M${p.map(n)}${to(q)}${to(p)}Z`, ['#ffff4d', '#4dffff', '#ff4dff'][i])),
    far < r && shape(`M${pairs[0][0].map(n)}${to(pairs[1][0])}${to(pairs[2][0])}${to(pairs[0][0])}Z`, '#ffffff'),
  );
};

const PAIRS: [number, string][] = [
  [2, '#7d6a5c'],
  [0, '#7a5b44'],
  [4, '#917650'],
];

const SCENES: Scene[] = [
  [
    'One orange, two walls',
    9,
    'The orange paint on this fruit never changes. Only the wall does. Why does the fruit sink into one wall and glow in front of the other?',
    (s) => {
      const k = grow(s, 1.8, 3.8);
      return J(
        still({ wall: blend(TAN, '#3f74bd', k), cloth: blend('#f0c48e', '#e9e4f2', k), bowl: '#fbf1e2' }),
        during(s, 0.2, 1.8, `<text x="180" y="40" text-anchor="middle" style="font-size:19px;font-weight:600">Orange wall</text>`),
        fade(s, 4, 180, 40, 'Blue wall', 19, 'fill:#fff;font-weight:600'),
        fade(s, 5.2, 180, 346, 'The same orange paint', 17),
      );
    },
  ],
  [
    'Build the wheel',
    11.5,
    `Painters often start with ${term('colour-wheel-primaries', 'red, yellow and blue')}. Mix two, and put the new colour between its parents. The full ring is the colour wheel.`,
    (s) => {
      const [x, y, r] = [180, 180, 118];
      const ring = (i: number) => clamp((s - 7.4 - i * 0.12) / 0.4);
      const blobs: [number, number, number, number, string][] = [
        [0, 4, 2, 1.8, 'orange'],
        [4, 8, 6, 3.6, 'green'],
        [8, 12, 10, 5.4, 'violet'],
      ];
      return J(
        // A little of each parent slides along the ring and meets in the middle.
        blobs.map(([a, b, to, from]) => {
          const k = grow(s, from, from + 1.2);
          if (k <= 0 || ring(to) === 1) return '';
          if (k === 1) return dot(...at(x, y, r, to), 34, WHEEL[to]);
          const [p, q] = [at(x, y, r, mix(a, to, k)), at(x, y, r, mix(b, to, k))];
          return J(dot(...p, 20 + 6 * k, blend(WHEEL[a], WHEEL[to], k)), dot(...q, 20 + 6 * k, blend(WHEEL[b % 12], WHEEL[to], k)));
        }),
        [0, 4, 8].map((i, j) => ring(i) < 1 && dot(...at(x, y, r, i), 38 * grow(s, 0.1 + j * 0.3, 0.7 + j * 0.3), WHEEL[i])),
        s > 7.4 && wheel(x, y, 166, 72, undefined, ring),
        blobs.map(([a, , to, from, t], j) => {
          const [[u, v], [p, q]] = [at(x, y, r, a), at(x, y, r, to)];
          return J(
            fade(s, 0.7 + j * 0.3, u, v + 6, ['red', 'yellow', 'blue'][j], 17, a === 4 ? '' : 'fill:#fff'),
            fade(s, from + 1.2, p, q + 6, t, 16, to === 2 ? '' : 'fill:#fff'),
          );
        }),
        fade(s, 9, 180, 186, 'Colour wheel', 18),
      );
    },
  ],
  [
    'Paint removes light',
    12,
    'White light holds every colour. This blue-green paint soaks up red, and the yellow paint soaks up blue. Mostly green comes back, so together they look green.',
    (s) => {
      const top = 64;
      const red = 196;
      const blue = 246;
      const down = (x: number, c: string, end: number, a: number, b: number) =>
        shape(`M${x} ${top}V${n(mix(top, end, clamp((s - a) / (b - a))))}`, 'none', { line: c, w: 9 });
      const back = clamp((s - 7) / 1.4);
      return J(
        shape('M24 170H336V222H24Z', '#54bfc6'),
        shape('M24 222H336V274H24Z', YELLOW),
        shape('M24 274H336V322H24Z', 'card'),
        s > 0.3 && down(56, RED, red, 0.3, 2),
        soak(s, 2, 56, red, '#a3302c'),
        s > 2.8 && down(112, BLUE, blue, 2.8, 4.6),
        soak(s, 4.6, 112, blue, '#2b599c'),
        s > 5.4 && down(168, GREEN, 272, 5.4, 7),
        back > 0 && shape(`M168 272L${n(168 + 118 * back)} ${n(272 - 192 * back)}`, 'none', { line: GREEN, w: 9 }),
        back === 1 && head([168, 272], [292, 70], GREEN, 20),
        eye(306, 46),
        fade(s, 0, 56, 50, 'red', 16),
        fade(s, 0, 112, 50, 'blue', 16),
        fade(s, 0, 168, 50, 'green', 16),
        fade(s, 8.4, 180, 346, 'Green is what is left', 17),
        `<text x="330" y="202" text-anchor="end" style="font-size:14.5px;font-weight:500">blue-green</text>`,
        `<text x="330" y="254" text-anchor="end" style="font-size:14.5px;font-weight:500">yellow</text>`,
        `<text x="330" y="304" text-anchor="end" style="font-size:14.5px;font-weight:500">white paper</text>`,
      );
    },
  ],
  [
    'Screens add light',
    10,
    `A screen works the other way. It starts black and adds red, green and blue light. All three together look ${term('colour-wheel-white', 'white')}.`,
    (s) => {
      const k = grow(s, 1, 3.6);
      return J(
        `<rect x="18" y="14" width="324" height="332" rx="30" fill="#1d1420"/>`,
        `<g opacity="${soft(clamp(s / 0.5))}">${lamps(180, 198, mix(108, 66, k), mix(44, 100, k))}</g>`,
        fade(s, 0.5, 180, mix(95, 76, k), 'red', 17, 'fill:#fff'),
        fade(s, 0.5, mix(274, 290, k), mix(258, 266, k), 'green', 17),
        fade(s, 0.5, mix(86, 70, k), mix(258, 266, k), 'blue', 17, 'fill:#fff'),
        fade(s, 4, 240, 170, 'yellow', 16),
        fade(s, 4.8, 180, 274, 'cyan', 16),
        fade(s, 5.6, 120, 170, 'magenta', 15),
        fade(s, 6.6, 180, 205, 'white', 18),
      );
    },
  ],
  [
    'Opposites',
    12.5,
    `Colours across the wheel are ${term('colour-wheel-opposite', 'complementary')}. Side by side they make each other look stronger. Mixed as paint, they turn dull.`,
    (s) => {
      const now = s < 2.6 ? 0 : s < 4.8 ? 1 : 2;
      const turn = s < 2.6 ? 2 : s < 4.8 ? 2 - 2 * grow(s, 2.6, 3.4) : 4 * grow(s, 4.8, 5.6);
      const on = (i: number) => i === PAIRS[now][0] || i === PAIRS[now][0] + 6;
      const [a, b] = [at(180, 112, 42, turn), at(180, 112, 42, turn + 6)];
      return J(
        wheel(
          180,
          112,
          90,
          52,
          (i) => (on(i) ? 10 : 0),
          (i) => (on(i) || s < 0.5 ? 1 : 0.4),
        ),
        shape(`M${a.map(n)}L${b.map(n)}`, 'none', { line: '#4b2340', w: 3 }),
        head([180, 112], a, '#4b2340', 11),
        head([180, 112], b, '#4b2340', 11),
        PAIRS.map(([i, mud], j) => {
          const from = 0.9 + j * 2.2;
          const x = 144 + j * 84;
          const k = grow(s, from, from + 0.6);
          const m = grow(s, 7.6 + j * 0.5, 8.6 + j * 0.5);
          return (
            k > 0 &&
            J(
              `<g opacity="${soft(k)}"><rect x="${x - 37}" y="222" width="74" height="66" rx="12" fill="${WHEEL[i + 6]}"/>${dot(x, 255, 21, WHEEL[i])}</g>`,
              m > 0 && J(dot(x - 18 * (1 - m), 324, 15, blend(WHEEL[i], mud, m)), dot(x + 18 * (1 - m), 324, 15, blend(WHEEL[i + 6], mud, m))),
            )
          );
        }),
        fade(s, 1, 54, 253, 'side by', 15),
        fade(s, 1, 54, 272, 'side', 15),
        fade(s, 7.6, 54, 329, 'mixed', 15),
      );
    },
  ],
  [
    'Neighbours, plus one',
    11,
    'Neighbours on the wheel feel calm together. Put one thing in an opposite colour, and the eye usually goes there first.',
    (s) => {
      const k = grow(s, 0.5, 2.6);
      const blue = grow(s, 5.4, 7);
      const warm = (i: number) => i >= 1 && i <= 4;
      return J(
        still({
          wall: blend('#d9d2e2', '#f8d57c', k),
          cloth: blend('#bcb3ca', '#dd6b3c', k),
          bowl: blend(blend('#efeaf4', '#f2a54a', k), '#2f6fc2', blue),
          leaf: blend('#4f8f54', '#c98a2b', k),
        }),
        `<circle cx="62" cy="62" r="54" fill="var(--card)"/>`,
        wheel(
          62,
          62,
          42,
          18,
          (i) => (warm(i) ? 7 * k : i === 8 ? 7 * blue : 0),
          (i) => mix(1, warm(i) ? 1 : i === 8 ? mix(0.22, 1, blue) : 0.22, k),
        ),
        during(s, 2.6, 5, fade(s, 2.6, 226, 40, 'Four neighbours: calm', 17)),
        fade(s, 7, 226, 40, 'One opposite: look here', 17),
        s > 7 && arc([300, 54], [292, 184], -30, { k: seg(s, 7, 7.8), color: '#4b2340' }),
      );
    },
    'composition',
  ],
  [
    'Recap',
    9,
    'Painting a room or making a slide? Let one colour family cover most of it, and keep its opposite for the one thing that matters.',
    recap([
      ['Paint', 'takes light away'],
      ['Screens', 'add light'],
      ['Opposites', 'strong side by side'],
      ['Mixed opposites', 'dull browns and greys'],
      ['Neighbours', 'calm together'],
      ['Every rule here', 'a guide, not a law'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'The colour wheel',
    summary: 'Which colours go together, and why',
    scenes: SCENES,
    more: [
      ['#value-contrast', 'Light and dark'],
      ['#sky-blue', 'Why the sky is blue'],
    ],
  },
  words: {
    'colour-wheel-primaries': [
      'Red, yellow and blue',
      'The traditional painters’ starting colours. They are a useful habit, not a law. No three paints can mix every colour. Printers use cyan, magenta and yellow, which give cleaner mixes, plus black.',
    ],
    'colour-wheel-white': [
      'White on a screen',
      'Each dot of a screen holds tiny red, green and blue lights, too small to see one by one. Our eyes have three kinds of colour cells, so three lights are enough to copy most colours.',
    ],
    'colour-wheel-opposite': [
      'Complementary colours',
      'Colours that sit across from each other on a wheel. The pairs depend on the wheel. Blue faces orange on the painters’ wheel, but yellow on the wheel for light.',
    ],
  },
  questions: [
    [
      'Why does mixing many paints give a dark brown, while mixing many lights gives white?',
      [
        'Each paint soaks up some of the light that falls on it.',
        'More paints soak up more colours, so less light comes back.',
        'Each lamp sends out light of its own, so more lamps mean more light.',
        'Red, green and blue light together excite all our colour cells, and we see white.',
      ],
    ],
    [
      'Blue and yellow paint make green. Do blue and yellow light make green too?',
      [
        'No. Blue and yellow light together look close to white.',
        'Paints make green because green is the light that both of them leave over.',
        'Lights are added, so nothing is taken away.',
        'On a screen, yellow is red and green light. Adding blue completes the three.',
      ],
    ],
    [
      'Why can orange text on a blue background be tiring to read?',
      [
        'Opposite colours can seem to shake at their edges when they are equally light.',
        'The eye reads shapes mostly from light and dark, not from colour.',
        'Make one of them much lighter or darker, and it becomes easy to read.',
      ],
    ],
  ],
};
