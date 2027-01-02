import { term } from '../../content/terms';
import { card, clamp, mix, recap, show, tag, txt, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, J, left, node, range, wire } from '../../stories/kit';
import { arc, cell, during, move, person, shape } from '../../stories/shapes';
import type { Page } from '..';

type Line = [at: number, who: 'a' | 'r', text: string, value?: string, color?: string];
/** Two transactions side by side. Time runs down. The middle shows what the database holds. */
const duel = (s: number, name: string, first: string, rows: Line[], gap = 48) => {
  const y = (i: number) => 128 + i * gap;
  return J(
    node(62, 32, 'Asha', { c: 'mint', w: 108, h: 40, z: 17 }),
    node(298, 32, 'Ravi', { c: 'peach', w: 108, h: 40, z: 17 }),
    txt(180, 38, name, 16),
    shape(`M180 76V${y(rows.length - 1) + 18}`, 'none', { line: '#cbbcec', w: 2 }),
    cell(180, 76, first, { c: 'butter', w: 76, h: 36, z: 17 }),
    rows.map(([at, who, text, value, c], i) => {
      if (s < at) return '';
      const k = grow(s, at, at + 0.5);
      const me = who === 'a';
      const x = me ? 62 : 298;
      const reads = !value;
      const [p, q]: [number, number][] = me
        ? [
            [118, y(i)],
            [value ? 141 : 172, y(i)],
          ]
        : [
            [242, y(i)],
            [value ? 219 : 188, y(i)],
          ];
      return J(
        node(mix(me ? 20 : 340, x, k), y(i), text, { c: c ?? (me ? 'mint' : 'peach'), w: 108, h: 36, z: 15, o: k }),
        k >= 1 && (reads ? wire(q, p, true) : wire(p, q, true)),
        !!value && s > at + 0.5 && cell(180, y(i), value, { c: c ?? 'butter', w: 76, h: 36, z: 17, o: show(s, at + 0.5) }),
      );
    }),
  );
};
const lock = (x: number, y: number, c: string, closed = true, z = 1) =>
  `<g transform="translate(${x} ${y}) scale(${z})"><path d="M-9 0v-9a9 9 0 0 1 18 0${closed ? 'v9' : 'v-3'}" fill="none" stroke="#8d76c4" stroke-width="4.5" stroke-linecap="round"/><rect x="-16" y="0" width="32" height="25" rx="7" fill="var(--${c})"/><circle cy="12" r="3.5" fill="#4b2340"/></g>`;
const tick = (x: number, y: number) => shape(`M${x - 9} ${y}l6 7l12 -14`, 'none', { line: '#3f9c75', w: 4 });
const cross = (x: number, y: number) => shape(`M${x - 8} ${y - 8}l16 16M${x + 8} ${y - 8}l-16 16`, 'none', { line: '#d9578f', w: 4 });

