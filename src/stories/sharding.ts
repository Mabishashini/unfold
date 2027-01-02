import { term } from '../content/terms';
import { ease, recap, seg, tag, txt, type Point, type Scene, type Story } from '../draw';
import { ALERT, bar, dot, fade, grow, J, node, range, wire } from './kit';
import { ball, cell, during, follow, move } from './shapes';

const INK = '#d9578f';
const SOFT = '#b59be8';
const TWO = [104, 256];
const THREE = [66, 180, 294];

/** Bars that show how many writes each database gets. 25 points are 1,000 writes, and the line is the most one can do. */
const BASE = 292;
const load = (x: number, n: number, k: number, label: string, w = 92) => {
  const h = n * 25 * k;
  const ok = Math.min(h, 125);
  return J(
    bar(x - w / 2, BASE - ok, w, ok, n > 5 ? 'hot' : 'mint'),
    h > 125 && bar(x - w / 2, BASE - h, w, h - 125, 'alarm'),
    txt(x, BASE + 26, label, 16),
    k === 1 && txt(x, BASE - ok / 2 + 6, `${Math.min(n, 5)},000`, 19),
    k === 1 && n > 5 && txt(x, BASE - 125 - (h - 125) / 2 + 6, `+ ${n - 5},000`, 17),
  );
};
const limit = J(`<path d="M24 167H336" stroke="${INK}" stroke-width="2.5" stroke-dasharray="6 5"/>`);
const most = (x: number, t = '5,000') => txt(x, 158, t, 14, ALERT);

/** Two or three white boxes that hold rows. */
const box = (x: number, label: string, w = 92, o = 1, y = 112, h = 186) =>
  `<g opacity="${o}">${bar(x - w / 2, y, w, h, 'card')}${txt(x, y + h + 24, label, 16)}</g>`;
/** Twelve numbered rows or buckets: the place of each one under the old and the new plan. */
const seat = (xs: number[], shard: number, k: number): Point => [xs[shard] + (k % 2 ? 21 : -21), 138 + Math.floor(k / 2) * 40];
const plan = (xs: number[], to: (i: number) => number) => {
  const n = [0, 0, 0];
  return range(12).map((i) => seat(xs, to(i), n[to(i)]++));
};
const regroup = (s: number, next: (i: number) => number, round: boolean) => {
  const wide = grow(s, 1.6, 2.4);
  const xs = [0, 1].map((i) => TWO[i] + (THREE[i] - TWO[i]) * wide);
  const before = plan(xs, (i) => i % 2);
  const after = plan(THREE, next);
  return J(
    [0, 1].map((i) => box(xs[i], `Shard ${i}`)),
    box(294, 'Shard 2', 92, wide),
    range(12).map((i) => {
      const moved = next(i) !== i % 2;
      const at = 3 + i * 0.16;
      const p = move(s, at, at + 0.9, before[i], after[i]);
      const c = moved && s > at ? 'hot' : 'lav';
      return round ? ball(p[0], p[1], i, { c, r: 17, z: 15 }) : cell(p[0], p[1], i, { c, w: 36, h: 32, z: 15 });
    }),
  );
};

/** Twelve people going into boxes. */
const crowd = (s: number, from: number, to: (i: number) => number, xs: number[], color: string) => {
  const n = [0, 0, 0];
  return range(12).map((i) => {
    const b = to(i);
    const k = n[b]++;
    const at = from + i * 0.2;
    return s > at && dot(...move(s, at, at + 0.7, [180, 74], [xs[b] - 30 + (k % 3) * 30, 276 - Math.floor(k / 3) * 30]), 11, color);
  });
};

