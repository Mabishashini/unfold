import { term } from '../content/terms';
import { card, clamp, ease, go, mix, pill, recap, seg, show, tag, txt, type Point, type Scene, type Story } from '../draw';
import { ALERT, dot, fade, grow, J, range } from './kit';
import { arc, cell as square, during, move } from './shapes';

const PINK = '#ec7fae';
const text = (x: number, y: number, t: string, size = 14, more = '') => `<text x="${x}" y="${y}" style="font-size:${size}px;${more}">${t}</text>`;
const cell = (x: number, y: number, w: number, t: string, fill = 'var(--card)', o = 1) =>
  `<g opacity="${o}"><rect x="${x}" y="${y}" width="${w}" height="26" rx="8" fill="${fill}"/>${text(x + 10, y + 18, t, 14)}</g>`;

/** The table, in the order the rows were added. */
const TABLE = ['ravi@', 'meena@', 'zara@', 'divya@', 'karthik@', 'bala@', 'asha@', 'nila@'];
const SORTED = [...TABLE].sort();

// ---------- the tree ----------
type Node = { x: number; y: number; keys: number[] };
const ROOT: Node = { x: 180, y: 50, keys: [30, 60] };
const MIDDLE: Node[] = [
  { x: 66, y: 140, keys: [10, 20] },
  { x: 180, y: 140, keys: [40, 50] },
  { x: 294, y: 140, keys: [70, 80] },
];
const LEAVES = [30, 34, 38, 40, 42, 46, 50, 53, 57];
const leafX = (i: number) => 28 + i * 38;
const node = (n: Node, on: boolean) =>
  `<rect x="${n.x - 42}" y="${n.y}" width="84" height="34" rx="12" fill="var(--${on ? 'hot' : 'lav'})"/>` +
  n.keys.map((k, i) => txt(n.x - 20 + i * 40, n.y + 23, String(k), 15)).join('');
const branch = (a: Point, b: Point, on: boolean) => `<path d="M${a}L${b}" stroke="${on ? PINK : 'var(--line)'}" stroke-width="${on ? 3 : 1.4}"/>`;
const leaf = (k: number, i: number, on: boolean) =>
  `<rect x="${leafX(i) - 16}" y="240" width="32" height="30" rx="9" fill="var(--${on ? 'hot' : 'butter'})"/>${txt(leafX(i), 260, String(k), 13)}`;
/** `step` is how far down the search has gone: 0 nothing, 1 root, 2 middle, 3 leaf. */
const tree = (step: number, leaves: (k: number) => boolean) =>
  MIDDLE.map((m, i) => branch([ROOT.x, 84], [m.x, m.y], i === 1 && step >= 2)).join('') +
  LEAVES.map((k, i) => branch([180, 174], [leafX(i), 240], k === 42 && step >= 3)).join('') +
  node(ROOT, step >= 1) +
  MIDDLE.map((m, i) => node(m, i === 1 && step >= 2)).join('') +
  LEAVES.map((k, i) => leaf(k, i, leaves(k))).join('');

