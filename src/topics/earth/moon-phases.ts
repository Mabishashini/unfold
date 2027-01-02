import { term } from '../../content/terms';
import { recap, seg, type Scene } from '../../draw';
import { dot, fade, grow, head, J, range } from '../../stories/kit';
import { during, shape } from '../../stories/shapes';
import type { Page } from '..';

const TAU = Math.PI * 2;
const LIT = '#fff1c9';
const SHADE = '#6b5a8e';
const PALE = 'fill:#fff3f7';
const SUNNY = '#e0a92e';

/** The Moon as we see it. `p` is how far it has gone round: 0 is new, half a turn is full. The lit side is on the right first. */
const seen = (x: number, y: number, r: number, p: number) => {
  const q = ((p % TAU) + TAU) % TAU;
  const first = q <= Math.PI;
  const c = Math.cos(q);
  return J(
    dot(x, y, r, '#57406a'),
    shape(
      `M${x} ${y - r}A${r} ${r} 0 0 ${first ? 1 : 0} ${x} ${y + r}A${(Math.abs(c) * r).toFixed(2)} ${r} 0 0 ${c > 0 === first ? 0 : 1} ${x} ${y - r}Z`,
      LIT,
    ),
    // The dark plains of the Moon never move, because it always shows us the same face.
    dot(x - r * 0.3, y - r * 0.35, r * 0.24, '#8a6f92', 0.22),
    dot(x + r * 0.22, y - r * 0.3, r * 0.17, '#8a6f92', 0.22),
    dot(x + r * 0.42, y - r * 0.02, r * 0.15, '#8a6f92', 0.22),
    dot(x - r * 0.45, y + r * 0.1, r * 0.2, '#8a6f92', 0.22),
  );
};
/** A ball seen from above, with sunlight coming from the right. */
const above = (x: number, y: number, r: number, lit = LIT, dark = SHADE) => dot(x, y, r, dark) + shape(`M${x} ${y - r}A${r} ${r} 0 0 1 ${x} ${y + r}Z`, lit);
const rays = (s: number, ys: number[], from = 352, to = 266) =>
  ys
    .map(
      (y) =>
        shape(`M${from} ${y}H${to + 6}`, 'none', { line: SUNNY, w: 3, more: `stroke-dasharray="12 9" stroke-dashoffset="${(-s * 26).toFixed(1)}"` }) +
        head([from, y], [to, y], SUNNY, 10),
    )
    .join('');

const C = [132, 200];
const R = 98;
/** The orbit from above, and next to it a window with what we see from Earth. */
const both = (s: number, p: number, name: string) => {
  const x = C[0] + R * Math.cos(p);
  const y = C[1] - R * Math.sin(p);
  const back = Math.atan2(C[1] - y, C[0] - x);
  const edge = (a: number) => `${(x + 20 * Math.cos(a)).toFixed(1)} ${(y + 20 * Math.sin(a)).toFixed(1)}`;
  return J(
    `<circle cx="${C[0]}" cy="${C[1]}" r="${R}" fill="none" stroke="var(--line)" stroke-width="1.6" stroke-dasharray="3 6"/>`,
    rays(s, [170, 200, 230]),
    fade(s, 0, 306, 260, 'Sunlight', 15),
    shape(`M${C[0]} ${C[1]}L${x.toFixed(1)} ${y.toFixed(1)}`, 'none', { line: '#d9578f', w: 2, more: 'stroke-dasharray="2 7"' }),
    above(C[0], C[1], 20, '#8fb8f0', '#4a5590'),
    above(x, y, 15),
    shape(`M${edge(back - Math.PI / 2)}A20 20 0 0 1 ${edge(back + Math.PI / 2)}`, 'none', { line: '#d9578f', w: 3.5 }),
    fade(s, 0, C[0], 340, 'Seen from above, not to scale', 14),
    shape('M248 12h84a16 16 0 0 1 16 16v84a16 16 0 0 1 -16 16h-84a16 16 0 0 1 -16 -16v-84a16 16 0 0 1 16 -16z', '#2f1630'),
    seen(290, 70, 42, p),
    fade(s, 0, 122, 34, 'Seen from Earth', 15),
    shape('M186 29H222', 'none', { line: 'line', w: 2 }),
    head([186, 29], [226, 29], '#8d76c4', 8),
    name && fade(s, 0, 122, 62, name, 18, 'fill:var(--hotink)'),
  );
};

