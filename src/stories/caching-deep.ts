import { term } from '../content/terms';
import { A, B, C, U1, U2, U3, app, big, card, go, mix, pill, rain, recap, srv, tag, txt, type Point, type Scene, type Story } from '../draw';
import { box, db } from './caching';
import { ALERT, bar, fade, grow, J, left, node, range, wire } from './kit';
import { cell, during, move } from './shapes';

/** Lines from the app to the cache and to the database, and the one between those two. */
const paths = (toCache: boolean, toDb: boolean, between: boolean) =>
  `<path d="${toCache ? `M${A}L${C}` : ''}${toDb ? `M${A}L${B}` : ''}${between ? 'M156 242H238' : ''}" stroke="var(--line)" stroke-width="1.4"/>`;
const CR: Point = [156, 242],
  DL: Point = [238, 242];

// ---------- LRU as a hash map and a linked list ----------
/** The order of the list before and after each step, newest first. */
const ORDERS = [
  ['u1', 'u2', 'u3', 'u4'],
  ['u3', 'u1', 'u2', 'u4'],
  ['u5', 'u3', 'u1', 'u2'],
];
const slotX = (i: number) => 54 + i * 84;
/** Where `key` is in the list at second `s`. Nothing when it is not in the list. */
const inList = (key: string, s: number) => {
  const at = ORDERS.map((o) => o.indexOf(key));
  const [a, b] = [grow(s, 2.8, 4), grow(s, 7.4, 8.6)];
  if (at[0] < 0) return b > 0 ? { x: mix(-30, slotX(0), b), y: 236, o: b } : null;
  const x = mix(slotX(at[0]), slotX(at[1]), a);
  // The entry that was used jumps over the others on its way to the front.
  const y = 236 - (key === 'u3' ? 58 * Math.sin(a * Math.PI) : 0);
  if (at[2] < 0) return b < 1 ? { x: x + 20 * b, y: y + 70 * b, o: 1 - b } : null;
  return { x: mix(x, slotX(at[2]), b), y, o: 1 };
};

// ---------- a loop that is one page too long ----------
const LOOP = range(12).map((i) => (i % 4) + 1);
/** What the cache holds after each read, and whether that read was a hit. */
const replay = (rule: 'LRU' | 'MRU') => {
  const used: number[] = [];
  const slots: (number | 0)[] = [0, 0, 0];
  return LOOP.map((page) => {
    const hit = slots.includes(page);
    if (hit) used.splice(used.indexOf(page), 1);
    else if (slots.includes(0)) slots[slots.indexOf(0)] = page;
    else slots[slots.indexOf(rule === 'LRU' ? used.shift()! : used.pop()!)] = page;
    used.push(page);
    return { slots: [...slots], hit };
  });
};
const RUNS = { LRU: replay('LRU'), MRU: replay('MRU') };

// ---------- Redis picks a few at random ----------
/** Seconds since each key was used. */
const AGES = range(30).map((i) => 3 + Math.floor((Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1) * 94));
const PICKS = [
  [3, 8, 16, 21, 29],
  [1, 11, 14, 24, 27],
];
const oldest = (ids: number[]) => ids.reduce((a, b) => (AGES[b] > AGES[a] ? b : a));

/** Two servers on top, with the cache and the database below. */
const two = (s: number, a: string, b: string, price: string, value: string, hot: unknown) =>
  J(
    wire([86, 72], [86, 180]),
    wire([86, 72], [270, 192]),
    wire([284, 72], [284, 190]),
    wire([284, 72], [100, 180]),
    node(86, 46, a, { c: 'mint', w: 124, h: 52 }),
    node(284, 46, b, { c: 'mint', w: 124, h: 52 }),
    box(86, s, price ? [{ t: 'price', v: price, hot }] : []),
    db(284, s, 'ok', value),
  );

