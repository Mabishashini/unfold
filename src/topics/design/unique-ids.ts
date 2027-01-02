import { term } from '../../content/terms';
import { clamp, mix, recap, txt, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, J, node, range, store, wire } from '../../stories/kit';
import { cell, during, move, shape } from '../../stories/shapes';
import type { Page } from '..';

/** Letters that look random but are the same at every drawing. */
const HEX = '0123456789abcdef';
const hex = (seed: number, n: number) =>
  range(n)
    .map((i) => HEX[Math.floor((Math.abs(Math.sin(seed * 91.7 + i * 12.9898) * 43758.5453) % 1) * 16)])
    .join('');
const mono = (x: number, y: number, t: string, z = 15, more = '') =>
  `<text x="${x}" y="${y}" text-anchor="middle" xml:space="preserve" style="font:500 ${z}px 'Geist Mono',monospace;${more}">${t}</text>`;
/** A long id cut into coloured fields. `k` (0 to 1) draws only the first part. */
const fields = (y: number, h: number, parts: [bits: number, c: string][], k = 1) => {
  const all = parts.reduce((a, [b]) => a + b, 0);
  let at = 0;
  return parts
    .map(([b, c]) => {
      const x = 20 + (at / all) * 320;
      const end = 20 + ((at + b) / all) * 320;
      at += b;
      const stop = Math.min(end, 20 + 320 * k);
      return stop > x ? `<rect x="${x}" y="${y}" width="${Math.max(0, stop - x - 2)}" height="${h}" rx="4" fill="var(--${c})"/>` : '';
    })
    .join('');
};
/** A page of an index: a small box with slots. */
const page4 = (x: number, y: number, c = 'card', full = 4) =>
  J(
    bar(x - 30, y - 36, 60, 72, c),
    range(full).map((i) => bar(x - 22, y - 28 + i * 15, 44, 9, 'lav')),
  );

