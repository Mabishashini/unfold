import { term } from '../../content/terms';
import { clamp, mix, recap, type Point, type Scene } from '../../draw';
import { dot, fade, grow, head, J, range } from '../../stories/kit';
import { axes, during, plot, shape } from '../../stories/shapes';
import type { Page } from '..';

const PINK = '#d9578f';
const LINE = '#8d76c4';
const WAVE = '#4a86e8';
const n = (v: number) => v.toFixed(1);
const blend = (a: number[], b: number[], k: number) =>
  `#${a
    .map((v, i) =>
      Math.round(mix(v, b[i], clamp(k)))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;
/** Food: pale when cool, orange when hot. */
const cooked = (k: number) => blend([255, 243, 214], [240, 128, 62], k);
/** A wave that runs along a line with corners. `k` draws only the first part. */
const wavy = (points: Point[], k: number, s: number, { long = 26, high = 6, color = WAVE, w = 3, fadeAt = 0 } = {}) => {
  if (k <= 0) return '';
  const sizes = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]));
  const all = sizes.reduce((a, b) => a + b, 0);
  const at = (d: number): Point => {
    let rest = d;
    let i = 0;
    while (i < sizes.length - 1 && rest > sizes[i]) rest -= sizes[i++];
    const [p, q] = [points[i], points[i + 1]];
    const [ux, uy] = [(q[0] - p[0]) / sizes[i], (q[1] - p[1]) / sizes[i]];
    const near = Math.min(1, rest / 8, (sizes[i] - rest) / 8);
    const weak = fadeAt ? Math.exp(-Math.max(0, d - fadeAt) / 30) : 1;
    const side = Math.sin((d / long) * Math.PI * 2 - s * 6) * high * Math.max(0, near) * weak;
    return [p[0] + ux * rest - uy * side, p[1] + uy * rest + ux * side];
  };
  const steps = Math.ceil((all * k) / 3);
  return shape(
    `M${range(steps + 1)
      .map((i) => at((all * k * i) / steps).map(n))
      .join('L')}`,
    'none',
    { line: color, w },
  );
};
/** One water molecule. At turn 0 its two hydrogen atoms, the plus side, point up. */
const water = (x: number, y: number, r: number, turn: number, signs = false) => {
  const h = (side: number, far = 1.15): Point => [x + r * far * Math.sin(turn + side * 0.91), y - r * far * Math.cos(turn + side * 0.91)];
  const at = (q: number): Point => [x + r * q * Math.sin(turn), y - r * q * Math.cos(turn)];
  const sign = ([a, b]: Point, t: string) =>
    `<text x="${n(a)}" y="${n(b + 9)}" text-anchor="middle" style="font-size:28px;font-weight:600;fill:#4b2340">${t}</text>`;
  return J(
    [-1, 1].map((side) =>
      J(
        dot(...h(side), r * 0.56, '#fff'),
        `<circle cx="${n(h(side)[0])}" cy="${n(h(side)[1])}" r="${n(r * 0.56)}" fill="none" stroke="${LINE}" stroke-width="${r > 30 ? 2.5 : 1.5}"/>`,
      ),
    ),
    dot(x, y, r, '#f58fb4'),
    signs && sign(h(-1, 1.45), '+') + sign(h(1, 1.45), '+') + sign(at(-0.35), '−'),
  );
};

/** The cooking space is about 33 cm wide and 220 units here, so a wave of 12 cm is 80 units long. */
const OVEN_WAVE = { long: 80, high: 8 };

const SCENES: Scene[] = [
  [
    'No fire, no hot plate',
    10.5,
    `A part called the ${term('microwave-mag', 'magnetron')} sends out microwaves: waves like light, but about 12 cm long. Metal walls bounce them until food takes them in.`,
    (s) => {
      const k = grow(s, 4.4, 9);
      const go = (a: number) => clamp((s - a) / 2);
      return J(
        shape('M28 50H332a16 16 0 0 1 16 16V284a16 16 0 0 1 -16 16H28a16 16 0 0 1 -16 -16V66a16 16 0 0 1 16 -16z', 'lav'),
        shape('M30 300h40v12h-40zM290 300h40v12h-40z', LINE),
        shape('M32 72H252V276H32z', '#f8fbff', { line: LINE, w: 5 }),
        // The channel that leads the waves from the magnetron to the cooking space.
        shape('M252 92H324V126H252z', '#f8fbff', { line: LINE, w: 4 }),
        shape('M252 95V123', 'none', { line: '#f8fbff', w: 7 }),
        shape('M276 138h48v44h-48z', '#4b4470'),
        shape('M270 148h60M270 160h60M270 172h60', 'none', { line: '#b9a0e8', w: 3 }),
        shape('M300 138V112', 'none', { line: '#4b4470', w: 8 }),
        wavy(
          [
            [292, 106],
            [36, 184.6],
            [119, 210],
          ],
          go(0.4),
          s,
          OVEN_WAVE,
        ),
        wavy(
          [
            [292, 121],
            [208, 75],
            [36, 169.6],
            [109, 210],
          ],
          go(2),
          s,
          OVEN_WAVE,
        ),
        shape('M62 256H222', 'none', { line: '#a9cdf7', w: 7 }),
        shape('M142 260V272', 'none', { line: LINE, w: 8 }),
        shape('M84 206H200Q194 250 160 252H124Q90 250 84 206z', '#fff', { line: LINE, w: 2 }),
        shape('M84 206H200L197 216H87z', cooked(0.15 + k)),
        k > 0.5 &&
          range(3).map((i) =>
            wavy(
              [
                [114 + i * 28, 200],
                [114 + i * 28, 172],
              ],
              clamp((k - 0.5) * 2),
              s * 0.5,
              { long: 18, high: 3, color: '#b9a0e8' },
            ),
          ),
        fade(s, 0.4, 300, 214, 'magnetron', 14),
        fade(s, 3, 180, 336, 'metal walls send the waves back', 16),
        fade(s, 6.2, 300, 252, 'hot soup', 15, 'fill:var(--hotink)'),
      );
    },
    'sky-blue',
  ],
  [
    'Water has two ends',
    10.5,
    'A water molecule has a slightly positive end and a slightly negative end. The wave’s electric field pulls them opposite ways, so the molecule turns.',
    (s) => {
      const flips = [2.8, 5.4, 8];
      const sign = flips.reduce((v, t) => v * (1 - 2 * grow(s, t - 0.35, t + 0.35)), 1) * grow(s, 0.2, 0.9);
      const turn = 1.35 * (1 - grow(s, 0.9, 2.1)) + Math.PI * flips.reduce((v, t) => v + grow(s, t + 0.05, t + 1.25), 0);
      return J(
        [34, 84, 276, 326].map((x) => {
          const half = 112 * Math.abs(sign);
          const up = sign > 0 ? -1 : 1;
          return (
            half > 12 &&
            shape(`M${x} ${n(170 - up * half)}V${n(170 + up * (half - 8))}`, 'none', { line: WAVE, w: 5 }) +
              head([x, 170 - up * half], [x, 170 + up * half], WAVE, 16)
          );
        }),
        water(180, 170, 50, turn, true),
        fade(s, 0.4, 180, 316, 'The field flips', 17, `fill:#2f62bd`),
        fade(s, 3.4, 180, 342, 'the molecule turns after it', 17),
      );
    },
  ],
  [
    'Turning becomes heat',
    10,
    'In the oven the wave repeats 2.45 billion times a second. Molecules try to follow, push their neighbours, and everything jiggles faster. Faster jiggling means hotter.',
    (s) => {
      const k = grow(s, 1, 8);
      return J(
        shape('M24 20H336a12 12 0 0 1 12 12V288a12 12 0 0 1 -12 12H24a12 12 0 0 1 -12 -12V32a12 12 0 0 1 12 -12z', blend([205, 226, 255], [255, 196, 160], k)),
        range(20).map((i) => {
          const [c, r] = [i % 5, Math.floor(i / 5)];
          const start = ((i * 53) % 63) / 10;
          const shake = 1 + 6 * k;
          const x = 50 + c * 65 + Math.sin(s * (5 + 9 * k) + i * 2.3) * shake;
          const y = 58 + r * 68 + Math.cos(s * (6 + 8 * k) + i * 1.7) * shake;
          return water(x, y, 15, start + Math.sin(s * 5 - 0.6) * (0.8 + 0.3 * Math.sin(i)) * clamp(s * 2));
        }),
        during(s, 0.2, 4.4, fade(s, 0, 180, 334, 'cool water', 18)),
        fade(s, 5, 180, 334, 'hot water', 18, 'fill:var(--hotink)'),
      );
    },
  ],
  [
    'Not a magic number',
    11,
    `Many say ovens hit water’s own ${term('microwave-res', 'resonance')}. No: liquid water absorbs most around 20 GHz, 20 billion waves a second, over a wide range. Ovens work far below.`,
    (s) => {
      // How much of each wave turns into heat in liquid water: a broad hump with its top near 20 GHz.
      const hz = (t: number) => 0.5 * 10 ** (3 * t);
      const loss = (t: number) => (0.85 * 2 * (hz(t) / 20)) / (1 + (hz(t) / 20) ** 2);
      const place = (f: number) => Math.log10(f / 0.5) / 3;
      const [x0, y0, w, h] = [34, 282, 300, 200];
      const spot = (f: number): Point => [x0 + w * place(f), y0 - h * loss(place(f))];
      const k = clamp((s - 0.4) / 3);
      const [oven, top] = [spot(2.45), spot(20)];
      return J(
        k > 0 &&
          shape(
            `M${x0} ${y0}L${range(61)
              .map((i) => `${n(x0 + (i / 60) * k * w)} ${n(y0 - h * loss((i / 60) * k))}`)
              .join('L')}L${n(x0 + k * w)} ${y0}Z`,
            'sky',
          ),
        axes(x0, y0, w, h, '', ''),
        plot(x0, y0, w, h, loss, k, WAVE),
        s > 3.4 && shape(`M${n(top[0])} ${n(top[1])}V${y0}`, 'none', { line: LINE, w: 2, more: 'stroke-dasharray="4 6"' }),
        s > 5.2 && shape(`M${n(oven[0])} ${n(oven[1])}V${y0}`, 'none', { line: PINK, w: 3 }),
        s > 3.4 && dot(...top, 7, LINE),
        s > 5.2 && dot(...oven, 6 + 4 * grow(s, 5.2, 5.8), PINK),
        fade(s, 0.1, 180, 44, 'How much of each wave becomes heat', 16),
        fade(s, 3.4, top[0] + 4, 304, '20 GHz', 15),
        fade(s, 5.2, oven[0] - 2, 304, '2.45 GHz', 15, 'fill:var(--hotink)'),
        fade(s, 5.2, oven[0] - 24, 212, 'oven', 17, 'fill:var(--hotink)'),
        fade(s, 7, 180, 340, 'No sharp peak to tune to', 17),
      );
    },
  ],
  [
    'Not from the inside out',
    11.5,
    'In a potato, the waves heat mainly the outer few centimetres, and fade on the way in. The middle gets warm later, as heat creeps inwards.',
    (s) => {
      const on = s < 5.4 ? grow(s, 0.9, 4.6) : 1;
      const creep = grow(s, 5.6, 9.6);
      const wavesOn = 1 - grow(s, 5, 5.6);
      const [cx, cy] = [180, 166];
      return J(
        range(15).map((i) => {
          const q = i / 14;
          const first = Math.exp(-q * 3.2) * on;
          const heatHere = mix(first, 0.72 * (1 - q * 0.2), creep);
          return `<ellipse cx="${cx}" cy="${cy}" rx="${n(mix(122, 34, q))}" ry="${n(mix(104, 26, q))}" fill="${cooked(heatHere)}"/>`;
        }),
        `<ellipse cx="${cx}" cy="${cy}" rx="122" ry="104" fill="none" stroke="#b98a5a" stroke-width="5"/>`,
        wavesOn > 0 &&
          `<g opacity="${n(wavesOn)}">${J(
            [-38, 0, 38].map(
              (d) =>
                wavy(
                  [
                    [8, cy + d],
                    [150, cy + d],
                  ],
                  clamp((s - 0.1) / 1.2),
                  s,
                  { fadeAt: 62 },
                ) +
                wavy(
                  [
                    [352, cy + d],
                    [210, cy + d],
                  ],
                  clamp((s - 0.1) / 1.2),
                  s,
                  { fadeAt: 62 },
                ),
            ),
            wavy(
              [
                [180, 8],
                [180, 130],
              ],
              clamp((s - 0.1) / 1.2),
              s,
              { fadeAt: 54 },
            ),
          )}</g>`,
        creep > 0 &&
          range(8).map((i) => {
            const a = (i * Math.PI) / 4 + 0.39;
            const at = (q: number): Point => [cx + Math.cos(a) * 110 * q, cy + Math.sin(a) * 92 * q];
            const end = at(mix(0.72, 0.4, creep));
            return (
              shape(`M${at(0.74).map(n)}L${end.map(n)}`, 'none', { line: '#a8502a', w: 3.5 }) + head(at(0.9), at(mix(0.72, 0.4, creep) - 0.07), '#a8502a', 11)
            );
          }),
        during(s, 2.2, 5.4, fade(s, 2.2, cx, cy + 62, 'still cool', 16)),
        fade(s, 8, cx, cy + 6, 'warm', 17),
        during(s, 1.6, 5.2, fade(s, 1.6, 180, 310, 'Waves heat the outer part', 17)),
        fade(s, 5.8, 180, 310, 'Then heat spreads inwards', 17, 'fill:var(--hotink)'),
      );
    },
  ],
  [
    'Why the plate turns',
    13,
    `Waves bouncing back and forth add up in some spots and ${term('microwave-stand', 'cancel in others')}. Hot spots lie at least about 6 cm apart. Turning moves food through them.`,
    (s) => {
      // The plate is about 27 cm wide here, so 6 cm is 58 units.
      const [cx, cy] = [180, 156];
      const power = (x: number, y: number) => (Math.cos(((x - 13) * Math.PI) / 58) * Math.cos(((y - 9) * Math.PI) / 58)) ** 2;
      const turning = s > 5.6;
      const t = turning ? clamp((s - 5.8) / 4.8) : clamp((s - 0.4) / 3.2);
      const angle = turning ? t * Math.PI * 4 : 0;
      const bits: Point[] = range(169)
        .map((i): Point => [((i % 13) - 6) * 20 + (Math.floor(i / 13) % 2) * 10 - 5, (Math.floor(i / 13) - 6) * 18])
        .filter(([x, y]) => Math.hypot(x, y) < 118);
      return J(
        dot(cx, cy, 138, '#fff'),
        `<circle cx="${cx}" cy="${cy}" r="138" fill="none" stroke="${LINE}" stroke-width="2"/>`,
        bits.map(([x, y]) => {
          const at = (a: number): Point => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
          const [u, v] = at(angle);
          const got = turning ? (range(24).reduce((sum, i) => sum + power(...at((i / 24) * angle)), 0) / 24) * t * 2.3 : power(u, v) * t;
          return dot(cx + u, cy + v, 9, cooked(got));
        }),
        turning &&
          shape(
            `M${n(cx + 138 * Math.cos(angle))} ${n(cy + 138 * Math.sin(angle))}L${n(cx + 124 * Math.cos(angle))} ${n(cy + 124 * Math.sin(angle))}`,
            'none',
            { line: PINK, w: 7 },
          ),
        during(
          s,
          3.4,
          5.2,
          `<g>${range(25)
            .map((i): Point => [13 + ((i % 5) - 2) * 58, 9 + (Math.floor(i / 5) - 2) * 58])
            .filter(([x, y]) => Math.hypot(x, y) < 122)
            .map(([x, y]) => `<circle cx="${cx + x}" cy="${cy + y}" r="17" fill="none" stroke="${PINK}" stroke-width="2.5"/>`)
            .join('')}</g>`,
        ),
        during(s, 0.4, 5.2, fade(s, 0.4, 180, 330, 'Plate stands still: hot and cold spots', 16)),
        fade(s, 5.9, 180, 330, 'Plate turns: far more even', 17, 'fill:var(--hotink)'),
      );
    },
  ],
  [
    'Recap',
    9,
    'Stir food halfway, and let it stand for a minute or two before you eat. That gives heat time to reach the cool parts.',
    recap([
      ['Waves', 'turn water molecules'],
      ['Turning', 'becomes heat'],
      ['Frequency', 'not a special water one'],
      ['Depth', 'a few cm, not the middle'],
      ['Turning plate', 'evens out hot spots'],
    ]),
  ],
];

