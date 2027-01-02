import { term } from '../../content/terms';
import { mix, recap, txt, type Point, type Scene } from '../../draw';
import { dot, fade, grow, J, range } from '../../stories/kit';
import { arc, during, shape } from '../../stories/shapes';
import type { Page } from '..';

const INK = '#4b2340';
const ROSE = '#dd6f92';
const GOLD = '#eab03c';
const TEAL = '#4f9fa6';
const TAU = Math.PI * 2;
const n = (v: number) => v.toFixed(1);
const blend = (a: string, b: string, k: number) =>
  `#${[1, 3, 5]
    .map((i) =>
      Math.round(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), k))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;

/** A piece of yarn. Its dark edge makes it clear which piece lies on top. */
const yarn = (points: Point[], c: string, w: number, end = 'butt', tip = 'round') => {
  if (points.length < 2) return '';
  const d = `M${points.map((p) => p.map(n).join(' ')).join('L')}`;
  const line = (color: string, width: number, cap: string, more = '') =>
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${n(width)}" stroke-linecap="${cap}" stroke-linejoin="round" ${more}/>`;
  return (
    line(blend(c, '#3a1236', 0.55), w + 3.2, end) +
    line(c, w, tip) +
    line(blend(c, '#ffffff', 0.45), w * 0.42, 'butt', `stroke-dasharray="${n(w * 0.22)} ${n(w * 0.5)}" opacity=".7"`)
  );
};

/** The size of a stitch: its width, the height of a loop, the distance between rows, and how thick the yarn is. */
type Gauge = { W: number; H: number; V: number; w: number };
/** A point of a knitted loop. `t` runs from 0 at the left foot, over the head, to 2π at the right foot. `m` from 0 to 1 is how far it is pulled up. */
const loopAt = (g: Gauge, cx: number, base: number, t: number, m = 1): Point => [
  cx - g.W / 2 + (t * g.W) / TAU + 0.2 * g.W * Math.min(1, m * 3) * Math.sin(2 * t),
  base - (g.H * m * (1 - Math.cos(t))) / 2,
];
/** Where the yarn is in the open middle of the loop below. Before this point it runs behind, after it in front. */
const turnAt = (g: Gauge, m: number) => {
  const inside = -mix(0.125, 0.176, Math.min(1, m * 3)) * g.W;
  let t = 0;
  while (t < Math.PI && loopAt(g, 0, 0, t, m)[0] < inside) t += 0.02;
  return t;
};
const bit = (g: Gauge, cx: number, base: number, a: number, b: number, m = 1): Point[] => range(33).map((i) => loopAt(g, cx, base, mix(a, b, i / 32), m));

type Cloth = {
  g: Gauge;
  cols: number;
  rows: number;
  x: number;
  y: number;
  color?: (row: number, col: number) => string;
  /** How far each loop is pulled through. */
  pull?: (row: number, col: number) => number;
  /** Show it from behind. */
  back?: boolean;
  needle?: boolean;
  /** Loops that are no longer on the needle. */
  off?: (col: number) => boolean;
  /** One yarn: join each row to the next at the side. */
  join?: boolean;
};
/** Knitted cloth. Every row is a row of loops, each pulled through the loop below it. (x, y) is the lower left corner. */
const cloth = ({ g, cols, rows, x, y, color = () => ROSE, pull = () => 1, back = false, needle = false, off = () => false, join = true }: Cloth) => {
  const cx = (c: number) => x + (c + 0.5) * g.W;
  const base = (r: number) => y - r * g.V;
  const feet = (r: number) =>
    range(cols).map((c) => {
      const m = pull(r, c);
      const t = turnAt(g, m) + 0.06;
      return yarn(bit(g, cx(c), base(r), 0, t, m), color(r, c), g.w) + yarn(bit(g, cx(c), base(r), TAU - t, TAU, m), color(r, c), g.w);
    });
  const heads = (r: number) =>
    range(cols).map((c) => {
      const m = pull(r, c);
      const t = turnAt(g, m);
      return yarn(bit(g, cx(c), base(r), t, TAU - t, m), color(r, c), g.w, 'butt', m < 0.34 ? 'butt' : 'round');
    });
  const sides =
    join &&
    range(rows - 1).map((r) => {
      const [q, out] = r % 2 ? [x, -1] : [x + cols * g.W, 1];
      return yarn(
        range(13).map((i): Point => [q + out * 0.26 * g.W * Math.sin((i / 12) * Math.PI), mix(base(r), base(r + 1), (1 - Math.cos((i / 12) * Math.PI)) / 2)]),
        color(r, r % 2 ? 0 : cols - 1),
        g.w,
      );
    });
  const up = range(rows);
  const down = up.slice().reverse();
  const top = rows - 1;
  const rod = base(top) - g.H + g.w * 1.25;
  return J(
    sides,
    back
      ? J(
          down.map((r) => heads(r).join('')),
          down.map((r) => feet(r).join('')),
        )
      : J(
          up.map((r) => feet(r).join('')),
          up.map((r) => heads(r).join('')),
        ),
    needle &&
      J(
        rodShape(x - 24, x + cols * g.W + 24, rod, g.w * 1.1),
        // The front half of each live loop passes in front of the needle.
        range(cols).map((c) => !off(c) && yarn(bit(g, cx(c), base(top), Math.PI, TAU * 0.72), color(top, c), g.w)),
      ),
  );
};
const rodShape = (a: number, b: number, y: number, w: number) =>
  J(
    shape(`M${n(a)} ${n(y - w / 2)}H${n(b)}L${n(b + 20)} ${n(y)}L${n(b)} ${n(y + w / 2)}H${n(a)}Z`, '#b98d68'),
    shape(`M${n(a)} ${n(y - w * 0.2)}H${n(b)}`, 'none', { line: '#e6c8a8', w: w * 0.18 }),
    dot(a, y, w * 0.95, '#8a5a78'),
  );

