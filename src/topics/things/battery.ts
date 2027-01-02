import { term } from '../../content/terms';
import { clamp, mix, recap, type Point, type Scene } from '../../draw';
import { dot, fade, grow, head, J, range } from '../../stories/kit';
import { during, shape } from '../../stories/shapes';
import type { Page } from '..';

const PINK = '#d9578f';
const LINE = '#8d76c4';
const ION = '#e8609a';
const ELECTRON = '#4a86e8';
const HEAT = '#f08c3a';
const SHEET = '#5c5578';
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
const electron = (x: number, y: number, r = 9) =>
  J(dot(x, y, r, ELECTRON), shape(`M${n(x - r * 0.45)} ${n(y)}h${n(r * 0.9)}`, 'none', { line: '#fff', w: 2.2 }));
/** A lithium ion: a lithium atom that has given away one electron. */
const ion = (x: number, y: number, r = 10) =>
  J(dot(x, y, r, ION), shape(`M${n(x - r * 0.5)} ${n(y)}h${n(r)}M${n(x)} ${n(y - r * 0.5)}v${n(r)}`, 'none', { line: '#fff', w: 2.2 }));

// The cell, cut open. Lithium sits between the sheets of both sides, in four rows of two.
const ROWS = [138, 174, 210, 246];
const seat = (i: number, side: 0 | 1): Point => [side ? [262, 308][i % 2] : [98, 52][i % 2], ROWS[Math.floor(i / 2)]];
/** Order in which they leave: the seats near the middle first. */
const ORDER = [0, 4, 2, 6, 1, 5, 3, 7];
const WIRE: Point[] = [
  [75, 112],
  [75, 48],
  [285, 48],
  [285, 112],
];
const cell = (names = true) =>
  J(
    shape('M26 108H334a12 12 0 0 1 12 12V264a12 12 0 0 1 -12 12H26a12 12 0 0 1 -12 -12V120a12 12 0 0 1 12 -12z', '#e6f3ff', { line: LINE, w: 3 }),
    shape('M26 114H124V270H26a6 6 0 0 1 -6 -6V120a6 6 0 0 1 6 -6z', '#d9d5e6'),
    range(5).map((i) => shape(`M24 ${120 + i * 36}H122`, 'none', { line: SHEET, w: 5 })),
    shape('M236 114H334a6 6 0 0 1 6 6V264a6 6 0 0 1 -6 6H236z', 'butter'),
    range(5).map((i) => shape(`M239 ${120 + i * 36}H336`, 'none', { line: '#d6a24a', w: 8, more: 'stroke-dasharray="12 9"' })),
    shape('M180 112V272', 'none', { line: LINE, w: 7, more: 'stroke-dasharray="13 23" stroke-dashoffset="-2"' }),
    names && J(fade(1, 0, 71, 298, 'graphite', 16), fade(1, 0, 180, 298, 'separator', 15), fade(1, 0, 287, 298, 'metal oxide', 16)),
  );
const wireUp = (hot = false) => shape(`M${WIRE.map((p) => p.join(' ')).join('L')}`, 'none', { line: hot ? PINK : SHEET, w: 4 });
/** The phone that the battery runs. */
const phone = (x: number, y: number, on: number) =>
  J(
    shape(`M${x - 17} ${y - 32}h34a7 7 0 0 1 7 7v50a7 7 0 0 1 -7 7h-34a7 7 0 0 1 -7 -7v-50a7 7 0 0 1 7 -7z`, '#4b4470'),
    shape(`M${x - 18} ${y - 24}h36v46h-36z`, '#8a84a3'),
    shape(`M${x - 18} ${y - 24}h36v46h-36z`, '#fff1c9', { o: on }),
  );