const SCENES: Scene[] = [
  [
    'The changing Moon',
    10,
    'In one month the Moon grows from a thin curve to a full disc, then shrinks again. Where does the missing part go?',
    (s) => {
      const p = 0.35 + seg(s, 0.3, 8) * (TAU - 0.7);
      return J(
        shape('M0 0H360V360H0Z', '#2f1630'),
        seen(180, 145, 96, p),
        range(7).map((i) => {
          const q = ((i + 1) * TAU) / 8;
          return J(
            seen(36 + i * 48, 306, 16, q),
            Math.abs(p - q) < TAU / 16 && `<circle cx="${36 + i * 48}" cy="306" r="21" fill="none" stroke="#f7a8c8" stroke-width="2.5"/>`,
          );
        }),
      );
    },
  ],
  [
    'Half is always lit',
    9,
    'The Moon makes no light of its own. The Sun lights the half that faces it. The other half is always in the dark.',
    (s) =>
      J(
        dot(150, 175, 92, SHADE),
        shape('M150 83A92 92 0 0 1 150 267Z', LIT, { o: grow(s, 1.3, 2.3) }),
        rays(s, [105, 140, 175, 210, 245], 352, 352 - 96 * grow(s, 0.2, 1.4)),
        during(s, 2.4, 99, `<text x="196" y="180" text-anchor="middle" style="font-size:18px;font-weight:500">Day</text>`),
        during(s, 3.6, 99, `<text x="106" y="180" text-anchor="middle" style="font-size:18px;font-weight:500;${PALE}">Night</text>`),
        fade(s, 5, 180, 320, 'The Sun is far away, on the right', 16),
      ),
  ],
  [
    'New moon',
    9,
    'When the Moon is on the Sun’s side, its lit half faces away from us. We see nothing. This is a new moon.',
    (s) => both(s, -0.5 + 0.5 * grow(s, 0.3, 5), s > 5 ? 'New moon' : ''),
  ],
  [
    'Half, then full',
    12,
    'As it moves round, more of the lit half faces us. After a quarter of the way we see a half moon. Opposite the Sun, a full moon.',
    (s) => both(s, (Math.PI / 2) * grow(s, 0.3, 3.5) + (Math.PI / 2) * grow(s, 5.6, 9), s > 9 ? 'Full moon' : s > 6.2 ? '' : s > 3.5 ? 'Half moon' : ''),
  ],
  [
    'And back again',
    11,
    `Then the lit part ${term('moon-phases-wane', 'shrinks')}, and we are back at new moon. The whole round takes ${term('moon-phases-month', 'about 29.5 days')}.`,
    (s) => {
      const p = Math.PI * (1 + seg(s, 0.4, 8.2));
      return both(s, p, `Day ${s > 8.2 ? '29.5' : Math.floor((p / TAU) * 29.5)}`);
    },
  ],
  [
    'Not our shadow',
    11,
    'Many people think Earth’s shadow makes the phases. But that shadow points away from the Sun. A half moon is nowhere near it.',
    (s) => {
      const p = 0.5 + (Math.PI / 2 - 0.5) * grow(s, 0.3, 3);
      const x = 190 + 118 * Math.cos(p);
      const y = 205 - 118 * Math.sin(p);
      return J(
        `<circle cx="190" cy="205" r="118" fill="none" stroke="var(--line)" stroke-width="1.6" stroke-dasharray="3 6"/>`,
        rays(s, [165, 205, 245], 352, 318),
        s > 3.4 && shape(`M190 175L${190 - 182 * grow(s, 3.4, 5)} ${175 + 7 * grow(s, 3.4, 5)}V${235 - 7 * grow(s, 3.4, 5)}L190 235Z`, '#4b2340', { o: 0.42 }),
        above(190, 205, 30, '#8fb8f0', '#4a5590'),
        above(x, y, 20),
        fade(s, 3, 190, 46, 'Half moon', 17),
        fade(s, 0, 300, 346, 'Not to scale', 14),
        s > 5 && shape('M52 316L44 244', 'none', { line: 'line', w: 1.6 }),
        fade(s, 5, 72, 336, 'Earth’s shadow', 16),
      );
    },
    'eclipses',
  ],
  [
    'Recap',
    9,
    'Look at the Moon this week. Its bright side always points towards the Sun, even when the Sun has already set.',
    recap([
      ['Moonlight', 'sunlight, bounced'],
      ['Always', 'one half is lit'],
      ['The phase', 'how much of it we see'],
      ['New moon', 'on the Sun’s side'],
      ['Full moon', 'opposite the Sun'],
      ['Earth’s shadow', 'eclipses, not phases'],
    ]),
  ],
];

export const page: Page = {
  story: { title: 'Phases of the Moon', summary: 'Same Moon, different light', scenes: SCENES, more: [['#eclipses', 'Eclipses']] },
  words: {
    'moon-phases-wane': ['Waxing and waning', 'When the lit part grows, the Moon is waxing. When it shrinks, the Moon is waning.'],
    'moon-phases-month': [
      '29.5 days',
      'The Moon circles Earth in about 27.3 days. But Earth moves too, so the Moon needs about two more days to line up with the Sun again.',
    ],
  },
  questions: [
    [
      'Your friend says the phases are Earth’s shadow on the Moon. How do you show that this is wrong?',
      [
        'The shadow is always on the side away from the Sun. Only a full moon can pass through it.',
        'A half moon is a quarter turn away from the shadow.',
        'You can often see a half moon and the Sun in the sky together.',
        'When the shadow does fall on the Moon, it is a lunar eclipse, and it ends in a few hours.',
      ],
    ],
    [
      'Why does a full moon rise at about sunset?',
      [
        'A full moon is opposite the Sun, as seen from Earth.',
        'So when the Sun goes down in the west, the Moon comes up in the east.',
        'A new moon rises and sets with the Sun, which is one more reason we do not see it.',
      ],
    ],
    [
      'Is the far side of the Moon always dark?',
      [
        'No. It gets as much sunlight as the near side.',
        'We never see it from Earth, because the Moon turns once for each trip round us.',
        'At new moon, the far side is fully lit.',
      ],
    ],
  ],
};