/** A crochet loop, seen along its length. It starts at (x, y) and points in the direction `dir`. `m` is how far it is pulled out. */
const tear = (x: number, y: number, long: number, half: number, dir: 'up' | 'left', m = 1, foot = 0.34): Point[] =>
  range(41).map((i) => {
    const q = i < 20 ? i / 20 : (40 - i) / 20;
    const [c, v] = [Math.cos((q * Math.PI) / 2), Math.sin((q * Math.PI) / 2)];
    const side = (i < 20 ? -1 : 1) * half * Math.min(1, m * 1.5) * c * (foot + (1 - foot) * 2 * v);
    const far = long * m * v;
    return dir === 'up' ? [x + side, y - far] : [x - far, y + side];
  });
/** A crochet hook. (x, y) is the notch that holds the yarn. */
const hook = (x: number, y: number, turn = 0) =>
  `<g transform="translate(${n(x)} ${n(y)}) rotate(${turn})">${shape('M-5 -8V-460H7V6Q7 15 0 15Q-8 15 -9 6L-3 8Q0 8 0 3Q0 -3 -5 -8Z', '#8fa3b5', { line: '#4c6075', w: 1.6 })}${shape('M3 -12V-456', 'none', { line: '#dbe5ee', w: 2 })}</g>`;
/** A crochet chain that grows upwards. The last loop is the live one. */
const chain = (x: number, y: number, count: number, long: number, step: number, half: number, w: number, live: string, m = 1) =>
  J(
    yarn(
      [
        [x - half * 0.34, y],
        [x - half * 0.5, y + 14],
        [x - half * 1.3, y + 40],
      ],
      blend(TEAL, '#24424e', 0.25),
      w,
    ),
    // Behind the chain, the yarn climbs from one loop to the next.
    range(count - 1).map((i) =>
      yarn(
        [
          [x + half * 0.34, y - i * step],
          [x - half * 0.34, y - (i + (i === count - 2 ? Math.min(1, m * 1.6) : 1)) * step],
        ],
        blend(TEAL, '#24424e', 0.25),
        w,
      ),
    ),
    range(count).map((i) => yarn(tear(x, y - i * step, long, half, 'up', i === count - 1 ? m : 1), i === count - 1 ? live : TEAL, w)),
  );

const BIG: Gauge = { W: 104, H: 146, V: 74, w: 18 };
const MID: Gauge = { W: 60, H: 84, V: 43, w: 10.5 };
const NEW = '#5b8fd0';

