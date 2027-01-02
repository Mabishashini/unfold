import { term } from '../../content/terms';
import { card, clamp, mix, recap, show, tag, txt, type Point, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, J, left, node, range, wire } from '../../stories/kit';
import { ball, cell, during, move, shape } from '../../stories/shapes';
import type { Page } from '..';

/** A number from 0 to 1 that looks random but never changes. */
const rnd = (i: number, k = 1) => Math.abs(Math.sin(i * 12.9898 * k + k * 4.1) * 43758.5453) % 1;
const frame = (x: number, y: number, w: number, h: number, c: string, o = 1, line = '') =>
  `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(0, w).toFixed(1)}" height="${Math.max(0, h).toFixed(1)}" fill="${c === 'none' ? c : `var(--${c})`}" opacity="${o}"${line && ` stroke="${line}" stroke-width="2.5"`}/>`;
/** A shop, as a map pin with its point at x and y. */
const pin = (x: number, y: number, c = '#ec7fae', z = 1) =>
  `<g transform="translate(${x} ${y}) scale(${z})"><path d="M0 0C-4 -9 -11 -13 -11 -21a11 11 0 0 1 22 0C11 -13 4 -9 0 0z" fill="${c}"/><circle cy="-21" r="4.5" fill="#fff"/></g>`;

const CHENNAI = [13.0827, 80.2707];
/** The first 30 bits of Chennai's geohash, and the letters they make. */
const BITS = (() => {
  const [la, lo] = [
    [-90, 90],
    [-180, 180],
  ];
  return range(30).map((i) => {
    const [r, v] = i % 2 ? [la, CHENNAI[0]] : [lo, CHENNAI[1]];
    const middle = (r[0] + r[1]) / 2;
    const up = v >= middle;
    r[up ? 0 : 1] = middle;
    return up ? 1 : 0;
  });
})();
const LETTERS = range(6).map((i) => '0123456789bcdefghjkmnpqrstuvwxyz'[parseInt(BITS.slice(i * 5, i * 5 + 5).join(''), 2)]);
const SIZES = ['5,000 km wide', '1,250 km wide', '156 km wide', '39 km wide', '4.9 km wide', '1.2 km wide'];
/** The part of `box` that is left after the bits from `a` to `b`. */
const inside = ([x, y, w, h]: number[], a: number, b: number) => {
  for (let i = a; i < b; i++) {
    if (i % 2 === 0) {
      w /= 2;
      if (BITS[i]) x += w;
    } else {
      h /= 2;
      if (!BITS[i]) y += h;
    }
  }
  return [x, y, w, h];
};

/** Shops in a town: most are close together in one corner. */
const SHOPS: Point[] = range(34).map((i) => {
  const r = (i < 24 ? 62 : 250) * Math.sqrt(rnd(i + 1));
  const a = rnd(i + 1, 3) * 6.283;
  return i < 24 ? [238 + r * Math.cos(a), 96 + r * Math.sin(a) * 0.9] : [48 + rnd(i, 5) * 264, 32 + rnd(i, 7) * 264];
});
type Square = { x: number; y: number; w: number; depth: number; n: number; split: boolean };
const quad = (x: number, y: number, w: number, points: Point[], depth = 0): Square[] => {
  const split = points.length > 4 && depth < 5;
  const me = { x, y, w, depth, n: points.length, split };
  if (!split) return [me];
  const h = w / 2;
  return [
    me,
    ...[0, 1, 2, 3].flatMap((i) => {
      const [u, v] = [x + (i % 2) * h, y + Math.floor(i / 2) * h];
      return quad(
        u,
        v,
        h,
        points.filter(([p, q]) => p >= u && p < u + h && q >= v && q < v + h),
        depth + 1,
      );
    }),
  ];
};
const TREE = quad(40, 24, 280, SHOPS);