const SCENES: Scene[] = [
  [
    'The cache is full',
    7,
    'A cache is small, and this one is full. Now a new item comes. One of the old ones must leave. But which one?',
    (s) =>
      J(
        txt(180, 44, 'Cache, room for 4', 17),
        bar(30, 62, 300, 116, 'lav'),
        ['tea', 'pen', 'cup', 'bag'].map((t, i) => node(72 + i * 72, 120, t, { c: 'card', w: 62, h: 62, z: 17 })),
        node(180, s < 1 ? 290 : move(s, 1, 2, [180, 290], [180, 222])[1], 'new: shoes', { c: 'hot', w: 130, h: 46, z: 17 }),
        s > 2.6 &&
          [0, 1, 2, 3].map(
            (i) =>
              Math.floor((s - 2.6) / 0.55) % 4 === i &&
              s < 6 &&
              `<rect x="${38 + i * 72}" y="86" width="68" height="68" rx="18" fill="none" stroke="#d9578f" stroke-width="3.5"/>`,
          ),
        fade(s, 3, 180, 330, 'Who leaves?', 21, ALERT),
      ),
  ],
  [
    'Oldest use leaves',
    11.5,
    'LRU throws out the entry nobody used for longest. A hash map finds an entry, and a list keeps the order. Used entries move to the front.',
    (s) => {
      const keys = ['u1', 'u2', 'u3', 'u4', 'u5'];
      const mapX = (k: string) => 54 + (k === 'u5' ? 3 : keys.indexOf(k)) * 84;
      return J(
        txt(180, 78, 'Hash map: key to place', 16),
        keys.map((k) => {
          const p = inList(k, s);
          if (!p || p.o < 0.2) return '';
          const lit = (k === 'u3' && s > 1.6 && s < 5) || (k === 'u5' && s > 7.4);
          return `<g opacity="${p.o}">${J(wire([mapX(k), 128], [p.x, p.y - 27], lit), cell(mapX(k), 108, k, { w: 62, h: 40, c: lit ? 'hot' : 'butter' }))}</g>`;
        }),
        range(3).map((i) => wire([slotX(i) + 32, 236], [slotX(i + 1) - 32, 236])),
        keys.map((k) => {
          const p = inList(k, s);
          return !!p && cell(p.x, p.y, k, { w: 62, h: 50, c: (k === 'u3' && s > 2.4 && s < 5) || (k === 'u5' && s > 7.4) ? 'hot' : 'lav', o: p.o });
        }),
        txt(54, 290, 'newest', 15),
        txt(306, s > 7.2 && s < 8.8 ? 332 : 290, s > 7.2 && s < 8.8 ? '' : 'oldest', 15),
        during(s, 0.4, 5.2, pill(180, 34, 'GET u3')),
        during(s, 5.8, 99, pill(180, 34, 'SET u5', 1)),
        during(s, 4.2, 5.6, txt(180, 330, 'u3 is now the newest', 17)),
        fade(s, 8.9, 180, 330, 'Each step: a few pointers', 17, ALERT),
      );
    },
    'hash-tables',
  ],
  [
    '',
    12,
    'LRU has a weak spot. A nightly report reads every row once. Each row pushes out something popular. In the morning, every read misses.',
    (s) => {
      const fav = ['home', 'login', 'cart', 'offers'];
      const x = (i: number) => 54 + i * 84;
      const morning = s > 7.6;
      return J(
        txt(180, 40, morning ? 'Morning' : s < 1.8 ? 'Evening' : 'Night: the report runs', 20),
        bar(10, 116, 340, 92, 'lav'),
        txt(180, 102, 'Cache', 15),
        range(4).map((i) => {
          const a = 2 + i * 1.3;
          const k = grow(s, a, a + 0.9);
          return J(
            k < 1 && cell(x(i), 162 - 80 * k, fav[i], { w: 76, h: 56, c: 'mint', o: 1 - k }),
            k > 0 && cell(x(i), mix(262, 162, k), `row ${i + 1}`, { w: 76, h: 56, o: k }),
          );
        }),
        fav.map((f, i) => {
          const a = 8 + i * 0.3;
          return s > a && J(pill(x(i), mix(300, 240, grow(s, a, a + 0.5)), `${f} ?`), s > a + 0.7 && txt(x(i), 282, 'miss', 16, ALERT));
        }),
        fade(s, 10, 180, 326, 'Full of rows nobody reads again', 17),
      );
    },
  ],
  [
    '',
    12.5,
    `So count the uses. ${term('caching-deep-lfu', 'LFU')} drops the entry with the fewest. But last month’s star has a high count and stays forever, unless counts shrink with time.`,
    (s) => {
      const halvings = Math.max(0, Math.min(5, Math.floor((s - 5.6) / 0.8)));
      const star = Math.floor(900 / 2 ** halvings);
      const gone = grow(s, 1.6, 2.6);
      const row = (y: number, name: string, n: number, c: string, o = 1) =>
        `<g opacity="${o}">${J(left(24, y, name, 17), bar(24, y + 12, 250, 36, 'card'), bar(24, y + 12, Math.max(6, (250 * Math.sqrt(n)) / 30), 36, c), txt(314, y + 37, `${n}`, 21))}</g>`;
      return J(
        txt(180, 32, 'Times used', 17),
        row(70, 'Last month’s star', star, star < 60 ? 'alarm' : 'lav'),
        row(158, 'Today’s song', 60, 'mint'),
        gone < 1 && `<g transform="translate(${gone * 60} 0)">${row(246, 'Read once', 1, 'alarm', 1 - gone)}</g>`,
        during(s, 3, 5.1, txt(180, 282, 'Not used any more, yet it stays', 17, ALERT)),
        during(s, 5.6, 10, txt(180, 282, 'Halve the count now and then', 17)),
        during(s, 10.1, 99, txt(180, 282, 'Now the star can leave', 17, ALERT)),
      );
    },
  ],
  [
    '',
    12.5,
    'A job reads pages 1 to 4 in a loop, with room for 3. LRU always drops the page needed next. MRU, which drops the newest, gets hits.',
    (s) => {
      const n = Math.min(11, Math.floor((s - 0.4) / 0.85));
      const lane = (rule: 'LRU' | 'MRU', y: number) => {
        const now = n >= 0 ? RUNS[rule][n] : { slots: [0, 0, 0], hit: false };
        const hits = RUNS[rule].slice(0, n + 1).filter((r) => r.hit).length;
        return J(
          bar(16, y - 46, 328, 92, 'card', 0.6),
          txt(54, y + 7, rule, 20),
          now.slots.map((p, i) => cell(124 + i * 54, y, p || '', { w: 46, h: 54, z: 20, c: p && p === LOOP[n] ? (now.hit ? 'mint' : 'alarm') : 'lav' })),
          txt(302, y - 2, `${hits}`, 25, hits ? '' : ALERT),
          txt(302, y + 22, hits === 1 ? 'hit' : 'hits', 15),
        );
      };
      return J(
        LOOP.map((p, i) => cell(21 + i * 28.9, 62, p, { w: 26, h: 34, z: 15, c: i === n ? 'hot' : 'butter', o: i < n ? 0.4 : 1 })),
        txt(180, 30, 'Pages read, in order', 16),
        lane('LRU', 156),
        lane('MRU', 266),
        fade(s, 10.3, 180, 342, 'Same reads, same space', 16),
      );
    },
  ],
  [
    '',
    12,
    'Keeping an exact order costs memory. So Redis picks a few random keys, 5 by default, and drops the one unused for longest. Good enough, and cheap.',
    (s) => {
      const turn = s < 5.6 ? 0 : 1;
      const t = s - turn * 5.1;
      const picks = PICKS[turn];
      const out = oldest(picks);
      const before = oldest(PICKS[0]);
      return J(
        txt(180, 30, 'Seconds since each key was used', 16),
        AGES.map((age, i) => {
          const [x, y] = [40 + (i % 6) * 56, 66 + Math.floor(i / 6) * 48];
          if (turn && i === before) return cell(x, y, '', { w: 48, h: 40, o: 0.35 });
          const seen = picks.includes(i) && t > 0.5 + picks.indexOf(i) * 0.3;
          const k = i === out ? grow(t, 3.4, 4.3) : 0;
          return cell(x, y + 40 * k, age, { w: 48, h: 40, c: i === out && t > 2.6 ? 'alarm' : seen ? 'hot' : 'card', ring: seen, o: 1 - k });
        }),
        t > 2.6 && during(s, 2.6 + turn * 5.1, turn ? 99 : 5, txt(180, 322, `The oldest of these 5: ${AGES[out]} s`, 18)),
      );
    },
  ],
  [
    '',
    12,
    `How to survive the nightly report? ${term('caching-deep-slru', 'Segmented LRU')} puts new entries in a trial area. Only a second use moves them to the safe area.`,
    (s) => {
      const k = grow(s, 2.6, 3.6);
      const rows = range(4);
      return J(
        bar(16, 46, 328, 96, 'mint'),
        txt(180, 34, 'Safe', 17),
        bar(16, 204, 328, 96, 'card', 0.7),
        txt(180, 192, 'On trial', 17),
        ['home', 'login'].map((t, i) => cell(70 + i * 84, 94, t, { w: 76, h: 54 })),
        during(s, 1.4, 3.6, txt(292, 192, 'used again', 15, ALERT)),
        cell(mix(290, 238, k), mix(252, 94, k), 'cart', { w: 76, h: 54, c: s > 1.4 && s < 4.4 ? 'hot' : 'card' }),
        rows.map((i) => {
          const a = 4.4 + i * 1.2;
          const into = grow(s, a, a + 0.6);
          const out = grow(s, a + 2, a + 2.7);
          return (
            into > 0 &&
            out < 1 &&
            cell(mix(mix(-20, 70, into), 340, out) + grow(s, a + 1, a + 1.5) * 90 * (1 - out), 252, `row ${i + 1}`, {
              w: 76,
              h: 54,
              c: 'butter',
              o: into * (1 - out),
            })
          );
        }),
        fade(s, 5, 180, 332, 'Read once, so they never get up', 17),
      );
    },
  ],
  [
    '',
    9,
    `Better still: guard the door. In W-TinyLFU, a new entry gets in only if it is asked for more often than the one it would replace. ${term('caching-deep-caffeine', 'Caffeine')} works this way.`,
    (s) => {
      const k = grow(s, 0.3, 1);
      const b = grow(s, 4, 5);
      return J(
        big(
          box(
            0,
            s,
            [
              { t: 'user:1', v: 'seen 9×' },
              { t: 'user:2', v: 'seen 6×', hot: s > 1.8 && s < 4 },
              { t: 'user:3', v: 'seen 7×' },
            ],
            'ok',
            '',
          ),
        ),
        b < 1 && `<g opacity="${k * (1 - b)}">${pill(180 + 70 * b, 36 - 20 * b, 'user:4, seen 2×', 1)}</g>`,
        during(s, 2.2, 4.2, txt(180, 322, '2 is less than 6', 20)),
        during(s, 5, 99, txt(180, 322, 'Not let in', 20, ALERT)),
      );
    },
  ],
  [
    '',
    11.5,
    `A trap: by default, Redis throws nothing out. When its memory limit is reached, new writes fail. So set a limit and a ${term('caching-deep-policy', 'policy')}, such as allkeys-lru.`,
    (s) => {
      const fixed = s > 5.6;
      const n = grow(s, 8, 8.8);
      return J(
        card(40, 14, 280, [fixed ? 'maxmemory-policy allkeys-lru' : 'maxmemory-policy noeviction'], 1, fixed ? 'mint' : 'butter'),
        `<g transform="translate(0 20)">${big(
          box(
            0,
            s,
            [
              { t: 'user:1', v: '2 s ago' },
              n
                ? { t: 'user:4', v: 'new', hot: 1, dx: (1 - n) * -40, o: n }
                : { t: 'user:2', v: '40 s ago', hot: s > 6.6, dx: 60 * grow(s, 7, 7.9), o: 1 - grow(s, 7, 7.9) },
              { t: 'user:3', v: '9 s ago' },
            ],
            'ok',
            '',
          ),
        )}</g>`,
        during(s, 0.6, 5.2, pill(180, 104, 'SET user:4')),
        during(s, 5.9, 8, pill(180, 104, 'SET user:4')),
        during(s, 2.2, 5.2, tag(s, 2.2, 180, 322, 'Error: out of memory', 18)),
        during(s, 8.8, 99, txt(180, 328, 'OK', 20)),
      );
    },
  ],
  [
    'Ways to read and write',
    7,
    'On a miss, who reads the database? With cache-aside, your code does. With read-through, the cache does it for you.',
    (s) =>
      paths(true, false, true) +
      app(s) +
      box(86, s, s > 4 ? [U1] : []) +
      db(284, s) +
      go(s, 0.4, 1.4, A, C, 'user:1 ?') +
      go(s, 1.8, 2.7, CR, DL, '?') +
      go(s, 3, 3.9, DL, CR, 'Asha', 1) +
      go(s, 4.6, 5.5, C, A, 'Asha', 1),
  ],
  [
    '',
    7,
    'And when you save? Write-through saves to both, cache and database, and then says done. Reads stay fresh, but every write waits for two.',
    (s) =>
      paths(true, false, true) +
      app(s) +
      box(86, s, s > 1.4 ? [{ t: 'price', v: '₹599' }] : []) +
      db(284, s, 'ok', s > 2.8 ? '₹599' : '') +
      go(s, 0.4, 1.4, A, C, '₹599', 1) +
      go(s, 1.8, 2.8, CR, DL, '₹599', 1) +
      (s > 3.6 ? tag(s, 3.6, 180, 128, 'Done', 20) : ''),
  ],
  [
    '',
    12,
    'Write-back says done at once and saves later. Three quick changes become one database write. But if the cache dies first, the last change is lost.',
    (s) => {
      const n = s < 1.2 ? 100 : s < 2.4 ? 101 : s < 3.6 ? 102 : s < 7.4 ? 103 : 104;
      const dead = s > 8.6;
      return J(
        paths(true, false, true),
        app(s),
        box(86, s, dead ? [] : [{ t: 'views', v: `${n}`, hot: s > 1.2 && (s < 5.6 || s > 7.4) }], dead ? 'dead' : 'ok'),
        db(284, s, 'ok', `views: ${s > 5.6 ? 103 : 100}`),
        [0.4, 1.6, 2.8, 6.6].map((a) => go(s, a, a + 0.8, A, C, '+1', 1)),
        go(s, 4.6, 5.6, CR, DL, '103', 1),
        during(s, 1.2, 4.2, txt(290, 130, 'Done at once', 16)),
        during(s, 4.6, 6.4, txt(290, 130, '3 changes, 1 write', 16)),
        dead && tag(s, 8.6, 86, 150, 'Down'),
        during(s, 9.2, 99, txt(290, 130, '104 is lost', 18, ALERT)),
      );
    },
  ],
  [
    '',
    9.5,
    'Write-around saves only to the database. Nothing enters the cache until someone reads it. The price: the first read is always a miss.',
    (s) =>
      J(
        paths(true, true, false),
        app(s),
        box(86, s, s > 7 ? [{ t: 'order:7', v: 'paid', hot: s < 8 }] : []),
        db(284, s, 'ok', s > 1.6 ? 'order:7 paid' : ''),
        go(s, 0.5, 1.5, A, B, 'order:7', 1),
        go(s, 3, 3.9, A, C, 'order:7 ?'),
        during(s, 4, 99, tag(s, 4, 60, 138, 'Miss', 17)),
        go(s, 4.4, 5.2, A, B, '?'),
        go(s, 5.2, 6, B, A, 'paid', 1),
        go(s, 6.2, 7, A, [86, 200], 'paid', 1),
      ),
  ],
  [
    '',
    7,
    'Refresh-ahead renews a popular copy just before it expires, so nobody waits for it. If nobody reads it again, that work was wasted.',
    (s) => {
      const k = s < 3.6 ? 1 - s / 4.2 : 1 - (s - 3.6) / 9;
      return (
        paths(true, false, true) +
        app(s) +
        box(86, s, [{ ...U1, ttl: Math.max(0, k), hot: s > 3.6 && s < 4.4 }]) +
        db(284, s) +
        go(s, 1.8, 2.6, CR, DL, '?') +
        go(s, 2.8, 3.6, DL, CR, 'Asha', 1) +
        (s > 3.8 ? tag(s, 3.8, 180, 128, 'Renewed', 18) : '')
      );
    },
  ],
  [
    'Races',
    12,
    'After a change, why delete the copy and not update it? Two servers can reach the cache in the wrong order. A deleted copy is never wrong.',
    (s) =>
      J(
        two(s, 'Server 1', 'Server 2', s < 4.6 ? '₹499' : s < 7.2 ? '₹649' : '₹599', s < 1.4 ? '₹499' : s < 3 ? '₹599' : '₹649', s > 7.2),
        go(s, 0.4, 1.4, [86, 72], [270, 192], '₹599'),
        go(s, 2, 3, [284, 72], [284, 190], '₹649', 1),
        go(s, 3.6, 4.6, [284, 72], [100, 180], '₹649', 1),
        during(s, 2, 6, txt(46, 112, 'slow', 15, ALERT)),
        go(s, 6.2, 7.2, [86, 72], [86, 180], '₹599'),
        fade(s, 7.6, 86, 332, 'Wrong', 18, ALERT),
      ),
    'race-conditions',
  ],
  [
    '',
    13,
    `One rare gap is left. A slow reader holds ₹499 while the price changes, then saves the old price. A TTL limits how long that lasts. A ${term('caching-deep-lease', 'lease')} prevents it.`,
    (s) =>
      J(
        two(s, s > 1.5 && s < 9 ? 'Reader: ₹499' : 'Reader', 'Writer', s < 9 ? '' : '₹499', s < 4.4 ? '₹499' : '₹599', s > 9),
        go(s, 0.4, 1.5, [270, 192], [86, 72], '₹499'),
        during(s, 1.9, 7.6, txt(46, 112, 'paused', 15, ALERT)),
        go(s, 3.4, 4.4, [284, 72], [284, 190], '₹599', 1),
        go(s, 5.4, 6.4, [284, 72], [100, 180], 'delete'),
        during(s, 6.5, 8, txt(86, 332, 'Nothing to delete', 15)),
        go(s, 8, 9, [86, 72], [86, 180], '₹499'),
        fade(s, 9.4, 86, 332, 'Old, until the TTL ends', 15, ALERT),
      ),
  ],
  [
    'Famous problems',
    8.5,
    `Someone asks for ids that do not exist, so every request misses. This is penetration. Save “not found” for a short time, or use a ${term('caching-deep-bloom', 'Bloom filter')}.`,
    (s) => {
      const f = s > 5;
      return (
        paths(true, true, false) +
        (f ? rain(s, 5.2, 30, 0.12, A, C, 14) : rain(s, 0.4, 40, 0.1, A, B, 24)) +
        app(s) +
        box(86, s, f ? [{ t: 'user:999', v: 'none', hot: 1 }] : []) +
        db(284, s, s > 2 && s < 5.6 ? 'stress' : 'ok') +
        (s < 5 ? txt(62, 130, 'user:999 ?', 15) : '')
      );
    },
  ],
  [
    '',
    9,
    `Many copies expire at the same second, and all go to the database. This is an avalanche. ${term('jitter', 'Jitter')} helps: add a little random time to each timer.`,
    (s) => {
      const e = s < 1.6 ? 1 - s / 1.6 : 0,
        f = s > 5.4,
        q = s - 5.4;
      return (
        paths(true, true, false) +
        rain(s, 1.7, 32, 0.09, A, B, 26) +
        app(s) +
        box(
          86,
          s,
          s < 1.6
            ? [U1, U2, U3].map((u) => ({ ...u, ttl: e }))
            : f
              ? [U1, U2, U3].map((u, i) => ({ ...u, ttl: Math.max(0, [1, 0.7, 0.42][i] - q * 0.08) }))
              : [],
        ) +
        db(284, s, s > 2.4 && s < 5.4 ? 'stress' : 'ok') +
        (f ? tag(s, 5.4, 86, 344, 'Jitter', 16) : '')
      );
    },
  ],
  [
    '',
    9,
    'One star’s profile is a hot key. It fills one cache machine, and adding machines does not help. So copy that one key to several.',
    (s) => {
      const f = s > 4.6,
        X = [66, 180, 294];
      return (
        X.map((x) => `<path d="M180 92L${x} 196" stroke="var(--line)" stroke-width="1.4"/>`).join('') +
        (f ? X.map((x, i) => rain(s, 4.7 + i * 0.05, 30, 0.18, A, [x, 198], 8)).join('') : rain(s, 0.3, 44, 0.09, A, [66, 198], 14)) +
        app(s) +
        X.map(
          (x, i) =>
            srv(x, 200, s, !f && i === 0 && s > 1.6 ? 'stress' : !f && i ? 'sleep' : 'ok', 'Cache ' + (i + 1), 1, 'lav') +
            (i === 0 || f ? pill(x, 276, 'star', 1) : ''),
        ).join('')
      );
    },
    'hash',
  ],
  [
    'Recap',
    10,
    'In an interview, name the rule, then the traffic that breaks it. Say what is lost if the cache dies, and how old a copy can be.',
    recap([
      ['LRU', 'hash map and linked list'],
      ['One big scan', 'ruins LRU, not LFU'],
      ['Using Redis', 'set a limit and a policy'],
      ['Write-back', 'only if losing some is fine'],
      ['On change', 'delete, do not update'],
      ['One hot key', 'copy it to more machines'],
    ]),
  ],
];

export const story: Story = {
  title: 'Cache eviction and writes',
  summary: 'Eviction rules and more',
  scenes: SCENES,
  more: [
    ['#caching-evict', 'Compare LRU, LFU and FIFO yourself'],
    ['#caching-interview', 'Interview questions'],
  ],
};