const SCENES: Scene[] = [
  [
    'Two counters',
    10,
    'One database can number its rows 1, 2, 3. But now orders are split over two databases. Both hand out 1, 2, 3.',
    (s) => {
      const n = Math.min(3, Math.floor((s - 0.4) / 1.3) + 1);
      return J(
        store(90, 24, s, { label: 'Database A' }),
        store(270, 24, s, { label: 'Database B' }),
        range(3).map((i) => {
          const a = 0.5 + i * 1.3;
          if (s < a) return '';
          const go = (x: number) => move(s, a, a + 0.9, [x, 130], [x + (i - 1) * 52, 180]);
          const clash = s > 5.6 && i === 2;
          return J(
            cell(...go(90), `${i + 1}`, { c: clash ? 'alarm' : 'mint', w: 44, h: 44 }),
            cell(...go(270), `${i + 1}`, { c: clash ? 'alarm' : 'sky', w: 44, h: 44 }),
          );
        }),
        n > 0 && s > 4.6 && J(wire([142, 206], [172, 262], s > 5.6), wire([322, 206], [200, 264], s > 5.6)),
        during(s, 4.6, 99, node(180, 288, 'Which order 3?', { c: 'butter', w: 160, h: 48, z: 17 })),
        fade(s, 6.6, 180, 346, 'The same id, two different orders', 17, ALERT),
      );
    },
    'shard',
  ],
  [
    'Pick at random',
    11,
    `A ${term('unique-ids-uuid', 'UUID')} version 4 is 122 random bits. Every machine makes its own, and asks nobody. A repeat is possible, but absurdly unlikely.`,
    (s) =>
      J(
        [60, 180, 300].map((x, i) => {
          const t = s - 0.4 - i * 0.5;
          const turn = Math.floor(Math.max(0, t) / 1.6);
          const k = clamp((t - turn * 1.6) / 1.1);
          return J(
            node(x, 46, `Server ${i + 1}`, { c: ['mint', 'sky', 'peach'][i], w: 100, h: 48 }),
            t > 0 && t < 8 && mono(x, mix(92, 146, k), hex(i * 7 + turn * 3 + 1, 8), 15),
          );
        }),
        bar(20, 164, 320, 34, 'card'),
        fields(
          168,
          26,
          [
            [122, 'lav'],
            [6, 'hot'],
          ],
          grow(s, 0.6, 2.6),
        ),
        during(s, 2.6, 99, txt(180, 222, '122 random bits, 6 fixed', 16)),
        during(s, 4.4, 99, txt(180, 272, 'A billion ids every second,', 17)),
        during(s, 5.6, 99, txt(180, 298, 'for about 86 years,', 17)),
        during(s, 6.8, 99, txt(180, 324, 'for a 50% chance of any repeat', 17, ALERT)),
      ),
  ],
  [
    'Random hurts the index',
    10.3,
    `The database keeps ids sorted, in ${term('unique-ids-page', 'pages')} on disk. Random ids land everywhere, so it must load and split pages all over the table.`,
    (s) => {
      const spots = [3, 0, 2, 4, 1, 3, 0, 4, 2];
      const t = (s - 0.6) / 0.85;
      const i = Math.floor(t);
      const k = clamp((t - i) / 0.75);
      const xs = range(5).map((n) => 44 + n * 68);
      const seen = new Set(spots.slice(0, Math.max(0, i + (k >= 1 ? 1 : 0))));
      return J(
        node(180, 46, 'New row', { c: 'mint', w: 104, h: 44 }),
        xs.map((x) => wire([180, 70], [x, 168])),
        xs.map((x, n) => page4(x, 208, seen.has(n) ? 'hot' : 'card')),
        t > 0 && i < spots.length && dot(...move(k, 0, 1, [180, 74], [xs[spots[i]], 168]), 8, '#d9578f'),
        txt(180, 274, 'Pages of the index, in order of id', 15.5),
        txt(180, 312, `Pages touched: ${seen.size} of 5`, 19),
        fade(s, 7.4, 180, 344, 'In a big table: nearly a new page each time', 15.5, ALERT),
      );
    },
    'index',
  ],
  [
    'Put the time first',
    11,
    `So put the time first. ${term('unique-ids-v7', 'UUID version 7')} starts with the time in milliseconds, then random bits. New ids are nearly always the largest, so they join the last page.`,
    (s) => {
      const xs = range(5).map((n) => 44 + n * 68);
      const t = (s - 3.6) / 0.9;
      const i = Math.floor(t);
      const k = clamp((t - i) / 0.75);
      const put = Math.max(0, Math.min(4, i + (k >= 1 ? 1 : 0)));
      return J(
        fields(
          30,
          40,
          [
            [48, 'butter'],
            [80, 'lav'],
          ],
          grow(s, 0.3, 2.2),
        ),
        during(s, 1, 99, txt(80, 56, '48: time', 16)),
        during(s, 2, 99, txt(240, 56, 'mostly random', 16)),
        node(180, 122, 'New row', { c: 'mint', w: 104, h: 40 }),
        xs.map((x, n) => page4(x, 226, n === 4 && put > 0 ? 'hot' : 'card', n === 4 ? put : 4)),
        wire([180, 144], [xs[4], 188], s > 3.6),
        t > 0 && i < 4 && dot(...move(k, 0, 1, [180, 146], [xs[4], 186]), 8, '#d9578f'),
        fade(s, 4.4, 180, 292, 'One busy page, already in memory', 17),
        fade(s, 7.6, 180, 330, 'Sorting by id: nearly in time order', 17, ALERT),
      );
    },
  ],
  [
    'Smaller: Snowflake',
    12,
    `Need it shorter? A ${term('unique-ids-snow', 'Snowflake')} id, first made at Twitter, fits in 64 bits: the time, a machine number, and a counter that restarts every millisecond.`,
    (s) => {
      const tick = Math.max(0, s - 4.6);
      const ms = Math.min(3, Math.floor(tick / 1.5));
      const c = Math.min(2, Math.floor((tick - ms * 1.5) / 0.5));
      return J(
        fields(
          26,
          46,
          [
            [1, 'card'],
            [41, 'butter'],
            [10, 'mint'],
            [12, 'hot'],
          ],
          grow(s, 0.3, 3),
        ),
        during(s, 1.6, 99, txt(128, 55, '41: time', 16)),
        during(s, 2.4, 99, txt(254, 55, '10', 16)),
        during(s, 3, 99, txt(310, 55, '12', 16)),
        during(s, 2.4, 99, txt(232, 94, 'machine', 15)),
        during(s, 3, 99, txt(312, 94, 'counter', 15)),
        during(
          s,
          4,
          99,
          J(
            txt(180, 140, 'Machine 7 makes ids', 16),
            node(84, 178, `${String(5001 + ms)} ms`, { c: 'butter', w: 112, h: 46, z: 17 }),
            node(196, 178, '7', { c: 'mint', w: 72, h: 46, z: 17 }),
            node(292, 178, `${c}`, { c: 'hot', w: 72, h: 46, z: 17 }),
          ),
        ),
        fade(s, 6.2, 180, 248, 'Up to 1,024 machines', 17),
        fade(s, 7.4, 180, 280, 'Each: 4,096 ids a millisecond', 17),
        fade(s, 8.6, 180, 312, '69 years before the time runs out', 17),
      );
    },
  ],
  [
    'When the clock jumps back',
    11,
    'Computers correct their clocks, sometimes backwards. Then old ids could come again. So the generator refuses until time has caught up with its last id.',
    (s) => {
      // The clock climbs to 105, jumps to 102, then climbs again.
      const at = s < 3.6 ? mix(100, 105, clamp((s - 0.4) / 3)) : mix(102, 107, clamp((s - 4.2) / 5));
      const px = (n: number) => 36 + (n - 100) * 41;
      const made = (n: number) => (n <= 105 ? (s < 3.6 ? at >= n : true) : s > 4.2 && at >= n);
      const wait = s > 3.6 && at < 105;
      return J(
        txt(180, 40, 'The machine’s clock', 16),
        shape('M30 120H330', 'none', { line: 'line', w: 3 }),
        range(8).map((i) => J(dot(px(100 + i), 120, 4, '#8d76c4'), txt(px(100 + i), 148, `${100 + i}`, 14.5))),
        shape(`M${px(at)} 110l9 -18h-18z`, '#d9578f'),
        s > 3.5 &&
          s < 6.6 &&
          during(
            s,
            3.5,
            6,
            J(shape(`M${px(105)} 78Q${px(103.5)} 48 ${px(102)} 78`, 'none', { line: '#d9578f', w: 2.5 }), txt(px(103.5) + 96, 72, '3 ms back', 15, ALERT)),
          ),
        txt(180, 192, 'Ids made', 16),
        range(8).map((i) => made(100 + i) && cell(px(100 + i), 224, `${100 + i}`, { c: 'mint', w: 38, h: 40, z: 14.5 })),
        node(180, 300, wait ? 'Waits for 105' : 'Gives out ids', { c: wait ? 'alarm' : 'lav', w: 196, h: 52, z: 17 }),
      );
    },
  ],
  [
    'Recap',
    10,
    'In an interview, ask three things: must ids be in time order, must they be short, and is it a problem if people can guess them?',
    recap([
      ['One database', 'just count: 1, 2, 3'],
      ['UUID v4', 'random, no order'],
      ['UUID v7', 'time first, then random'],
      ['Snowflake', 'half the size, needs setup'],
      ['Watch out for', 'clocks that jump back'],
      ['An id is not', 'a secret or a permission'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Unique ids at scale',
    summary: 'Many machines, no repeats',
    scenes: SCENES,
    more: [
      ['#url', 'URL shortener'],
      ['#index', 'Database indexes'],
    ],
  },
  words: {
    'unique-ids-uuid': [
      'UUID',
      'Universally unique identifier. 128 bits, usually written as 32 digits from 0 to f. Four bits say which version it is, and two say which layout.',
    ],
    'unique-ids-page': [
      'Page',
      'The block a database reads and writes at once, often 8 or 16 KB. When a full page gets a row in its middle, it is split in two.',
      'index',
    ],
    'unique-ids-v7': [
      'UUID version 7',
      'Part of the standard since 2024 (RFC 9562). 48 bits of time, 74 random bits and 6 fixed ones. Some of the random bits may hold a counter, to keep order inside one millisecond. It shows when the row was made, which may matter for privacy.',
    ],
    'unique-ids-snow': [
      'Snowflake',
      'The idea is copied widely, for example by Discord and Instagram, with slightly different sizes. In the original, the first of the 64 bits stays 0, so the number is never negative. Time is counted from a start date you choose, not from 1970: 41 bits last about 69 years from there.',
    ],
  },
  questions: [
    [
      'Design a service that makes unique ids for 1,000 servers.',
      [
        'Ask first: 64 or 128 bits? In time order? Can people be allowed to guess them?',
        'If 128 bits is fine, each server makes UUID v7 alone, and no service is needed.',
        'For 64 bits, use time, machine number and counter, made inside each server.',
        'Two live servers must never share a machine number. Hand them out with a lease, for example from etcd.',
        'If the clock goes back, or one millisecond runs out of numbers: wait.',
        'After a restart, the last time is forgotten. Save it, or wait a little before the first id.',
      ],
    ],
    [
      'Are Snowflake ids in perfect time order?',
      [
        'No, only roughly. The clocks of two machines can differ by a few milliseconds.',
        'On one machine, they always go up.',
        'For strict order, let one place give the numbers, such as one counter for each chat.',
      ],
    ],
    [
      'Why not simply use one counter for everything?',
      [
        'It works, and it is the right choice for one database.',
        'With many machines, each insert waits for it, and if it stops, all inserts stop.',
        'Two databases can share the numbers: one gives 1, 3, 5 and the other 2, 4, 6. Adding a third is then hard.',
        'Handing out blocks of 1,000 numbers makes it far less busy, but the order is lost.',
        'Counting ids also tell strangers how many orders you have.',
      ],
    ],
    [
      'When is an id in time order a bad choice?',
      [
        'When the database splits data by ranges of the key, as Google Spanner does. All new rows then go to one machine.',
        'There, use a random UUID, or put a hash in front of the time.',
        'With hash sharding, new ids spread out anyway.',
        'It also shows outsiders when each row was made.',
      ],
    ],
    [
      'Your ids have 64 bits, and the web page shows the wrong last digits. Why?',
      ['A JavaScript number is exact only up to 2 to the power 53.', 'A Snowflake id is larger, so it gets rounded.', 'Send ids as text in JSON.'],
    ],
    [
      'Is a random id enough to keep a page private?',
      [
        'No. Ids leak through links, logs and screenshots.',
        'Always check on the server that this user may see this row.',
        'An id nobody can guess is a second wall, not the first.',
      ],
    ],
  ],
};
