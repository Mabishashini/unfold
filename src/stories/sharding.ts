import { term } from '../content/terms';
import { app, mix, rain, recap, show, tag, txt, type Point, type Scene, type Story } from '../draw';
import { ALERT, fade, grow, J, node, store, trip, wire } from './kit';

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

const SCENES: Scene[] = [
  [
    'When one database is full',
    7.5,
    'You have indexes, a cache and replicas. Still, one leader takes every write, and one disk holds everything.',
    (s) =>
      J(
        wire(A, [180, 190]),
        rain(s, 0.2, 80, 0.08, A, [180, 196], 24),
        app(s),
        store(180, 188, s, { mood: s > 1.8 ? 'stress' : 'ok', label: 'Leader' }),
        s > 3 && tag(s, 3, 180, 310, 'Too many writes', 18),
      ),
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
    8,
    `The ${term('shardkey', 'shard key')} decides where a row lives. Pick a value that most of your queries already have.`,
    (s) =>
      J(
        node(180, 60, 'Shard key: user id', { c: 'hot', w: 200 }),
        [
          ['My orders', 'has the user id', 1],
          ['My profile', 'has the user id', 1],
          ['All orders today', 'has no user id', 0],
        ].map(([a, b, ok], i) => {
          const y = 136 + i * 66,
            k = show(s, 1 + i * 1.4);
          return `<g opacity="${k}">${node(104, y, String(a), { c: ok ? 'mint' : 'peach', w: 160 })}${txt(270, y + 5, String(b), 15, ok ? '' : ALERT)}</g>`;
        }),
      ),
  ],
  [
    '',
    8.5,
    `${term('rangeshard', 'Range sharding')} keeps neighbours together, so ranges are easy. But new data may all land in one place.`,
    (s) =>
      J(
        base(s, 'By date', ['Jan', 'Feb', 'Mar'], ['sleep', 'sleep', s > 2 ? 'stress' : 'ok']),
        rain(s, 0.4, 70, 0.1, R, [X[2], Y + 6], 8),
        s > 3 && fade(s, 3, 180, 330, 'It is March, so every write goes here', 15, ALERT),
      ),
    'geo',
  ],
  [
    '',
    8,
    `${term('hashshard', 'Hash sharding')} mixes the key first, so rows spread evenly. But a range query now has to ask every shard.`,
    (s) =>
      J(
        base(s, 'hash(user id)'),
        X.map((x, i) => rain(s, 0.4 + i * 0.06, 34, 0.22, R, [x, Y + 6], 6)),
        fade(s, 2.6, 180, 330, 'Even, but neighbours are apart', 15),
      ),
  ],
  [
    'What gets harder',
    8.5,
    `One famous user can still overload one shard. That is a ${term('hotshard', 'hot shard')}. Split that user’s data, or cache it.`,
    (s) => {
      const f = s > 5;
      return J(
        base(s, 'hash(user id)', ['', 'star', ''], ['ok', s > 1.4 && !f ? 'stress' : 'ok', 'ok']),
        !f ? rain(s, 0.3, 50, 0.09, R, [X[1], Y + 6], 14) : X.map((x, i) => rain(s, 5.1 + i * 0.05, 20, 0.18, R, [x, Y + 6], 6)),
        fade(s, 5, 180, 330, 'star-1, star-2, star-3', 16),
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
    8,
    'Joins and transactions across shards are slow and tricky. So keep data that is used together on the same shard.',
    (s) =>
      J(
        [
          [96, 'Shard 1', 'Asha'],
          [264, 'Shard 2', 'Ravi'],
        ].map(([x, n, u], i) =>
          J(
            node(Number(x), 164, '', { c: 'card', w: 148, h: 210 }),
            txt(Number(x), 84, String(n), 16),
            node(Number(x), 118, String(u), { c: 'mint', w: 116, h: 40, o: show(s, 0.6 + i * 0.4) }),
            node(Number(x), 168, `${u}’s orders`, { c: 'butter', w: 126, h: 40, z: 14, o: show(s, 1.6 + i * 0.4) }),
            node(Number(x), 218, `${u}’s cart`, { c: 'lav', w: 126, h: 40, z: 14, o: show(s, 2.6 + i * 0.4) }),
          ),
        ),
        fade(s, 4.4, 180, 304, 'Everything about a user, together', 16),
      ),
  ],
  [
    '',
    9,
    `With a simple hash, adding a shard moves most of the rows. ${term('conshash', 'Consistent hashing')} moves only a few.`,
    (s) => {
      const k = grow(s, 0.8, 1.6);
      return J(
        [50, 137, 223].map((x, i) => store(mix(X[i], x, k), 70, s, { label: String(i + 1) })),
        store(mix(420, 310, k), 70, s, { label: 'New', color: 'lav' }),
        fade(s, 2.4, 100, 214, 'Simple hash', 16),
        s > 2.4 &&
          `<rect x="180" y="198" width="150" height="24" rx="10" fill="var(--card)"/><rect x="180" y="198" width="${112 * grow(s, 2.6, 3.8)}" height="24" rx="10" fill="var(--hot)"/>`,
        fade(s, 3.8, 256, 242, '75% of rows move', 14, ALERT),
        fade(s, 4.8, 100, 288, 'Consistent hash', 16),
        s > 4.8 &&
          `<rect x="180" y="272" width="150" height="24" rx="10" fill="var(--card)"/><rect x="180" y="272" width="${37 * grow(s, 5, 5.8)}" height="24" rx="10" fill="var(--mint)"/>`,
        fade(s, 5.8, 256, 316, 'About 25% move', 14),
      );
    },
  ],
  [
    '',
    8,
    'So shard late. Try the easier steps first, because once you split the data, it is very hard to go back.',
    (s) =>
      J(
        ['Better indexes', 'A cache', 'Bigger machine', 'Read replicas', 'Sharding'].map((t, i) =>
          node(70 + i * 55, 268 - i * 50, t, { c: i === 4 ? 'hot' : ['mint', 'lav', 'sky', 'butter'][i], w: 130, h: 40, z: 14, o: show(s, 0.4 + i * 1) }),
        ),
      ),
  ],
  [
    'Recap',
    10,
    'In an interview, say your shard key out loud, then check it: is it even, and do your main queries have it?',
    recap([
      ['Before sharding', 'index, cache, replicas'],
      ['Pick a key', 'your main queries have'],
      ['By range', 'new data lands together'],
      ['By hash', 'ranges ask every shard'],
      ['One star user', 'can still fill one shard'],
      ['Keep together', 'what you join together'],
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