const SCENES: Scene[] = [
  [
    'Money that never was',
    11.5,
    'Ravi’s transaction writes 5,000, but is not finished. Asha’s report reads it. Then Ravi’s is cancelled. Her report used money that never existed. This is a dirty read.',
    (s) =>
      J(
        duel(
          s,
          'balance',
          '₹1,000',
          [
            [0.5, 'r', 'write 5,000', '₹5,000', 'hot'],
            [2.3, 'a', 'read: 5,000'],
            [4.3, 'r', 'roll back', '₹1,000'],
          ],
          54,
        ),
        s > 6.2 && node(180, 306, 'Her report says ₹5,000', { c: 'alarm', w: 220, h: 48, z: 17, o: show(s, 6.2) }),
        fade(s, 7.6, 180, 349, 'The real balance was always ₹1,000', 16),
      ),
    'tx',
  ],
  [
    'Two reads, two answers',
    11.5,
    'So show her only finished work. But Ravi can finish between her two reads. The same question gets two answers. This is a non-repeatable read.',
    (s) =>
      J(
        duel(
          s,
          'balance',
          '₹1,000',
          [
            [0.5, 'a', 'read: 1,000'],
            [2.2, 'r', 'write, commit', '₹400'],
            [4.2, 'a', 'read: 400'],
          ],
          54,
        ),
        s > 6 &&
          J(
            node(108, 306, '1,000', { c: 'mint', w: 90, h: 46, z: 18, o: show(s, 6) }),
            txt(180, 313, 'then', 16),
            node(252, 306, '400', { c: 'hot', w: 90, h: 46, z: 18, o: show(s, 6) }),
          ),
        fade(s, 7.4, 180, 350, 'In one transaction, one report', 16),
      ),
  ],
  [
    'A row from nowhere',
    11.5,
    `She counts orders above ₹500: two. Ravi adds a new one. She counts again: three. No old row changed, a new one appeared. This is a ${term('isolation-phantom', 'phantom')}.`,
    (s) => {
      const rows: [string, number][] = [
        ['Order 1', 800],
        ['Order 2', 300],
        ['Order 3', 950],
      ];
      const scan = s < 3 ? clamp((s - 0.5) / 1.8) : s > 5.6 ? clamp((s - 5.6) / 1.8) : 1;
      const again = s > 5.6;
      const n = again ? 4 : 3;
      const line = 66 + scan * n * 52;
      return J(
        bar(50, 20, 186, 250, 'card', 0.55),
        txt(143, 46, 'orders', 16),
        [...rows, ...(s > 3.2 ? [['Order 4', 700] as [string, number]] : [])].map(([t, v], i) => {
          const y = 86 + i * 52;
          const seen = (i < 3 || again) && line > y && v > 500;
          const x = i === 3 ? move(s, 3.2, 4.4, [262, y], [143, y])[0] : 143;
          return J(
            bar(x - 82, y - 20, 164, 40, seen ? 'mint' : i === 3 ? 'peach' : 'lav', seen || i === 3 ? 1 : 0.45),
            left(x - 70, y + 5, t, 15),
            `<text x="${x + 70}" y="${y + 5}" text-anchor="end" style="font-size:15px;font-weight:500">₹${v}</text>`,
          );
        }),
        scan > 0 && scan < 1 && shape(`M44 ${line}H242`, 'none', { line: '#d9578f', w: 3 }),
        during(s, 2.4, 99, J(txt(298, 84, 'First count', 15), txt(298, 122, '2', 32))),
        during(s, 3.2, 5.4, txt(298, 186, 'Ravi adds', 15)),
        during(s, 7.5, 99, J(txt(298, 200, 'Second count', 15), txt(298, 238, '3', 32, ALERT))),
        fade(s, 8.4, 180, 320, 'Locking the old rows would not help', 17),
      );
    },
  ],
  [
    'Four levels',
    13,
    `More safety means more waiting, so you can choose. The SQL standard has four ${term('isolation-levels', 'levels')}. PostgreSQL starts at read committed, MySQL at repeatable read.`,
    (s) => {
      const names = [
        ['Read', 'uncommitted'],
        ['Read', 'committed'],
        ['Repeatable', 'read'],
        ['Serializable', ''],
      ];
      return J(
        [
          ['dirty', 'read'],
          ['changed', 'row'],
          ['phantom', 'row'],
        ].map(([a, b], i) => J(txt(154 + i * 78, 32, a, 15), txt(154 + i * 78, 50, b, 15))),
        names.map(([a, b], r) => {
          const y = 92 + r * 64;
          return J(
            fade(s, 0.3 + r * 2, 60, b ? y - 2 : y + 5, a, 15.5),
            b ? fade(s, 0.3 + r * 2, 60, y + 17, b, 15.5) : '',
            range(3).map((i) => {
              const a = 0.6 + r * 2 + i * 0.35;
              const safe = r > i;
              return (
                s > a &&
                J(
                  cell(154 + i * 78, y, '', { c: safe ? 'mint' : 'alarm', w: 70, h: 52, o: show(s, a) * (safe ? 1 : 0.55) }),
                  s > a + 0.3 && (safe ? tick(154 + i * 78, y) : cross(154 + i * 78, y)),
                )
              );
            }),
          );
        }),
        s > 9 && `<rect x="275" y="194" width="70" height="52" rx="10" fill="none" stroke="#a83a74" stroke-width="3" opacity="${show(s, 9)}"/>`,
        fade(s, 9, 180, 344, 'PostgreSQL already stops this one here', 16, ALERT),
      );
    },
  ],
  [
    'Snapshots',
    12.5,
    `How can her reads stay the same while others write? The database keeps old versions of each row. Asha sees the ones from her first read. This is ${term('isolation-mvcc', 'MVCC')}.`,
    (s) => {
      const x = (t: number) => 30 + t * 30;
      const now = clamp((s - 0.4) / 7.2) * 10;
      const v2 = now > 4;
      return J(
        txt(180, 30, 'One row, its versions', 16),
        bar(x(0), 48, (Math.min(now, 4) - 0) * 30, 46, 'butter'),
        v2 && bar(x(4), 48, (now - 4) * 30, 46, 'peach'),
        now > 3.4 && txt(x(2), 77, '₹1,000', 18),
        now > 7.8 && txt(x(6.9), 77, '₹400', 18),
        shape(`M${x(0)} 114H${x(10)}`, 'none', { line: 'line', w: 2.5 }),
        v2 && J(dot(x(4), 114, 6, '#a83a74'), txt(x(4) - 52, 138, 'Ravi commits', 15)),
        now > 2 && J(bar(x(2), 168, (Math.min(now, 8.7) - 2) * 30, 38, 'mint'), now > 5.2 && txt(x(2) + 50, 193, 'Asha: 1,000', 15)),
        now > 6.5 && J(bar(x(6.5), 226, (Math.min(now, 9.5) - 6.5) * 30, 38, 'sky')),
        now > 8 && J(wire([x(7.4), 167], [x(2.2), 98], true), s > 6.4 && fade(s, 6.4, x(6.9), 193, 'still 1,000', 15, ALERT)),
        now > 9.5 && J(wire([x(9), 225], [x(8.5), 98], true), fade(s, 7.4, x(3.4), 251, 'first read later: 400', 15, ALERT)),
        now > 9.4 && txt(x(8), 251, 'Meena', 15),
        fade(s, 8.4, 180, 316, 'Plain reads do not block writes', 17.5),
        fade(s, 9.2, 180, 344, 'Old versions are cleaned up later', 15.5),
      );
    },
  ],
  [
    'The lost sale',
    12,
    'Two orders read the stock: 10. Both write 9. Two sold, but only one counted. This is a lost update. PostgreSQL and MySQL both allow it by default.',
    (s) =>
      J(
        duel(
          s,
          'stock',
          '10',
          [
            [0.5, 'a', 'read: 10'],
            [1.8, 'r', 'read: 10'],
            [3.4, 'a', 'write 9', '9'],
            [5, 'r', 'write 9', '9', 'alarm'],
          ],
          46,
        ),
        s > 6.6 && tag(s, 6.6, 180, 312, 'Should be 8', 19),
        fade(s, 7.8, 180, 349, 'One cure: SET stock = stock - 1', 16),
      ),
    'race-conditions',
  ],
  [
    'Lock first',
    12.5,
    `${term('isolation-pess', 'Pessimistic locking')}: expect a clash. Asha locks the row as she reads it. Ravi waits until she is done, then reads the new value.`,
    (s) => {
      const has = s < 1.4 ? '' : s < 5.2 ? 'a' : s < 9.2 ? 'r' : '';
      const stock = s < 4 ? '10' : s < 8 ? '9' : '8';
      const rx = s < 5.2 ? move(s, 2, 3, [330, 190], [300, 190]) : ([300, 190] as [number, number]);
      return J(
        card(18, 16, 324, ['SELECT stock FROM items', 'WHERE id = 7 FOR UPDATE'], show(s, 0.3)),
        person(58, 130, 'Asha', 'mint', 1),
        person(rx[0], 130, 'Ravi', 'peach', 1),
        cell(180, 178, stock, { c: 'butter', w: 92, h: 72, z: 28 }),
        lock(180, 112, has === 'a' ? 'mint' : has === 'r' ? 'peach' : 'card', !!has, 1.2),
        wire([92, 178], [130, 178], has === 'a'),
        wire([266, 178], [230, 178], has === 'r'),
        during(s, 1.6, 5, txt(58, 252, 'holds the lock', 15)),
        during(s, 5.3, 99, txt(58, 252, 'done', 15)),
        during(s, 3, 5, txt(298, 252, 'waits', 16, ALERT)),
        during(s, 5.3, 9, txt(298, 252, 'holds the lock', 15)),
        during(s, 9.4, 99, txt(298, 252, 'done', 15)),
        fade(s, 8.2, 180, 300, '10, 9, 8: correct', 19),
        fade(s, 9.6, 180, 336, 'Good when clashes are common', 16),
      );
    },
  ],
  [
    'Or check at the end',
    13,
    `${term('isolation-opt', 'Optimistic locking')}: expect no clash. Each row has a version. Save only if it is still the one you read. If not, read again and retry.`,
    (s) => {
      const [n, v] = s < 3.6 ? [10, 5] : s < 8.6 ? [9, 6] : [8, 7];
      const no = s > 5.4 && s < 7;
      return J(
        card(
          14,
          14,
          332,
          s < 7.6
            ? ['UPDATE items SET stock = 9, version = 6', 'WHERE id = 7 AND version = 5']
            : ['UPDATE items SET stock = 8, version = 7', 'WHERE id = 7 AND version = 6'],
          show(s, 0.3),
        ),
        node(180, 128, `stock ${n}`, { c: 'butter', w: 128, h: 62, sub: `version ${v}`, z: 20 }),
        node(74, 226, 'Asha', { c: 'mint', w: 116, h: 54, sub: 'read version 5', z: 16 }),
        node(286, 226, 'Ravi', { c: no ? 'alarm' : 'peach', w: 116, h: 54, sub: s < 7.6 ? 'read version 5' : 'read version 6', z: 16 }),
        wire([92, 198], [140, 162], s > 2.4 && s < 4.4),
        wire([268, 198], [220, 162], s > 4.6),
        s > 2.4 && s < 3.6 && dot(...move(s, 2.4, 3.5, [92, 198], [140, 162]), 8),
        s > 4.5 && s < 5.5 && dot(...move(s, 4.5, 5.4, [268, 198], [220, 162]), 8),
        s > 6.8 && s < 7.6 && dot(...move(s, 6.8, 7.5, [220, 162], [268, 198]), 8, '#8d76c4'),
        s > 7.8 && s < 8.6 && dot(...move(s, 7.8, 8.5, [268, 198], [220, 162]), 8),
        fade(s, 3.6, 74, 282, '1 row changed', 16),
        s < 8.6 ? during(s, 5.5, 8.4, txt(286, 282, '0 rows: retry', 16, ALERT)) : fade(s, 8.6, 286, 282, '1 row changed', 16),
        fade(s, 9.6, 180, 334, 'Good when clashes are rare', 17),
      );
    },
  ],
  [
    'Different rows, same mistake',
    13,
    `The rule: one doctor must stay on call. Both check and see two. Each signs off, in a different row. No clash, and nobody is left. This is ${term('isolation-skew', 'write skew')}.`,
    (s) => {
      const off = [s > 5, s > 6.2];
      const left2 = 2 - off.filter(Boolean).length;
      return J(
        [
          [88, 'Dr Asha', 'mint'],
          [272, 'Dr Ravi', 'peach'],
        ].map(([x, t, c], i) =>
          J(
            person(Number(x), 36, '', off[i] ? 'card' : String(c), 1.15),
            txt(Number(x), 142, String(t), 16),
            node(Number(x), 174, off[i] ? 'off' : 'on call', { c: off[i] ? 'alarm' : 'mint', w: 104, h: 38, z: 16 }),
          ),
        ),
        node(180, 92, `${left2}`, { c: left2 ? 'butter' : 'alarm', w: 56, h: 52, z: 26 }),
        txt(180, 54, 'on call', 14.5),
        during(s, 1, 99, txt(88, 226, '1. I see two', 16)),
        during(s, 2.2, 99, txt(272, 226, '1. I see two', 16)),
        during(s, 4.4, 99, txt(88, 254, '2. So I may go', 16)),
        during(s, 5.6, 99, txt(272, 254, '2. So I may go', 16)),
        s > 7.6 && tag(s, 7.6, 180, 300, 'Nobody on call', 20),
        fade(s, 9, 180, 344, 'Each saw a correct, but old, picture', 16),
      );
    },
  ],
  [
    'Serializable',
    12.5,
    `The top level, serializable, acts as if they ran one by one. That is impossible here, so the database cancels one. You must ${term('isolation-retry', 'try again')}.`,
    (s) => {
      const stop = s > 4.6;
      const again = s > 6.6;
      return J(
        node(84, 104, 'Asha', { c: 'mint', w: 112, h: 58, z: 18 }),
        node(276, 104, 'Ravi', { c: stop && !again ? 'alarm' : 'peach', w: 112, h: 58, z: 18 }),
        !again && J(arc([96, 68], [264, 68], -46, { k: grow(s, 0.5, 1.5) }), arc([264, 140], [96, 140], -46, { k: grow(s, 2.2, 3.2) })),
        during(s, 1, 6.4, txt(180, 24, 'Asha read what Ravi changed', 15.5)),
        during(s, 2.7, 6.4, txt(180, 196, 'Ravi read what Asha changed', 15.5)),
        during(s, 3.6, 6.4, txt(180, 110, 'a circle', 16, ALERT)),
        stop && !again && cross(276, 148),
        during(s, 4.8, 6.4, txt(276, 236, 'cancelled', 17, ALERT)),
        again &&
          J(
            fade(s, 6.7, 84, 160, 'off: saved', 16),
            s < 8 && dot(...move(s, 6.9, 7.9, [276, 136], [276, 214]), 8),
            node(276, 240, 'sees 1 on call', { c: 'butter', w: 136, h: 44, z: 16, o: show(s, 7.8) }),
            fade(s, 8.6, 276, 290, 'so Ravi must stay', 16),
            wire([276, 134], [276, 216]),
            fade(s, 6.7, 180, 24, 'Second try', 18),
          ),
        fade(s, 3.8, 180, 322, 'PostgreSQL: sees the circle, cancels one', 15.5),
        fade(s, 5.2, 180, 346, 'MySQL: reads lock, so they deadlock', 15.5),
      );
    },
  ],
  [
    'Recap',
    11,
    'In an interview, do not just say “use a transaction”. Name the clash, then the cure: one atomic update, a lock, a version, or serializable.',
    recap([
      ['Dirty read', 'saw unfinished work'],
      ['Phantom', 'new rows join the answer'],
      ['Lost update', 'lock, version or one update'],
      ['Write skew', 'lock all you read'],
      ['Many clashes', 'lock first, and be quick'],
      ['Few clashes', 'check the version, retry'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Isolation and locks',
    summary: 'Two people change the same row',
    scenes: SCENES,
    more: [
      ['#tickets', 'Ticket booking'],
      ['#deadlock', 'Deadlock'],
    ],
  },
  words: {
    'isolation-phantom': [
      'Phantom',
      'A row that appears in, or disappears from, a search when you repeat it. To stop it, the database must protect a range, not only the rows that exist.',
    ],
    'isolation-levels': [
      'Isolation level',
      'You can set it for each transaction. The names hide differences. PostgreSQL: read uncommitted behaves like read committed, and repeatable read also stops phantoms. MySQL’s InnoDB at repeatable read: plain reads use one snapshot, so a repeat gives the same rows. But UPDATE and SELECT ... FOR UPDATE work on the newest rows. When they search a range, they also lock the gaps in it, so no new row gets in.',
    ],
    'isolation-mvcc': [
      'MVCC',
      'Multi-version concurrency control. PostgreSQL, Oracle and MySQL’s InnoDB work this way. At repeatable read, the snapshot is taken at the first query, not at BEGIN, and kept. At read committed, every statement gets a new one. A very long transaction keeps old versions alive, and the table can grow.',
    ],
    'isolation-pess': [
      'Pessimistic locking',
      'Lock before you change. In PostgreSQL, Ravi gets the new value at read committed. At repeatable read, waiting ends in an error and a retry. Keep the transaction short, and always lock rows in the same order, or two people may wait for each other for ever.',
      'deadlock',
    ],
    'isolation-opt': [
      'Optimistic locking',
      'No lock is held while the user thinks, so it suits web forms that stay open for minutes. With many clashes, people retry again and again.',
    ],
    'isolation-skew': [
      'Write skew',
      'Two transactions read the same data, then change different rows, and together they break a rule. Repeatable read allows it, in PostgreSQL and in MySQL. Locking both rows while reading stops it.',
    ],
    'isolation-retry': ['Try again', 'Repeat the whole transaction, including the reads. Wait a short random time first, and stop after a few tries.', 'idem'],
  },
  questions: [
    [
      'Would repeatable read prevent the lost update?',
      [
        'It depends on the database, so say which one.',
        'PostgreSQL stops the second writer with an error (“could not serialize access”), and you retry. At read committed, its default, it does not.',
        'MySQL’s InnoDB does not notice it if you read with a plain SELECT and then write a number from your code.',
        'Safe everywhere: one atomic update, SELECT ... FOR UPDATE, or a version check.',
      ],
    ],
    [
      'Why not run everything as serializable?',
      [
        'For many systems it is fine, and much simpler to think about. Measure first.',
        'It costs more: some databases lock what you read, others cancel more transactions.',
        'Every transaction needs code that retries.',
        'It covers only the database. It does not undo an email or a call to another service.',
      ],
    ],
    [
      'How does a database make transactions serializable?',
      [
        'Run them really one at a time. Possible if each is very short.',
        'Two-phase locking: lock everything you read or write, including ranges, until the end.',
        'Serializable snapshot isolation: let them run, watch who read what the other changed, and cancel one if it could go wrong. PostgreSQL does this.',
      ],
    ],
    [
      'You must book a room so that no two bookings overlap. Is a lock on rows enough?',
      [
        'No. The booking that would overlap does not exist yet, so there is no row to lock.',
        'Lock the row of the room itself, then check and insert.',
        'Or use serializable and retry.',
        'PostgreSQL also has exclusion constraints, which refuse overlapping times.',
      ],
    ],
  ],
};