export const page: Page = {
  story: { title: 'The microwave', summary: 'Shaking water with waves', scenes: SCENES, more: [['#induction', 'Induction cooking']] },
  words: {
    'microwave-mag': ['Magnetron', 'A metal tube in which electrons circle in a magnetic field. Their motion makes the microwaves.'],
    'microwave-res': [
      'Resonance',
      'When something answers very strongly at one exact frequency, like a swing pushed at the right moment. Molecules in liquid water are packed too tightly to turn freely like that.',
    ],
    'microwave-stand': [
      'Standing wave',
      'Waves going in opposite directions add up to a fixed pattern. Strong spots are half a wave apart, here about 6 cm, or more when waves cross at an angle. In a real oven the pattern is less regular than drawn.',
    ],
  },
  questions: [
    [
      'Is 2.45 GHz the resonant frequency of water?',
      [
        'No. Liquid water has no sharp resonance there. It absorbs over a wide range.',
        'It takes in far more of each wave near 20 GHz.',
        'But then the waves would stop close to the surface. At 2.45 GHz they go deeper.',
        'The number also comes from radio rules: this band is set aside for uses like heating.',
        'Large factory ovens often use about 915 MHz, and they heat food too.',
      ],
    ],
    [
      'Why does frozen food heat so unevenly?',
      [
        'In ice, the molecules are locked in place and can hardly turn.',
        'So ice takes in very little of the wave.',
        'The first part that melts takes in much more, and gets hot while the rest is frozen.',
        'Defrost mode switches the waves off and on, so heat has time to spread.',
      ],
    ],
    [
      'You can see through the door. Why do the waves not come out?',
      [
        'The door has a metal sheet with many tiny holes.',
        'The waves are about 12 cm long, far bigger than the holes, so the sheet acts like a wall.',
        'Light waves are far smaller than the holes, so light passes.',
        'Do not use an oven with a damaged door.',
      ],
    ],
    [
      'Does food stay radioactive, or keep microwaves inside?',
      ['No. Microwaves carry too little energy to change atoms.', 'When the oven stops, the waves are gone at once.', 'Only ordinary heat stays in the food.'],
    ],
  ],
};
