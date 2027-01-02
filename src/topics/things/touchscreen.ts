import { term } from '../../content/terms';
import { clamp, recap, txt, type Point, type Scene } from '../../draw';
import { dot, fade, grow, J, range } from '../../stories/kit';
import { cell, during, follow, shape } from '../../stories/shapes';
import type { Page } from '..';

const PINK = '#d9578f';
const LINE = '#8d76c4';
const SKIN = '#f3c3a2';
const DRIVE = '#5f9fe0';
const SENSE = '#e0a02e';
const n = (v: number) => v.toFixed(1);
/** A finger from the side. Its tip is at x, y. It comes from above, leaning by `turn` degrees. */
const finger = (x: number, y: number, z = 1, turn = 0) =>
  `<g transform="translate(${n(x)} ${n(y)}) rotate(${turn}) scale(${z})">${J(
    shape('M-30 -200V-34C-30 -12 -17 0 0 0S30 -12 30 -34V-200Z', SKIN),
    shape('M14 -12C26 -18 29 -28 29 -44C22 -46 15 -40 13 -30Z', '#fbe3d3'),
    shape('M-29 -84Q-16 -79 -2 -83M-29 -92Q-18 -88 -8 -91', 'none', { line: '#d99d78', w: 2 }),
  )}</g>`;
/** A plastic pen whose tip is at x, y. */
const pen = (x: number, y: number, turn = 24) =>
  `<g transform="translate(${n(x)} ${n(y)}) rotate(${turn})">${J(shape('M0 0L-8 -26H8Z', '#fff', { line: LINE, w: 1.5 }), shape('M-10 -26H10V-190H-10Z', '#8fb7ee'), shape('M-10 -42H10', 'none', { line: '#fff', w: 3 }))}</g>`;

/** The side view: field lines climb from the drive line, through the glass, and come back down to the sense line. */
const GLASS = 128;
const side = (s: number, near: number) => {
  // The field swings to and fro with the voltage, so the dashes do too.
  const wave = Math.sin(s * 4);
  return J(
    shape(`M20 ${GLASS}H340V${GLASS + 64}H20Z`, '#cde2ff', { o: 0.85 }),
    shape(`M20 ${GLASS}H340`, 'none', { line: '#8fb7ee', w: 3 }),
    shape('M20 272H340V290H20Z', DRIVE),
    shape('M154 214H206V230H154Z', SENSE),
    [-1, 1].flatMap((d) =>
      range(4).map((i) => {
        const out = 36 + i * 22;
        // The outer lines rise highest. A finger on the glass catches them.
        const caught = i >= 2 ? near : 0;
        const to = (free: number, held: number) => free + (held - free) * caught;
        const top = 194 - i * 46;
        const a: Point = [180 + d * out, 270];
        const c1: Point = [180 + d * to(out + 12, out + 16), to(top, 150 + (3 - i) * 20)];
        const c2: Point = [180 + d * to(16 + i * 12, 40 - (3 - i) * 14), to(top, 158)];
        const end: Point = [180 + d * to(20 - i * 5, i === 2 ? 7 : 19), to(213, GLASS - 2)];
        return shape(`M${a.map(n)}C${c1.map(n)} ${c2.map(n)} ${end.map(n)}`, 'none', {
          line: caught > 0.5 ? '#a83a74' : PINK,
          w: 2.8,
          o: 0.4 + 0.6 * Math.abs(wave),
          more: `stroke-dasharray="8 6" stroke-dashoffset="${n(14 * Math.cos(s * 4))}"`,
        });
      }),
    ),
    range(9).map((i) => txt(44 + i * 34, 286, wave > 0 ? '+' : '−', 15, 'fill:#fff')),
  );
};
const meter = (v: number) =>
  J(
    `<rect x="116" y="306" width="206" height="20" rx="10" fill="var(--card)"/>`,
    `<rect x="116" y="306" width="${n(206 * v)}" height="20" rx="10" fill="${SENSE}"/>`,
    txt(62, 322, 'Received', 16),
  );