/** Shops near Asha, in km east and south of her. The first 5 are within 1 km. */
const NEAR: Point[] = [
  [0.15, -0.84],
  [-0.55, 0.3],
  [0.62, 0.35],
  [-0.3, -0.45],
  [0.1, 0.72],
  ...range(64)
    .map((i): Point => [-9.3 + rnd(i + 3, 5) * 14.4, -6.05 + rnd(i + 3, 12) * 14.4])
    .filter(([x, y]) => Math.hypot(x, y) > 1.3),
];
/** Nine boxes around Asha: the left and top edge of the first one, and the size of one, in km. */
const SIX = [-2.123, -0.69, 1.223, 0.61];
const FIVE = [-9.46, -6.19, 4.89, 4.88];

/** Delivery zones: the corners of each one, and which group of the tree it is in. */
const ZONES: { at: Point[]; group: number }[] = [
  {
    group: 0,
    at: [
      [34, 70],
      [98, 52],
      [128, 92],
      [82, 128],
    ],
  },
  {
    group: 0,
    at: [
      [40, 152],
      [112, 140],
      [132, 196],
      [60, 222],
    ],
  },
  {
    group: 1,
    at: [
      [206, 66],
      [318, 52],
      [306, 104],
      [248, 142],
    ],
  },
  {
    group: 1,
    at: [
      [226, 220],
      [230, 166],
      [300, 112],
      [328, 176],
    ],
  },
];
/** The smallest upright rectangle around some points: left, top, width and height. */
const around = (points: Point[], room = 0) => {
  const [xs, ys] = [points.map((p) => p[0]), points.map((p) => p[1])];
  const [x, y] = [Math.min(...xs) - room, Math.min(...ys) - room];
  return [x, y, Math.max(...xs) + room - x, Math.max(...ys) + room - y];
};
const HER: Point = [286, 128];