const SCENES: Scene[] = [
  [
    'Read or write?',
    8,
    'Apps do two things with a database. A read takes data out, like opening your orders. A write puts data in, like placing an order.',
    (s) => {
      const hop = (a: number, from: Point, to: Point, color: string) =>
        range(4).map((i) => s > a + i * 1.1 && s < a + i * 1.1 + 0.9 && dot(...move(s, a + i * 1.1, a + i * 1.1 + 0.9, from, to), 9, color));
      return J(
        wire([96, 222], [96, 88], true),
        s > 2.6 && wire([264, 88], [264, 222], true),
        hop(0.5, [96, 220], [96, 88], SOFT),
        hop(3, [264, 88], [264, 220], INK),
        node(96, 62, 'See my orders', { c: 'lav', w: 148, h: 46, z: 16 }),
        s > 2.6 && node(264, 62, 'Place an order', { c: 'hot', w: 148, h: 46, z: 16 }),
        node(180, 262, 'Database', { c: 'butter', w: 316, h: 76, z: 18 }),
        fade(s, 0.8, 50, 160, 'Read', 19),
        fade(s, 3.2, 310, 160, 'Write', 19),
      );
    },
  ],
  [
    'Too many reads?',
    11,
    `Three things help. An ${term('index', 'index')} finds rows faster. A ${term('cache', 'cache')} remembers answers. A ${term('repl', 'copy')} of the database takes some of the reads.`,
    (s) => {
      const at = [1.4, 4, 6.6];
      const sizes = [185, 130, 75, 35];
      const h = at.reduce((now, a, i) => now + (sizes[i + 1] - now) * grow(s, a + 0.4, a + 1.5), sizes[0]);
      return J(
        ['Index', 'Cache', 'Copy'].map((t, i) => node(70 + i * 110, 38, t, { c: s > at[i] ? 'mint' : 'card', w: 98, h: 42, z: 17, o: s > at[i] ? 1 : 0.5 })),
        bar(62, BASE - h, 92, h, 'lav'),
        bar(206, BASE - 185, 92, 185, 'hot'),
        txt(108, BASE + 26, 'Reads', 17),
        txt(252, BASE + 26, 'Writes', 17),
        fade(s, 8.4, 108, 346, 'much smaller', 16),
        fade(s, 8.9, 252, 346, 'still the same', 16, ALERT),
      );
    },
    'caching',
  ],
  [
    'How fast is one?',
    12,
    'Real speed tests of PostgreSQL: a small server saved about 2,000 changes a second, a big one about 20,000. In this story, ours can do 5,000.',
    (s) => {
      const line = (y: number, a: number, name: string, n: string, size: number, c: string) =>
        s > a &&
        J(
          `<g opacity="${ease(seg(s, a, a + 0.4))}"><text x="28" y="${y}" style="font-size:16px;font-weight:500">${name}</text><text x="332" y="${y}" text-anchor="end" style="font-size:20px;font-weight:600">${n}</text></g>`,
          bar(28, y + 12, 304, 26, 'card'),
          bar(28, y + 12, 304 * (size / 20000) * grow(s, a + 0.2, a + 1.2), 26, c),
        );
      return J(
        txt(180, 34, 'Writes in one second', 18),
        line(78, 0.5, 'Measured: small, 2 cores', '2,000', 2000, 'mint'),
        line(150, 2.8, 'Measured: big, 16 cores', '20,000', 20000, 'mint'),
        s > 5.4 && `<path d="M28 214H332" stroke="var(--line)" stroke-width="1.6" stroke-dasharray="5 5"/>`,
        line(248, 5.6, 'Our example', '5,000', 5000, 'hot'),
        fade(s, 7.6, 180, 328, 'Yours may differ: always measure', 16),
      );
    },
  ],
  [
    'Too many writes',
    6.5,
    'Index, cache and copy do not cut the writes. Our database can do 5,000 a second. Now 8,000 come.',
    (s) => J(load(180, 8, grow(s, 0.4, 2.6), 'Database', 120), limit, most(292, 'our 5,000'), s > 3.2 && tag(s, 3.2, 180, 62, 'The top part must wait', 18)),
  ],
  [
    'Add a copy?',
    7,
    'A copy helped with reads. Not here: each new order must be saved in both, so both are still too full.',
    (s) =>
      J(
        load(TWO[0], 8, 1, 'Database'),
        s > 0.6 && load(TWO[1], 8, grow(s, 0.8, 2.6), 'Copy'),
        limit,
        most(180),
        s > 3.4 && tag(s, 3.4, 180, 56, 'Nothing got better', 18),
      ),
  ],
  [
    'Split the data',
    7.5,
    `So give each database half of the data. Now each one gets half of the writes. This is ${term('sharding', 'sharding')}. Each part is a shard.`,
    (s) => {
      const k = grow(s, 0.8, 2.6);
      return J(
        s < 2.6
          ? J(bar(180 - 46 - 76 * k, BASE - 100, 92, 100, 'mint'), bar(180 - 46 + 76 * k, BASE - 200 + 100 * k, 92, 100, k < 1 ? 'hot' : 'mint'))
          : TWO.map((x, i) => load(x, 4, 1, `Shard ${i}`)),
        limit,
        most(180),
        s > 3.4 && tag(s, 3.4, 180, 62, 'Nobody waits', 18),
      );
    },
  ],
  [
    'Which shard?',
    6.5,
    'Asha opens her orders. Are they in shard 0 or shard 1? We need a rule to find them.',
    (s) => {
      const p = follow(
        s,
        [0.6, 1.6, 3, 4],
        [
          [180, 66],
          [TWO[0] + 20, 104],
          [TWO[1] - 20, 104],
          [180, 66],
        ],
      );
      return J(
        TWO.map((x, i) => box(x, `Shard ${i}`, 120, 1, 140, 150)),
        TWO.map((x) => txt(x, 232, '?', 54, 'fill:var(--line)')),
        node(p[0], p[1], 'Asha', { c: 'hot', w: 82, h: 38, z: 17 }),
      );
    },
  ],
  [
    'By country?',
    7.5,
    'Try this rule: India goes to shard 0, other countries go to shard 1. But most of our users are in India.',
    (s) =>
      J(
        node(180, 46, 'Rule: country', { c: 'peach', w: 160, h: 40, z: 16 }),
        box(TWO[0], 'India', 120),
        box(TWO[1], 'Others', 120),
        crowd(s, 0.6, (i) => (i % 6 === 4 ? 1 : 0), TWO, INK),
        fade(s, 4, TWO[0], 346, 'too full', 16, ALERT),
        fade(s, 4.4, TWO[1], 346, 'almost empty', 16),
      ),
  ],
  [
    'Mix the id',
    12,
    `Turn the user’s id into a mixed-up number, a ${term('hashing', 'hash')}. Same id, same number, always. Even goes to shard 0, odd to shard 1.`,
    (s) => {
      const one = s < 6.6;
      const i = s < 3.3 ? 0 : 1;
      const t = s - i * 3.3;
      const [id, h] = [
        ['Asha, id 101', '472'],
        ['Ravi, id 102', '525'],
      ][i];
      const q = follow(
        t,
        [1.9, 2.9],
        [
          [180, 116],
          [TWO[i], 196],
        ],
      );
      return J(
        TWO.map((x, k) => box(x, `Shard ${k}`, 120, 1, 156, 142)),
        one
          ? J(
              node(180, 30, id, { c: 'hot', w: 130, h: 36 }),
              t > 0.5 && wire([180, 49], [180, 62], true),
              node(180, 76, 'hash', { c: 'lav', w: 74, h: 26 }),
              t > 1 && txt(q[0], q[1] + 6, h, 24),
              t > 1.5 && txt(i ? 268 : 92, 122, i ? 'odd' : 'even', 18, ALERT),
            )
          : J(
              node(180, 46, 'Rule: hash of the id', { c: 'mint', w: 190, h: 40, z: 16 }),
              crowd(s, 6.8, (k) => [0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0][k], TWO, SOFT),
              fade(s, 10.2, 180, 346, 'Half and half', 18),
            ),
      );
    },
    'hash-tables',
  ],
  [
    'A third shard',
    8.5,
    'More users come, so we add shard 2. “Even or odd” only works for two, so we need a new rule. Most rows must move.',
    (s) =>
      J(
        txt(180, 60, s < 2 ? 'Rule for 2 shards' : 'New rule for 3 shards', 19),
        regroup(s, (i) => i % 3, false),
        fade(s, 6, 180, 350, '8 of 12 had to move. Slow!', 17, ALERT),
      ),
    'hash',
  ],
  [
    'Use buckets',
    9,
    `Better: put rows into small ${term('shard-bucket', 'buckets')}. A row never leaves its bucket. For a new shard, we carry a few full buckets over.`,
    (s) =>
      J(
        txt(180, 46, 'Each circle is a bucket', 17),
        txt(180, 74, 'with thousands of rows inside', 14),
        regroup(s, (i) => (i > 7 ? 2 : i % 2), true),
        fade(s, 6, 180, 350, '4 moved. 8 stayed.', 18),
      ),
  ],
  [
    'One question, all shards',
    10.5,
    'Sharding has a price. “Asha’s orders” asks one shard. “The biggest order today” must ask all shards, and wait for the slowest.',
    (s) => {
      const all = s > 4.2;
      const t = all ? s - 4.2 : s;
      const slow = [1.6, 2, 4.4];
      return J(
        node(180, 44, all ? 'Biggest order today?' : 'Asha’s orders?', { c: all ? 'peach' : 'mint', w: 200, h: 42, z: 16 }),
        THREE.map((x, i) => {
          const used = all || i === 1;
          const done = t > (all ? slow[i] : 1.8);
          return J(
            used && t > 0.5 && wire([180, 66], [x, 144], true),
            bar(x - 46, 150, 92, 108, used ? (done ? 'mint' : 'lav') : 'card'),
            txt(x, 282, `Shard ${i}`, 16),
            used && t > 0.9 && txt(x, 210, done ? 'done' : '. . .', 17),
          );
        }),
        !all && during(s, 2.2, 3.9, txt(180, 330, 'Quick', 18)),
        all && t > 2.2 && t < 4.4 && txt(294, 318, 'still busy', 16, ALERT),
        all && fade(s, 8.8, 180, 346, 'As slow as the slowest', 17, ALERT),
      );
    },
  ],
  [
    'Half a payment',
    12,
    'Asha pays Ravi ₹500. They are on different shards, and one shard stops. The money is lost! So keep their rows on one shard.',
    (s) => {
      const one = s > 6.4;
      const t = one ? s - 6.4 : s;
      const dead = !one && s > 2.4;
      const paid = t > (one ? 1.2 : 1);
      const got = one && t > 1.2;
      return J(
        txt(180, 40, 'Asha pays Ravi ₹500', 19),
        one
          ? J(bar(28, 84, 304, 156, 'card'), txt(180, 112, 'One shard', 16))
          : [0, 1].map((i) => J(bar(TWO[i] - 70, 84, 140, 156, 'card', i && dead ? 0.4 : 1), txt(TWO[i], 112, `Shard ${i}`, 16))),
        node(TWO[0], 172, 'Asha', { c: paid ? 'hot' : 'butter', w: 104, h: 62, sub: paid ? '₹1,000 - 500' : '₹1,000' }),
        !dead && node(TWO[1], 172, 'Ravi', { c: got ? 'mint' : 'butter', w: 104, h: 62, sub: got ? '₹200 + 500' : '₹200' }),
        dead && txt(TWO[1], 178, 'Stopped', 19, ALERT),
        !one && s > 1.2 && s < 2.4 && dot(...move(s, 1.2, 2.3, [164, 172], [196, 172]), 8, INK),
        dead && s > 3.4 && tag(s, 3.4, 180, 290, '₹500 is gone', 20),
        one && fade(s, 8.4, 180, 284, 'Both change, or none', 19),
        one && fade(s, 9, 180, 314, 'This is called a transaction', 16),
      );
    },
    'tx',
  ],
  [
    'Do it last',
    10,
    'Sharding is a lot of work, so count first. Say a million users write 20 times a day each. That is only 230 a second. One database is enough.',
    (s) => {
      const line = (y: number, a: number, name: string, n: string, w: number, c: string) =>
        s > a &&
        J(
          `<g opacity="${ease(seg(s, a, a + 0.4))}"><text x="34" y="${y}" style="font-size:16px;font-weight:500">${name}</text><text x="326" y="${y}" text-anchor="end" style="font-size:20px;font-weight:600">${n}</text></g>`,
          bar(34, y + 14, 292, 34, 'card'),
          bar(34, y + 14, 292 * w * grow(s, a + 0.2, a + 1.2), 34, c),
        );
      return J(
        txt(180, 44, 'Writes in one second', 18),
        line(98, 0.6, 'A million users', '230', 0.115, 'mint'),
        line(184, 2.8, 'A small server can do', '2,000', 1, 'lav'),
        fade(s, 5.2, 180, 292, 'Lots of room', 20),
        fade(s, 6.6, 180, 324, 'Too full one day? First try a bigger machine.', 16),
      );
    },
    'estimate',
  ],
  [
    'Recap',
    8,
    'In an interview, first ask: is it reads or writes? Then pick the fix.',
    recap([
      ['Many reads', 'index, cache, copies'],
      ['Many writes', 'sharding'],
      ['Shard', 'holds a part of the data'],
      ['Hash', 'spreads users evenly'],
      ['Buckets', 'make growing easy'],
      ['Price', 'some work needs all shards'],
    ]),
  ],
];
export const story: Story = {
  title: 'Sharding',
  summary: 'Split the data over many machines',
  scenes: SCENES,
  more: [
    ['#shard-interview', 'Interview questions'],
    ['#hash', 'Watch consistent hashing'],
  ],
};
