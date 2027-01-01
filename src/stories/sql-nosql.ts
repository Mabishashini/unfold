import { term } from '../content/terms';
import { card, rain, recap, show, tag, txt, type Scene, type Story } from '../draw';
import { ALERT, bar, fade, grow, J, left, node, range, store, wire } from './kit';

const cell = (x: number, y: number, w: number, t: string, c = 'card', o = 1) =>
  `<g opacity="${o}"><rect x="${x}" y="${y}" width="${w}" height="28" rx="8" fill="var(--${c})"/>${left(x + 9, y + 19, t, 14)}</g>`;
/** A small table: header first, then rows. `hot` marks the matching rows. */
const table = (x: number, y: number, widths: number[], rows: string[][], hot: number[] = [], o = 1) =>
  rows
    .map((r, i) =>
      r
        .map((t, j) =>
          cell(
            x + widths.slice(0, j).reduce((a, w) => a + w + 4, 0),
            y + i * 32,
            widths[j],
            t,
            i === 0 && rows.length > 1 ? 'lav' : hot.includes(i) ? 'hot' : 'card',
            o,
          ),
        )
        .join(''),
    )
    .join('');

const SCENES: Scene[] = [
  [
    'SQL: tables with rules',
    7.5,
    `SQL databases keep data in tables. The ${term('schema', 'schema')} says which columns exist, and every row must follow it.`,
    (s) =>
      J(
        txt(180, 40, 'users', 18),
        table(
          44,
          56,
          [50, 100, 110],
          [
            ['id', 'name', 'city'],
            ['1', 'Asha', 'Chennai'],
            ['2', 'Ravi', 'Delhi'],
          ],
        ),
        s > 2.4 && table(44, 152, [50, 100, 110], [['3', 'Meena', 'Pune']], [], show(s, 2.4)),
        s > 4 && cell(44, 220, 268, '4,  no name', 'peach', show(s, 4)),
        fade(s, 4.8, 180, 280, 'Refused: name is required', 16, ALERT),
      ),
  ],
  [
    '',
    8.5,
    `Each fact is stored once. When you need two things together, you ${term('join', 'join')} the tables.`,
    (s) =>
      J(
        txt(88, 34, 'users', 16),
        table(
          24,
          46,
          [36, 88],
          [
            ['id', 'name'],
            ['1', 'Asha'],
            ['2', 'Ravi'],
          ],
          s > 2 ? [1] : [],
        ),
        txt(262, 34, 'orders', 16),
        table(
          190,
          46,
          [64, 80],
          [
            ['user', 'item'],
            ['1', 'Tea'],
            ['2', 'Pen'],
            ['1', 'Cup'],
          ],
          s > 2 ? [1, 3] : [],
        ),
        s > 3.4 && txt(180, 208, 'Joined on the user id', 16),
        s > 3.6 &&
          table(
            80,
            222,
            [96, 96],
            [
              ['name', 'item'],
              ['Asha', 'Tea'],
              ['Asha', 'Cup'],
            ],
            [1, 2],
            show(s, 3.6),
          ),
      ),
  ],
  [
    '',
    7.5,
    `They also give strong promises. A ${term('transaction', 'transaction')} makes several changes together, or none at all.`,
    (s) =>
      J(
        node(180, 164, '', { c: 'card', w: 280, h: 170 }),
        txt(180, 106, 'One transaction', 17),
        node(180, 144, 'Asha  - ₹500', { c: s > 1.4 ? 'hot' : 'butter', w: 200, h: 42 }),
        node(180, 196, 'Ravi  + ₹500', { c: s > 2.6 ? 'hot' : 'butter', w: 200, h: 42 }),
        s > 4 && tag(s, 4, 180, 288, 'Both happened', 18),
      ),
    'tx',
  ],
  [
    'NoSQL: four families',
    7,
    `NoSQL means many different things. The simplest is ${term('kv', 'key-value')}: give a key, get a value back, very fast.`,
    (s) =>
      J(
        ['cart:7', 'user:1', 'otp:99'].map((k, i) =>
          J(
            node(86, 70 + i * 76, k, { w: 110, c: s > 1.5 && i === 1 ? 'hot' : 'lav' }),
            wire([144, 70 + i * 76], [206, 70 + i * 76], s > 2 && i === 1),
            node(268, 70 + i * 76, ['3 items', 'Asha', '4821'][i], { w: 116, c: s > 2.4 && i === 1 ? 'hot' : 'card' }),
          ),
        ),
        fade(s, 3.4, 180, 304, 'Redis, DynamoDB', 16),
      ),
    'hash-tables',
  ],
  [
    '',
    7.5,
    `${term('docdb', 'Document')} databases store a whole thing together, like a file. Each one may have different fields.`,
    (s) =>
      J(
        card(22, 50, 152, ['name: Tea cup', 'price: 199', 'colour: pink'], show(s, 0.4), 'mint'),
        card(186, 50, 152, ['name: T-shirt', 'price: 499', 'sizes: S, M, L', 'cloth: cotton'], show(s, 1.4), 'butter'),
        fade(s, 2.8, 180, 206, 'Both fit in one collection', 17),
        fade(s, 4, 180, 300, 'MongoDB, Firestore', 16),
      ),
  ],
  [
    '',
    8,
    `${term('widecol', 'Wide-column')} databases spread rows over many machines by key. They are built for huge numbers of writes.`,
    (s) =>
      J(
        [66, 180, 294].map((x, i) => J(rain(s, 0.2 + i * 0.05, 60, 0.11, [180, 30], [x, 128], 14), store(x, 126, s, { label: `Machine ${i + 1}` }))),
        fade(s, 2.4, 180, 264, 'Messages, sensor data, logs', 17),
        fade(s, 4, 180, 300, 'Cassandra, ScyllaDB', 16),
      ),
  ],
  [
    '',
    7.5,
    `${term('graphdb', 'Graph')} databases store connections. Great for questions like friends of friends.`,
    (s) => {
      const p: [number, number, string][] = [
        [180, 64, 'Asha'],
        [90, 150, 'Ravi'],
        [270, 150, 'Meena'],
        [54, 244, 'Divya'],
        [180, 244, 'Bala'],
        [306, 244, 'Nila'],
      ];
      const e = [
        [0, 1],
        [0, 2],
        [1, 3],
        [1, 4],
        [2, 4],
        [2, 5],
      ];
      return J(
        e.map(([a, b], i) => wire([p[a][0], p[a][1]], [p[b][0], p[b][1]], s > (i < 2 ? 1.4 : 3))),
        p.map(([x, y, n], i) => node(x, y, n, { w: 78, h: 42, c: i === 0 ? 'mint' : i < 3 && s > 1.6 ? 'butter' : i >= 3 && s > 3.2 ? 'hot' : 'card' })),
        fade(s, 4, 180, 306, 'Neo4j', 16),
      );
    },
    'graphs',
  ],
  [
    'How to choose',
    9,
    `In NoSQL, you often start from the question. Store the answer ready-made, even if that ${term('denorm', 'repeats data')}.`,
    (s) =>
      J(
        node(180, 50, 'Show my orders', { c: 'mint', w: 190 }),
        card(76, 100, 208, ['user: Asha', 'orders:', '  Tea, ₹199', '  Cup, ₹99'], show(s, 1), 'butter'),
        fade(s, 2.4, 180, 232, 'One read, no join', 17),
        fade(s, 4.6, 180, 280, 'But if the name changes,', 16, ALERT),
        fade(s, 5, 180, 304, 'every copy must change too', 16, ALERT),
      ),
  ],
  [
    '',
    8.5,
    'SQL usually grows with a bigger machine, then replicas. Many NoSQL databases split the data from the start.',
    (s) =>
      J(
        txt(92, 40, 'SQL', 18),
        txt(268, 40, 'NoSQL', 18),
        range(3).map((i) => bar(92 - (30 + i * 12), 220 - (i + 1) * 40 * grow(s, 0.4 + i, 1.2 + i), 60 + i * 24, 34, 'lav', show(s, 0.4 + i))),
        fade(s, 3, 92, 250, 'Scale up first', 15),
        range(6).map((i) => node(226 + (i % 3) * 42, 126 + Math.floor(i / 3) * 52, '', { c: 'butter', w: 34, h: 40, o: show(s, 3.4 + i * 0.35) })),
        fade(s, 5.6, 268, 250, 'Add machines', 15),
      ),
  ],
  [
    '',
    8.5,
    'Not sure? Start with SQL. It handles far more than people think. Change when you can name the reason.',
    (s) =>
      J(
        [
          ['Money, orders, relations', 'SQL', 'lav'],
          ['Very fast lookups by key', 'Key-value', 'mint'],
          ['Fields that differ a lot', 'Document', 'butter'],
          ['Endless writes, simple reads', 'Wide-column', 'peach'],
        ].map(([a, b, c], i) => {
          const y = 54 + i * 70,
            k = show(s, 0.4 + i * 1.2);
          return `<g opacity="${k}">${left(24, y + 5, a, 14)}${node(290, y, b, { c, w: 108, h: 42, z: 14 })}</g>`;
        }),
      ),
  ],
  [
    'Recap',
    10,
    'In an interview, describe the data and the questions you will ask of it. Then the choice explains itself.',
    recap([
      ['Not sure?', 'start with SQL'],
      ['Start from', 'the questions you ask'],
      ['Copies of data', 'quick reads, harder edits'],
      ['Huge writes', 'wide-column, by key'],
      ['Links matter', 'graph'],
      ['To switch', 'name the exact reason'],
    ]),
  ],
];

export const story: Story = {
  title: 'SQL and NoSQL',
  summary: 'Pick by how you read and write',
  scenes: SCENES,
  more: [
    ['#sql-interview', 'Interview questions'],
    ['#index', 'Watch database indexes'],
  ],
};
