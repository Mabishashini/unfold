import { term } from '../content/terms';
import { card, clamp, ease, go, pill, recap, seg, show, tag, txt, type Point, type Scene, type Story } from '../draw';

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
    `You look for one user by email. With no index, the database checks row after row. That is a ${term('scan', 'full table scan')}.`,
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
    '',
    7.5,
    'With ten rows, nobody notices. With 10 million rows, that one search can mean reading 10 million of them.',
    (s) => {
      const k = ease(seg(s, 0.6, 4.6));
      return (
        txt(180, 96, 'Rows read', 18) +
        txt(180, 164, Math.round(1e7 * k ** 3).toLocaleString('en-US'), 46) +
        `<rect x="30" y="200" width="300" height="30" rx="15" fill="var(--card)"/><rect x="30" y="200" width="${300 * clamp(k ** 3)}" height="30" rx="${Math.min(15, 150 * k ** 3)}" fill="var(--hot)"/>` +
        (s > 5 ? tag(s, 5, 180, 282, 'To find one user', 18) : '')
      );
    },
  ],
  [
    'How an index works',
    8,
    `An ${term('index', 'index')} is a separate, sorted copy of one column. Each entry points to its row in the table.`,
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
    `Most indexes are ${term('btree', 'B-trees')}. To find 42, start at the top and follow one branch at each level.`,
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
    7.5,
    'Real nodes hold hundreds of keys, so the tree stays flat. 10 million rows need only about 4 steps.',
    (s) => {
      const a = ease(seg(s, 0.5, 2)),
        b = ease(seg(s, 2.6, 3.2));
      return (
        text(30, 86, 'Reading every row', 17, 'font-weight:500') +
        `<rect x="30" y="100" width="${300 * a}" height="40" rx="14" fill="var(--hot)"/>` +
        txt(180, 126, a === 1 ? '10,000,000 rows' : '', 16) +
        text(30, 206, 'Using the index', 17, 'font-weight:500') +
        `<rect x="30" y="220" width="${10 * b}" height="40" rx="5" fill="${PINK}"/>` +
        (b === 1 ? text(54, 246, 'about 4 steps', 16) : '')
      );
    },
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
    `A ${term('composite', 'composite index')} sorts by several columns, in order. This one helps with city, or city and age, but rarely age alone.`,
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
    8,
    `If the index already holds every column you asked for, the table is never opened. That is a ${term('covering', 'covering index')}.`,
    (s) =>
      text(30, 126, 'Index', 16, 'font-weight:500') +
      text(212, 126, 'Table', 16, 'font-weight:500') +
      card(30, 134, 132, ['email', 'name'], 1, 'lav') +
      card(212, 134, 120, ['email', 'name', 'address', 'photo'], 0.4) +
      card(46, 24, 268, ['SELECT name WHERE email = ...'], show(s, 0.4), 'mint') +
      go(s, 1.4, 2.4, [180, 62], [96, 134], 'name ?') +
      go(s, 3, 4, [96, 188], [96, 262], 'Asha', 1) +
      (s > 4.2 ? tag(s, 4.2, 180, 312, 'Table not needed', 17) : ''),
  ],
  [
    '',
    8.5,
    'Indexes are not free. Every insert has to update the table and each index, so too many of them slow down writes.',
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
    8,
    `Do not guess. ${term('explain', 'EXPLAIN')} shows the plan the database chose, before and after you add the index.`,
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
    'In an interview, name the query first, then the index it needs, then what it costs on writes.',
    recap([
      ['Start from', 'the slow query'],
      ['Helps', '=, ranges and ORDER BY'],
      ['Column order', '= first, then the range'],
      ['Does not help', 'LIKE “%x”, LOWER(x)'],
      ['You pay', 'on every write, and disk'],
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