/** The crochet fabric: where stitch `i` stands, and the two rows. */
const STEP = 64;
const spot = (i: number) => 252 - i * STEP;
const [TOP, LOW] = [118, 262];
const stitches = (done: number, dip: number, a: number, up: number, b: number) => {
  const behind = blend(ROSE, '#4b2340', 0.3);
  const parts = range(done + 2).map((i) => i - 1);
  const low = LOW + 28;
  const x = spot(done);
  // Each top loop ends at the foot of the stitch before it. From there the yarn goes on, behind the cloth.
  const foot = (i: number): Point => [spot(i - 1) - 1, TOP + 6];
  return J(
    parts.map((i) =>
      J(
        (i < done || dip === 1) && yarn([foot(i), [spot(i) + 9, low]], behind, 11),
        (i < done || up === 1) &&
          yarn(
            [
              [spot(i) - 9, low],
              [spot(i) - 1, TOP - 6],
            ],
            behind,
            11,
          ),
      ),
    ),
    // The yarn that has not been used yet.
    dip < 1 && yarn([foot(done), [mix(x - 10, x + 9, dip), mix(TOP + 66, low, dip)], [-12, mix(TOP + 84, LOW - 50, dip)]], behind, 11),
    dip === 1 &&
      up < 1 &&
      yarn(
        [
          [x - 9, low],
          [mix(x - 40, x - 1, up), mix(low - 30, TOP - 6, up)],
          [-12, mix(LOW - 50, TOP + 84, up)],
        ],
        behind,
        11,
      ),
    up === 1 && yarn([foot(done + 1), [x - 74, TOP + 66], [-12, TOP + 84]], behind, 11),
    // The row below. It was made from the other side before the cloth was turned, so its chain points right.
    `<g transform="translate(504 0) scale(-1 1)">`,
    range(9).map((i) =>
      yarn(
        [
          [564 - i * STEP, LOW + 7],
          [564 - (i + 1) * STEP, LOW - 7],
        ],
        blend(TEAL, '#24424e', 0.25),
        11,
      ),
    ),
    range(9).map((i) => yarn(tear(564 - i * STEP, LOW, STEP * 1.72, 21, 'left'), TEAL, 11)),
    `</g>`,
    yarn(tear(spot(-2) - 1, TOP, STEP * 1.5, 20, 'left'), ROSE, 11),
    parts.map((i) => {
      const [p, q] = i < done ? [1, 1] : [a, b];
      return J(
        p > 0 && yarn(tear(spot(i), low, low - TOP + 22, 17, 'up', p, 0.55), i === done && q < 1 ? GOLD : ROSE, 11, 'round'),
        q > 0 && yarn(tear(spot(i) - 1, TOP, STEP * 1.5, 20, 'left', q), i === done || (i === done - 1 && b === 0) ? GOLD : ROSE, 11),
      );
    }),
  );
};

