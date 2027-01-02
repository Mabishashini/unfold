import { term } from '../../content/terms';
import { clamp, mix, recap, type Point, type Scene } from '../../draw';
import { dot, fade, grow, head, J, range } from '../../stories/kit';
import { during, shape } from '../../stories/shapes';
import type { Page } from '..';

const COLD = '#6fa3ea';
const HOT = '#ec7355';
const HEAT = '#f08c3a';
const LINE = '#8d76c4';
const PINK = '#d9578f';
const n = (v: number) => v.toFixed(1);
/** A colour between blue (0, cold) and red (1, hot). */
const warm = (k: number) =>
  `#${[111, 163, 234]
    .map((v, i) =>
      Math.round(mix(v, [236, 115, 85][i], clamp(k)))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;
const line = (points: Point[], color: string, w: number, o = 1) => shape(`M${points.map((p) => p.map(n)).join('L')}`, 'none', { line: color, w, o });
/** The place at part `k` (0 to 1) of a line with corners. */
const along = (points: Point[], k: number): Point => {
  const sizes = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]));
  let rest = clamp(k) * sizes.reduce((a, b) => a + b, 0);
  for (let i = 0; i < sizes.length; i++) {
    if (rest <= sizes[i]) {
      const q = rest / sizes[i];
      return [mix(points[i][0], points[i + 1][0], q), mix(points[i][1], points[i + 1][1], q)];
    }
    rest -= sizes[i];
  }
  return points[points.length - 1];
};
/** Small dots that keep moving along a line, to show that something flows. */
const flow = (s: number, points: Point[], count: number, speed: number, r = 3, color = '#fff') =>
  range(count).map((i) => dot(...along(points, (i / count + s * speed) % 1), r, color));
/** A wavy arrow: heat on its way. `k` draws only the first part. */
const heat = (a: Point, b: Point, k: number, s: number, w = 4) => {
  if (k <= 0) return '';
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const long = Math.hypot(dx, dy);
  const at = (q: number): Point => {
    const side = Math.sin((q * long) / 5 - s * 5) * 4 * Math.min(1, (1 - q) * 5);
    return [a[0] + dx * q - (dy / long) * side, a[1] + dy * q + (dx / long) * side];
  };
  const end = at(k);
  return (
    line(
      range(31).map((i) => at((i / 30) * k)),
      HEAT,
      w,
    ) + head([end[0] - dx, end[1] - dy], [end[0] + (dx / long) * 5, end[1] + (dy / long) * 5], HEAT, 13)
  );
};
const bottle = (x: number, y: number, z = 1) =>
  `<g transform="translate(${x} ${y}) scale(${z})">${shape('M-9 -62h18v14l9 12V0h-36V-36l9 -12z', '#fff', { line: LINE, w: 2 })}${shape('M-18 -26h36V-8h-36z', 'sky')}${shape('M-10 -68h20v8h-20z', HOT)}</g>`;
const tomato = (x: number, y: number) => J(dot(x, y - 11, 11, HOT), shape(`M${x - 5} ${y - 21}l5 3l5 -3`, 'none', { line: '#4caf72', w: 3 }));
/** The fridge, cut open from the side. Its front is on the left. */
const cabinet = (x: number, w: number, open = false) =>
  J(
    shape(`M${x + 10} 20H${x + w - 10}a10 10 0 0 1 10 10V326a8 8 0 0 1 -8 8H${x + 8}a8 8 0 0 1 -8 -8V30a10 10 0 0 1 10 -10z`, 'lav'),
    shape(`M${x + (open ? 0 : 12)} 34H${x + w - 14}V250H${x + (open ? 0 : 12)}z`, '#f1f7ff'),
    shape(`M${x + 12} 262H${x + w}V322H${x + 12}z`, '#b9a0e8'),
  );
const shelf = (x: number, y: number, w: number) => shape(`M${x} ${y}h${w}`, 'none', { line: LINE, w: 3 });
const motor = (x: number, y: number, s: number, on = true) => {
  const j = on ? Math.sin(s * 30) * 0.7 : 0;
  return shape(`M${n(x - 30 + j)} ${y + 18}v-20a30 20 0 0 1 60 0v20a6 6 0 0 1 -6 6h-48a6 6 0 0 1 -6 -6z`, '#4b4470');
};

// The whole loop: inside coil, motor, back coil, thin tube.
const INSIDE: Point[] = [
  [176, 60],
  [126, 60],
  [126, 90],
  [176, 90],
  [176, 120],
  [126, 120],
  [126, 150],
  [176, 150],
  [176, 180],
  [126, 180],
  [126, 276],
];
const TO_BACK: Point[] = [
  [140, 306],
  [338, 306],
  [338, 60],
  [316, 60],
];
const BACK: Point[] = [
  [316, 60],
  [246, 60],
  [246, 92],
  [316, 92],
  [316, 124],
  [246, 124],
  [246, 156],
  [316, 156],
  [316, 188],
  [246, 188],
  [246, 220],
];
const TUBE: Point[] = [
  [246, 220],
  [218, 220],
  [218, 60],
  [176, 60],
];
const loop = (s: number) =>
  J(
    line(TUBE, '#e0a45a', 3.5),
    line(INSIDE, COLD, 10),
    line(TO_BACK, HOT, 10),
    line(BACK, HOT, 10),
    line(BACK.slice(5), '#e0a45a', 10),
    flow(s, INSIDE, 12, 0.11),
    flow(s, TO_BACK, 14, 0.09),
    flow(s, BACK, 14, 0.09),
  );

const SCENES: Scene[] = [
  [
    'Leave the door open',
    10,
    'On a hot day, Ravi leaves the fridge door open to cool the kitchen. Hours later, the kitchen is warmer than before. Why?',
    (s) => {
      const up = grow(s, 2.6, 8);
      const coil: Point[] = [
        [246, 70],
        [290, 70],
        [290, 100],
        [246, 100],
        [246, 130],
        [290, 130],
        [290, 160],
        [246, 160],
        [246, 190],
        [290, 190],
        [290, 220],
        [246, 220],
      ];
      return J(
        shape('M8 336H352', 'none', { line: LINE, w: 3 }),
        cabinet(88, 142, true),
        shape('M22 30h58a6 6 0 0 1 6 6V244a6 6 0 0 1 -6 6h-58a6 6 0 0 1 -6 -6V36a6 6 0 0 1 6 -6z', 'lav', { o: 0.75 }),
        shape('M24 110v60', 'none', { line: '#fff', w: 5 }),
        shelf(104, 140, 110),
        shelf(104, 236, 110),
        bottle(136, 138),
        tomato(182, 138),
        bottle(184, 234),
        tomato(134, 234),
        // Cool air falls out at the front. Warm air rises at the back.
        range(3).map((i) => {
          const k = (s * 0.45 + i / 3) % 1;
          return s > 0.3 && dot(100 - 70 * k, 256 + 56 * k * k, 7 + 3 * k, COLD, 0.85 * (1 - k * 0.7));
        }),
        line(coil, HOT, 8),
        flow(s, coil, 9, 0.14),
        motor(184, 302, s),
        range(3).map((i) => s > 1 + i * 0.4 && heat([300, 196 - i * 62], [318, 150 - i * 62], clamp(s - 1 - i * 0.4), s, 3.5)),
        // The thermometer of the room.
        shape('M322 214a10 10 0 0 1 20 0v66a17 17 0 1 1 -20 0z', '#fff', { line: LINE, w: 2 }),
        dot(332, 293, 11, HOT),
        shape(`M332 290V${n(262 - 40 * up)}`, 'none', { line: HOT, w: 7 }),
        fade(s, 0.4, 50, 334 - 8, 'cool air', 14),
        fade(s, 6, 284, 326, 'warmer', 15, 'fill:var(--hotink)'),
      );
    },
  ],
  [
    'Boiling takes heat',
    10.5,
    `Inside the cold wall runs a pipe with a ${term('fridge-gas', 'refrigerant')}. At low pressure it boils at about −20 °C. To boil, it takes heat from the food.`,
    (s) => {
      const k = grow(s, 0.8, 8);
      return J(
        shelf(60, 118, 240),
        bottle(140, 116, 1.25),
        tomato(214, 116),
        tomato(240, 116),
        range(7).map((i) => {
          const q = (s * 0.42 + i * 0.37) % 1;
          return s > 0.3 && dot(62 + i * 40, 132 + 66 * q, 7, HEAT, q < 0.15 ? q / 0.15 : q > 0.8 ? (1 - q) / 0.2 : 1);
        }),
        shape('M8 196H352V290H8z', '#e3eefe'),
        // The liquid gets less from left to right, as it turns into gas.
        shape('M8 208H60Q200 214 312 284V280H8z', COLD),
        shape('M8 200H352M8 286H352', 'none', { line: LINE, w: 7 }),
        range(12).map((i) => {
          const q = (s * 0.35 + i * 0.29) % 1;
          const x = 24 + ((i * 47) % 220) + q * 34;
          return dot(x, 276 - q * (276 - 214), 3 + q * 6, '#fff', 0.9 * (1 - q * 0.6));
        }),
        range(13).map((i) => {
          const q = (i / 13 + s * 0.08) % 1;
          return dot(170 + q * 176, 220 + ((i * 29) % 46) * (0.4 + q * 0.6) * (q > 0.4 ? 1 : 0.3), 4.5, COLD, q < 0.1 ? q * 10 : 1);
        }),
        fade(s, 0.6, 30, 176, 'heat', 16, 'fill:var(--hotink)'),
        fade(s, 2, 60, 320, 'liquid', 17),
        fade(s, 4, 300, 320, 'gas', 17),
        fade(s, 5.6, 180, 348, 'colder than the food', 15),
        `<text x="140" y="26" text-anchor="middle" style="font-size:18px;font-weight:600">${Math.round(30 - 26 * k)} °C</text>`,
      );
    },
  ],
  [
    'Squeeze it',
    9.5,
    `The cold gas now holds the heat. A motor, the ${term('fridge-comp', 'compressor')}, squeezes it hard. Squeezing adds energy, so the gas becomes hotter than the kitchen.`,
    (s) => {
      const k = grow(s, 0.7, 4);
      const out = grow(s, 5, 7);
      const top = mix(mix(74, 214, k), 284, out);
      return J(
        shape('M258 262H352', 'none', { line: LINE, w: 34 }),
        shape('M250 262H352', 'none', { line: '#f1f7ff', w: 24 }),
        shape('M84 40H264V300H84z', '#f1f7ff'),
        range(28).map((i) => {
          // Each bit of gas keeps its share of the space, and shakes faster when hot.
          const u = ((i * 61) % 97) / 97;
          const v = ((i * 37) % 89) / 89;
          const j = (1 + 2.5 * k) * Math.sin(s * (6 + 8 * k) + i * 1.9);
          const x = 104 + u * 140 + j;
          const y = top + 14 + v * (272 - top) + Math.cos(s * 7 + i) * k * 1.5;
          const q = clamp(out * 1.9 - (1 - u) * 0.9);
          const p: Point = q > 0 ? [mix(x, 268 + ((i * 17) % 76), q), mix(y, 255 + ((i * 5) % 15), q)] : [x, y];
          return dot(...p, 6, warm(k));
        }),
        shape('M84 34V300H264V282M264 242V34', 'none', { line: LINE, w: 8 }),
        // A valve keeps the gas in until the pressure is high. Then it opens outwards.
        shape(`M264 244L${n(264 + 34 * grow(s, 4.5, 5.1))} ${n(280 - 30 * grow(s, 4.5, 5.1))}`, 'none', { line: '#4b4470', w: 6 }),
        shape(`M90 ${n(top - 26)}H258V${n(top)}H90z`, '#4b4470'),
        shape(`M174 ${n(top - 26)}V12`, 'none', { line: '#4b4470', w: 16 }),
        k < 1 && head([46, 60], [46, top], PINK, 14) + shape(`M46 60V${n(top - 8)}`, 'none', { line: PINK, w: 4 }),
        during(s, 0.2, 2, fade(s, 0, 306, 170, 'cold gas', 17)),
        fade(s, 3.6, 308, 170, 'hot gas', 18, 'fill:var(--hotink)'),
        fade(s, 5.6, 306, 312, 'to the back', 15),
        fade(s, 2.4, 174, 334, 'high pressure', 16),
      );
    },
  ],
  [
    'Heat leaves at the back',
    10,
    'The hot gas runs through the pipes at the back. They are warmer than the room, so heat flows out. The gas turns back into liquid.',
    (s) => {
      const coil: Point[] = [
        [8, 66],
        [282, 66],
        [282, 120],
        [78, 120],
        [78, 174],
        [282, 174],
        [282, 228],
        [78, 228],
        [78, 282],
        [352, 282],
      ];
      const wet = line(
        range(41).map((i) => along(coil, 0.36 + (i / 40) * 0.64)),
        '#e0a45a',
        18,
      );
      return J(
        line(coil, LINE, 30),
        line(coil, '#ffe3da', 22),
        // Drops grow together until liquid fills the pipe.
        range(9).map((i) => dot(...along(coil, 0.2 + i * 0.019), 2 + i * 0.8, '#e0a45a')),
        wet,
        range(20).map((i) => {
          const q = (i / 20 + s * 0.05) % 1;
          const gas = q < 0.38;
          const p = along(coil, q);
          return dot(p[0], p[1] + (gas ? Math.sin(s * 9 + i * 2) * 5 : 0), gas ? 5 : 3.5, gas ? HOT : '#fff');
        }),
        range(4).map((i) => heat([298, 72 + i * 54], [344, 46 + i * 54], grow(s, 0.8 + i * 0.5, 1.8 + i * 0.5), s)),
        range(3).map((i) => heat([62, 128 + i * 54], [16, 102 + i * 54], grow(s, 1 + i * 0.5, 2 + i * 0.5), s)),
        fade(s, 0.2, 60, 38, 'hot gas in', 16),
        fade(s, 3, 298, 326, 'liquid out', 16),
        fade(s, 4.6, 120, 338, 'Heat goes into the kitchen', 16, 'fill:var(--hotink)'),
      );
    },
  ],
  [
    'Let the pressure go',
    10,
    'Next comes a long, very thin tube. Its far end has low pressure, so some liquid boils at once. That leaves the rest very cold.',
    (s) => {
      const a = (q: number) => 112 + 136 * q;
      const coil: Point[] = range(81).map((i) => [a(i / 80), 98 + Math.sin((i / 80) * Math.PI * 10) * 34]);
      const k = grow(s, 1.4, 6);
      const fall = (q: number) => (q < 0.3 ? 0 : q > 0.7 ? 1 : (q - 0.3) / 0.4);
      const curve = (to: number): Point[] => range(61).map((i) => [24 + 312 * (i / 60) * to, 232 + 76 * fall((i / 60) * to)]);
      const end = curve(k)[60];
      return J(
        shape('M8 72H104V124H8z', '#e0a45a', { line: LINE, w: 5 }),
        shape('M256 72H352V124H256z', '#e3eefe', { line: LINE, w: 5 }),
        line(coil, LINE, 8),
        line(coil.slice(0, 50), '#e0a45a', 4),
        line(coil.slice(49), COLD, 4),
        shape('M258 108H350V122H258z', COLD),
        range(8).map((i) => dot(12 + ((i / 8 + s * 0.12) % 1) * 88, 82 + ((i * 23) % 34), 3.5, '#fff')),
        flow(s, coil, 7, 0.12, 2.5),
        range(8).map((i) => {
          const q = (i / 8 + s * 0.3) % 1;
          return dot(260 + q * 88, i % 2 ? 84 + ((i * 7) % 14) : 114, i % 2 ? 4 : 3, i % 2 ? COLD : '#fff');
        }),
        fade(s, 0.3, 56, 152, 'warm liquid', 15),
        fade(s, 0.9, 180, 42, 'thin tube', 16),
        fade(s, 4.4, 304, 152, 'very cold', 16, 'fill:var(--hotink)'),
        shape('M24 206V326H338', 'none', { line: 'line', w: 2 }),
        k > 0 && line(curve(k), PINK, 4.5),
        k > 0 && dot(...end, 7, PINK),
        fade(s, 1.4, 86, 216, 'high pressure', 15),
        fade(s, 5.6, 288, 292, 'low pressure', 15),
      );
    },
  ],
  [
    'The whole loop',
    13.5,
    `So a fridge moves heat. Say 2 units leave the food, and the motor uses 1 unit of electricity. All 3 units end up in the kitchen.`,
    (s) => {
      // Two units of heat in, one of electricity in, three out.
      const out = (i: number): Point[] => [
        [140, 306],
        [338, 306],
        [338, 60],
        [248 + i * 33, 60],
        [248 + i * 33, 26],
      ];
      const unit = (a: number, points: Point[], b: number, more: Point[], color: string) => {
        const p = s < b ? along(points, grow(s, a, a + 1.4)) : along(more, grow(s, b, b + 3.6));
        return (
          s > a - 0.3 &&
          `<g opacity="${n(clamp((s - a + 0.3) * 3))}">${dot(...p, 13, color)}<text x="${n(p[0])}" y="${n(p[1] + 5)}" text-anchor="middle" style="font-size:15px;font-weight:600;fill:#4b2340">1</text></g>`
        );
      };
      return J(
        cabinet(24, 176),
        shelf(36, 142, 76),
        shelf(36, 236, 76),
        bottle(60, 140),
        tomato(92, 140),
        bottle(84, 234),
        tomato(54, 234),
        loop(s),
        motor(108, 298, s),
        unit(
          0.8,
          [
            [62, 96],
            [126, 106],
          ],
          5.8,
          [[126, 106], [126, 276], ...out(0)],
          '#f7b46a',
        ),
        unit(
          1.8,
          [
            [66, 190],
            [126, 166],
          ],
          6.3,
          [[126, 166], [126, 276], ...out(1)],
          '#f7b46a',
        ),
        unit(
          3.6,
          [
            [14, 346],
            [60, 346],
            [96, 304],
          ],
          6.8,
          [[96, 304], ...out(2)],
          '#ffe6a6',
        ),
        fade(s, 2.6, 78, 56, '2 from food', 14),
        fade(s, 4.8, 148, 352, '1 from electricity', 14.5),
        fade(s, 10, 284, 254, '3 into the', 16, 'fill:var(--hotink)'),
        fade(s, 10, 284, 275, 'kitchen', 16, 'fill:var(--hotink)'),
      );
    },
  ],
  [
    'Recap',
    9,
    'Leave a gap behind the fridge, so heat can get away. Let hot food cool a little first, but do not leave it out for hours.',
    recap([
      ['A fridge', 'moves heat out'],
      ['Inside pipe', 'boils, takes heat'],
      ['Compressor', 'squeezes, makes it hot'],
      ['Back pipes', 'give heat to the room'],
      ['Thin tube', 'drops pressure, turns cold'],
      ['Door open', 'the kitchen gets warmer'],
    ]),
  ],
];

export const page: Page = {
  story: { title: 'The fridge', summary: 'It moves heat, it does not make cold', scenes: SCENES, more: [['#induction', 'Induction cooking']] },
  words: {
    'fridge-gas': [
      'Refrigerant',
      'A substance that boils and turns back into liquid at useful temperatures. Many home fridges now use isobutane, a gas also found in lighters, in a small sealed amount.',
    ],
    'fridge-comp': ['Compressor', 'A pump for gas, driven by an electric motor. It sits low at the back, and it is the hum you hear.'],
  },
  questions: [
    [
      'Why can an open fridge not cool a closed room?',
      [
        'It takes heat from the air in front, and gives it back at the rear, in the same room.',
        'The electricity used by the motor also ends up as heat.',
        'So more heat comes out than went in, and the room warms up.',
        'An air conditioner works because its hot side is outside the room.',
      ],
    ],
    [
      'In which two places does the refrigerant change its state, and where does the heat go?',
      [
        'In the inside pipe it boils from liquid to gas, and takes heat from the food.',
        'In the back pipes it turns from gas to liquid, and gives heat to the kitchen.',
        'In the thin tube a little of it already boils, which cools the rest.',
        'In many newer fridges the warm pipes are hidden in the side walls, so the sides feel warm.',
      ],
    ],
    [
      'How can heat go from cold food to a warm kitchen, if heat flows from hot to cold?',
      [
        'At every step heat does flow from hot to cold.',
        'The refrigerant inside is colder than the food. At the back it is hotter than the room.',
        'The compressor makes this possible, and it needs energy to do so.',
      ],
    ],
  ],
};