const SCENES: Scene[] = [
  [
    'What does “full” mean?',
    11,
    'Meena’s phone goes from 100% to empty. No electrons are used up. Inside the battery, lithium has only moved from one side to the other.',
    (s) => {
      const k = clamp((s - 0.6) / 7.4);
      return J(
        shape('M28 104H316a18 18 0 0 1 18 18V256a18 18 0 0 1 -18 18H28a18 18 0 0 1 -18 -18V122a18 18 0 0 1 18 -18z', '#fff', { line: LINE, w: 5 }),
        shape('M336 162h6a8 8 0 0 1 8 8v38a8 8 0 0 1 -8 8h-6z', LINE),
        shape('M28 110H168V268H28a12 12 0 0 1 -12 -12V122a12 12 0 0 1 12 -12z', 'lav'),
        shape('M172 110H316a12 12 0 0 1 12 12V256a12 12 0 0 1 -12 12H172z', 'butter'),
        range(20).map((i) => {
          const [c, r] = [i % 5, Math.floor(i / 5)];
          const q = grow(k, ((i * 7) % 20) / 24, ((i * 7) % 20) / 24 + 0.2);
          return ion(36 + c * 27 + 158 * q, 134 + r * 37 - Math.sin(q * Math.PI) * 10, 9);
        }),
        `<text x="180" y="64" text-anchor="middle" style="font-size:38px;font-weight:600">${Math.round(100 - 100 * k)}%</text>`,
        fade(s, 0, 92, 304, 'one side', 16),
        fade(s, 0, 250, 304, 'other side', 16),
        fade(s, 8, 180, 340, 'Same lithium, other place', 18, 'fill:var(--hotink)'),
      );
    },
  ],
  [
    'Thin layers',
    10.5,
    `Inside are very thin layers, rolled or stacked. Graphite and a metal oxide can both hold lithium. A ${term('battery-sep', 'separator')}, soaked in liquid, keeps them apart.`,
    (s) => {
      const open = grow(s, 0.3, 1.4);
      const layer = (a: number, y: number, h: number, c: string, label: string, size = 16, ink = '') => {
        const k = grow(s, a, a + 0.8);
        return (
          k > 0 &&
          `<g opacity="${n(k)}" transform="translate(${n((1 - k) * 60)} 0)">${shape(`M148 ${y}H344V${y + h}H148z`, c)}${fade(99, 0, 246, y + h / 2 + 6, label, size, ink)}</g>`
        );
      };
      return J(
        shape('M26 78h76a14 14 0 0 1 14 14V268a14 14 0 0 1 -14 14H26a14 14 0 0 1 -14 -14V92a14 14 0 0 1 14 -14z', '#4b4470'),
        shape('M20 90h88v180h-88z', 'lav'),
        shape('M30 100h22v22h-22z', SHEET),
        dot(41, 111, 6, '#b9a0e8'),
        `<g transform="translate(0 ${n(6 * (1 - open))})">${shape('M30 136h68v120h-68z', '#fff', { line: LINE, w: 2.5 })}${range(6).map((i) => shape(`M38 ${150 + i * 18}h52`, 'none', { line: i % 2 ? '#d6a24a' : SHEET, w: 4 }))}</g>`,
        s > 1 &&
          shape(
            `M98 140L${n(mix(98, 144, grow(s, 1, 1.6)))} ${n(mix(140, 40, grow(s, 1, 1.6)))}M98 252L${n(mix(98, 144, grow(s, 1, 1.6)))} ${n(mix(252, 276, grow(s, 1, 1.6)))}`,
            'none',
            { line: 'line', w: 2, more: 'stroke-dasharray="4 5"' },
          ),
        layer(1.6, 40, 30, '#e0a27a', 'copper foil', 15),
        layer(2.6, 74, 64, '#d9d5e6', 'graphite'),
        layer(3.6, 142, 32, '#fff', 'separator', 15),
        layer(4.6, 178, 64, 'butter', 'metal oxide'),
        layer(5.6, 246, 30, '#cfd6e2', 'aluminium foil', 15),
        s > 7 && range(12).map((i) => `<g opacity="${n(grow(s, 7, 7.6))}">${ion(162 + (i % 6) * 34, i < 6 ? 86 : 127, 6.5)}</g>`),
        fade(s, 7.2, 246, 304, 'charged: lithium is here,', 14.5, 'fill:var(--hotink)'),
        fade(s, 7.2, 246, 324, 'in the graphite', 14.5, 'fill:var(--hotink)'),
        fade(s, 0.4, 64, 308, 'battery pack', 15),
      );
    },
  ],
  [
    'Two different roads',
    13,
    `In the graphite, each lithium atom gives up an electron and becomes an ${term('battery-ion', 'ion')}. Ions cross inside. Electrons must go around, through the phone.`,
    (s) => {
      const t0 = (i: number) => 0.6 + ORDER.indexOf(i) * 1.05 + (i === 0 ? 0 : 0.6);
      const passing = s > 2 && s < 11.8;
      return J(
        cell(),
        wireUp(),
        range(8).map((i) => {
          const a = t0(i);
          const k = grow(s, a, a + 2.4);
          const [p, q] = [seat(i, 0), seat(i, 1)];
          // It waits as a whole atom, then splits. On the other side, both meet again.
          return J(k > 0 && k < 1 ? '' : dot(...(k ? q : p), 13, '#a9cdf7'), ion(mix(p[0], q[0], k), p[1], 9.5));
        }),
        range(8).map((i) => {
          const k = clamp((s - t0(i)) / 2.4);
          return k > 0 && k < 1 && electron(...along([[75, 112], ...WIRE, [285, 120]], k), 9);
        }),
        phone(180, 48, passing ? 1 : grow(s, 1.4, 2) * (1 - grow(s, 11.4, 12))),
        during(s, 1.2, 99, fade(s, 1.2, 104, 30, 'electrons', 16, 'fill:#2f62bd')),
        fade(s, 2.4, 180, 334, 'ions go straight across', 17, 'fill:var(--hotink)'),
      );
    },
  ],
  [
    'Uphill and downhill',
    12,
    'Lithium has less energy in the metal oxide, so moving there runs the phone. A charger pushes electrons back, ions follow, and energy is stored.',
    (s) => {
      const down = (i: number) => grow(s, 0.5 + i * 0.5, 2 + i * 0.5);
      const back = (i: number) => grow(s, 6 + i * 0.5, 7.6 + i * 0.5);
      const hill = (q: number): Point => [mix(66, 292, q), 128 + 118 * grow(q, 0.3, 0.7)];
      const charging = s > 5.4;
      return J(
        shape(
          `M14 148H${range(25)
            .map((i) => i / 24)
            .map((q) => `${n(mix(128, 232, q))} ${n(148 + 118 * grow(q, 0.07, 0.93))}`)
            .join('L')}H346V300H14z`.replace('M14 148H', 'M14 148L'),
          'lav',
        ),
        range(5).map((i) => {
          const q = clamp(down(i) - back(i));
          const shift = (i - 2) * 22;
          const p = hill(q);
          return ion(p[0] + shift, p[1] + 9 - (q > 0.15 && q < 0.85 ? Math.abs(shift) * 0.1 : 0), 10);
        }),
        fade(s, 0, 68, 184, 'in graphite', 16),
        fade(s, 0, 290, 290, 'in metal oxide', 15),
        phone(300, 78, charging ? 0.15 : 0.15 + 0.85 * grow(s, 0.8, 1.4) * (1 - grow(s, 4.4, 5))),
        during(
          s,
          0.8,
          5,
          J(
            shape('M196 96L244 96', 'none', { line: PINK, w: 5 }),
            head([196, 96], [256, 96], PINK, 15),
            fade(s, 0.8, 204, 76, 'energy out', 16, 'fill:var(--hotink)'),
          ),
        ),
        charging &&
          during(
            s,
            5.6,
            99,
            J(
              shape('M256 96L208 96', 'none', { line: '#4caf72', w: 5 }),
              head([256, 96], [196, 96], '#4caf72', 15),
              shape('M300 110v26h40', 'none', { line: SHEET, w: 4 }),
            ),
          ),
        fade(s, 5.8, 206, 76, 'energy in', 16, 'fill:#2c7a4b'),
        during(s, 0.3, 5, fade(s, 0.3, 180, 334, 'Using the phone: downhill', 18)),
        fade(s, 5.8, 180, 334, 'Charging: back uphill', 18, 'fill:#2c7a4b'),
      );
    },
  ],
  [
    'Why batteries get old',
    11.5,
    `A thin ${term('battery-film', 'film')} grows on the graphite, and it traps some lithium for good. Fewer ions can move, so the battery holds less. Heat speeds this up.`,
    (s) => {
      const k = clamp((s - 0.6) / 8);
      const film = 5 + 40 * grow(k, 0, 1);
      const stuck = [1, 3, 5, 8];
      return J(
        shape('M12 30H346V250H12z', '#e6f3ff'),
        shape('M12 30H112V250H12z', '#d9d5e6'),
        range(6).map((i) => shape(`M12 ${40 + i * 40}H112`, 'none', { line: SHEET, w: 6 })),
        shape(
          `M112 30H${n(112 + film)}${range(12)
            .map((i) => `L${n(112 + film + (i % 2 ? 4 : -2) * k)} ${n(30 + (i + 1) * (220 / 12))}`)
            .join('')}H112z`,
          '#b98a5a',
          { o: 0.75 },
        ),
        range(10).map((i) => {
          const y = 60 + (i % 5) * 40;
          const caught = stuck.indexOf(i);
          if (caught >= 0 && k > 0.2 + caught * 0.2) return ion(mix(190, 128 + (caught % 2) * 12, grow(k, 0.2 + caught * 0.2, 0.27 + caught * 0.2)), y, 9.5);
          // The free ones keep going in and out.
          const q = 0.5 - 0.5 * Math.cos(s * 1.5 + i * 1.3);
          return ion(mix(caught >= 0 ? 190 : 40 + (i % 3) * 20, 300, q), y, 9.5);
        }),
        fade(s, 0, 62, 20, 'graphite', 15),
        fade(s, 3, 168, 20, 'film', 16, 'fill:#8a5a2a'),
        shape('M90 282H316a7 7 0 0 1 7 7v22a7 7 0 0 1 -7 7H90a7 7 0 0 1 -7 -7v-22a7 7 0 0 1 7 -7z', '#fff', { line: LINE, w: 2.5 }),
        shape(`M88 287H${n(318 - 52 * k)}V313H88z`, 'mint'),
        fade(s, 0.2, 44, 306, 'can hold', 15),
        during(s, 0.2, 5, fade(s, 0.2, 200, 342, 'new', 16)),
        fade(s, 7, 200, 342, 'after years of use', 16, 'fill:var(--hotink)'),
      );
    },
  ],
  [
    'When the wall breaks',
    10.5,
    'If the separator is torn, by a hard bend or a nail, electrons rush across inside. That makes great heat, and the liquid can burn.',
    (s) => {
      const hit = grow(s, 0.5, 2);
      const k = grow(s, 2, 7);
      return J(
        cell(false),
        k > 0 && `<ellipse cx="180" cy="200" rx="${n(30 + 130 * k)}" ry="${n(24 + 50 * k)}" fill="${HEAT}" opacity="${n(0.25 + 0.3 * k)}"/>`,
        k > 0 && `<ellipse cx="180" cy="200" rx="${n(20 + 70 * k)}" ry="${n(18 + 30 * k)}" fill="#ffd25e" opacity="0.7"/>`,
        // A nail goes in from above and touches both sides.
        `<g transform="translate(${n(-98 * (1 - hit))} ${n(-69 * (1 - hit))}) rotate(35 180 192)">${shape('M-5 185H262L288 192L262 199H-5z', '#8a84a3')}${shape('M-13 172h12v40h-12z', '#6b6488')}</g>`,
        s > 2 &&
          range(7).map((i) => {
            // Along the nail, from the graphite to the metal oxide.
            const q = (s * 0.5 + i / 7) % 1;
            return electron(mix(96, 252, q), mix(133, 242, q), 8);
          }),
        s > 4 &&
          range(4).map((i) => {
            const g = grow(s, 4 + i * 0.3, 5.2 + i * 0.3);
            const x = [120, 190, 250, 310][i];
            return shape(`M${x} 104q-8 -12 0 -${n(18 * g + 2)}t0 -${n(18 * g + 2)}`, 'none', { line: HEAT, w: 4.5, o: g });
          }),
        fade(s, 0.2, 71, 300, 'graphite', 16),
        fade(s, 0.2, 287, 300, 'metal oxide', 16),
        fade(s, 3, 180, 336, 'Short circuit inside the battery', 18, 'fill:var(--hotink)'),
      );
    },
  ],
  [
    'Recap',
    9.5,
    'You need not empty a phone battery before charging. Keep it cool, and away from 0% and 100% for long. Never press or pierce a swollen one.',
    recap([
      ['Charged', 'lithium in the graphite'],
      ['Ions', 'cross inside the battery'],
      ['Electrons', 'go around, run the phone'],
      ['Charger', 'pushes everything back'],
      ['Ageing', 'a film traps lithium'],
      ['Torn separator', 'short circuit and fire'],
    ]),
  ],
];

