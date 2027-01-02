import { term } from '../../content/terms';
import { clamp, mix, recap, type Point, type Scene } from '../../draw';
import { dot, fade, grow, head, J, range } from '../../stories/kit';
import { during, shape } from '../../stories/shapes';
import type { Page } from '..';

const LINE = '#8d76c4';
const COPPER = '#d98a4f';
const IRON = '#6b6488';
const FIELD = '#4a86e8';
const ELECTRON = '#4a86e8';
const HEAT = '#f08c3a';
const n = (v: number) => v.toFixed(1);
/** Iron: grey when cool, orange when hot. */
const iron = (k: number) =>
  `#${[107, 100, 136]
    .map((v, i) =>
      Math.round(mix(v, [240, 120, 60][i], clamp(k)))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;
const line = (points: Point[], color: string, w: number, o = 1) => shape(`M${points.map((p) => p.map(n)).join('L')}`, 'none', { line: color, w, o });
/** Heat on its way up. */
const rise = (x: number, y: number, long: number, k: number, s: number, color = HEAT, w = 4) => {
  if (k <= 0) return '';
  const at = (q: number): Point => [x + Math.sin(q * 9 - s * 4) * 4 * Math.min(1, (1 - q) * 4), y - long * q];
  return (
    line(
      range(21).map((i) => at((i / 20) * k)),
      color,
      w,
    ) + head([x, y], [x, at(k)[1] - 6], color, 12)
  );
};
const electron = (x: number, y: number, r = 8) => J(dot(x, y, r, ELECTRON), shape(`M${n(x - r * 0.45)} ${n(y)}h${n(r * 0.9)}`, 'none', { line: '#fff', w: 2 }));
/** A pan cut in half, with water. `up` lifts it, `hot` colours its base. */
const pan = (s: number, hot: number, up = 0, boil = 0) =>
  `<g transform="translate(0 ${n(-up)})">${J(
    shape('M76 112H264V196H76z', 'sky'),
    boil > 0 &&
      range(14).map((i) => {
        const q = (s * 0.7 + i * 0.618) % 1;
        return dot(88 + ((i * 23) % 166) + Math.sin(q * 8 + i) * 2, 192 - q * 76, 2.5 + q * 5, '#fff', 0.9 * boil);
      }),
    boil > 0 &&
      range(4).map(
        (i) =>
          `<g opacity="${n(boil)}">${line(
            range(21).map((j): Point => [104 + i * 44 + Math.sin(j / 3 - s * 3 + i) * 5, 98 - j * 2.6]),
            '#b9a0e8',
            4,
          )}</g>`,
      ),
    shape('M70 84V196M270 84V196', 'none', { line: IRON, w: 10 }),
    shape('M270 100H346', 'none', { line: '#4b4470', w: 14 }),
    shape('M65 192H275V210H65z', iron(hot)),
  )}</g>`;
/** The glass, and the coil below it. Each circle is the coil's wire, cut through. */
const hob = (glow = 0) =>
  J(
    shape('M8 212H352V226H8z', '#dfeafc', { line: LINE, w: 1.5 }),
    glow > 0 && shape('M68 212H272V226H68z', HEAT, { o: glow }),
    shape('M14 226H346V300a10 10 0 0 1 -10 10H24a10 10 0 0 1 -10 -10z', 'lav'),
    [-1, 1].flatMap((side) => range(5).map((i) => dot(170 + side * (28 + i * 16), 246, 7, COPPER))),
  );

const SCENES: Scene[] = [
  [
    'A cool way to boil',
    9.5,
    'Water boils in Asha’s pan. There is no flame, and no heater under the glass. Below it is only a coil of copper wire.',
    (s) => {
      return J(
        hob(),
        pan(s, 0, 0, grow(s, 0.3, 2)),
        fade(s, 2.2, 42, 184, 'glass', 16),
        s > 2.2 && shape('M42 191V208', 'none', { line: 'line', w: 1.8 }),
        fade(s, 3.6, 170, 284, 'coil of copper wire', 17),
        fade(s, 5.4, 170, 340, 'So where does the heat start?', 18, 'fill:var(--hotink)'),
      );
    },
    'microwave',
  ],
  [
    'A field that flips',
    10.7,
    `Current in the coil makes a magnetic field around it. This current changes direction more than 20,000 times a second, so the field keeps flipping too.`,
    (s) => {
      const a = Math.sin(s * 1.9);
      const k = Math.abs(a);
      const dir = Math.sign(a) || 1;
      const ring = (cx: number, side: number, i: number) => {
        const rx = 35 + i * 21;
        const ry = (44 + i * 43) * (0.55 + 0.45 * k);
        const y = 188;
        const way = dir * side;
        return J(
          `<ellipse cx="${cx}" cy="${y}" rx="${rx}" ry="${n(ry)}" fill="none" stroke="${FIELD}" stroke-width="${n(1.5 + 2.5 * k)}" opacity="${n(0.15 + 0.85 * k)}"/>`,
          k > 0.25 && head([cx - way * 10, y - ry], [cx + way * 8, y - ry], FIELD, 14),
          k > 0.25 && head([cx + way * 10, y + ry], [cx - way * 8, y + ry], FIELD, 14),
        );
      };
      return J(
        shape('M8 148H352V162H8z', '#dfeafc', { line: LINE, w: 1.5 }),
        range(3).map((i) => ring(96, -1, i) + ring(264, 1, i)),
        [-1, 1].flatMap((side) =>
          range(3).map((i) => {
            const x = 180 + side * (64 + i * 20);
            // A dot is current coming towards you, a cross is current going away.
            return J(
              dot(x, 188, 9, COPPER),
              k > 0.2 && (side * dir < 0 ? dot(x, 188, 3, '#fff') : shape(`M${x - 3.5} 184.5l7 7m0 -7l-7 7`, 'none', { line: '#fff', w: 2.2 })),
            );
          }),
        ),
        fade(s, 0.3, 180, 30, 'magnetic field', 17, 'fill:#2f62bd'),
        fade(s, 1.6, 180, 340, 'coil, cut through, in slow motion', 16),
      );
    },
  ],
  [
    'Currents in the pan',
    10.7,
    `A changing field pushes the electrons in the metal above it. They run in circles inside the base of the pan. These are ${term('induction-eddy', 'eddy currents')}.`,
    (s) => {
      const on = clamp((s - 0.3) * 1.5);
      const a = Math.sin(s * 2.2);
      // The push is strongest while the field changes fastest, and zero at its peak. So the electrons
      // are furthest along when the field is strongest. Field growing upwards: they turn anticlockwise, seen from above.
      const swing = 0.9 * a;
      const up = a > 0;
      const e = (rx: number, ry: number, y: number, c: string, line = '', w = 2) =>
        `<ellipse cx="180" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"${line && ` stroke="${line}" stroke-width="${w}"`}/>`;
      return J(
        range(3).map((i) => e(54 + i * 32, 17 + i * 11, 278, 'none', COPPER, 9)),
        [66, 123, 180, 237, 294].map((x) => {
          const long = 42 * Math.abs(a) * on;
          return (
            long > 14 &&
            shape(`M${x} ${up ? 236 : n(236 - long)}V${up ? n(236 - long + 6) : 230}`, 'none', { line: FIELD, w: 4 }) +
              head([x, up ? 236 : 150], [x, up ? 236 - long : 236], FIELD, 14)
          );
        }),
        shape('M20 110V134A160 56 0 0 0 340 134V110z', IRON),
        e(160, 56, 110, '#9a92b8'),
        range(3).map((i) => e(50 + i * 42, 15 + i * 16, 110, 'none', '#c9c3de', 2)),
        range(3).flatMap((i) =>
          range(4 + i * 3).map((j) => {
            const t = (j / (4 + i * 3)) * Math.PI * 2 - swing;
            return electron(180 + (50 + i * 42) * Math.cos(t), 110 + (15 + i * 16) * Math.sin(t));
          }),
        ),
        fade(s, 0.4, 180, 34, 'base of the pan, from above', 16),
        fade(s, 1.4, 180, 346, 'coil under the glass', 16),
      );
    },
  ],
  [
    'Where the heat starts',
    10,
    'Iron resists the current. Moving electrons lose energy to the iron atoms, and the atoms shake harder. So the pan itself becomes hot, and heats the water.',
    (s) => {
      const k = grow(s, 1.2, 7);
      const swing = Math.sin(s * 3.2) * 46 * clamp(s * 1.5);
      return J(
        shape('M12 16H348V112H12z', 'sky'),
        k > 0.5 &&
          range(10).map((i) => {
            const q = (s * 0.6 + i * 0.37) % 1;
            return dot(112 + ((i * 71) % 222), 106 - q * 82, 3 + q * 5, '#fff', 0.9 * clamp((k - 0.5) * 3));
          }),
        shape('M12 112H348V318H12z', iron(0.1 + 0.55 * k)),
        range(24).map((i) => {
          const [c, r] = [i % 6, Math.floor(i / 6)];
          const shake = 1 + 7 * k;
          return dot(40 + c * 56 + Math.sin(s * 23 + i * 2.1) * shake, 142 + r * 50 + Math.cos(s * 19 + i * 1.3) * shake, 15, '#d3cce6');
        }),
        range(11).map((i) => {
          const row = i % 3;
          const x = 60 + ((i * 47) % 250) + swing + Math.sin(s * 11 + i) * 4;
          return electron(mix(24, 336, clamp((x - 10) / 340)), 167 + row * 50 + Math.cos(s * 9 + i * 2) * 4);
        }),
        range(4).map((i) => rise(66 + i * 76, 122, 54, grow(s, 3.4 + i * 0.3, 4.6 + i * 0.3), s)),
        fade(s, 0.3, 54, 42, 'water', 17),
        fade(s, 0.3, 180, 344, 'iron atoms and moving electrons', 16),
      );
    },
  ],
  [
    'Why not every pan',
    11.5,
    `In iron, the current is squeezed into a very ${term('induction-skin', 'thin layer')}, so it meets high resistance. In aluminium it spreads deeper and flows easily, making little heat.`,
    (s) => {
      const k = grow(s, 3, 7);
      const swing = Math.sin(s * 3) * 16;
      const slab = (x: number, c: string, deep: number, glow: number, name: string) =>
        J(
          shape(`M${x} 76H${x + 156}V236H${x}z`, c),
          shape(`M${x} ${236 - deep}H${x + 156}V236H${x}z`, HEAT, { o: glow }),
          shape(`M${x} ${236 - deep}H${x + 156}`, 'none', { line: '#fff', w: 1.8, more: 'stroke-dasharray="4 5"' }),
          range(3).map((i) =>
            J(shape(`M${x + 38 + i * 40} 276V254`, 'none', { line: FIELD, w: 4 }), head([x + 38 + i * 40, 276], [x + 38 + i * 40, 244], FIELD, 12)),
          ),
          fade(s, 0, x + 78, 304, name, 19),
        );
      return J(
        slab(16, IRON, 14, 0.2 + 0.8 * k, 'Iron'),
        slab(188, '#c4cad6', 88, 0.1 + 0.08 * k, 'Aluminium'),
        range(8).map((i) => electron(36 + i * 16.5 + swing * 0.9, 229, 5.5)),
        range(8).map((i) => electron(210 + (i % 4) * 33 + swing + (i > 3 ? 8 : 0), i > 3 ? 216 : 172, 7)),
        range(4).map((i) => rise(40 + i * 36, 212, 158, grow(s, 3.4 + i * 0.25, 5.4 + i * 0.25), s, HEAT, 5)),
        s > 5 && rise(266, 138, 84, grow(s, 5, 6.6), s, '#f6b98a', 3),
        fade(s, 4.8, 94, 36, 'much heat', 17, 'fill:var(--hotink)'),
        fade(s, 6.2, 266, 36, 'little heat', 17),
        fade(s, 1.4, 180, 342, 'Thickness of the layers not to scale', 14.5),
      );
    },
  ],
  [
    'The glass gets hot too',
    12,
    'Lift the pan, and the heating stops at once. But the glass took heat from the hot pan. The H light warns you: do not touch.',
    (s) => {
      const warm = grow(s, 0.3, 3.2);
      const up = 70 * grow(s, 4, 5.6);
      const on = s < 4.3;
      const k = Math.abs(Math.sin(s * 4));
      const cool = grow(s, 6, 11.5);
      return `<g transform="translate(0 18)">${J(
        hob(0.75 * warm * (1 - cool * 0.6)),
        on &&
          [-1, 1].map(
            (side) =>
              `<ellipse cx="${170 + side * 60}" cy="240" rx="40" ry="${n(26 + 24 * k)}" fill="none" stroke="${FIELD}" stroke-width="3" opacity="${n(0.3 + 0.7 * k)}"/>`,
          ),
        pan(s, 0.9, up, 1 - grow(s, 4.2, 5.4)),
        s < 4 &&
          range(4).map(
            (i) =>
              s > 0.6 + i * 0.2 &&
              J(
                shape(`M${92 + i * 52} 196V${n(200 + 18 * ((s * 0.9 + i * 0.3) % 1))}`, 'none', { line: '#a8502a', w: 4 }),
                head([92 + i * 52, 190], [92 + i * 52, 206 + 20 * ((s * 0.9 + i * 0.3) % 1)], '#a8502a', 11),
              ),
          ),
        s > 6 && range(4).map((i) => rise(96 + i * 50, 204, 40, grow(s, 6 + i * 0.2, 7 + i * 0.2), s, HEAT, 3.5)),
        shape('M296 250h36v40h-36z', '#4b2340'),
        s > 4.6 && `<text x="314" y="281" text-anchor="middle" style="font-size:30px;font-weight:600;fill:#ff8fa3">H</text>`,
        during(s, 0.3, 4, fade(s, 0.3, 170, 303, 'field on', 17, 'fill:#2f62bd')),
        fade(s, 4.8, 170, 290, 'field off', 17),
        fade(s, 7.4, 180, 332, 'The glass is still hot', 18, 'fill:var(--hotink)'),
      )}</g>`;
    },
  ],
  [
    'Recap',
    9,
    'Buying a pan? Hold a magnet to its base. If it sticks firmly, the pan should work on an induction hob.',
    recap([
      ['Coil', 'makes a flipping field'],
      ['Field', 'pushes electrons in the pan'],
      ['Resistance', 'turns current into heat'],
      ['Iron, some steel', 'heat up well'],
      ['Aluminium', 'flows easily, little heat'],
      ['Glass', 'heated by the pan'],
    ]),
  ],
];

