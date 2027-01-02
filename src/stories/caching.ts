import {
  A,
  B,
  C,
  MID,
  U1,
  U2,
  U3,
  app,
  big,
  lines,
  box as drawBox,
  db as drawDb,
  ease,
  go,
  mix,
  pill,
  rain,
  recap,
  seg,
  tag,
  txt,
  type Scene,
  type Story,
} from '../draw';
import { term } from '../content/terms';
import { ALERT, bar, fade, grow, J, left, node, range } from './kit';
import { cell, during } from './shapes';

/** The shared pictures of a cache and a database, with text that is easier to read. */
export const box: typeof drawBox = (...a) => drawBox(...a).replaceAll(/font-size:12(\.5)?px/g, 'font-size:13px');
export const db: typeof drawDb = (...a) => drawDb(...a).replaceAll('font-size:12px', 'font-size:13px');

const SCENES: Scene[] = [
  [
    'What is caching?',
    6,
    'You open a profile. The app asks the database for it.',
    (s) =>
      `<path d="M${A}L${MID}" stroke="var(--line)" stroke-width="1.4"/>` +
      app(s) +
      db(180, s) +
      go(s, 0.6, 1.7, A, MID, 'user:1 ?') +
      go(s, 2.4, 3.5, MID, A, 'Asha', 1) +
      tag(s, 3.7, 285, 138, '20 ms'),
  ],
  [
    '',
    6.5,
    'Now thousands of people open the same profile. The database does the same work again and again, until it cannot keep up.',
    (s) => rain(s, 0.2, 64, 0.09, A, MID, 34) + app(s) + db(180, s, s > 2.2 ? 'stress' : 'ok') + (s > 3 ? tag(s, 3, 180, 140, 'Too many requests', 18) : ''),
  ],
  [
    '',
    6,
    `Simplest idea: remember the answer. A ${term('cache', 'cache')} such as Redis is a small, fast store that keeps copies of answers people ask for often.`,
    (s) => {
      const k = ease(seg(s, 0.3, 1.4)),
        r = seg(s, 2.9, 3);
      return (
        (k === 1 ? lines() : '') +
        app(s) +
        db(mix(180, 284, k), s) +
        `<g opacity="${k}">${box(mix(40, 86, k), s, r ? [U1] : [])}</g>` +
        go(s, 1.9, 3, [284, 210], [86, 232], 'copy', 1)
      );
    },
  ],
  [
    '',
    7,
    'Why is it fast? It keeps data in memory, ready to hand over. Say a cache takes 1 ms and the database 20 ms.',
    (s) => {
      const c = seg(s, 0.8, 0.98),
        d = seg(s, 0.8, 4.4);
      return (
        (
          [
            ['Cache', 95, c, 1],
            ['Database', 225, d, 20],
          ] as [string, number, number, number][]
        )
          .map(
            ([n, y, k, m]) =>
              `<text x="24" y="${y - 16}" style="font-size:19px;font-weight:500">${n}</text><rect x="24" y="${y}" width="312" height="34" rx="6" fill="var(--bg)"/><rect x="24" y="${y}" width="${(312 * k * m) / 20}" height="34" rx="4" fill="${m === 1 ? 'var(--ink)' : 'var(--hot)'}"/><text x="336" y="${y - 16}" text-anchor="end" style="font-size:24px;font-weight:500">${k < 1 ? (k * m).toFixed(m === 1 ? 1 : 0) : m} ms</text>`,
          )
          .join('') + (s > 4.6 ? tag(s, 4.6, 180, 315, '20 times faster', 22) : '')
      );
    },
    'memory-disk',
  ],
  [
    'How it works',
    9,
    `The app asks the cache first. Nothing there: a ${term('miss', 'cache miss')}. So it reads the database and saves a copy. This is ${term('aside', 'cache-aside')}.`,
    (s) =>
      lines() +
      app(s) +
      box(86, s, s > 6.6 ? [{ ...U1, hot: s < 7.6 }] : []) +
      db(284, s) +
      go(s, 0.4, 1.4, A, C, 'user:1 ?') +
      during(s, 1.6, 4.9, tag(s, 1.6, 86, 150, 'Miss')) +
      go(s, 2.4, 3.4, A, B, 'user:1 ?') +
      go(s, 3.8, 4.8, B, A, 'Asha', 1) +
      go(s, 5.5, 6.5, A, [86, 200], 'Asha', 1),
  ],
  [
    '',
    6,
    `The next person asks for the same profile. The copy is there. That is a ${term('hit', 'cache hit')}, and the database can rest.`,
    (s) =>
      lines() +
      app(s) +
      box(86, s, [{ ...U1, hot: s > 1.3 && s < 2.6 }]) +
      db(284, s, 'sleep') +
      go(s, 0.4, 1.2, A, C, 'user:1 ?') +
      go(s, 2, 2.9, C, A, 'Asha', 1) +
      (s > 1.3 ? tag(s, 1.3, 46, 140, 'Hit') : ''),
  ],
  [
    '',
    7,
    `If 9 of 10 requests are hits, the database handles only 1 of them. That 90% is the ${term('hitrate', 'hit rate')}.`,
    (s) => {
      let o = '',
        h = 0,
        m = 0;
      for (let i = 0; i < 10; i++) {
        const a = 0.3 + i * 0.38,
          d = i === 6;
        o += go(s, a, a + 0.7, A, d ? B : C, d ? 'miss' : 'hit', d);
        if (s > a + 0.7) d ? m++ : h++;
      }
      return (
        lines() +
        app(s) +
        box(86, s, [U1, U2, U3]) +
        db(284, s, 'ok') +
        o +
        (h ? tag(s, 1, 86, 344, h + (h > 1 ? ' hits' : ' hit'), 17) : '') +
        (m ? tag(s, 3.3, 284, 340, '1 miss', 17) : '')
      );
    },
  ],
  [
    '',
    10,
    'Take 1,000 requests a second. 90% hits leave 100 for the database. 95% leaves only 50. Near the top, each small gain removes a lot of work.',
    (s) =>
      J(
        txt(180, 34, 'Left for the database, each second', 16),
        (
          [
            ['90% hits', 100],
            ['95% hits', 50],
            ['99% hits', 10],
          ] as [string, number][]
        ).map(([name, n], i) => {
          const a = 0.4 + i * 2.2;
          const y = 78 + i * 90;
          if (s < a) return '';
          const k = grow(s, a + 0.4, a + 1.5);
          return J(
            left(24, y, name, 18),
            bar(24, y + 12, 250, 38, 'card'),
            `<rect x="24" y="${y + 12}" width="${Math.max(2, 250 * (n / 100) * k)}" height="38" rx="${i === 2 ? 5 : 10}" fill="var(--hot)"/>`,
            k > 0 && txt(312, y + 39, `${Math.round(n * k)}`, 24),
          );
        }),
        fade(s, 6.8, 180, 344, '95% to 99%: five times less', 17, ALERT),
      ),
  ],
  [
    'Keeping it small and fresh',
    7,
    `Memory costs money, so a cache is small. When it is full, something must leave. This is ${term('evict', 'eviction')}. ${term('lru', 'LRU')} removes the entry unused for longest.`,
    (s) => {
      const k = ease(seg(s, 2.8, 3.8)),
        n = ease(seg(s, 4, 4.8));
      return (
        big(
          box(
            0,
            s,
            [
              { t: 'user:1', v: '2 s ago' },
              n ? { t: 'user:4', v: 'new', hot: 1, dx: (1 - n) * -40, o: n } : { t: 'user:2', v: '40 s ago', hot: s > 1.4, dx: k * 190, o: 1 - k },
              { t: 'user:3', v: '9 s ago' },
            ],
            'ok',
            '',
          ),
        ) + (n ? '' : pill(180, 38, 'user:4', 1))
      );
    },
    'caching-deep',
  ],
  [
    '',
    6.5,
    `Copies get old. So give each one a timer, called ${term('ttl', 'TTL')} (time to live). When it ends, the copy is thrown away.`,
    (s) => {
      const k = seg(s, 0.6, 4),
        g = ease(seg(s, 4, 4.6));
      return (
        big(box(0, s, [g < 1 ? { ...U1, ttl: 1 - k, o: 1 - g, hot: k > 0.99 } : null, U2, U3], 'ok', '')) +
        (s < 4 ? txt(180, 40, `${Math.ceil(30 * (1 - k))} s left`, 24) : tag(s, 4.1, 180, 36, 'Expired'))
      );
    },
  ],
  [
    '',
    8.5,
    `A price changes before the TTL ends. The app saves it to the database, then deletes the copy: ${term('inval', 'invalidation')}. The next read brings the new one.`,
    (s) => {
      const v = s > 1.7 ? '₹599' : '₹499';
      return (
        lines() +
        app(s) +
        box(86, s, s < 3.6 ? [{ t: 'price', v: '₹499', hot: s > 1.7 }] : s > 7 ? [{ t: 'price', v: '₹599' }] : []) +
        db(284, s, 'ok', v) +
        go(s, 0.6, 1.6, A, B, '₹599', 1) +
        (s > 1.8 && s < 3.7 ? txt(86, 344, 'Old price', 15, 'fill:var(--hotink)') : '') +
        go(s, 2.7, 3.6, A, C, 'delete') +
        go(s, 4.8, 5.7, B, A, '₹599', 1) +
        go(s, 6, 7, A, [86, 200], '₹599', 1)
      );
    },
  ],
  [
    '',
    11,
    'The order matters: save first, then delete. Here the copy is deleted too early. Another reader puts the old price back, and it stays until the TTL ends.',
    (s) => {
      const late = s > 7.4;
      return J(
        lines(),
        app(s),
        box(86, s, s < 1.4 || s > 5.4 ? [{ t: 'price', v: '₹499', hot: late }] : []),
        db(284, s, 'ok', late ? '₹599' : '₹499'),
        go(s, 0.4, 1.4, A, C, 'delete'),
        during(s, 1.9, 5.6, txt(58, 128, 'A reader', 15)),
        go(s, 2, 2.9, A, B, 'price ?'),
        go(s, 3.1, 4, B, A, '₹499'),
        go(s, 4.4, 5.4, A, [86, 200], '₹499'),
        during(s, 6.2, 99, txt(304, 128, 'Too late', 15)),
        go(s, 6.4, 7.4, A, B, '₹599', 1),
        during(s, 8, 99, txt(86, 336, 'Old price stays', 16, ALERT)),
      );
    },
    'race-conditions',
  ],
  [
    'When not to cache',
    10.5,
    'A copy helps only if it is read many times before it changes. If it changes all the time, you pay for the extra stop and gain nothing.',
    (s) => {
      const lane = (y: number, start: number, steps: string[], name: string, result: string) =>
        J(
          txt(180, y - 40, name, 18),
          steps.map((t, i) => {
            const a = start + i * 0.42;
            return (
              s > a && cell(34 + i * 41.7, y, t, { w: 39, h: 48, z: 14, c: t === 'hit' ? 'mint' : t === 'miss' ? 'alarm' : 'butter', o: grow(s, a, a + 0.3) })
            );
          }),
          fade(s, start + 3.6, 180, y + 54, result, 17, steps.includes('hit') ? '' : ALERT),
        );
      return J(
        lane(92, 0.3, ['new', 'miss', 'hit', 'hit', 'hit', 'hit', 'hit', 'hit'], 'A name: changes once a year', '6 of 7 reads skip the database'),
        lane(262, 4.4, ['new', 'miss', 'new', 'miss', 'new', 'miss', 'new', 'miss'], 'A live score: changes all the time', '0 of 4 reads skip the database'),
      );
    },
  ],
  [
    'When it breaks',
    7,
    `A very popular copy expires. Everyone misses at once and runs to the database. This is a ${term('stampede', 'cache stampede')}.`,
    (s) => {
      const g = seg(s, 0.6, 1);
      return (
        lines() +
        rain(s, 1.2, 50, 0.09, A, B, 26) +
        app(s) +
        box(86, s, g < 1 ? [{ ...U1, o: 1 - g, hot: g > 0 }] : []) +
        db(284, s, s > 2.4 ? 'stress' : 'ok') +
        (s > 3.2 ? tag(s, 3.2, 118, 140, 'Stampede', 20) : '')
      );
    },
  ],
  [
    '',
    8,
    `So let only one go, and the others wait for its answer. This is a ${term('flight', 'single-flight lock')}. It needs a short time limit, in case that one crashes.`,
    (s) => {
      let o = '';
      for (let i = 0; i < 9; i++) {
        const x = 40 + (i % 3) * 22,
          y = 110 + ((i / 3) | 0) * 20,
          k = ease(seg(s, 5.2 + i * 0.08, 6 + i * 0.08));
        if (k < 1) o += `<circle cx="${mix(x, 86, k)}" cy="${mix(y, 176, k)}" r="${7 - 4 * k}" fill="var(--ink)"/>`;
      }
      return (
        lines() +
        app(s) +
        box(86, s, s > 4.9 ? [{ ...U1, hot: s < 6.8 }] : []) +
        db(284, s) +
        o +
        (s < 5 ? txt(62, 94, 'Waiting', 14) : '') +
        go(s, 0.8, 1.8, A, B, '1 request', 1) +
        go(s, 2.6, 3.6, B, A, 'Asha', 1) +
        go(s, 3.9, 4.9, A, [86, 200], 'Asha', 1)
      );
    },
  ],
  [
    '',
    8.5,
    'The whole cache goes down. At 90% hits the database had 100 requests a second. Now it gets all 1,000, ten times more, and can go down too.',
    (s) => {
      const x = s > 2.6;
      return J(
        lines(),
        rain(s, -0.8, 28, 0.12, A, C, 14),
        rain(s, -0.5, 4, 1, A, B, 4),
        x && rain(s, 2.7, 60, 0.08, A, B, 28),
        app(s),
        box(86, s, x ? [] : [U1, U2, U3], x ? 'dead' : 'ok'),
        db(284, s, s > 4 ? 'stress' : 'ok', x ? '1,000 a second' : '100 a second'),
        x && tag(s, 2.6, 86, 150, 'Down'),
      );
    },
  ],
  [
    '',
    8.5,
    `So keep a ${term('replica', 'replica')}: a second cache that gets every change too. If the main one dies, the replica takes over.`,
    (s) => {
      const dead = s > 3;
      const moved = s > 4.4;
      const copy = (i: number) => {
        const k = (s - 0.4 - i * 0.6) / 0.6;
        return k > 0 && k < 1 && !dead && `<circle cx="${66 + 118 * k}" cy="${248 + 28 * Math.sin(k * Math.PI)}" r="7" fill="#ec7fae"/>`;
      };
      return J(
        `<path d="M180 92L66 178M180 92L184 178M180 92L296 184" stroke="var(--line)" stroke-width="1.4"/>`,
        `<path d="M66 248Q125 304 184 248" stroke="var(--line)" stroke-width="1.6" fill="none" stroke-dasharray="5 4"/>`,
        rain(s, 0.1, 30, 0.1, A, [66, 178], 8),
        moved && rain(s, 4.4, 60, 0.1, A, [184, 178], 8),
        app(s),
        node(66, 212, 'Cache', { w: 108, h: 72, sub: dead ? 'down' : 'main', z: 17, o: dead ? 0.4 : 1 }),
        node(184, 212, 'Cache', { w: 108, h: 72, sub: moved ? 'main now' : 'replica', c: moved ? 'hot' : 'lav', z: 17 }),
        db(298, s, 'sleep'),
        range(4).map(copy),
        s < 3 && txt(125, 300, 'every change', 14),
        dead && !moved && tag(s, 3, 66, 146, 'Down', 17),
        moved && tag(s, 4.4, 125, 318, 'Takes over', 18),
      );
    },
  ],
  [
    '',
    8.5,
    `Until the cache is back and full again, protect the database. Let in only what it can handle, and say no to the rest. This is ${term('shed', 'load shedding')}.`,
    (s) => {
      const n = range(24);
      const inside = n.filter((i) => i % 4 === 0 && s > 1.5 + i * 0.2).length;
      const refused = n.filter((i) => i % 4 > 0 && s > 1.1 + i * 0.2).length;
      return J(
        app(s),
        db(180, s, 'ok'),
        n.map((i) => {
          const t = s - 0.4 - i * 0.2;
          if (t < 0 || t > 1.4) return '';
          const x = 180 + ((i * 7) % 5) * 8 - 16;
          const ok = i % 4 === 0;
          const side = i % 2 ? 1 : -1;
          const k = ease(seg(t, 0.6, 1.3));
          const [u, v] =
            t < 0.6
              ? [x, mix(92, 138, t / 0.6)]
              : ok
                ? [mix(x, 180, k), mix(138, 198, k)]
                : [x + side * 110 * k, 138 + 20 * Math.sin(k * Math.PI) * -1 + 50 * k];
          return `<circle cx="${u}" cy="${v}" r="7" fill="${ok ? '#7fcfa8' : '#ec7fae'}" opacity="${!ok && k > 0.8 ? (1 - k) * 5 : 1}"/>`;
        }),
        `<rect x="104" y="146" width="62" height="10" rx="5" fill="var(--ink)"/><rect x="194" y="146" width="62" height="10" rx="5" fill="var(--ink)"/>`,
        txt(304, 156, 'Limit', 16),
        fade(s, 1.5, 62, 250, `${refused} refused`, 17, ALERT),
        fade(s, 1.5, 62, 274, '“try again later”', 14),
        fade(s, 1.5, 298, 250, `${inside} let in`, 17),
      );
    },
    'rate',
  ],
  [
    'Recap',
    10,
    'In an interview, never stop at “add a cache”. Say the hit rate you expect, how copies get fresh, and what happens when the cache is down.',
    recap([
      ['Worth it if', 'many reads, few changes'],
      ['90% to 95%', 'halves database reads'],
      ['On a write', 'database first, then delete'],
      ['Every copy', 'has a TTL as a safety net'],
      ['Popular key', 'one fetches, others wait'],
      ['Cache down', 'replica, or refuse the rest'],
    ]),
  ],
];

export const story: Story = {
  title: 'Caching',
  summary: 'Keep popular answers close',
  scenes: SCENES,
  more: [
    ['#caching-deep', 'Eviction rules and caching words'],
    ['#caching-why', 'Overload a database'],
    ['#caching-inside', 'Send requests'],
    ['#caching-break', 'Break the cache'],
    ['#caching-interview', 'Interview questions'],
  ],
};