export const page: Page = {
  story: { title: 'Batteries', summary: 'Ions one way, electrons the other', scenes: SCENES, more: [['#solar-panel', 'Solar panels']] },
  words: {
    'battery-ion': ['Ion', 'An atom with an electric charge. A lithium atom that has lost one electron has a charge of plus one.'],
    'battery-sep': [
      'Separator',
      'A plastic film, thinner than a hair, full of tiny holes. Ions pass through the liquid in the holes. The two sides cannot touch.',
    ],
    'battery-film': [
      'Film',
      'Engineers call it the SEI layer. It is far thinner than drawn here. It forms on the first charges and also protects the graphite. The trouble is that it slowly keeps growing.',
    ],
  },
  questions: [
    [
      'Does a charged battery hold more electrons than an empty one?',
      [
        'No. The total number stays the same.',
        'For every electron that leaves one end, another enters the other end.',
        'What changes is where the lithium and electrons are, and so how much energy is stored.',
      ],
    ],
    [
      'Why do electrons go through the phone and not straight through the battery?',
      [
        'The liquid lets ions pass, but hardly lets electrons pass.',
        'The separator keeps the two sides from touching.',
        'The wire through the phone is the only easy way for electrons.',
        'If the separator breaks, they take the short way, and the battery overheats.',
      ],
    ],
    [
      'Should you drain a phone battery fully before charging it?',
      [
        'No. That advice comes from older nickel-cadmium batteries.',
        'Lithium-ion batteries have no need for it, and small top-ups are fine.',
        'Being very empty or completely full for long ages them faster.',
        'Heat ages them too.',
      ],
    ],
  ],
};
