import { term } from '../../content/terms';
import { clamp, recap, tag, txt, type Point, type Scene } from '../../draw';
import { dot, fade, grow, J, node, range } from '../../stories/kit';
import { cell, during, shape } from '../../stories/shapes';
import type { Page } from '..';

const PINK = '#d9578f';
const INK = '#2f1d3f';
type Grid = number[][];
/** Real QR codes for https://learn-unfold.pages.dev, one row of squares per number. Made with the Python library segno and read back with two decoders. */
const grid = (rows: string): Grid => {
  const list = rows.split(' ');
  return list.map((r) => [...parseInt(r, 16).toString(2).padStart(list.length, '0')].map(Number));
};
/** Version 3, level M, mask 4. */
const CODE = grid(
  '1fded47f 1040e741 174c4c5d 1755055d 175f045d 105d1b41 1fd5557f 1ebf00 117d89f9 e90d57f 18e11c31 112a4dab 755fb22 143b007f 11dce00d 1337bd63 1ce68d82 1790dcfb 67f1545 58c4b43 1e55e9f9 160711 1fd4ff5d 104ebb12 175d8bfb 174ac682 1741fe8f 1045cd2b 1fdf196a',
);
/** Version 2, level L. */
const LOW = grid(
  '1fc847f 104cc41 174855d 175595d 175a95d 1041441 1fd557f 300 18e9c18 9be63e 16f57cb 1c3a1f9 479661 149bb22 1460f7b 16374ed 15dcdf4 12510 1fd6d51 1058110 1749ff6 174a4c3 174418d 105a571 1fdf189',
);
/** Version 4, level H. */
const HIGH = grid(
  '1fd98577f 105bb8a41 17461115d 17526245d 1758f605d 1051c4641 1fd55557f 739900 24a9393b 132b35947 17cf970c9 1621bdc8b 19c5644e2 803e5155 1ec47aafa 1b87dffc3 1ef56a50 23eea226 145ff58d5 71876c53 1b6de4b20 7bef4a83 1ffd2d5ed c0c72cea 13c5b79f3 1f62315 1fcc6295e 104488111 1747f25f0 175b1f059 174b8a5b5 104037ff0 1fcf8077a',
);
const N = CODE.length;
/** The squares that every code of this size has in common: corners, timing lines, the small square and the settings. */
const fixed = (r: number, c: number) => (r < 9 && (c < 9 || c > N - 9)) || (r > N - 9 && c < 9) || r === 6 || c === 6 || (r > 19 && r < 25 && c > 19 && c < 25);
/** The order in which bits are written: two columns at a time from the bottom right corner, up and then down. */
const ORDER: Point[] = [];
for (let c = N - 1, up = true; c > 0; c -= 2, up = !up) {
  if (c === 6) c--;
  for (const i of range(N)) for (const x of [c, c - 1]) if (!fixed(up ? N - 1 - i : i, x)) ORDER.push([up ? N - 1 - i : i, x]);
}
const flips = (r: number, c: number) => !fixed(r, c) && (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
const PLAIN: Grid = CODE.map((row, r) => row.map((v, c) => (flips(r, c) ? 1 - v : v)));

/** One path for all squares of one colour. */
const squares = (x: number, y: number, z: number, spots: Point[], color: string, o = 1) =>
  spots.length > 0 &&
  shape(spots.map(([r, c]) => `M${(x + c * z).toFixed(2)} ${(y + r * z).toFixed(2)}h${z}v${z}h${-z}z`).join(''), color, {
    o,
    more: 'shape-rendering="crispEdges"',
  });
const all = (g: Grid): Point[] => g.flatMap((row, r) => row.map((_, c): Point => [r, c]));
const darkOf = (g: Grid) => all(g).filter(([r, c]) => g[r][c]);
/** The white paper with its quiet edge. */
const paper = (x: number, y: number, size: number, edge: number) =>
  `<rect x="${x - edge}" y="${y - edge}" width="${size + edge * 2}" height="${size + edge * 2}" rx="8" fill="#fff"/>`;
const qr = (g: Grid, x: number, y: number, z: number, edge = z * 4) => J(paper(x, y, g.length * z, edge), squares(x, y, z, darkOf(g), INK));
const FRAME = all(CODE).filter(([r, c]) => fixed(r, c) && CODE[r][c]);
const DATA = 44 * 8;
const H_BITS = [0, 1, 1, 0, 1, 0, 0, 0];

const SCENES: Scene[] = [
  [
    'Covered, and still readable',
    9.5,
    'This code opens Unfold, so you can scan it. Now a sticker hides a part of it. A phone still reads the whole address. How?',
    (s) => {
      const z = 8;
      const [x, y] = [64, 40];
      const k = grow(s, 2, 3.4);
      const scan = (at: number) =>
        s > at && s < at + 1.6 && shape(`M${x - 22} ${y - 14 + 260 * grow(s, at, at + 1.5)}H${x + N * z + 22}`, 'none', { line: PINK, w: 4 });
      return J(
        qr(CODE, x, y, z),
        s > 2 &&
          `<rect x="${x + 12 * z + 190 * (1 - k)}" y="${y + 9 * z}" width="${8 * z}" height="${7 * z}" rx="6" fill="#ffd9bf" stroke="#e79a66" stroke-width="2" opacity="${clamp((s - 2) * 3)}"/>`,
        scan(0.2),
        scan(4),
        s > 5.8 && tag(s, 5.8, 180, 332, 'learn-unfold.pages.dev', 18),
      );
    },
  ],
  [
    'Three big squares',
    10,
    `Three corners hold a large square. Its stripes have widths 1, 1, 3, 1, 1, from any angle. So the camera finds them and ${term('qr-code-turn', 'turns the picture upright')}.`,
    (s) => {
      const z = 5.5;
      const size = N * z;
      const turn = -32 * (1 - grow(s, 5.2, 7));
      const [x, y] = [180 - size / 2, 134 - size / 2];
      return J(
        `<g transform="rotate(${turn.toFixed(2)} 180 134)">${J(
          qr(CODE, x, y, z, 12),
          [
            [0, 0],
            [0, N - 7],
            [N - 7, 0],
          ].map(([r, c], i) => {
            const k = grow(s, 2.6 + i * 0.7, 3.1 + i * 0.7);
            return (
              k > 0 &&
              `<rect x="${x + c * z - 4}" y="${y + r * z - 4}" width="${7 * z + 8}" height="${7 * z + 8}" rx="6" fill="none" stroke="${PINK}" stroke-width="5" opacity="${k}"/>`
            );
          }),
        )}</g>`,
        s > 0.2 && s < 2.5 && shape(`M30 ${30 + 210 * grow(s, 0.2, 2.3)}H330`, 'none', { line: PINK, w: 4 }),
        fade(s, 1.4, 70, 312, 'Stripes', 16),
        [1, 1, 3, 1, 1].map((w, i) => {
          const from = [0, 1, 2, 5, 6][i];
          const k = grow(s, 1.4 + i * 0.2, 1.7 + i * 0.2);
          return (
            k > 0 &&
            J(
              `<rect x="${120 + from * 26}" y="292" width="${w * 26}" height="28" fill="${i % 2 ? '#fff' : INK}" opacity="${k}"/>`,
              fade(s, 1.5 + i * 0.2, 120 + (from + w / 2) * 26, 341, `${w}`, 16),
            )
          );
        }),
      );
    },
  ],
  [
    'Letters become squares',
    12,
    'Each letter is a number, written as eight ones and zeros. Dark is 1, light is 0. They fill columns, up and down, from the bottom right.',
    (s) => {
      const z = 8.4;
      const [x, y] = [180 - (N * z) / 2, 104];
      const fly = grow(s, 2.6, 4);
      const done = s < 4 ? 0 : Math.floor(20 + (DATA - 20) * clamp((s - 4.4) / 5.4));
      const spots = ORDER.slice(0, done);
      const last = ORDER[done - 1];
      return J(
        paper(x, y, N * z, 7),
        squares(x, y, z, FRAME, INK, 0.28),
        squares(x, y, z, spots, '#e6dcff'),
        squares(
          x,
          y,
          z,
          spots.filter(([r, c]) => PLAIN[r][c]),
          '#7f67b8',
        ),
        cell(38, 46, 'h', { c: 'butter', w: 44, h: 44, z: 24 }),
        H_BITS.map((b, i) => {
          const [r, c] = ORDER[12 + i];
          const k = clamp(fly * 1.4 - i * 0.05);
          const from: Point = [92 + i * 32, 32];
          const size = 28 + (z - 28) * k;
          const o = grow(s, 0.3 + i * 0.15, 0.6 + i * 0.15);
          return J(
            fly > 0 &&
              s < 4.4 &&
              `<rect x="${from[0] + (x + c * z - from[0]) * k}" y="${32 + (y + r * z - 32) * k}" width="${size}" height="${size}" fill="${b ? '#7f67b8' : '#e6dcff'}"/>`,
            `<rect x="${from[0]}" y="32" width="28" height="28" rx="4" fill="${b ? '#7f67b8' : '#fff'}" opacity="${o}"/>`,
            o > 0 && txt(from[0] + 14, 52, `${b}`, 17, b ? 'fill:#fff' : ''),
          );
        }),
        s > 4 &&
          `<rect x="${x + 27 * z - 2}" y="${y + 19 * z - 2}" width="${2 * z + 4}" height="${4 * z + 4}" rx="3" fill="none" stroke="${PINK}" stroke-width="3"/>`,
        s > 4.4 && s < 9.8 && last && dot(x + (last[1] + 0.5) * z, y + (last[0] + 0.5) * z, 7, PINK),
      );
    },
    'binary-numbers',
  ],
  [
    'Spare bytes',
    10,
    `Here 44 bytes are for the message. From them, a method called ${term('qr-code-rs', 'Reed–Solomon')} computes 26 extra ones. With these, lost squares can be worked out again.`,
    (s) => {
      const z = 9;
      const [x, y] = [180 - (N * z) / 2, 18];
      const done = Math.floor(DATA + (ORDER.length - DATA) * clamp((s - 1) / 5));
      const extra = ORDER.slice(DATA, done);
      const message = ORDER.slice(0, DATA);
      const last = ORDER[done - 1];
      const lit = (list: Point[]) => list.filter(([r, c]) => PLAIN[r][c]);
      return J(
        paper(x, y, N * z, 9),
        squares(x, y, z, FRAME, INK, 0.28),
        squares(x, y, z, message, '#e6dcff'),
        squares(x, y, z, lit(message), '#7f67b8'),
        squares(x, y, z, extra, '#ffdbe8'),
        squares(x, y, z, lit(extra), PINK),
        s > 1 && s < 6 && dot(x + (last[1] + 0.5) * z, y + (last[0] + 0.5) * z, 7, '#a83a74'),
        `<rect x="30" y="312" width="18" height="18" rx="4" fill="#7f67b8"/>`,
        txt(104, 327, '44 message', 16),
        s > 1.2 && during(s, 1.2, 99, `<rect x="206" y="312" width="18" height="18" rx="4" fill="${PINK}"/>${txt(272, 327, '26 extra', 16)}`),
      );
    },
  ],
  [
    'Flip for contrast',
    11,
    'Large plain areas are hard for a camera. So a mask, a fixed pattern, flips some squares. Eight patterns are tried, and the best mix is kept.',
    (s) => {
      const z = 9;
      const [x, y] = [180 - (N * z) / 2, 24];
      const cut = Math.floor((N + 1) * clamp((s - 3.6) / 3.8));
      const on = all(CODE).filter(([r, c]) => flips(r, c));
      const waiting = on.filter(([r]) => r >= cut);
      return J(
        paper(x, y, N * z, 9),
        squares(
          x,
          y,
          z,
          all(CODE).filter(([r, c]) => (r < cut ? CODE : PLAIN)[r][c]),
          INK,
        ),
        squares(x, y, z, waiting, PINK, 0.55 * grow(s, 0.8, 2)),
        s > 3.6 && s < 7.4 && shape(`M${x - 14} ${y + cut * z}H${x + N * z + 14}`, 'none', { line: PINK, w: 4 }),
        during(s, 0.9, 7.2, txt(180, 328, 'Pink squares will flip', 17)),
        fade(s, 7.7, 180, 328, 'The finished code', 18, 'fill:var(--hotink)'),
      );
    },
  ],
  [
    'How much to spare',
    11,
    `There are four ${term('qr-code-level', 'levels')}. L can repair about 7% of the bytes, H about 30%. But more spare bytes need more squares, so each one prints smaller.`,
    (s) => {
      // The same sticker on both codes.
      const p = s < 2.4 ? 0 : 46 * grow(s, 2.4, 5.2);
      const code = (g: Grid, mid: number) => {
        const z = 138 / g.length;
        const x = mid - 69;
        return J(
          qr(g, x, 90, z, 10),
          p > 0 && `<rect x="${x + 69 - p / 2}" y="${159 - p / 2}" width="${p}" height="${p}" rx="3" fill="#ffd9bf" stroke="#e79a66" stroke-width="1.5"/>`,
        );
      };
      return J(
        code(LOW, 94),
        code(HIGH, 266),
        txt(94, 40, 'Level L', 18),
        txt(266, 40, 'Level H', 18),
        fade(s, 0.6, 94, 288, '25 × 25 squares', 15),
        fade(s, 0.6, 266, 288, '33 × 33 squares', 15),
        s > 5.8 && during(s, 5.8, 99, node(94, 326, 'Cannot read', { c: 'alarm', w: 126, h: 40 })),
        s > 6.6 && during(s, 6.6, 99, node(266, 326, 'Still reads', { c: 'mint', w: 126, h: 40 })),
      );
    },
  ],
  [
    'Recap',
    9,
    'Anyone can print a code and stick it over a real one. Before you open a page or pay, read the address or name on your screen.',
    recap([
      ['Three corners', 'find it and turn it'],
      ['Dark and light', '1 and 0'],
      ['Extra bytes', 'rebuild lost squares'],
      ['Mask', 'breaks up plain areas'],
      ['Level L to H', 'repairs about 7% to 30%'],
    ]),
    'upi',
  ],
];

export const page: Page = {
  story: {
    title: 'QR codes',
    summary: 'Readable even when damaged',
    scenes: SCENES,
    more: [
      ['#binary-numbers', 'Binary'],
      ['#upi', 'How UPI works'],
    ],
  },
  words: {
    'qr-code-turn': [
      'Turning it upright',
      'Only three corners have the big square, so the empty corner shows which way is up. A smaller square near that corner helps to correct a tilted or bent picture.',
    ],
    'qr-code-rs': [
      'Reed–Solomon',
      'A way to add extra numbers that are calculated from the message. It is also used on CDs and in signals from space probes. To fix one wrong byte at an unknown place, it needs two extra bytes.',
    ],
    'qr-code-level': ['Levels', 'L repairs about 7% of the bytes, M 15%, Q 25% and H 30%. The maker of the code chooses one.'],
  },
  questions: [
    [
      'A code has 26 extra bytes. How many wrong bytes can it repair, and why not 26?',
      [
        'Up to 13, half of them.',
        'For each wrong byte, the phone must find out two things: where it is, and what it should be.',
        'Each of these uses up one extra byte.',
        'If a place is already known to be lost, only one extra byte is needed for it.',
      ],
    ],
    [
      'Does level H mean that you can cover any 30% of the code?',
      [
        'No. It counts bytes, not area, and only bytes of the message and the extra part.',
        'One covered square can spoil a whole byte of eight squares.',
        'Cover a big corner square, and the camera may not find the code at all.',
        'So test a code with a logo on it before you print it.',
      ],
    ],
    [
      'Why does a longer address make a code harder to scan?',
      [
        'More text needs more squares. Sizes go from 21 × 21 up to 177 × 177.',
        'On the same piece of paper, each square then gets smaller.',
        'A camera needs a few pixels for each square, so you must go closer.',
        'A short address gives a simpler code.',
      ],
    ],
    [
      'Can a QR code itself be dangerous?',
      [
        'The code only holds text, such as a web address. Reading it does no harm.',
        'The risk is the page or payment that it leads to.',
        'Check the address, or the name of the person you pay, before you continue.',
        'You need to scan and enter a PIN only to pay, never to receive money by UPI.',
      ],
    ],
  ],
};