const SCENES: Scene[] = [
  [
    'Why queries get slow',
    7.5,
    `Find one user by email. The simplest way: look at every row. This is a ${term('scan', 'full table scan')}. With 10 million rows, it takes seconds.`,
    (s) => {
      const at = Math.min(6, Math.floor(Math.max(0, s - 0.8) / 0.6));
      return (
        txt(180, 34, 'Find asha@', 18) +
        TABLE.map((t, i) => cell(90, 52 + i * 33, 180, t, s > 0.8 && i === at ? 'var(--hot)' : 'var(--card)', s > 0.8 && i < at ? 0.45 : 1)).join('') +
        (s > 4.6 ? tag(s, 4.6, 180, 338, '7 rows read to find 1', 15) : '')
      );
    },
  ],
  [
    'How an index works',
    8,
    `A book has an ${term('index', 'index')} at the back: sorted words with page numbers. A database index is the same: one column, sorted, and each entry points to its row.`,
    (s) => {
      const k = show(s, 0.4);
      return (
        txt(88, 34, 'Index', 16) +
        txt(272, 34, 'Table', 16) +
        SORTED.map((t, i) => {
          const j = TABLE.indexOf(t),
            on = s > 3.5 && t === 'asha@';
          return `<path d="M142 ${61 + i * 35}L218 ${61 + j * 35}" stroke="${on ? PINK : 'var(--line)'}" stroke-width="${on ? 3 : 1.4}" opacity="${show(s, 1 + i * 0.2)}"/>`;
        }).join('') +
        SORTED.map((t, i) => cell(34, 48 + i * 35, 108, t, s > 3 && t === 'asha@' ? 'var(--hot)' : 'var(--lav)', k)).join('') +
        TABLE.map((t, i) => cell(218, 48 + i * 35, 108, t, s > 4 && t === 'asha@' ? 'var(--hot)' : 'var(--card)')).join('')
      );
    },
  ],
  [
    '',
    8.5,
    `How to search a sorted list fast? As a tree. Most indexes are ${term('btree', 'B-trees')}. To find 42, start at the top and follow one branch at each level.`,
    (s) => {
      const step = s < 1 ? 0 : s < 2.6 ? 1 : s < 4.2 ? 2 : 3;
      return (
        tree(step, (k) => k === 42 && step >= 3) +
        pill(180, 24, 'Find 42') +
        (step > 0 ? txt(180, 312, ['', '42 is between 30 and 60', '42 is between 40 and 50', 'Found, with a link to its row'][step], 16) : '')
      );
    },
    'trees',
  ],
  [
    '',
    11.5,
    `Each level means reading one ${term('indexes-page', 'page')}. Say a page holds 200 keys. Then each level reaches 200 times more rows, and four levels cover 1.6 billion.`,
    (s) =>
      J(
        txt(284, 32, 'Rows it can reach', 15),
        (
          [
            ['200', 44],
            ['40,000', 92],
            ['8 million', 150],
            ['1.6 billion', 204],
          ] as [string, number][]
        ).map(([rows, w], i) => {
          const a = 0.3 + i * 1.8;
          const y = 74 + i * 66;
          if (s < a) return '';
          const k = grow(s, a, a + 0.9);
          const n = [1, 3, 6, 9][i];
          const up = i ? [44, 92, 150][i - 1] : 0;
          return J(
            i > 0 &&
              `<path d="M${118 - up / 2} ${y - 46}L${118 - w / 2} ${y - 20}M${118 + up / 2} ${y - 46}L${118 + w / 2} ${y - 20}" stroke="var(--line)" stroke-width="1.6" opacity="${k}"/>`,
            range(n).map((j) => {
              const g = w / n;
              return `<rect x="${118 - (w / 2) * k + j * g * k + 1}" y="${y - 20}" width="${Math.max(1, g * k - 2)}" height="40" rx="5" fill="var(--${i === 0 ? 'hot' : 'lav'})"/>`;
            }),
            fade(s, a + 0.7, 290, y + 6, rows, 19),
          );
        }),
        fade(s, 7.6, 180, 334, 'So 10 million rows need 4 steps', 17, ALERT),
      ),
    'memory-disk',
  ],
  [
    '',
    7.5,
    'Because entries are sorted, an index also helps with ranges and ORDER BY. Find the start, then walk along.',
    (s) => {
      const end = 40 + Math.max(0, s - 2) * 5;
      return (
        tree(s > 1 ? 2 : 0, (k) => s > 2 && k >= 40 && k <= Math.min(53, end)) +
        pill(180, 24, '40 to 55') +
        `<path d="M12 286H${leafX(8) + 18}" stroke="var(--line)" stroke-width="2"/>` +
        (s > 5 ? tag(s, 5, 180, 322, 'Already in order', 16) : '')
      );
    },
  ],
  [
    'Choosing the right one',
    9.5,
    `A ${term('composite', 'composite index')} sorts by several columns, in order. Like a phone book: city first, then age. It helps with city, or city and age, but rarely age alone.`,
    (s) => {
      const rows = [
        ['Chennai', '21'],
        ['Chennai', '25'],
        ['Chennai', '30'],
        ['Delhi', '22'],
        ['Delhi', '28'],
      ];
      const q = s < 1 ? -1 : s < 3.6 ? 0 : s < 6.2 ? 1 : 2;
      const hit = (r: string[]) =>
        q === 0 ? r[0] === 'Chennai' : q === 1 ? r[0] === 'Chennai' && r[1] === '25' : q === 2 ? r[1] === '22' || r[1] === '25' : false;
      return (
        txt(180, 34, 'Index on (city, age)', 17) +
        rows
          .map(
            (r, i) =>
              cell(70, 52 + i * 34, 130, r[0], hit(r) ? 'var(--hot)' : 'var(--lav)') + cell(206, 52 + i * 34, 84, r[1], hit(r) ? 'var(--hot)' : 'var(--lav)'),
          )
          .join('') +
        (q >= 0
          ? pill(180, 254, ['city = Chennai', 'city = Chennai, age = 25', 'age is 22 or 25'][q]) +
            txt(180, 304, ['One block, together', 'One exact spot', 'Scattered everywhere'][q], 18, q === 2 ? 'fill:var(--hotink)' : '')
          : '')
      );
    },
  ],
  [
    '',
    11,
    `Each match normally needs a second trip, from index to table. If the index already holds what you ask for, that trip is not needed. This is a ${term('covering', 'covering index')}.`,
    (s) => {
      const two = s > 5.6;
      const t = two ? s - 5.4 : s;
      const hop = two ? 0 : grow(s, 2.2, 3.2);
      return J(
        card(30, 20, 300, ["SELECT name WHERE email = 'asha@'"], 1, 'mint'),
        txt(92, 104, two ? 'Index (email, name)' : 'Index (email)', 15),
        txt(282, 104, 'Table', 15),
        range(4).map((i) => {
          const on = i === 1;
          return J(
            cell(two ? 14 : 48, 118 + i * 38, two ? 76 : 88, ['anu@', 'asha@', 'bala@', 'divya@'][i], on && t > 1.2 ? 'var(--hot)' : 'var(--lav)'),
            two && cell(94, 118 + i * 38, 72, ['Anu', 'Asha', 'Bala', 'Divya'][i], on && t > 1.2 ? 'var(--hot)' : 'var(--lav)'),
            cell(238, 118 + i * 38, 88, ['Divya', 'Bala', 'Asha', 'Anu'][i], !two && i === 2 && s > 3.2 ? 'var(--hot)' : 'var(--card)', two ? 0.35 : 1),
          );
        }),
        dot(...move(t, 0.4, 1.2, [180, 58], [two ? 90 : 92, 92]), 7, '#d9578f', t < 1.3 ? 1 : 0),
        hop > 0 && arc([140, 169], [236, 207], 0, { k: hop }),
        during(s, 1.3, 5.1, txt(92, 296, '1. find the entry', 16)),
        during(s, 3.3, 5.1, txt(276, 296, '2. read the row', 16)),
        during(s, 7, 99, txt(180, 300, 'The name is already here', 18)),
      );
    },
  ],
  [
    '',
    10.5,
    `An index is sorted from the first letter. “Starts with a” is one jump. “Ends with a@” can be anywhere, so it ${term('idxmiss', 'reads everything')}.`,
    (s) => {
      const at = Math.min(7, Math.floor((s - 3.6) / 0.5));
      const row = (i: number) => 74 + i * 29;
      return (
        card(16, 20, 156, ["LIKE 'a%'"], 1, 'mint') +
        card(188, 20, 156, ["LIKE '%a@'"], show(s, 3), 'peach') +
        SORTED.map((t, i) => cell(16, row(i), 156, t, s > 1.2 && i === 0 ? 'var(--hot)' : 'var(--card)', s > 1.2 && i > 0 ? 0.45 : 1)).join('') +
        SORTED.map((t, i) =>
          cell(
            188,
            row(i),
            156,
            t,
            s > 3.6 && i <= at && t.endsWith('a@') ? 'var(--hot)' : 'var(--card)',
            s > 3.6 && i < at && !t.endsWith('a@') ? 0.45 : show(s, 3),
          ),
        ).join('') +
        (s > 3.6 ? `<rect x="185" y="${row(at) - 3}" width="162" height="32" rx="10" fill="none" stroke="${PINK}" stroke-width="3"/>` : '') +
        (s > 1.6 ? tag(s, 1.6, 94, 334, 'One jump', 16) : '') +
        (s > 7.6 ? tag(s, 7.6, 266, 334, 'All 8 read', 16) : '')
      );
    },
    'search-index',
  ],
  [
    '',
    12.5,
    'Sometimes the index loses. If 90% of rows match, it jumps to the table up to 360 times. Reading all 40 pages in order is cheaper.',
    (s) => {
      const at = (i: number): Point => [45 + (i % 10) * 30, 96 + Math.floor(i / 10) * 38];
      const n = Math.max(0, Math.floor((s - 0.6) / 0.16));
      const jumping = s < 6.4;
      const scan = clamp((s - 6.8) / 2.6) * 40;
      const here = (n * 17 + Math.floor(n / 40) * 7) % 40;
      const last = ((n - 1) * 17 + Math.floor((n - 1) / 40) * 7) % 40;
      return J(
        card(70, 14, 220, ['WHERE active = true'], 1, 'mint'),
        range(40).map((i) => square(...at(i), '', { w: 25, h: 31, c: jumping ? (i === here ? 'hot' : 'card') : i < scan ? 'mint' : 'card' })),
        jumping && n > 0 && `<path d="M${at(last)}L${at(here)}" stroke="${PINK}" stroke-width="2.5"/>`,
        jumping && dot(...at(here), 6, '#a83a74'),
        txt(180, 258, jumping ? 'Through the index' : 'Full scan', 18),
        txt(180, 290, jumping ? `${Math.min(360, n * 10)} jumps` : `${Math.round(scan)} pages`, 24, jumping ? 'fill:var(--hotink)' : ''),
        fade(s, 9.6, 180, 332, 'The database picks the scan by itself', 16),
      );
    },
  ],
  [
    '',
    8.5,
    'Indexes are not free. Every insert has to update the table and each index. With three indexes, one new user means four writes.',
    (s) => {
      const names = ['Table', 'email', 'city', 'age'],
        xs = [54, 138, 222, 306];
      return (
        xs.map((x) => `<path d="M180 86L${x} 190" stroke="var(--line)" stroke-width="1.4"/>`).join('') +
        `<rect x="116" y="46" width="128" height="40" rx="18" fill="var(--mint)"/>${txt(180, 71, '1 new user', 16)}` +
        names
          .map(
            (n, i) =>
              `<rect x="${xs[i] - 36}" y="190" width="72" height="64" rx="16" fill="var(--${s > 1.6 + i * 1.1 ? 'hot' : i ? 'lav' : 'butter'})"/>${txt(xs[i], 227, n, 15)}` +
              go(s, 0.6 + i * 1.1, 1.6 + i * 1.1, [180, 86], [xs[i], 190], '+', 1),
          )
          .join('') +
        (s > 5.2 ? tag(s, 5.2, 180, 306, '1 insert, 4 writes', 18) : '')
      );
    },
  ],
  [
    '',
    11.5,
    `Some writes cost more. 44 belongs in a page that is full, so the page splits in two. ${term('indexes-random', 'Random ids')} land everywhere, and cause many splits.`,
    (s) => {
      const k = grow(s, 3, 4.4);
      const done = s > 4.4;
      const keys: [number, number, number][] = [
        [40, 97, 55],
        [42, 152, 105],
        [46, 207, 275],
        [50, 262, 325],
      ];
      const drop = grow(s, 4.8, 5.8);
      const parent = grow(s, 6.4, 7.2);
      return J(
        txt(180, 30, 'Parent', 15),
        `<rect x="${180 - 66 - 20 * parent}" y="42" width="${132 + 40 * parent}" height="48" rx="14" fill="var(--lav)"/>`,
        txt(mix(150, 124, parent), 72, '40', 18),
        txt(mix(210, 236, parent), 72, '60', 18),
        parent > 0 && `<g opacity="${parent}">${square(180, 66, 44, { w: 40, h: 36, c: 'hot', z: 18 })}</g>`,
        `<path d="M${mix(180, 130, k)} 90L${mix(180, 80, k)} 172" stroke="var(--line)" stroke-width="1.6"/>`,
        done && `<path d="M196 90L${mix(196, 276, k)} 172" stroke="var(--line)" stroke-width="1.6"/>`,
        k === 0
          ? '<rect x="64" y="172" width="232" height="76" rx="16" fill="var(--butter)"/>'
          : `<rect x="${mix(64, 20, k)}" y="172" width="${mix(116, 120, k)}" height="76" rx="16" fill="var(--butter)"/><rect x="${mix(180, 190, k)}" y="172" width="${mix(116, 162, k)}" height="76" rx="16" fill="var(--butter)"/>`,
        keys.map(([n, a, b]) => square(mix(a, b, k), 210, n, { w: 44, h: 48, z: 18 })),
        s > 0.4 &&
          square(mix(180, 222, drop), mix(300, 210, drop) + (s > 1.4 && s < 3 ? Math.sin(s * 14) * 3 : 0) * (1 - drop), 44, { w: 44, h: 48, z: 18, c: 'hot' }),
        during(s, 1.2, 4, txt(180, 346, 'The page is full', 17, ALERT)),
        during(s, 7.4, 99, txt(180, 306, '1 insert, 3 pages written', 18, ALERT)),
      );
    },
  ],
  [
    '',
    8,
    `Do not guess. ${term('explain', 'EXPLAIN')} shows how the database will run your query. Look at two things: does it scan, and how many rows does it read?`,
    (s) => {
      const k = ease(seg(s, 3.2, 4.2));
      return (
        card(34, 40, 292, ['EXPLAIN SELECT * FROM users', "WHERE email = 'asha@'"], 1, 'mint') +
        card(64, 146, 232, ['Seq Scan on users', 'rows read: 10,000,000'], show(s, 0.8) * (1 - clamp(k * 2)), 'peach') +
        card(64, 146, 232, ['Index Scan on users', 'rows read: 1'], clamp(k * 2 - 1), 'butter') +
        txt(180, 254, s < 3.2 ? 'Before' : k === 1 ? 'After CREATE INDEX' : '', 18)
      );
    },
  ],
  [
    'Recap',
    10,
    'In an interview, name the query first, then the index with its column order, then the cost on writes. Say that you would check the plan.',
    recap([
      ['Why so fast', '4 pages for 10 million rows'],
      ['Helps', '=, ranges and ORDER BY'],
      ['Column order', '= first, then the range'],
      ['Does not help', 'most rows match, LIKE “%x”'],
      ['You pay', 'on every write, and in space'],
      ['Then check', 'with EXPLAIN'],
    ]),
  ],
];

export const story: Story = {
  title: 'Database indexes',
  summary: 'Find one row without reading them all',
  scenes: SCENES,
  more: [
    ['#index-interview', 'Interview questions'],
    ['#caching', 'Watch caching'],
  ],
};