const SCENES: Scene[] = [
  [
    'Pull one end',
    10.5,
    'This cloth holds together without glue or knots. Pull the top end, and it comes undone, row after row. It is a single yarn. So what was holding it?',
    (s) => {
      const g = MID;
      const [cols, rows, x, y] = [4, 5, 60, 318];
      const first = cols * (1 - grow(s, 1, 4.4));
      const second = cols * grow(s, 4.7, 8);
      const left = s < 4.6 ? rows - 1 : rows - 2;
      const base = y - left * g.V;
      // What is left of the row that is coming undone, and where the loose yarn leaves it.
      const from = s < 4.6 ? 0 : second;
      const to = s < 4.6 ? first : cols;
      const piece = (a: number, b: number, c: number) => {
        const [p, q] = [Math.max(a, (from - c) * TAU), Math.min(b, (to - c) * TAU)];
        return p < q ? yarn(bit(g, x + (c + 0.5) * g.W, base, p, q), ROSE, g.w) : '';
      };
      const t = turnAt(g, 1);
      const edge: Point =
        s < 4.6
          ? loopAt(g, x + (Math.min(cols - 1, Math.floor(to)) + 0.5) * g.W, base, (to - Math.min(cols - 1, Math.floor(to))) * TAU)
          : loopAt(g, x + (Math.min(cols - 1, Math.floor(from)) + 0.5) * g.W, base, (from - Math.min(cols - 1, Math.floor(from))) * TAU);
      return J(
        range(cols).map((c) => piece(0, t + 0.06, c) + piece(TAU - t - 0.06, TAU, c)),
        // The side turn from this row down to the next one.
        s < 4.6
          ? yarn(
              range(13).map((i): Point => [x - 0.26 * g.W * Math.sin((i / 12) * Math.PI), base + (g.V * (1 - Math.cos((i / 12) * Math.PI))) / 2]),
              ROSE,
              g.w,
            )
          : yarn(
              range(13).map((i): Point => [x + cols * g.W + 0.26 * g.W * Math.sin((i / 12) * Math.PI), base + (g.V * (1 - Math.cos((i / 12) * Math.PI))) / 2]),
              ROSE,
              g.w,
            ),
        cloth({ g, cols, rows: left, x, y }),
        range(cols).map((c) => piece(t, TAU - t, c)),
        s > 0.3 && yarn([edge, [368, 18]], ROSE, g.w),
        s > 0.3 && arc([300, 24], [346, 8], 0, { color: INK, w: 3, k: grow(s, 0.3, 0.9) }),
        fade(s, 8, 110, 60, 'one long yarn', 18),
      );
    },
  ],
  [
    'A loop through a loop',
    13,
    `The secret is small. New yarn lies behind an open loop. A ${term('stitches-loop', 'new loop')} is pulled through it to the front. Now the old loop is held.`,
    (s) => {
      const g = BIG;
      const pulls = [grow(s, 1.8, 4.4), grow(s, 6.2, 7.8), grow(s, 8.2, 9.8)];
      const lay = grow(s, 0.1, 1.4);
      const x = 24;
      const base = 308 - g.V;
      const t = pulls.map((m) => turnAt(g, m));
      const cx = (c: number) => x + (c + 0.5) * g.W;
      const shown = mix(370, -10, lay);
      return J(
        // New yarn first: everything that runs behind the old loops.
        lay < 1
          ? yarn(
              [
                [shown, base],
                [372, base],
              ],
              NEW,
              g.w,
            )
          : yarn(
              [
                [-12, base],
                [x + 2, base],
              ],
              NEW,
              g.w,
            ) +
              yarn(
                [
                  [x + 3 * g.W - 2, base],
                  [372, base],
                ],
                NEW,
                g.w,
              ),
        lay === 1 &&
          range(3).map(
            (c) => yarn(bit(g, cx(c), base, 0, t[c] + 0.06, pulls[c]), NEW, g.w) + yarn(bit(g, cx(c), base, TAU - t[c] - 0.06, TAU, pulls[c]), NEW, g.w),
          ),
        yarn(
          [
            [-12, 308],
            [x + 2, 308],
          ],
          ROSE,
          g.w,
        ) +
          yarn(
            [
              [x + 3 * g.W - 2, 308],
              [372, 308],
            ],
            ROSE,
            g.w,
          ),
        cloth({ g, cols: 3, rows: 1, x, y: 308 }),
        lay === 1 && range(3).map((c) => yarn(bit(g, cx(c), base, t[c], TAU - t[c], pulls[c]), NEW, g.w, 'butt', pulls[c] < 0.34 ? 'butt' : 'round')),
        s > 1.6 && s < 4.6 && arc([cx(0), base - 8], [cx(0), base - g.H * pulls[0] - 22], 0, { color: INK, w: 3, k: 1 }),
        during(s, 0.8, 4.2, txt(236, 130, 'new yarn, behind', 18)),
        during(s, 4.6, 6.2, txt(250, 110, 'through, to the front', 18)),
        during(s, 10.2, 99, txt(180, 42, 'Three stitches, side by side', 18)),
        fade(s, 2.8, 180, 346, 'old loops', 17, 'fill:var(--hotink)'),
      );
    },
  ],
  [
    'Front and back',
    11.5,
    `From the front, each loop shows its two legs as a V. That is a ${term('stitches-knit', 'knit stitch')}. From behind, the same loop is a bump: a purl stitch.`,
    (s) => {
      const g: Gauge = { W: 62, H: 88, V: 45, w: 11 };
      const turn = grow(s, 4.6, 6.4);
      // Negative once the cloth has turned, so left and right swap as they do on real cloth.
      const wide = Math.cos(turn * Math.PI);
      const back = turn > 0.5;
      const mark = grow(s, 1, 1.8);
      return J(
        `<g transform="translate(180 0) scale(${(wide < 0 ? Math.min(-0.02, wide) : Math.max(0.02, wide)).toFixed(3)} 1) translate(-180 0)">`,
        cloth({
          g,
          cols: 4,
          rows: 5,
          x: 56,
          y: 314,
          back,
          color: (r, c) => blend(back ? blend(ROSE, INK, 0.1) : ROSE, GOLD, r === 2 && c === 2 ? mark : 0),
        }),
        `</g>`,
        during(s, 0.3, 4.6, txt(180, 26, 'Front: V shapes', 19)),
        during(s, 6.4, 99, txt(180, 26, 'Back: rows of bumps', 19)),
        during(s, 2, 4.6, txt(180, 347, 'one loop, in yellow', 16)),
        during(s, 7, 99, txt(180, 347, 'the same loop', 16)),
      );
    },
  ],
  [
    'A dropped stitch',
    13,
    'Each loop is held only by the loop pulled through it. If one slips off the needle, its column can run down. A hook can rebuild it.',
    (s) => {
      const g: Gauge = { W: 60, H: 86, V: 44, w: 10.5 };
      const rows = 5;
      const fall = (r: number) => grow(s, 1.4 + (rows - 1 - r) * 0.9, 2.5 + (rows - 1 - r) * 0.9);
      const fix = (r: number) => grow(s, 7.4 + (r - 1) * 0.9, 8.4 + (r - 1) * 0.9);
      const out = s > 1.2 && s < 11.1;
      const at = [1, 2, 3, 4].find((r) => fix(r) < 1) ?? 4;
      const x = 30;
      const y = 316;
      return J(
        cloth({
          g,
          cols: 5,
          rows,
          x,
          y,
          needle: true,
          off: (c) => c === 2 && out,
          pull: (r, c) => (c === 2 && r > 0 ? Math.max(1 - fall(r), fix(r)) : 1),
          color: (_, c) => (c === 2 ? GOLD : ROSE),
        }),
        s > 6.9 && s < 11.2 && hook(x + 2.5 * g.W, y - at * g.V - g.H * fix(at) + 4),
        during(s, 0.2, 3.4, txt(180, 24, 'One loop slips off', 18)),
        during(s, 4.4, 6.9, txt(180, 24, 'The column runs down', 18, 'fill:var(--hotink)')),
        fade(s, 11.1, 180, 24, 'Every loop is held again', 18),
      );
    },
  ],
  [
    'Crochet: one at a time',
    13,
    `In knitting, a whole row of loops waits open on the needle. ${term('stitches-crochet', 'Crochet')} uses a hook and finishes each stitch at once, so only one loop stays open.`,
    (s) => {
      const g: Gauge = { W: 44, H: 62, V: 32, w: 8 };
      const every = 1.7;
      const k = Math.max(0, Math.min(4, (s - 3) / every));
      const whole = Math.min(3, Math.floor(k));
      const m = k >= 4 ? 1 : grow(k - whole, 0.1, 0.85);
      const count = 2 + whole;
      const [x, y, step, long] = [236, 330, 42, 82];
      const head = y - (count - 1) * step - long * m;
      // The working yarn climbs to the foot of each new loop.
      const feed = y - (whole + grow(k - whole, 0, 0.12)) * step;
      return J(
        cloth({ g, cols: 3, rows: 5, x: 24, y: 322, needle: true, color: (r) => (r === 4 ? GOLD : ROSE) }),
        shape('M184 24V336', 'none', { line: '#8d76c4', w: 1.5, more: 'stroke-dasharray="4 7"' }),
        // The yarn that is still to be used comes from the right, behind the chain.
        s > 0.2 &&
          yarn(
            [
              [x + 6, feed],
              [x + 44, feed + 8],
              [372, feed - 18],
            ],
            blend(TEAL, '#24424e', 0.25),
            11,
          ),
        k > 0 ? chain(x, y, count, long, step, 21, 11, GOLD, m) : chain(x, y, 1, long, step, 21, 11, GOLD),
        hook(x, k > 0 ? head + 6 : y - long + 6),
        fade(s, 0.5, 92, 50, 'knitting', 18),
        fade(s, 1, 92, 74, 'many open loops', 15),
        fade(s, 2, 306, 50, 'crochet', 18),
        fade(s, 2.5, 306, 74, 'one open loop', 15),
      );
    },
  ],
  [
    'Crochet builds a row',
    13.5,
    'The hook goes under a stitch of the row below and pulls up a loop. Now two are open. A new loop goes through both, leaving one.',
    (s) => {
      const begin = [0.3, 6.4, 9.4];
      const pace = [1, 0.5, 0.5];
      const i = s < begin[1] ? 0 : s < begin[2] ? 1 : 2;
      const t = (s - begin[i]) / pace[i];
      const dip = grow(t, 0, 1);
      const a = grow(t, 1.1, 2.5);
      const up = grow(t, 2.6, 3.4);
      const b = grow(t, 3.4, 4.8);
      const two = a === 1 && b < 1;
      const rest = (q: number): Point => [spot(q) - STEP * 1.5 + 7, TOP];
      const from = rest(i - 1);
      const at: Point =
        b > 0
          ? [mix(spot(i) + 2, rest(i)[0], b), mix(TOP - 14, TOP, b)]
          : a > 0
            ? [spot(i) + 2, mix(LOW + 28, TOP - 14, a)]
            : [mix(from[0], spot(i) + 2, dip), mix(from[1], LOW + 28, dip)];
      const lean = b > 0 ? mix(4, 62, b) : mix(62, 4, Math.min(1, dip * 1.5));
      return J(
        stitches(i, dip, a, up, b),
        hook(at[0], at[1], lean),
        // The open loop stays round the hook: its near strand passes in front.
        dip > 0.25 && a < 0.8 && yarn(tear(spot(i - 1) - 1, TOP, STEP * 1.5, 20, 'left').slice(22, 36), GOLD, 11, 'butt', 'butt'),
        `<rect x="14" y="308" width="150" height="38" rx="19" fill="#fffdf6"/>`,
        txt(89, 333, `open loops: ${two ? 2 : 1}`, 17),
        fade(s, 0.3, 290, 334, 'row below', 16),
      );
    },
  ],
  [
    'Recap',
    9,
    'Look closely at a T-shirt: it is knitted too, by machine, with tiny loops. Loops can bend and straighten, and that is why it stretches.',
    recap([
      ['A stitch', 'a loop through a loop'],
      ['Front of knitting', 'V shapes'],
      ['Back of knitting', 'bumps'],
      ['Dropped loop', 'its column runs down'],
      ['Knitting', 'a whole row stays open'],
      ['Crochet', 'one loop stays open'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'How yarn becomes fabric',
    summary: 'Knitting and crochet, loop by loop',
    scenes: SCENES,
    more: [['#colour-wheel', 'The colour wheel']],
  },
  words: {
    'stitches-loop': [
      'Loop',
      'The basic unit of knitting and crochet. The yarn never has to pass through with its whole length. Only a bent piece of it is pulled through, so one end can stay on the ball.',
    ],
    'stitches-knit': [
      'Knit and purl',
      'Two views of one stitch. For a knit stitch the loop is pulled to the side facing you. For a purl stitch it is pulled to the far side. Mixing the two makes ribs and patterns.',
    ],
    'stitches-crochet': [
      'Crochet',
      'Said “kro-shay”, from a French word for a small hook. Crochet is normally made by hand. One special kind, Tunisian crochet, does keep a row of loops open. Knitting is done by hand or by machine.',
    ],
  },
  questions: [
    [
      'Why does a knitted cloth stretch, while a cotton shirt cloth hardly does?',
      [
        'Shirt cloth is usually woven: straight yarns cross over and under each other.',
        'In knitting the yarn follows curved loops.',
        'When you pull, the loops change shape and become longer or wider.',
        'The yarn itself does not have to stretch much.',
      ],
    ],
    [
      'Why does a dropped stitch run down in knitting, but not in the same way in crochet?',
      [
        'In knitting, each loop is held only by the loop above it, so a free loop lets go of the one below.',
        'In crochet, the finished stitches are already closed, and only the last loop is open.',
        'Crochet also comes undone if you pull the working end, but stitch by stitch from that end.',
      ],
    ],
    [
      'How can you tell knitting from crochet by looking?',
      [
        'Plain knitting shows neat columns of small V shapes on one side and bumps on the other.',
        'Crochet stitches look like small posts or knots, often with clear gaps.',
        'Knitted cloth is often thinner and stretchier. Crochet is often thicker and firmer, but yarn and pattern matter.',
      ],
    ],
  ],
};
