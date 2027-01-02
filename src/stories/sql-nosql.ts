import { term } from '../content/terms';
import { mix, recap, show, tag, txt, type Scene, type Story } from '../draw';
import { ALERT, bar, dot, fade, grow, J, left, node, wire } from './kit';
import { follow, move } from './shapes';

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

/** One number in a log, in memory or in a file. */
const cellAt = (x: number, y: number, v: number, c: string) => node(x, y, String(v), { c, w: 40, h: 36, z: 17 });

const SCENES: Scene[] = [
  [
    'Why not a plain file?',
    8.5,
    'A small shop writes its orders in a text file. One name is misspelled, one price is missing, and nothing stops it. We need rules.',
    (s) =>
      J(
        bar(40, 40, 280, 214, 'card'),
        [
          ['Asha, tea, 99', false],
          ['Asah, pen, 40', true],
          ['Ravi, cup,', true],
          ['Ravi, tea, 99', false],
        ].map(([t, bad], i) =>
          J(
            bad && s > 3 + i * 0.7 && bar(54, 58 + i * 46, 252, 36, 'alarm'),
            `<g opacity="${show(s, 0.3 + i * 0.5)}">${left(70, 82 + i * 46, String(t), 18)}</g>`,
          ),
        ),
        fade(s, 5.6, 180, 296, 'Is Asah the same as Asha?', 17, ALERT),
        fade(s, 6.3, 180, 326, 'What did the cup cost?', 17, ALERT),
      ),
  ],
  [
    'SQL: tables with rules',
    7.5,
    `So use a database with rules. An SQL database keeps data in tables. The ${term('schema', 'schema')} says which columns there are, and every row must follow it.`,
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
    `Write each fact only once. Asha’s name is in users, her orders are in orders. To see both together, you ${term('join', 'join')} the tables.`,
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
    10.5,
    `Some changes belong together. ₹500 leaves Asha, then the machine dies. With a ${term('transaction', 'transaction')}, that half is undone: all changes happen, or none.`,
    (s) => {
      const taken = s > 1.8 && s < 6;
      const crash = s > 3.4 && s < 5.6;
      return J(
        `<g opacity="${crash ? 0.35 : 1}">`,
        bar(24, 44, 312, 210, 'card'),
        txt(180, 78, 'Transfer ₹500', 18),
        node(102, 150, 'Asha', { c: taken ? 'hot' : 'butter', w: 128, h: 82, z: 17, sub: taken ? '₹500' : '₹1,000' }),
        node(258, 150, 'Ravi', { c: 'butter', w: 128, h: 82, z: 17, sub: '₹200' }),
        s > 0.5 && s < 1.9 && fade(s, 0.5, 102, 224, '- ₹500', 18, ALERT),
        s > 2 && s < 3.4 && fade(s, 2, 258, 224, '+ ₹500', 18),
        '</g>',
        crash && tag(s, 3.4, 180, 150, 'Power off', 20),
        s > 6 && fade(s, 6, 102, 224, 'put back', 16),
        s > 6.6 && tag(s, 6.6, 180, 304, 'No money lost', 19),
      );
    },
    'tx',
  ],
  [
    'NoSQL: four other ways',
    7,
    `Not every app needs tables. A cart only asks: give me cart 7. A ${term('kv', 'key-value')} store does just that: give a key, get a value. Very fast.`,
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
    11,
    `Products differ. A shirt has a size, a book has pages. In one table, many cells stay empty. A ${term('docdb', 'document')} database keeps each item whole, with its own fields.`,
    (s) => {
      const heads = ['name', 'price', 'colour', 'size', 'pages'];
      const rows = [
        ['Cup', '199', 'pink', '', ''],
        ['Shirt', '499', '', 'M, L', ''],
        ['Book', '350', '', '', '240'],
      ];
      const colours = ['mint', 'butter', 'peach'];
      const k = grow(s, 4.4, 5.8);
      return J(
        txt(180, 34, k < 0.5 ? 'One table for all' : 'One document for each', 17),
        heads.map((h, c) => `<g opacity="${1 - k}">${node(40 + c * 70, 72, h, { c: 'lav', w: 66, h: 32, z: 14 })}</g>`),
        rows.map((_, d) => `<g opacity="${k}">${bar(18 + d * 110, 84, 104, 152, colours[d])}</g>`),
        rows
          .map((row, d) => {
            let n = 0;
            return row.map((v, c) => {
              const [x, y] = [40 + c * 70, 112 + d * 40];
              if (!v)
                return `<g opacity="${(1 - k) * show(s, 0.4 + d * 0.6)}"><rect x="${x - 33}" y="${y - 17}" width="66" height="34" rx="10" fill="none" stroke="#d9578f" stroke-width="1.6" stroke-dasharray="4 4"/></g>`;
              const q = [70 + d * 110, 116 + n++ * 44];
              return node(mix(x, q[0], k), mix(y, q[1], k), v, { c: 'card', w: mix(66, 88, k), h: 34, o: show(s, 0.4 + d * 0.6) });
            });
          })
          .flat(),
        s > 2.2 && s < 4.4 && fade(s, 2.2, 180, 260, '6 of 15 cells are empty', 17, ALERT),
        fade(s, 6, 180, 274, 'Read one, and you have all of it', 17),
        fade(s, 7.4, 180, 312, 'MongoDB, Firestore', 16),
      );
    },
  ],
  [
    '',
    11,
    `Chats get endless new messages. A ${term('widecol', 'wide-column')} database gives each chat to one machine, sorted by time. So the latest messages sit side by side.`,
    (s) => {
      const X = [66, 180, 294];
      // Chat, its message times in the order they arrive.
      const list: [number, number][] = [
        [0, 2],
        [1, 1],
        [2, 3],
        [0, 1],
        [2, 1],
        [1, 3],
        [0, 3],
        [1, 2],
        [2, 2],
      ];
      return J(
        X.map((x, i) => J(bar(x - 52, 118, 104, 158, 'card'), txt(x, 262, `Chat ${i + 1}`, 16), txt(x, 300, `Machine ${i + 1}`, 14))),
        list.map(([c, n], i) => {
          const a = 0.3 + i * 0.75;
          if (s < a) return '';
          const before = list.slice(0, i + 1).filter(([d, m]) => d === c && m < n).length;
          const late = list.filter(([d, m], j) => d === c && m < n && j > i && s > 0.3 + j * 0.75 + 0.5).length;
          const [x, y] = move(s, a, a + 0.7, [180, 50], [X[c], 146 + (before + late) * 38]);
          return node(x, y, `10:0${n}`, { c: ['mint', 'butter', 'peach'][c], w: 84, h: 30 });
        }),
        txt(180, 28, 'New messages', 15),
        fade(s, 7.8, 180, 342, 'Cassandra, ScyllaDB', 16),
      );
    },
    'shard',
  ],
  [
    '',
    13,
    `Why are writes so quick? Each goes to a log and into memory. Done. When memory is full, it is saved as one sorted file. An ${term('sql-lsm', 'LSM tree')}.`,
    (s) => {
      const list = [7, 2, 9, 4];
      const at = (i: number) => 0.5 + i * 1.2;
      const flush = s > 6.2;
      const k = grow(s, 6.2, 7.4);
      const inMem = list.filter((_, i) => s > at(i) + 0.6);
      const sorted = [...inMem].sort((a, b) => a - b);
      return J(
        txt(180, 34, 'Writes', 16),
        bar(112, 84, 224, 66, 'lav'),
        txt(224, 174, s > 5 && s < 7.4 ? 'Memory is full' : 'Memory, kept sorted', 15),
        bar(14, 84, 84, 66, 'card'),
        txt(56, 174, 'Log, on disk', 14),
        `<path d="M14 190H346" stroke="var(--line)" stroke-width="2" stroke-dasharray="5 5"/>`,
        txt(40, 212, 'Disk', 15),
        list.map((v, i) => s > at(i) && s < at(i) + 0.6 && cellAt(...move(s, at(i), at(i) + 0.6, [180, 50], [150 + i * 48, 117]), v, 'hot')),
        inMem.length > 0 && inMem.map((v, i) => txt(28 + i * 18, 123, String(v), 16)),
        sorted.map((v, i) => cellAt(150 + i * 48, flush ? 117 + 140 * k : 117, v, 'butter')),
        s > 7.4 &&
          J(
            fade(s, 7.4, 66, 262, 'File 2', 15),
            [1, 3, 5, 8].map((v, i) => cellAt(150 + i * 48, 304, v, 'card')),
            txt(66, 309, 'File 1', 15),
          ),
        s < 7.4 &&
          J(
            [1, 3, 5, 8].map((v, i) => cellAt(150 + i * 48, 304, v, 'card')),
            txt(66, 309, 'File 1', 15),
          ),
        fade(s, 9, 180, 348, 'The price: a read may check several files', 15),
      );
    },
  ],
  [
    '',
    7.5,
    `And friends of friends? In tables, that is join after join. A ${term('graphdb', 'graph')} database stores the connections themselves, and just follows them.`,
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
    11,
    `NoSQL often stores the answer ready-made, so names are ${term('denorm', 'repeated')}. One read, no join. But if Asha changes her name, every copy must change.`,
    (s) => {
      const items = ['Tea, ₹199', 'Cup, ₹99', 'Pen, ₹40', 'Bag, ₹799'];
      const late = s > 4.4;
      return J(
        txt(180, 30, late ? 'New name: Asha K' : 'Read one order: all in one place', 17),
        items.map((t, i) => {
          const x = i % 2 ? 268 : 92;
          const y = i < 2 ? 102 : 222;
          const changed = s > 5.2 + i * 0.9 && i < 3;
          return J(
            `<g class="box"><rect x="${x - 78}" y="${y - 46}" width="156" height="92" rx="18" fill="var(--card)"${!late && i === 1 && s > 1 ? ' stroke="#d9578f" stroke-width="3.5"' : ''}/></g>`,
            bar(x - 64, y - 34, 128, 32, changed ? 'mint' : i === 3 && s > 8.4 ? 'alarm' : 'butter'),
            txt(x, y - 13, changed ? 'Asha K' : 'Asha', 16),
            txt(x, y + 27, t, 16),
          );
        }),
        late ? fade(s, 8.4, 180, 312, 'Miss one, and the data disagrees', 17, ALERT) : fade(s, 1.6, 180, 312, 'No join needed', 17),
      );
    },
  ],
  [
    '',
    12,
    'These orders are stored by user, so “Asha’s orders” is one lookup. “All orders above ₹500” has no key, so it must read everything.',
    (s) => {
      const users = ['Asha', 'Ravi', 'Meena', 'Divya', 'Bala'];
      const price = [199, 99, 799, 40, 650, 320, 90, 510, 75, 260, 999, 120, 480, 60, 530];
      const scan = Math.floor(Math.max(0, s - 4.8) / 0.28);
      const second = s > 4.4;
      const read = second ? Math.min(15, scan) : s > 1.4 ? 3 : 0;
      return J(
        txt(180, 30, second ? 'All orders above ₹500 ?' : 'Asha’s orders ?', 18),
        users.map((u, r) =>
          J(
            node(56, 76 + r * 46, u, { c: !second && r === 0 && s > 0.8 ? 'hot' : 'lav', w: 80, h: 36 }),
            [0, 1, 2].map((c) => {
              const i = r * 3 + c;
              const seen = second ? i < scan : r === 0 && s > 1.4;
              return node(142 + c * 84, 76 + r * 46, `₹${price[i]}`, {
                c: seen ? (second && price[i] <= 500 ? 'card' : 'mint') : 'card',
                w: 74,
                h: 36,
                o: seen || (!second && s < 1.4) ? 1 : 0.5,
              });
            }),
          ),
        ),
        txt(180, 312, `Rows read: ${read}`, 19, second && read > 3 ? ALERT : ''),
        fade(s, 9.4, 180, 342, 'List your questions before you choose', 16),
      );
    },
  ],
  [
    '',
    11.5,
    'Splitting SQL over machines is hard. On one machine, a join is quick. Over two, each match crosses the network. So many NoSQL databases skip joins.',
    (s) => {
      const apart = s > 4.4;
      const k = grow(s, 4.4, 5.2);
      const ax = mix(110, 84, k);
      const bx = mix(250, 276, k);
      const rows: [string, string][] = [
        ['1  Asha', '1  Tea'],
        ['2  Ravi', '2  Pen'],
        ['3  Meena', '3  Cup'],
      ];
      const Y = [130, 176, 222];
      const done = (i: number) => (apart ? s > 5.8 + i * 1.3 + 1.2 : s > 1 + i * 0.6);
      return J(
        apart ? J(bar(18, 64, 132, 200, 'lav'), bar(210, 64, 132, 200, 'lav')) : bar(18, 64, 324, 200, 'lav'),
        txt(ax, 94, 'users', 16),
        txt(bx, 94, 'orders', 16),
        rows.map(([a, b], i) =>
          J(
            done(i) && `<path d="M${ax + 52} ${Y[i]}H${bx - 52}" stroke="#d9578f" stroke-width="2.5"${apart ? ' stroke-dasharray="5 4"' : ''}/>`,
            node(ax, Y[i], a, { c: done(i) ? 'hot' : 'card', w: 104, h: 36 }),
            node(bx, Y[i], b, { c: done(i) ? 'hot' : 'card', w: 104, h: 36 }),
            apart &&
              s > 5.8 + i * 1.3 &&
              s < 7 + i * 1.3 &&
              dot(
                ...follow(
                  s - 5.8 - i * 1.3,
                  [0, 0.6, 1.2],
                  [
                    [ax + 52, Y[i]],
                    [bx - 52, Y[i]],
                    [ax + 52, Y[i]],
                  ],
                ),
                8,
                '#d9578f',
              ),
          ),
        ),
        txt(180, 40, apart ? 'Two machines' : 'One machine', 18),
        apart ? fade(s, 7, 180, 304, 'A network trip for each match', 17, ALERT) : fade(s, 1, 180, 304, 'Found in the same memory', 17),
      );
    },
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
      ['New questions?', 'SQL joins, NoSQL scans'],
      ['Copies of data', 'quick reads, harder edits'],
      ['Huge writes', 'wide-column: append, sort'],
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
