import { term } from '../../content/terms';
import { clamp, mix, recap, txt, type Scene } from '../../draw';
import { fade, grow, J, left, range } from '../../stories/kit';
import { arc, during, shape } from '../../stories/shapes';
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

/** Four pots, each with its outline, its band, and the part in shade. They stand on y = 0 and are about 80 high. */
const KINDS: [string, string, string][] = [
  // A round vase.
  [
    'M-13 -82H13Q11 -66 16 -60Q36 -48 34 -28Q32 -8 17 0H-17Q-32 -8 -34 -28Q-36 -48 -16 -60Q-11 -66 -13 -82Z',
    'M-32.5 -40H32.5Q34.5 -32 33.6 -24H-33.6Q-34.5 -32 -32.5 -40Z',
    'M13 -82Q11 -66 16 -60Q36 -48 34 -28Q32 -8 17 0H2Q20 -12 21 -30Q21 -48 6 -60Q3 -68 5 -82Z',
  ],
  // A tall bottle.
  [
    'M-8 -92H8Q7 -66 12 -56Q24 -42 23 -14Q22 -3 15 0H-15Q-22 -3 -23 -14Q-24 -42 -12 -56Q-7 -66 -8 -92Z',
    'M-21.6 -34H21.6Q23 -27 23 -20H-23Q-23 -27 -21.6 -34Z',
    'M8 -92Q7 -66 12 -56Q24 -42 23 -14Q22 -3 15 0H4Q12 -4 13 -16Q13 -42 3 -56Q1 -70 2 -92Z',
  ],
  // A wide bowl.
  [
    'M-44 -46H44Q42 -14 16 -6L18 0H-18L-16 -6Q-42 -14 -44 -46Z',
    'M-43.5 -38H43.5Q42 -30 39 -25H-39Q-42 -30 -43.5 -38Z',
    'M44 -46Q42 -14 16 -6L18 0H2V-6Q28 -16 30 -46Z',
  ],
  // A jug.
  [
    'M-16 -74Q-4 -68 20 -80Q12 -62 16 -52Q30 -40 28 -20Q26 -4 18 0H-18Q-28 -4 -29 -20Q-30 -42 -17 -54Q-12 -62 -16 -74Z',
    'M-28 -32H27.6Q28.6 -26 28 -18H-29Q-29.4 -26 -28 -32Z',
    'M20 -80Q12 -62 16 -52Q30 -40 28 -20Q26 -4 18 0H4Q16 -6 17 -22Q17 -40 4 -52Q2 -62 6 -73Z',
  ],
];
const CLAY: [string, string][] = [
  ['#d9765a', '#fbe3c8'],
  ['#4f86b8', '#f6e7c9'],
  ['#e0a83f', '#8f4a3c'],
  ['#5c9a80', '#f4dcb2'],
];
const pot = (x: number, y: number, kind: number, [c, band]: [string, string] = CLAY[kind], z = 1, o = 1) =>
  o > 0
    ? J(
        `<g transform="translate(${n(x)} ${n(y)}) scale(${z.toFixed(3)})" opacity="${soft(o)}">`,
        `<ellipse cx="6" cy="0" rx="34" ry="5" fill="${INK}" opacity=".16"/>`,
        kind === 3 && shape('M-20 -62Q-48 -64 -44 -38Q-42 -22 -26 -16', 'none', { line: c, w: 7 }),
        shape(KINDS[kind][0], c),
        shape(KINDS[kind][1], band),
        shape(KINDS[kind][2], INK, { o: 0.16 }),
        `</g>`,
      )
    : '';