const SCENES: Scene[] = [
  [
    'A chemist near me',
    12,
    `Asha needs a chemist within 1 km. An index on ${term('geo-lat', 'latitude')} finds a strip around the whole Earth. One on longitude finds another. Most is far away.`,
    (s) => {
      const [x, y] = [226, 128];
      const shops = range(90).map((i): Point => [26 + rnd(i, 2) * 308, 46 + rnd(i, 5) * 188]);
      const a = grow(s, 1.2, 2.6);
      const b = grow(s, 4.4, 5.8);
      return J(
        bar(18, 38, 324, 204, 'sky'),
        frame(18, y - 12, 324 * a, 24, 'hot', 0.75),
        frame(x - 12, 38, 24, 204 * b, 'butter', 0.8),
        shops.map(([u, v]) => {
          const [h, w] = [Math.abs(v - y) < 12 && a > (u - 18) / 324, Math.abs(u - x) < 12 && b > (v - 38) / 204];
          return dot(u, v, 4, h || w ? '#a83a74' : '#8fa9d6');
        }),
        b >= 1 && frame(x - 12, y - 12, 24, 24, 'none', 1, '#4b2340'),
        during(s, 2.4, 4.6, txt(180, 272, 'Right latitude: 2 km tall, 39,000 km long', 16)),
        during(s, 5, 7.6, txt(180, 272, 'Right longitude: just as bad', 16)),
        fade(s, 7.9, 180, 276, 'We want only the small square', 18),
        fade(s, 9, 180, 312, 'An index sorts by one thing at a time', 16, ALERT),
      );
    },
    'index',
  ],
  [
    'Cut the map in half',
    12.5,
    `Two numbers are hard to search. Can a place be one value? Cut the world in half: left 0, right 1. Cut again: bottom 0, top 1. Repeat. This is a ${term('geo-hash', 'geohash')}.`,
    (s) => {
      const n = Math.max(0, Math.min(5, Math.floor((s - 0.2) / 1.5)));
      const world = [20, 34, 320, 160];
      const now = inside(world, 0, n);
      const next = n < 5 ? inside(world, 0, n + 1) : now;
      const k = n < 5 ? clamp((s - 0.2 - n * 1.5 - 0.9) / 0.5) : 1;
      const box = now.map((v, i) => mix(v, next[i], k));
      const side = n % 2 === 0;
      return J(
        frame(20, 34, 320, 160, 'card'),
        txt(72, 60, 'The world', 15),
        frame(box[0], box[1], box[2], box[3], 'hot', 0.8),
        n < 5 &&
          shape(side ? `M${now[0] + now[2] / 2} ${now[1]}v${now[3]}` : `M${now[0]} ${now[1] + now[3] / 2}h${now[2]}`, 'none', { line: '#d9578f', w: 2.5 }),
        dot(20 + ((CHENNAI[1] + 180) / 360) * 320, 34 + ((90 - CHENNAI[0]) / 180) * 160, 5, '#4b2340'),
        txt(20 + ((CHENNAI[1] + 180) / 360) * 320 - (n > 3 ? 62 : 44), 34 + ((90 - CHENNAI[0]) / 180) * 160 + (n > 3 ? 24 : 5), 'Chennai', 14),
        BITS.slice(0, 5).map((b, i) =>
          i < n || (i === n && k >= 1)
            ? cell(92 + i * 44, 234, `${b}`, { c: i % 2 ? 'butter' : 'lav', w: 38, h: 40, z: 19 })
            : cell(92 + i * 44, 234, '', { w: 38, h: 40, o: 0.5 }),
        ),
        during(s, 0.6, 7.7, J(dot(100, 280, 7, '#c3adf5'), left(112, 285, 'left, right', 14.5), dot(206, 280, 7, '#f0cf78'), left(218, 285, 'down, up', 14.5))),
        fade(s, 8.2, 180, 288, '5 bits = 1 letter', 18),
        s > 9 && tag(s, 9, 180, 328, '11001 is t', 22),
      );
    },
  ],
  [
    'Every letter zooms in',
    14,
    'Each new letter cuts the box into 32 smaller ones. Six letters name a box about 1.2 km wide and 0.6 km tall, near the equator.',
    (s) => {
      const T = 1.9;
      const n = Math.max(0, Math.min(5, Math.floor((s - 0.3) / T)));
      const t = s - 0.3 - n * T;
      // Boxes with an odd number of letters are square, the others twice as wide as tall.
      const room = (i: number) => (i % 2 ? [90, 84, 180, 180] : [20, 98, 320, 160]);
      const box = room(n);
      const child = inside(box, n * 5, n * 5 + 5);
      const k = n < 5 ? grow(t, 1.25, 1.85) : 0;
      const to = room(n + 1);
      const now = child.map((v, i) => mix(v, to[i], k));
      const [cols, rows] = n % 2 ? [4, 8] : [8, 4];
      return J(
        LETTERS.map((l, i) =>
          i <= n && (i < n || t > 0.35)
            ? cell(75 + i * 42, 38, l, { c: i === n ? 'hot' : 'lav', w: 38, h: 42, z: 21 })
            : cell(75 + i * 42, 38, '', { w: 38, h: 42, o: 0.45 }),
        ),
        `<g opacity="${1 - k}">${J(
          frame(box[0], box[1], box[2], box[3], 'card'),
          range(cols + 1).map((i) => shape(`M${box[0] + (i * box[2]) / cols} ${box[1]}v${box[3]}`, 'none', { line: '#d6c9f2', w: 1.5 })),
          range(rows + 1).map((i) => shape(`M${box[0]} ${box[1] + (i * box[3]) / rows}h${box[2]}`, 'none', { line: '#d6c9f2', w: 1.5 })),
        )}</g>`,
        t > 0.35 && frame(now[0], now[1], now[2], now[3], k > 0 ? 'card' : 'hot', 1, '#d9578f'),
        t > 0.35 && k === 0 && txt(child[0] + child[2] / 2, child[1] + child[3] / 2 + 6, LETTERS[n], 17),
        txt(180, 304, t > 0.35 || n === 0 ? SIZES[n] : SIZES[n - 1], 22),
        during(s, 11.4, 99, txt(180, 338, 'Chennai Central: tf346t…', 16)),
      );
    },
  ],
  [
    'Near means next to each other',
    11,
    'Places in one box start with the same letters. So in a normal sorted index they sit together. One quick range read gets them all.',
    (s) => {
      const rows: [string, string][] = [
        ['tdr1v9', 'Bengaluru'],
        ['tf2fxg', 'Ambattur'],
        ['tf344s', 'Mylapore'],
        ['tf3467', 'Egmore'],
        ['tf3469', 'Triplicane'],
        ['tf346t', 'Central'],
        ['ttnfuc', 'Delhi'],
      ];
      const at = s < 2.6 ? -1 : Math.min(3, Math.floor((s - 2.6) / 0.9));
      return J(
        card(24, 14, 312, ["WHERE geohash >= 'tf346'", "  AND geohash &lt; 'tf347'"], show(s, 0.3)),
        rows.map(([g, name], i) => {
          const y = 96 + i * 35;
          const hit = i >= 3 && i <= 5 && at >= i - 3;
          return J(
            bar(64, y - 15, 232, 30, hit ? 'mint' : 'card', hit || at < 0 ? 1 : 0.7),
            `<text x="78" y="${y + 5}" style="font:500 15px 'Geist Mono',monospace">${g}</text>`,
            `<text x="284" y="${y + 5}" text-anchor="end" style="font-size:15px;font-weight:500">${name}</text>`,
          );
        }),
        s > 1.2 && dot(...move(s, 1.2, 2.5, [44, 90], [44, 201]), 8, '#d9578f'),
        s > 2.6 && shape(`M44 201V${mix(201, 271, clamp((s - 2.6) / 1.8))}`, 'none', { line: '#d9578f', w: 5 }),
        fade(s, 6, 180, 346, 'It works in almost any database', 16.5),
      );
    },
    'index',
  ],
  [
    'The edge problem',
    12.5,
    `Look at Greenwich, in London. The first cut of the world runs between these two shops. They are 42 metres apart, yet even their first letters differ.`,
    (s) => {
      const k = grow(s, 1.4, 2.4);
      return J(
        frame(18, 22, 162, 176, 'sky'),
        frame(180, 22, 162, 176, 'butter'),
        shape(`M180 ${22 + 176 * 0}V${22 + 176 * grow(s, 0.3, 1.3)}`, 'none', { line: '#d9578f', w: 4 }),
        pin(140, 128, '#8a63d2', 1.3),
        pin(220, 128, '#ec7fae', 1.3),
        k > 0 && shape(`M${180 - 36 * k} 142H${180 + 36 * k}`, 'none', { line: '#4b2340', w: 2.5 }),
        during(s, 2, 99, J(bar(150, 152, 60, 28, 'card'), txt(180, 171, '42 m', 16))),
        during(s, 3.4, 99, J(txt(99, 52, 'left half: 0…', 16), txt(261, 52, 'right half: 1…', 16))),
        s > 4.6 &&
          [...'gcpuz'].map((l, i) => cell(32 + i * 32, 238, l, { c: i === 0 && s > 6.4 ? 'alarm' : 'sky', w: 29, h: 38, z: 18, o: show(s, 4.6 + i * 0.1) })),
        s > 5.2 &&
          [...'u10hb'].map((l, i) =>
            cell(200 + i * 32, 238, l, { c: i === 0 && s > 6.4 ? 'alarm' : 'butter', w: 29, h: 38, z: 18, o: show(s, 5.2 + i * 0.1) }),
          ),
        fade(s, 6.8, 180, 292, 'The first letter already differs', 18, ALERT),
        fade(s, 8.4, 180, 328, 'Every box edge can part neighbours', 16.5),
      );
    },
  ],
  [
    'Ask nine boxes',
    14,
    'So read your box and its 8 neighbours, then measure real distances. For 1 km, six letters fail: those boxes are too short. Five letters work.',
    (s) => {
      // The view zooms out from 72 to 18.4 pixels for 1 km.
      const k = grow(s, 6, 7.4);
      const zoom = 72 * (18.4 / 72) ** k;
      const [mx, my] = [mix(200, 219, k), mix(150, 138, k)];
      const at = ([x, y]: Point): Point => [mx + x * zoom, my + y * zoom];
      const nine = ([x, y, w, h]: number[], from: number, o: number) =>
        range(9).map((i) => {
          const mid = i === 4;
          const on = mid ? s > from : s > from + 0.7 + (i > 4 ? i - 1 : i) * 0.1;
          const [u, v] = at([x + (i % 3) * w, y + Math.floor(i / 3) * h]);
          return frame(u + 1, v + 1, w * zoom - 2, h * zoom - 2, on ? (mid ? 'hot' : 'lav') : 'card', on ? o : o * 0.5);
        });
      const sieve = s > 9.6;
      return J(
        nine(SIX, 0.4, 1 - k),
        k > 0 && nine(FIVE, 7.5, k),
        s > 2.2 &&
          `<circle cx="${mx}" cy="${my}" r="${(zoom * grow(s, 2.2, 3.2)).toFixed(1)}" fill="#fff" fill-opacity=".4" stroke="#d9578f" stroke-width="3"/>`,
        NEAR.map((p, i) => {
          const [x, y] = at(p);
          if (x < 14 || x > 346 || y < 26 || y > mix(240, 290, k)) return '';
          const near = i < 5;
          return dot(x, y, mix(6, 3.6, k), i === 0 && s > 3.4 && s < 6 ? '#d9578f' : sieve && near ? '#3f9c75' : '#8d76c4', sieve && !near ? 0.22 : 1);
        }),
        dot(mx, my, mix(8, 4.5, k), '#4b2340'),
        during(s, 2.8, 5.9, J(shape(`M${mx + 9} ${my}h63`, 'none', { line: '#4b2340', w: 2 }), txt(mx + 42, my - 7, '1 km', 15))),
        during(s, 3.4, 5.9, J(txt(mx + 11, 62, 'this shop is missed', 16, ALERT), txt(180, 268, '6 letters: 1.2 km wide, 0.6 km tall', 17))),
        fade(s, 7.5, 180, 320, '5 letters: 4.9 km, both ways', 17),
        fade(s, 9.8, 180, 347, `${NEAR.length} shops read, 5 within 1 km`, 17, ALERT),
      );
    },
    'cab',
  ],
  [
    'Crowded and empty',
    12.5,
    'Boxes of one size have a second weak side. One city box may hold 5,000 shops to measure. In the desert, 25 boxes give a single shop.',
    (s) => {
      const W = 40;
      const corner = (c: number, r: number): Point => [20 + c * W, 42 + r * W];
      const [cx, cy] = corner(1, 2);
      const [dx, dy] = corner(5, 2);
      const scan = clamp((s - 1.6) / 3.2);
      const ring = s < 5.6 ? -1 : Math.min(2, Math.floor((s - 5.6) / 1.5));
      const found = s > 9.4;
      return J(
        frame(20, 42, 320, 200, 'card'),
        // The desert search takes in one more ring of boxes each time.
        ring >= 0 &&
          range(40).map((i) => {
            const [c, r] = [i % 8, Math.floor(i / 8)];
            const far = Math.max(Math.abs(c - 5), Math.abs(r - 2));
            const [x, y] = corner(c, r);
            return far <= ring && frame(x, y, W, W, far === ring ? 'butter' : 'lav', far === ring ? show(s, 5.6 + ring * 1.5) : 0.8);
          }),
        frame(cx, cy, W, W, 'hot', show(s, 0.5)),
        range(7).map((i) => shape(`M${60 + i * W} 42v200`, 'none', { line: '#d6c9f2', w: 1.5 })),
        range(4).map((i) => shape(`M20 ${82 + i * W}h320`, 'none', { line: '#d6c9f2', w: 1.5 })),
        // The town: many shops in the middle box, fewer around it.
        range(49).map((i) => {
          const [u, v] = [cx + 5 + (i % 7) * 5, cy + 5 + Math.floor(i / 7) * 5];
          return dot(u, v, 2, i / 49 < scan ? '#3f9c75' : '#a83a74');
        }),
        range(64).map((i) => {
          const a = rnd(i, 3) * 6.283;
          const r = 24 + 42 * rnd(i, 4) ** 1.5;
          const [u, v] = [cx + 20 + r * Math.cos(a), cy + 20 + r * Math.sin(a)];
          const inBox = Math.abs(u - cx - 20) < 23 && Math.abs(v - cy - 20) < 23;
          return u > 24 && u < 136 && !inBox && dot(u, v, 2.4, '#ec7fae');
        }),
        dot(322, 62, found ? 7 : 4.5, found ? '#3f9c75' : '#ec7fae'),
        frame(cx, cy, W, W, 'none', 1, '#d9578f'),
        ring >= 0 && frame(dx, dy, W, W, 'none', 1, '#d9578f'),
        txt(80, 32, 'City', 17),
        txt(240, 32, 'Desert', 17),
        txt(92, 276, `${(Math.round(scan * 50) * 100).toLocaleString('en-US')} measured`, 17),
        fade(s, 4.8, 92, 304, 'slow: crowded box', 16.5, ALERT),
        ring >= 0 && txt(266, 276, ['1 box: none', '9 boxes: none', found ? '25 boxes: 1 shop' : '25 boxes'][ring], 17),
        fade(s, 9.6, 266, 304, 'slow: many boxes', 16.5, ALERT),
        fade(s, 10.2, 180, 342, 'No single size suits both', 17.5),
      );
    },
  ],
  [
    'Split only where it is full',
    10.5,
    `So use small boxes only where it is crowded. A ${term('geo-quad', 'quadtree')} has one rule: too many shops in a square? Cut it into four. Here the limit is 4, in real ones 100.`,
    (s) => {
      const level = Math.floor((s - 1.6) / 1.5);
      const k = grow(s - 1.6 - level * 1.5, 0, 0.7);
      return J(
        frame(40, 24, 280, 280, 'card'),
        TREE.filter((q) => q.split && q.depth <= level).map((q) => {
          const r = q.depth === level ? k : 1;
          const h = (q.w / 2) * r;
          return shape(`M${q.x + q.w / 2 - h} ${q.y + q.w / 2}h${h * 2}M${q.x + q.w / 2} ${q.y + q.w / 2 - h}v${h * 2}`, 'none', {
            line: q.depth === level ? '#d9578f' : '#a58fdc',
            w: q.depth === level ? 2.5 : 1.8,
          });
        }),
        SHOPS.map(([x, y], i) => s > 0.2 + i * 0.03 && dot(x, y, 5, '#ec7fae')),
        fade(s, 6.4, 180, 334, 'Small squares in town, big ones outside', 17),
      );
    },
  ],
  [
    '',
    11.5,
    'It is a tree. Start at the whole map and step into the part that holds you, until nothing splits. Few shops there? Look at its neighbours.',
    (s) => {
      const L = [44, 122, 200, 278];
      const X = [[180], [54, 138, 222, 306], [138, 194, 250, 306], [162, 217, 272, 327]];
      const way = [0, 2, 2, 1];
      const at = Math.min(3, Math.floor((s - 0.4) / 1.6));
      const shownTo = (l: number) => s > l * 0.25;
      return J(
        [1, 2, 3].map((l) => shownTo(l) && J(X[l].map((x, i) => wire([X[l - 1][way[l - 1]], L[l - 1]], [x, L[l]], at >= l && i === way[l])))),
        X.map((row, l) =>
          !shownTo(l)
            ? ''
            : J(
                row.map((x, i) => {
                  const on = at >= l && i === way[l];
                  return l === 0
                    ? node(x, L[0], 'Whole map', { c: on ? 'hot' : 'lav', w: 116, h: 42, z: 16 })
                    : ball(x, L[l], l === 3 || i !== way[l] ? [3, 1, 4, 2, 0, 2, 3, 1, 4, 3, 2, 4][(l - 1) * 4 + i] : '', {
                        c: on ? 'hot' : i === way[l] && l < 3 ? 'lav' : 'mint',
                        r: 21,
                        z: 16,
                      });
                }),
              ),
        ),
        during(s, 5.6, 99, txt(84, 200, 'numbers:', 14.5)),
        during(s, 5.6, 99, txt(84, 219, 'shops in', 14.5)),
        during(s, 5.6, 99, txt(84, 238, 'that square', 14.5)),
        fade(s, 7, 180, 336, '100 million shops: about 10 to 15 steps', 16.5),
      );
    },
    'trees',
  ],
  [
    'When things move',
    12.5,
    `A moving driver gets a new geohash: one value changes, in any database. A quadtree often lives in memory, and may have to split or join squares.`,
    (s) => {
      const k = grow(s, 0.8, 3.2);
      const over = k > 0.5;
      const g = (x: number, y: number) => dot(x, y, 6, '#8d76c4');
      const sp = grow(s, 6.2, 7);
      const [u, v] = move(s, 4.8, 6, [334, 54], [292, 75]);
      return J(
        txt(92, 32, 'Geohash', 17),
        txt(268, 32, 'Quadtree', 17),
        frame(20, 50, 144, 144, 'card'),
        shape('M20 98h144M20 146h144M68 50v144M116 50v144', 'none', { line: '#c3b2ec', w: 1.8 }),
        dot(mix(88, 142, k), 122, 9, '#d9578f'),
        node(92, 228, over ? 'tf347' : 'tf346', { c: over ? 'hot' : 'lav', w: 96, h: 42, z: 18 }),
        fade(s, 3, 92, 278, 'one value changes', 16),
        frame(196, 50, 144, 144, 'card'),
        shape('M268 50v144M196 122h144', 'none', { line: '#c3b2ec', w: 1.8 }),
        sp > 0 && shape(`M${304 - 36 * sp} 86h${72 * sp}M304 ${86 - 36 * sp}v${72 * sp}`, 'none', { line: '#d9578f', w: 3 }),
        g(279, 61),
        g(318, 106),
        g(286, 104),
        g(322, 72),
        g(226, 90),
        g(240, 160),
        g(300, 158),
        s > 4.6 && dot(u, v, 9, '#d9578f'),
        during(s, 4.8, 99, node(268, 228, s > 6.2 ? '5 inside: split' : 'one more', { c: s > 6.2 ? 'hot' : 'lav', w: 140, h: 42, z: 16.5 })),
        fade(s, 7, 268, 278, 'the tree changes', 16),
        fade(s, 8.4, 180, 326, 'Moving drivers: boxes. Shops that stay: either.', 15.5, ALERT),
      );
    },
    'cab',
  ],
  [
    'Areas, not points',
    13,
    `A delivery zone is a shape, not a point, so one geohash cannot name it. An ${term('geo-rtree', 'R-tree')} puts shapes into rectangles, and skips whole groups that are far away.`,
    (s) => {
      const box = ([x, y, w, h]: number[], a: number, line: string, o = 1) =>
        s > a &&
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="none" stroke="${line}" stroke-width="2.5" stroke-dasharray="6 5" opacity="${show(s, a) * o}"/>`;
      const skip = s > 5;
      return J(
        ZONES.map(({ at, group }, i) => {
          const c = s > 9.6 && i === 3 ? 'mint' : s > 9.6 && i === 2 ? 'card' : i % 2 ? 'sky' : 'butter';
          return shape(`M${at.join('L')}Z`, c, { line: '#8d76c4', w: 2, o: skip && group === 0 ? 0.25 : 1 });
        }),
        ZONES.map(({ at, group }, i) => box(around(at), 1 + i * 0.3, '#8d76c4', skip && group === 0 ? 0.25 : 1)),
        [0, 1].map((g) =>
          box(
            around(
              ZONES.filter((z) => z.group === g).flatMap((z) => z.at),
              10,
            ),
            2.8 + g * 0.4,
            '#d9578f',
            skip && g === 0 ? 0.3 : 1,
          ),
        ),
        s > 0.3 && pin(...HER, '#4b2340', 1),
        during(s, 0.3, 2.6, txt(180, 282, 'Four zones, one customer', 18)),
        during(s, 3, 4.7, txt(180, 282, 'Rectangles around rectangles', 18)),
        during(s, 5, 7, txt(180, 282, 'Left group: not here, skip it', 18, ALERT)),
        during(s, 7.2, 9.3, txt(180, 282, 'Right group: in both rectangles', 18)),
        during(s, 9.6, 99, txt(180, 282, 'Check those 2 shapes exactly', 18)),
        fade(s, 10.4, 180, 316, 'She is in the green one', 18),
      );
    },
  ],
  [
    'Recap',
    10.5,
    'In an interview, name the edge problem before you are asked. Use Redis for points that move, and PostGIS for shapes and for joins with other tables.',
    recap([
      ['The trouble', 'two numbers, one index'],
      ['Geohash', 'same start means near'],
      ['Near, yet unlike', 'two sides of an edge'],
      ['The fix', '9 big boxes, then measure'],
      ['Quadtree', 'small squares where full'],
      ['Moving, or areas', 'fixed boxes, or an R-tree'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Finding things nearby',
    summary: 'Geohash and quadtrees',
    scenes: SCENES,
    more: [
      ['#cab', 'Cab booking'],
      ['#index', 'Database indexes'],
    ],
  },
  words: {
    'geo-lat': [
      'Latitude and longitude',
      'Latitude says how far north or south you are, from -90 to 90. Longitude says how far east or west, from -180 to 180.',
    ],
    'geo-hash': [
      'Geohash',
      'A short text that names a box on the map. It uses 32 letters and digits, without a, i, l and o. Google’s S2 and Uber’s H3 are newer ideas with boxes of more equal size. H3 uses hexagons.',
    ],
    'geo-quad': [
      'Quadtree',
      'A tree in which every square is either whole or cut into four. Databases such as PostGIS use a related tree, the R-tree, which groups things into rectangles that fit them.',
      'trees',
    ],
    'geo-rtree': [
      'R-tree',
      'A balanced tree of rectangles, kept on disk like a B-tree. Rectangles may overlap, so a search may follow more than one branch. PostGIS and SQLite offer it. It works for points too.',
    ],
  },
  questions: [
    [
      'Find the 10 nearest chemists, however far they are. How?',
      [
        'Search your box and its 8 neighbours.',
        'Fewer than 10? Use bigger boxes, by dropping one letter, and search again.',
        'Be careful: with 10 found, one just outside your search may still be nearer. Go on until the 10th is closer than the edge of what you searched.',
        'With a quadtree, visit squares in order of distance, using a heap.',
      ],
    ],
    [
      'Two places share the first six letters. Are they near? What else can surprise you?',
      [
        'Yes. They are in the same box, so at most about 1.4 km apart.',
        'The opposite is not true. Near places can have quite different codes.',
        'Boxes get narrower away from the equator. At 60° north, as in Helsinki, they are half as wide, so check the width before you choose the length.',
        'At longitude 180° the map ends, but the Earth does not. The box to the right of the last one is the first one on the left.',
      ],
    ],
    [
      'What does Redis do for GEOSEARCH?',
      [
        'It stores each place in a sorted set. The score is a 52-bit geohash.',
        'A search reads the ranges for your box and its neighbours, then checks the real distance.',
        'All of one key lives on one machine, so split big data by city or region.',
      ],
    ],
    [
      'How would you split location data over many machines?',
      [
        'By area, such as city or the first letters of the geohash, so that one search asks one machine or a few.',
        'Some areas are far busier, so give them smaller areas or more copies.',
        'Splitting by shop id is even, but every search must ask all machines.',
      ],
    ],
  ],
};