/** How strongly a fingertip at `f` is felt at a crossing `p`, from 0 to 1. */
const felt = (p: Point, f: Point, wide: number) => Math.exp(-((p[0] - f[0]) ** 2 + (p[1] - f[1]) ** 2) / (2 * wide * wide));

const SCENES: Scene[] = [
  [
    'Finger yes, pen no',
    10,
    'Touch a phone with your finger, and it reacts. Tap it with a plastic pen, even hard, and nothing happens. So it is not feeling pressure. But what?',
    (s) => {
      const a = grow(s, 0.3, 1.2);
      const k = clamp((s - 1.2) / 1.2);
      // The pen comes down and taps three times.
      const tap = s < 5 ? 1 - grow(s, 4, 5) : s < 7.4 ? 0.14 * Math.abs(Math.sin(((s - 5) / 0.8) * Math.PI)) : 0;
      const body = (x: number, glow: string) =>
        J(
          `<rect x="${x - 78}" y="172" width="156" height="210" rx="24" fill="#4b3a6b"/><rect x="${x - 69}" y="181" width="138" height="210" rx="16" fill="${glow}"/>`,
          range(6).map(
            (i) =>
              `<rect x="${x - 58 + (i % 3) * 42}" y="${196 + Math.floor(i / 3) * 42}" width="32" height="32" rx="9" fill="var(--${['mint', 'lav', 'butter', 'peach', 'sky', 'hot'][i]})"/>`,
          ),
        );
      return J(
        body(94, '#fff'),
        body(266, '#fff'),
        s > 1.2 && dot(94, 212, 15 + 15 * grow(s, 1.2, 1.9), '#f7a8c8', 0.7),
        s > 1.2 && k < 1 && `<circle cx="94" cy="212" r="${n(20 + 44 * k)}" fill="none" stroke="${PINK}" stroke-width="4" opacity="${n(1 - k)}"/>`,
        finger(94 - 30 * (1 - a), 212 - 150 * (1 - a), 1.1, -8),
        s > 4 && pen(266 + 60 * tap, 212 - 150 * tap),
        during(s, 1.8, 99, `<rect x="36" y="296" width="116" height="36" rx="12" fill="var(--mint)"/>${txt(94, 319.5, 'App opens', 16)}`),
        fade(s, 7.4, 266, 319.5, 'Nothing', 17, 'fill:var(--hotink)'),
      );
    },
  ],
  [
    'A hidden grid',
    10,
    `Under the glass lie two sets of thin lines: rows, and columns above them. They are made of a material that ${term('touchscreen-ito', 'carries current but is clear')}.`,
    (s) => {
      const open = grow(s, 0.6, 3);
      // Each layer is a flat sheet seen at an angle.
      const at = (u: number, v: number, y: number): Point => [180 + (u - v) * 138, y + (u + v - 1) * 54];
      const sheet = (y: number, c: string, o = 1) =>
        shape(`M${[at(0, 0, y), at(1, 0, y), at(1, 1, y), at(0, 1, y)].map((p) => p.map(n)).join('L')}Z`, c, { line: '#fff', w: 2, o });
      const y = [0, 1, 2, 3].map((i) => 178 + (i - 1.5) * 68 * open + (i - 1.5) * 5);
      const line = (p: Point, q: Point, c: string) => shape(`M${p.map(n)}L${q.map(n)}`, 'none', { line: c, w: 4.5 });
      const at6 = range(6).map((i) => 0.1 + i * 0.16);
      return J(
        sheet(y[3], '#4b3a6b'),
        sheet(y[2], '#e9f2ff', 0.8),
        at6.map((v) => line(at(0.04, v, y[2]), at(0.96, v, y[2]), DRIVE)),
        sheet(y[1], '#fff6df', 0.8),
        at6.map((u) => line(at(u, 0.04, y[1]), at(u, 0.96, y[1]), SENSE)),
        sheet(y[0], '#cde2ff', 0.72),
        fade(s, 3.2, 40, y[0] - 24, 'Glass', 16),
        fade(s, 3.9, 314, y[1] - 32, 'Columns', 16),
        fade(s, 4.6, 40, y[2] + 42, 'Rows', 16),
        fade(s, 5.3, 314, y[3] + 42, 'Display', 16),
      );
    },
  ],
  [
    'A field at each crossing',
    10,
    `The phone makes the voltage on a row swing up and down. The row and column do not touch, but an ${term('touchscreen-field', 'electric field')} links them.`,
    (s) =>
      J(
        txt(180, 40, 'Side view of one crossing', 17),
        side(s, 0),
        fade(s, 0.3, 48, 166, 'Glass', 16),
        fade(s, 1.6, 180, 250, 'column', 14.5),
        fade(s, 0.9, 322, 258, 'row', 14.5),
        meter(grow(s, 2.2, 3.6)),
        fade(s, 4, 219, 348, 'Full signal: no finger', 15),
      ),
    'induction',
  ],
  [
    'Your finger takes some',
    10.5,
    `Your body carries current, as it is full of salty water. A finger near the glass draws part of the field to itself. The column receives less.`,
    (s) => {
      const k = grow(s, 0.8, 3.4);
      const near = grow(s, 2.6, 4);
      return J(
        side(s, near),
        finger(180, GLASS - 2 - 74 * (1 - k), 1.2),
        txt(48, 166, 'Glass', 16),
        txt(180, 250, 'column', 14.5),
        txt(322, 258, 'row', 14.5),
        meter(1 - 0.3 * near),
        near > 0.1 && `<rect x="${n(322 - 62 * near)}" y="306" width="${n(62 * near)}" height="20" rx="8" fill="#f7a8c8"/>`,
        fade(s, 4.8, 219, 350, 'Less signal: a touch', 16, 'fill:var(--hotink)'),
      );
    },
  ],
  [
    'Row by row',
    11,
    'The chip drives one row at a time and reads every column. So each crossing has its own reading. A full scan can take under 0.01 seconds.',
    (s) => {
      const [x0, y0, gx, gy] = [66, 42, 46, 32];
      const tips: Point[] = [
        [1.1, 1.9],
        [4, 4.1],
      ];
      const t = Math.max(0, s - 0.6);
      // One full scan, and then again down to the second finger.
      const first = Math.min(11, Math.floor(t / 0.72));
      const row = first % 7;
      const drop = (r: number, c: number) =>
        Math.min(
          1,
          tips.reduce((a, [u, v]) => a + felt([c, r], [u, v], 0.62), 0),
        );
      return J(
        `<rect x="36" y="18" width="290" height="236" rx="22" fill="var(--card)"/>`,
        tips.map(([u, v]) => `<ellipse cx="${n(x0 + u * gx)}" cy="${n(y0 + v * gy)}" rx="38" ry="34" fill="${SKIN}" opacity=".55"/>`),
        range(6).map((c) => shape(`M${x0 + c * gx} 30V242`, 'none', { line: SENSE, w: 3, o: 0.6 })),
        range(7).map((r) => shape(`M46 ${y0 + r * gy}H316`, 'none', { line: DRIVE, w: r === row ? 7 : 3, o: r === row ? 1 : 0.35 })),
        range(7).flatMap((r) =>
          range(6).map((c) => {
            const seen = first > r;
            return (seen || r === row) && dot(x0 + c * gx, y0 + r * gy, 4 + 9 * drop(r, c), drop(r, c) > 0.25 ? PINK : LINE);
          }),
        ),
        range(6).map((c) => {
          const v = 1 - 0.75 * drop(row, c);
          return J(
            `<rect x="${x0 + c * gx - 14}" y="268" width="28" height="56" rx="6" fill="var(--card)"/>`,
            `<rect x="${x0 + c * gx - 14}" y="${n(324 - 56 * v)}" width="28" height="${n(56 * v)}" rx="6" fill="${v < 0.8 ? PINK : SENSE}"/>`,
          );
        }),
        txt(181, 347, 'Signal from each column', 16),
      );
    },
  ],
  [
    'Between the lines',
    11,
    'The lines are a few millimetres apart, but the phone finds your finger more exactly. It covers several crossings, and the chip finds the middle of the drops.',
    (s) => {
      const f = follow(
        s,
        [0.8, 3.4, 6, 8.4],
        [
          [1.1, 1.2],
          [2.9, 1.5],
          [2.5, 3],
          [1.6, 2.4],
        ],
      );
      const [x0, y0, g] = [68, 50, 56];
      const spots = range(25).map((i): Point => [i % 5, Math.floor(i / 5)]);
      const v = spots.map((p) => felt(p, f, 0.72));
      const sum = v.reduce((a, b) => a + b, 0);
      const mid = [0, 1].map((d) => spots.reduce((a, p, i) => a + p[d] * v[i], 0) / sum);
      return J(
        spots.map(([c, r], i) => {
          const z = 50 * Math.sqrt(v[i]);
          return J(
            cell(x0 + c * g, y0 + r * g, '', { w: 50, h: 50 }),
            z > 3 && `<rect x="${n(x0 + c * g - z / 2)}" y="${n(y0 + r * g - z / 2)}" width="${n(z)}" height="${n(z)}" rx="${n(z / 5)}" fill="#f7a8c8"/>`,
          );
        }),
        `<circle cx="${n(x0 + f[0] * g)}" cy="${n(y0 + f[1] * g)}" r="58" fill="none" stroke="#c98a62" stroke-width="3"/>`,
        shape(`M${n(x0 + mid[0] * g - 15)} ${n(y0 + mid[1] * g)}h30M${n(x0 + mid[0] * g)} ${n(y0 + mid[1] * g - 15)}v30`, 'none', { line: '#a83a74', w: 4 }),
        txt(180, 322, 'Pink: how much signal is lost', 16),
        fade(s, 2, 180, 346, 'Cross: the middle of them all', 16, 'fill:var(--hotink)'),
      );
    },
  ],
  [
    'Recap',
    9.5,
    'If the screen acts strangely in rain, dry it. Water also changes the field. Wool gloves often fail: they keep your finger too far away.',
    recap([
      ['It senses', 'a change in a field'],
      ['Not', 'pressure or heat'],
      ['The grid', 'clear rows and columns'],
      ['A finger', 'takes some of the signal'],
      ['Exact place', 'the middle of the drops'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Touchscreens',
    summary: 'Your finger changes a field',
    scenes: SCENES,
    more: [
      ['#induction', 'Induction cooking'],
      ['#battery', 'Batteries'],
    ],
  },
  words: {
    'touchscreen-ito': [
      'Clear, but carries current',
      'Most screens use indium tin oxide, ITO for short. The layer is so thin that light passes through it. Some screens use very fine metal wires instead.',
    ],
    'touchscreen-field': [
      'Electric field',
      'The space around electric charge, where other charge is pushed or pulled. Two conductors that do not touch can hold charge through such a field. This ability is called capacitance, so the screen is called capacitive.',
      'induction',
    ],
  },
  questions: [
    [
      'Why does a finger work, but not a plastic pen?',
      [
        'The screen looks for a change in an electric field.',
        'A finger conducts, and it is joined to a large body. So it can take part of the field.',
        'Thin plastic hardly changes the field, however hard you press.',
        'Pens made for phones have a conducting tip, or send out their own signal.',
      ],
    ],
    [
      'Why do water drops cause false touches?',
      [
        'Water also changes the electric field at the crossings.',
        'The chip can confuse a drop with a fingertip, or lose the real finger in a wet area.',
        'Many phones compare different kinds of readings to ignore water, but this does not always work.',
      ],
    ],
    [
      'Why does the phone read every crossing, and not only each row and each column?',
      [
        'With two fingers, two rows and two columns would show a change.',
        'These cross at four places, and only two are real. The others are called ghost touches.',
        'Reading each crossing by itself removes this doubt, so zooming with two fingers works.',
        'Many newer chips drive several rows at once, each with its own pattern, and sort out the readings afterwards.',
      ],
    ],
    [
      'Some old ticket machines react to any pen. How are they different?',
      [
        'They use a resistive screen: two thin layers with a small gap.',
        'Pressing pushes the layers together, and the machine measures where they touch.',
        'It works with gloves and pens, but it needs pressure, and simple ones see only one touch.',
      ],
    ],
  ],
};