export const page: Page = {
  story: { title: 'Induction cooking', summary: 'The pan heats itself', scenes: SCENES, more: [['#microwave', 'The microwave']] },
  words: {
    'induction-eddy': [
      'Eddy currents',
      'Electric currents that run in closed loops inside a piece of metal. A changing magnetic field causes them. No wire touches the pan.',
    ],
    'induction-skin': [
      'Thin layer',
      'A fast-changing current stays near the surface. This is the skin effect. In a magnetic iron pan the layer is around a tenth of a millimetre. In aluminium it is several times deeper.',
    ],
  },
  questions: [
    [
      'Does an induction hob make heat and send it into the pan?',
      [
        'No. The hob makes a changing magnetic field, not heat.',
        'The field drives currents inside the base of the pan.',
        'The metal resists these currents, so the heat starts in the pan itself.',
        'In iron, the flipping magnetism adds some extra heat.',
        'The coil warms a little as well, and a fan cools it.',
      ],
    ],
    [
      'Copper conducts electricity better than iron. Why does a pure copper pan hardly heat up?',
      [
        'Heat comes from resistance, and copper has very little of it.',
        'Copper is not magnetic, so the current is not squeezed into such a thin layer.',
        'A magnetic steel plate in the base makes a copper or aluminium pan work.',
        'Some special hobs use higher frequencies to heat these metals.',
      ],
    ],
    [
      'Would it work with a steady current in the coil?',
      [
        'No. A steady current makes a steady field.',
        'Only a changing field pushes the electrons of a pan that stands still.',
        'That is why the hob switches its current back and forth thousands of times a second.',
      ],
    ],
  ],
};
