import { term } from '../content/terms';
import { app, go, mix, rain, recap, show, tag, txt, type Point, type Scene, type Story } from '../draw';
import { ALERT, bar, dot, fade, grow, J, left, node, range, store, trip, wire } from './kit';
import { follow, move, shape } from './shapes';

const X = [66, 180, 294],
  Y = 214,
  A: Point = [180, 90],
  R: Point = [180, 164];
const NAMES = ['Shard 1', 'Shard 2', 'Shard 3'];
const base = (s: number, router = 'Router', vals: string[] = [], moods: ('ok' | 'stress' | 'sleep')[] = []) =>
  J(
    wire(A, [180, 126]),
    X.map((x) => wire(R, [x, Y])),
    app(s),
    node(180, 144, router, { w: 150, h: 38 }),
    X.map((x, i) => store(x, Y, s, { v: vals[i], label: NAMES[i], mood: moods[i] })),
  );

/** Twelve buckets. The first number is the shard that holds one, the second its place there. Three of them later move to shard 4. */
const BUCKETS = range(12).map((i) => ({ from: [i % 3, Math.floor(i / 3)], to: i > 8 ? [3, i - 9] : [i % 3, Math.floor(i / 3)] }));

const SCENES: Scene[] = [
  [
    'When one database is full',
    12,
    'An index, a cache and replicas cut the reads that hit the leader. The writes do not shrink: one leader takes them all, and its disk keeps filling.',
    (s) => {
      const steps: [number, string][] = [
        [1.6, 'Add indexes'],
        [3.6, 'Add a cache'],
        [5.6, 'Add replicas'],
      ];
      const h = [200, 160, 80, 24].reduce((at, v, i) => (i ? mix(at, v, grow(s, steps[i - 1][0], steps[i - 1][0] + 1)) : v), 200);
      const w = 172 + 10 * grow(s, 2, 10);
      const now = steps.filter(([a]) => s > a).at(-1);
      return J(
        txt(180, 34, now ? now[1] : 'Load on the leader', 18),
        bar(64, 300 - h * grow(s, 0.1, 1), 88, h * grow(s, 0.1, 1), h > 140 ? 'alarm' : 'mint'),
        bar(208, 300 - w * grow(s, 0.1, 1), 88, w * grow(s, 0.1, 1), 'alarm'),
        `<path d="M30 160H330" stroke="#d9578f" stroke-width="2.5" stroke-dasharray="6 5"/>`,
        txt(180, 150, 'limit', 15, ALERT),
        txt(108, 324, 'Reads', 17),
        txt(252, 324, 'Writes', 17),
        s > 7.4 && tag(s, 7.4, 252, 84, 'Still too many', 16),
      );
    },
  ],
  [
    '',
    8,
    `${term('sharding', 'Sharding')} splits the rows over several databases. Each one holds a different part and takes its own writes.`,
    (s) =>
      J(
        base(s, 'Router', ['A - H', 'I - P', 'Q - Z']),
        ['Asha', 'Meena', 'Ravi'].map((n, i) => trip(s, 0.6 + i * 2, [A, R, [X[i], Y + 6]], n, 1, 0.7)),
      ),
    'unique-ids',
  ],
  [
    'Choosing who goes where',
    12,
    `The ${term('shardkey', 'shard key')} decides where a row lives. Country has few values, and most users may share one. User id has millions, so the shards stay even.`,
    (s) => {
      const byId = s > 6;
      const t = byId ? s - 6 : s;
      const to = (i: number) => (byId ? (i * 7) % 3 : i % 9 === 4 ? 1 : i % 9 === 8 ? 2 : 0);
      const all = range(18).map((i) => ({ shard: to(i), at: 0.6 + i * 0.15 }));
      const n = [0, 0, 0];
      return J(
        node(180, 38, byId ? 'Shard key: user id' : 'Shard key: country', { c: byId ? 'mint' : 'peach', w: 200, h: 44, z: 16 }),
        X.map((x) => bar(x - 46, 116, 92, 172, 'card')),
        all.map(({ shard, at }) => {
          const k = n[shard]++;
          const end: Point = [X[shard] - 27 + (k % 3) * 27, 270 - Math.floor(k / 3) * 27];
          return t > at && dot(...move(t, at, at + 0.6, [180, 62], end), 10, shard === 0 && !byId ? '#d9578f' : '#b59be8');
        }),
        X.map((x, i) => txt(x, 310, byId ? NAMES[i] : ['India', 'UK', 'Japan'][i], 15)),
        byId ? fade(s, 9.8, 180, 344, '6, 6 and 6', 18) : t > 3.8 && fade(s, 3.8, 180, 344, '14, 2 and 2', 18, ALERT),
      );
    },
  ],
  [
    '',
    8.5,
    `${term('rangeshard', 'Range sharding')} keeps neighbours together, so ranges are easy. But new data may all land in one place.`,
    (s) =>
      J(
        base(s, 'By date', ['Jan', 'Feb', 'Mar'], ['sleep', 'sleep', s > 2 ? 'stress' : 'ok']),
        rain(s, 0.4, 76, 0.1, R, [X[2], Y + 6], 8),
        s > 3 && fade(s, 3, 180, 330, 'It is March, so every write goes here', 15, ALERT),
      ),
    'geo',
  ],
  [
    '',
    11.5,
    `${term('hashshard', 'Hash sharding')} scrambles the key first. Users 101 to 103 land on different shards, so load is even. But asking for “101 to 103” now means asking all of them.`,
    (s) => {
      const H = [472, 524, 681];
      const to = H.map((h) => h % 3);
      const ask = s > 7;
      return J(
        X.map((x, i) => [node(x, 44, `user ${101 + i}`, { c: 'mint', w: 96, h: 38 }), wire([x, 64], [180 + (i - 1) * 40, 92])]).flat(),
        node(180, 112, 'hash', { c: 'lav', w: 150, h: 40, z: 17 }),
        range(3).map((i) => {
          const a = 0.6 + i * 1.9;
          const at: Point = follow(
            s,
            [a, a + 0.6, a + 1, a + 1.7],
            [
              [X[i], 64],
              [180, 104],
              [180, 160],
              [X[to[i]], 232],
            ],
          );
          return J(
            s > a && s < a + 1.7 && !(s > a + 0.55 && s < a + 1) && dot(...at, 8),
            s > a + 0.9 && s < a + 1.9 && txt(180, 158, `${H[i]} % 3 = ${to[i]}`, 16),
          );
        }),
        X.map((x, i) => {
          const u = to.indexOf(i);
          return store(x, 226, s, { v: s > 0.6 + u * 1.9 + 1.7 ? String(101 + u) : '', label: `Shard ${i}` });
        }),
        ask && X.map((x) => J(wire([180, 134], [x, 222], true))),
        ask && fade(s, 7, 180, 342, '“101 to 103” asks all three', 16, ALERT),
      );
    },
  ],
  [
    'What gets harder',
    11,
    `One famous user can still overload one shard: a ${term('hotshard', 'hot shard')}. Split that user’s key into three. Writes spread out, but a read must now add up three parts.`,
    (s) => {
      const f = s > 4.4;
      return J(
        base(s, 'hash(user id)', f ? ['star-1', 'star-2', 'star-3'] : ['', 'star', ''], ['ok', s > 1.4 && !f ? 'stress' : 'ok', 'ok']),
        !f && rain(s, 0.3, 38, 0.09, R, [X[1], Y + 6], 14),
        f && s < 8 && X.map((x, i) => rain(s, 4.5 + i * 0.05, 14, 0.18, R, [x, Y + 6], 6)).join(''),
        s > 7.9 && X.map((x, i) => go(s, 8, 9, [x, Y], R, ['+40', '+38', '+41'][i], 1)).join(''),
        s > 7.8
          ? fade(s, 9, 180, 336, 'Likes: 40 + 38 + 41 = 119', 17)
          : f
            ? fade(s, 4.6, 180, 336, 'Writes are shared', 16)
            : fade(s, 1.6, 180, 336, 'All likes for one star', 16, ALERT),
      );
    },
  ],
  [
    '',
    8.5,
    `A question without the shard key goes to every shard. This is ${term('scatter', 'scatter-gather')}, and it is as slow as the slowest one.`,
    (s) =>
      J(
        base(s),
        trip(s, 0.4, [A, R], 'top 10 ?', 0, 0.7),
        X.map((x, i) => J(trip(s, 1.3, [R, [x, Y]], '?', 0, 0.8), trip(s, 2.6 + i * 1, [[x, Y], R], 'mine', 1, 0.8))),
        s > 5.8 && trip(s, 5.8, [R, A], 'merged', 1, 0.8),
        s > 3.6 && s < 5.6 && fade(s, 3.6, 286, 330, 'Waiting for this one', 14, ALERT),
      ),
  ],
  [
    '',
    12,
    'Asha is on shard 1, Ravi on shard 2. If one fails halfway, ₹500 is gone. So keep rows that change together on one shard, where a transaction covers both.',
    (s) => {
      const one = s > 6.6;
      const taken = one ? s > 8.6 : s > 1.4;
      const dead = !one && s > 2.6;
      const ravi = one && s > 8.6;
      const card = (x: number, y: number, t: string, v: string, c: string) => node(x, y, t, { c, w: 116, h: 62, sub: v, z: 16 });
      return J(
        one
          ? J(bar(28, 66, 304, 176, 'card'), txt(180, 98, 'Shard 1', 16))
          : [96, 264].map((x, i) => J(bar(x - 76, 66, 152, 176, 'card', i && dead ? 0.35 : 1), txt(x, 98, NAMES[i], 16))),
        txt(180, 40, 'Asha sends Ravi ₹500', 18),
        card(96, 166, 'Asha', taken ? '₹500' : '₹1,000', taken ? 'hot' : 'butter'),
        !(dead && s > 2.6) && card(264, 166, 'Ravi', ravi ? '₹700' : '₹200', ravi ? 'mint' : 'butter'),
        dead && txt(264, 172, 'Down', 18, ALERT),
        !one && s > 1.5 && s < 3.4 && dot(...move(s, 1.5, 2.7, [158, 166], [204, 166]), 9, '#d9578f', s > 2.7 ? 0.5 : 1),
        one && s > 7.4 && `<rect x="30" y="122" width="300" height="88" rx="24" fill="none" stroke="#d9578f" stroke-width="3" stroke-dasharray="7 5"/>`,
        one && s > 7.4 && fade(s, 7.4, 180, 232, 'one transaction', 14),
        !one && s > 3.6 && tag(s, 3.6, 180, 288, '₹1,200 became ₹700', 18),
        one && fade(s, 9, 180, 290, 'Together: both or neither', 18),
      );
    },
    'saga',
  ],
  [
    'Growing later',
    12,
    `Never tie rows to the number of shards. Hash them into many fixed ${term('shard-bucket', 'buckets')}, and keep a map of who holds each. A new shard takes whole buckets.`,
    (s) => {
      const Q = [51, 137, 223, 309];
      const k = grow(s, 2.6, 3.4);
      return J(
        Q.map((x, i) => `<g opacity="${i === 3 ? k : 1}">${bar(x - 38, 62, 76, 196, 'card')}${txt(x, 282, `Shard ${i + 1}`, 15)}</g>`),
        txt(180, 36, s > 2.6 ? 'Four shards, same 12 buckets' : 'Three shards, 12 buckets', 17),
        BUCKETS.map(({ from, to }, i) => {
          const a = 4 + (i - 9) * 1;
          const spot = ([c, r]: number[]): Point => [Q[c], 90 + r * 46];
          const [x, y] = move(s, a, a + 0.9, spot(from), spot(to));
          return node(x, y, String(i), { c: to[0] === 3 && s > a ? 'hot' : ['mint', 'butter', 'sky'][i % 3], w: 56, h: 36, z: 16 });
        }),
        fade(s, 7.2, 180, 318, '3 of 12 moved. The rest stayed.', 17),
        fade(s, 8.8, 180, 346, 'Redis Cluster uses 16,384', 15),
      );
    },
    'hash',
  ],
  [
    '',
    13,
    'Moving a bucket while people use it: copy the rows, and send new writes to both sides. When both match, switch the map. Then delete the old copy.',
    (s) => {
      const copied = grow(s, 0.6, 5);
      const sw = s > 8;
      const del = s > 10;
      const A1: Point = [84, 176];
      const B1: Point = [276, 176];
      const writes = range(9).map((i) => 1.2 + i * 1.1);
      return J(
        node(180, 42, 'Bucket 9 lives on:', { c: 'card', w: 300, h: 52, sub: sw ? 'Shard 4' : 'Shard 1', z: 16 }),
        wire([sw ? 210 : 150, 70], [sw ? 276 : 84, 142], true),
        [A1, B1].map(([x], i) =>
          J(`<g opacity="${i === 0 && del ? 0.3 : 1}">${bar(x - 62, 148, 124, 128, i ? 'lav' : 'butter')}</g>`, txt(x, 300, i ? 'Shard 4' : 'Shard 1', 16)),
        ),
        range(12).map((i) => {
          const [dx, dy] = [(i % 4) * 28 - 42, Math.floor(i / 4) * 30];
          const there = copied * 12 > i;
          const k = Math.max(0, Math.min(1, copied * 12 - i));
          return J(!del && dot(A1[0] + dx, 182 + dy, 9, '#8d76c4'), there && dot(mix(A1[0] + dx, B1[0] + dx, k), 182 + dy, 9, '#8d76c4'));
        }),
        writes.map((a) => {
          if (s < a || s > a + 0.7) return '';
          if (a > 7.6) return dot(...move(s, a, a + 0.7, [230, 70], [276, 150]), 7, '#ec7fae');
          return J(dot(...move(s, a, a + 0.7, [150, 70], [84, 150]), 7, '#ec7fae'), dot(...move(s, a, a + 0.7, [150, 70], [276, 150]), 7, '#ec7fae'));
        }),
        s < 5.2
          ? fade(s, 0.8, 180, 340, 'Copying, new writes go to both', 16)
          : s < 8
            ? J(fade(s, 5.2, 180, 340, 'Both sides match', 17), shape('M166 212l10 11l20 -24', 'none', { line: '#3f9c75', w: 5, o: show(s, 5.6) }))
            : fade(s, 8, 180, 340, 'The map switched. Nobody waited.', 16),
      );
    },
  ],
  [
    '',
    11,
    'So do you need it? A million users writing 20 times a day is only about 230 writes a second. One good machine can take thousands. Shard late.',
    (s) => {
      const W = 300;
      const max = 5000;
      const rows: [number, string, string, number, string][] = [
        [0.5, 'Average', '230 a second', 231, 'mint'],
        [2.8, 'Busy hour, 5 times more', '1,160', 1157, 'butter'],
        [5, 'One machine, say', '5,000', 5000, 'lav'],
      ];
      return J(
        txt(180, 40, '1,000,000 × 20 ÷ 86,400 seconds', 17),
        rows.map(([a, t, n, v, c], i) => {
          const y = 96 + i * 72;
          return (
            s > a &&
            J(
              left(30, y - 8, t, 15),
              `<g opacity="${show(s, a)}"><text x="330" y="${y - 8}" text-anchor="end" style="font-size:17px;font-weight:600">${n}</text></g>`,
              bar(30, y, W, 30, 'card'),
              bar(30, y, ((W * v) / max) * grow(s, a, a + 1), 30, c),
            )
          );
        }),
        fade(s, 7.2, 180, 322, 'Plenty of room left', 18),
      );
    },
    'estimate',
  ],
  [
    'Recap',
    10,
    'In an interview, do the sum first. If you must shard, say your key out loud and check it: is it even, and do your main queries have it?',
    recap([
      ['Before sharding', 'do the sum, then cache'],
      ['Pick a key', 'many values, in most reads'],
      ['By range', 'new data lands together'],
      ['By hash', 'even, but ranges ask all'],
      ['Keep together', 'what changes together'],
      ['To grow later', 'many buckets and a map'],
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