const sheet = (x: number, y: number, w: number, h: number, c = '#fffdf9') =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="20" fill="${c}"/>`;
const SHOP: [string, string][] = [
  ['Round vase', '₹650'],
  ['Tall bottle', '₹480'],
  ['Wide bowl', '₹320'],
  ['Small jug', '₹540'],
];

/** Sixteen small pots. `gx` and `gy` are extra gaps between pairs, `look` gives the kind and the colours. */
const field = (dx: number, dy: number, look: (c: number, r: number) => [number, [string, string]], size = 0.62, middle = 206) =>
  range(4).map((r) =>
    range(4)
      .map((c) => pot(180 + (c - 1.5) * dx, middle + (r - 1.5) * dy, ...look(c, r), size))
      .join(''),
  );
const GREY: [string, string] = ['#a99abf', '#e9e0f4'];

/** One product in the shop list. */
const product = (i: number, x: number, y: number, gap: number) =>
  J(
    `<rect x="${n(x)}" y="${n(y)}" width="104" height="104" rx="14" fill="${['#fbe6dc', '#dfeaf6'][i]}"/>`,
    pot(x + 52, y + 91, i, CLAY[i], 0.84),
    left(x + 122, y + 42, SHOP[i][0], 18),
    left(x + 122, y + 42 + 18 + gap, SHOP[i][1], 17, 'font-weight:400'),
  );
/** A gap shown as a pink block with its size. */
const space = (x: number, y: number, h: number, size: string, o: number) =>
  o > 0 &&
  `<g opacity="${soft(o)}">${shape(`M${x} ${n(y)}h44v${n(h)}h-44z`, '#f7a8c8')}<rect x="${x + 50}" y="${n(y + h / 2 - 10)}" width="24" height="20" fill="#fffdf9"/>${txt(x + 62, y + h / 2 + 6, size, 16, 'fill:var(--hotink)')}</g>`;

const SCENES: Scene[] = [
  [
    'Which price?',
    11,
    'A small pottery shop. Each price in the middle sits halfway between two pots. Does ₹650 belong to the pot above it, or the one below?',
    (s) => {
      const k = grow(s, 5.4, 7.2);
      const near = mix(0, 1, k);
      const turn = Math.floor((s - 1) / 1.1) % 2;
      return J(
        sheet(20, 10, 320, 340),
        [0, 1].map((c) => {
          const x = 104 + c * 152;
          const [a, b] = [c * 2, c * 2 + 1];
          // At first the price is exactly between the foot of one pot and the top of the next.
          const top = 260 - (c ? 74 : 85);
          return J(
            pot(x, mix(112, 106, near), a, CLAY[a], 0.92),
            txt(x, mix((112 + top) / 2 + 7, 134, near), SHOP[a][1], 20),
            pot(x, mix(260, 290, near), b, CLAY[b], 0.92),
            txt(x, mix(301, 318, near), SHOP[b][1], 20),
          );
        }),
        s > 1 && s < 5.2 && (turn === 0 ? arc([140, 150], [140, 88], 16, { w: 3.5 }) : arc([140, 156], [140, 214], -16, { w: 3.5 })),
        s > 1 && s < 5.2 && txt(180, 160, '?', 30, 'fill:var(--hotink)'),
        k === 1 &&
          range(4).map(
            (i) =>
              `<rect x="${i % 2 ? 196 : 44}" y="${i > 1 ? 196 : 18}" width="120" height="132" rx="16" fill="none" stroke="#8d76c4" stroke-width="1.6" stroke-dasharray="4 6" opacity="${soft(grow(s, 7.4, 8) * 0.8)}"/>`,
          ),
        fade(s, 7.8, 180, 178, 'Only the gaps changed', 17, 'fill:var(--hotink)'),
      );
    },
  ],
  [
    'Near means together',
    10.5,
    `Sixteen equal pots. Close the gaps one way and you see columns. Close them the other way and you see rows. This is ${term('grouping-proximity', 'proximity')}.`,
    (s) => {
      const a = grow(s, 1, 2.4) * (1 - grow(s, 4.8, 6.2));
      const b = grow(s, 5, 6.4);
      return J(
        field(mix(mix(72, 88, a), 50, b), mix(mix(72, 56, a), 84, b), () => [0, CLAY[0]], 0.6),
        during(s, 2.6, 4.7, txt(180, 44, 'four columns', 19)),
        during(s, 6.6, 99, J(sheet(282, 158, 70, 48), txt(317, 179, 'four', 16), txt(317, 197, 'rows', 16))),
      );
    },
  ],
  [
    'Alike means together',
    11,
    `Now all gaps are equal. Colour makes the groups instead, and so can shape or size. This is ${term('grouping-similarity', 'similarity')}. One odd pot stands out at once.`,
    (s) => {
      const shapes = s > 4.4;
      const one = grow(s, 7.6, 8.4);
      return field(
        76,
        76,
        (c, r) => {
          const born = grow(s, 0.1 + r * 0.5, 0.6 + r * 0.5);
          const turn = s > 4.4 + c * 0.35;
          // First rows by colour, then columns by shape, then one that differs.
          const rows = CLAY[r % 2 ? 1 : 0];
          const back = grow(s, 4.2, 4.9);
          const odd = c === 2 && r === 1;
          const col = (q: 0 | 1) => blend(blend(blend(GREY[q], rows[q], born), GREY[q], back), odd ? ['#d9456f', '#ffe6a6'][q] : GREY[q], one);
          return [shapes && turn && s < 7.6 ? [0, 2][c % 2] : 0, [col(0), col(1)]];
        },
        0.62,
        224,
      )
        .concat(during(s, 2.8, 4.2, txt(180, 32, 'rows, by colour', 19)), during(s, 5.8, 7.4, txt(180, 32, 'columns, by shape', 19)))
        .join('');
    },
    'colour-wheel',
  ],
  [
    'A frame is stronger',
    11,
    'Two pairs, held together by closeness. Draw a frame round the middle two, and they become the pair. A shared area can beat distance.',
    (s) => {
      const k = grow(s, 3.4, 5);
      const xs = [58, 130, 230, 302];
      return J(
        sheet(14, 74, 332, 200),
        k > 0 &&
          J(
            `<rect x="94" y="96" width="172" height="156" rx="18" fill="#dfeaf6" opacity="${soft(k)}"/>`,
            `<rect x="94" y="96" width="172" height="156" rx="18" fill="none" stroke="#4f86b8" stroke-width="3" stroke-dasharray="${n(630 * k)} 700"/>`,
          ),
        xs.map((x, i) => pot(x, 212 - 10 * Math.max(0, Math.sin(clamp((s - 0.2 - i * 0.2) / 0.6) * Math.PI)), 1, CLAY[1], 0.95)),
        during(
          s,
          1.2,
          3.2,
          J(
            [94, 266].map((x) => shape(`M${x - 48} 230v10h96v-10`, 'none', { line: PINK, w: 3 })),
            txt(94, 262, 'pair', 17),
            txt(266, 262, 'pair', 17),
          ),
        ),
        fade(s, 5.2, 180, 48, 'The frame decides', 19),
        s > 6.6 && arc([180, 310], [180, 196], -24, { color: '#8d76c4', k: grow(s, 6.6, 7.3) }),
        fade(s, 6.6, 180, 332, 'the widest gap, yet one group', 17),
      );
    },
  ],
  [
    'Less inside, more outside',
    12,
    'A simple recipe: keep gaps inside a group small, and gaps between groups clearly bigger. Here, equal gaps of 16 become 6 and 48. No lines are needed.',
    (s) => {
      const k = grow(s, 3.6, 5.4);
      const inside = mix(16, 6, k);
      const outside = mix(16, 48, k);
      const y = mix(74, 62, k);
      const show = (a: number, b: number) => grow(s, a, a + 0.4) * (1 - grow(s, b, b + 0.4));
      const second = y + 104 + outside;
      const clean = 1 - grow(s, 3.2, 4);
      const marks = Math.max(show(0.8, 3.2), show(5.6, 99));
      return J(
        sheet(20, 12, 320, 336),
        left(44, 44, 'New this week', 19, 'font-weight:600'),
        // The heavy lines that were trying to do the work of space.
        clean > 0 &&
          [0, 1].map((i) =>
            shape(`M38 ${n(i ? second - 7 : y - 7)}H312v118H38zM157 ${n((i ? second : y) - 7)}v118M157 ${n((i ? second : y) + 54)}h155`, 'none', {
              line: '#8a7396',
              w: 2.5,
              o: clean,
            }),
          ),
        product(0, 44, y, inside),
        product(1, 44, second, inside),
        space(264, y + 47, inside, k > 0.5 ? '6' : '16', marks),
        space(264, second + 47, inside, k > 0.5 ? '6' : '16', marks),
        space(74, y + 104, outside, k > 0.5 ? '48' : '16', marks),
      );
    },
  ],
  [
    'One clean edge',
    10.5,
    `Things that start on the same line also look connected, even with no line drawn. This is ${term('grouping-align', 'alignment')}. It makes the whole page calm.`,
    (s) => {
      const k = (i: number) => grow(s, 1.8 + i * 0.5, 2.7 + i * 0.5);
      const off = [34, -4, 52, 14, 62];
      const x = (i: number) => 48 + off[i] * (1 - k(i));
      const line = grow(s, 0.8, 1.6) * (1 - grow(s, 7.4, 8.2));
      return J(
        sheet(20, 12, 320, 336),
        `<g transform="translate(${n(x(0) - 48)} 0)">${J(`<rect x="48" y="36" width="244" height="132" rx="14" fill="#f9e2d3"/>`, shape('M48 140H292V154A14 14 0 0 1 278 168H62A14 14 0 0 1 48 154Z', '#e9bfa6'), pot(106, 154, 0, CLAY[0], 1.05), pot(174, 154, 1, CLAY[1], 1.05), pot(244, 154, 3, CLAY[3], 0.95))}</g>`,
        left(x(1), 204, 'Open studio day', 23, 'font-weight:600'),
        left(x(2), 232, 'Make a pot, take it home.', 16.5, 'font-weight:400'),
        left(x(3), 272, 'Saturday, 10:00 to 16:00', 16.5),
        `<g transform="translate(${n(x(4) - 48)} 0)"><rect x="48" y="292" width="132" height="38" rx="19" fill="#a83a74"/>${txt(114, 317, 'Book a place', 16, 'fill:#fff')}</g>`,
        line > 0 && shape(`M40 20V${n(20 + 320 * grow(s, 0.8, 1.6))}`, 'none', { line: PINK, w: 2.5, o: line, more: 'stroke-dasharray="6 6"' }),
      );
    },
    'type-basics',
  ],
  [
    'Recap',
    9,
    'Check any page or slide by half closing your eyes. You should still see a few clear groups. If you see one grey block, change the gaps first.',
    recap([
      ['Near', 'looks like one group'],
      ['Alike', 'looks like one kind'],
      ['In one frame', 'belongs together'],
      ['Lined up', 'looks connected'],
      ['Gaps', 'small inside, big outside'],
      ['Boxes', 'use few, try space first'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Grouping and space',
    summary: 'How the eye makes sense of a page',
    scenes: SCENES,
    more: [
      ['#composition', 'Composition'],
      ['#type-basics', 'Choosing and pairing fonts'],
    ],
  },
  words: {
    'grouping-proximity': [
      'Proximity',
      'Closeness. It is one of the Gestalt principles, described by psychologists in Germany about a hundred years ago. Gestalt is German for shape or form.',
    ],
    'grouping-similarity': [
      'Similarity',
      'Things that share a colour, shape or size look like one kind. Designers use it so that all links, or all buttons, look the same.',
    ],
    'grouping-align': [
      'Alignment',
      'Placing things along a shared edge or centre line. For longer text in English or Tamil, a shared left edge is usually easiest to follow.',
    ],
  },
  questions: [
    [
      'In a form, people type their phone number into the wrong box. The labels are correct. What could be wrong?',
      [
        'A label may be equally far from the box above and the box below.',
        'The eye joins things that are near, so an equal gap gives no answer.',
        'Move each label close to its own box, and leave more space before the next label.',
        'Adding more lines or colours would treat the sign, not the cause.',
      ],
    ],
    [
      'Is empty space on a page wasted space?',
      [
        'No. It shows which things belong together and where a new group starts.',
        'It gives the main thing room to be noticed.',
        'Too much space can also hurt: parts of one group drift apart, or people must scroll to compare.',
        'What matters is the difference between small and large gaps.',
      ],
    ],
    [
      'Why not put a box round every item?',
      [
        'A frame is a strong signal. If everything has one, it no longer tells you anything.',
        'Each border adds lines that the eye has to sort out.',
        'Try space first, then a soft background, and a border last.',
      ],
    ],
  ],
};
