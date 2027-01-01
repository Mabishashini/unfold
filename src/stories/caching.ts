import { A, B, C, MID, U1, U2, U3, app, big, lines, box, db, ease, go, mix, pill, rain, recap, seg, tag, txt, type Scene, type Story } from '../draw';
import { term } from '../content/terms';
import { ALERT, fade, J, node, range } from './kit';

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
    `A ${term('cache', 'cache')} is a small, fast store that keeps a copy of answers people ask for often.`,
    (s) => {
      const k = ease(seg(s, 0.3, 1.4)),
        r = seg(s, 2.9, 3);
      return (
        (k === 1 ? lines() : '') + app(s) + db(mix(180, 284, k), s) + box(mix(-90, 86, k), s, r ? [U1] : []) + go(s, 1.9, 3, [284, 210], [86, 232], 'copy', 1)
      );
    },
  ],
  [
    '',
    7,
    'It keeps data in memory, ready to hand over. In this example it takes 1 ms, while the database takes 20 ms.',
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
    6,
    `The app always asks the cache first. The first time, the copy is not there. That is a ${term('miss', 'cache miss')}.`,
    (s) => lines() + app(s) + box(86, s) + db(284, s) + go(s, 0.5, 1.5, A, C, 'user:1 ?') + (s > 1.6 ? tag(s, 1.6, 86, 150, 'Miss') : ''),
  ],
  [
    '',
    7,
    'So the app reads it from the database, then saves a copy in the cache for next time.',
    (s) =>
      lines() +
      app(s) +
      box(86, s, s > 4.6 ? [{ ...U1, hot: s < 5.6 }] : []) +
      db(284, s) +
      go(s, 0.3, 1.3, A, B, 'user:1 ?') +
      go(s, 1.8, 2.8, B, A, 'Asha', 1) +
      go(s, 3.4, 4.6, A, [86, 225], 'Asha', 1),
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
    `Check the cache, ask the database if you must, save the copy. This pattern is called ${term('aside', 'cache-aside')}.`,
    (s) =>
      lines() +
      app(s) +
      box(86, s, s > 4 ? [U1] : []) +
      db(284, s) +
      go(s, 0.4, 1.4, A, C, '1') +
      go(s, 2, 3, A, B, '2') +
      go(s, 3.4, 4.2, A, C, '3', 1) +
      (s > 0.8 ? txt(62, 128, '1. Check', 15) : '') +
      (s > 2.4 ? txt(292, 128, '2. Read', 15) : '') +
      (s > 3.8 ? txt(62, 150, '3. Save', 15, 'fill:var(--hotink)') : ''),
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
    'Keeping it small and fresh',
    5.5,
    'Memory costs money, so a cache is small. This one is full, and a new entry wants to come in.',
    (s) =>
      big(box(0, s, [U1, U2, U3], s > 2 ? 'stress' : 'ok', '')) +
      (s > 0.8 ? pill(180, mix(-20, 38, ease(seg(s, 0.8, 1.8))) + (s > 1.8 ? Math.sin(s * 14) * 3 : 0), 'user:4', 1) : ''),
  ],
  [
    '',
    7,
    `Something must leave. That is ${term('evict', 'eviction')}. The ${term('lru', 'LRU')} rule removes the one nobody has used for longest.`,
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
              n ? { t: 'user:4', v: 'new', hot: 1, dy: (1 - n) * -70, o: n } : { t: 'user:2', v: '40 s ago', hot: s > 1.4, dx: k * 190, o: 1 - k },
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
    `Copies also get old. A ${term('ttl', 'TTL')} is a timer on each one. When it runs out, the copy is thrown away.`,
    (s) => {
      const k = seg(s, 0.6, 4),
        g = ease(seg(s, 4, 4.6));
      return (
        big(box(0, s, [g < 1 ? { ...U1, ttl: 1 - k, dy: g * 30, o: 1 - g, hot: k > 0.99 } : null, U2, U3], 'ok', '')) +
        (s < 4 ? txt(180, 40, `${Math.ceil(30 * (1 - k))} s left`, 24) : tag(s, 4.1, 180, 36, 'Expired'))
      );
    },
  ],
  [
    '',
    8.5,
    `If the real data changes first, the app deletes the copy. That is ${term('inval', 'invalidation')}. The next read brings the new price.`,
    (s) => {
      const v = s > 1.7 ? '₹599' : '₹499';
      return (
        lines() +
        app(s) +
        box(86, s, s < 3.7 ? [{ t: 'price', v: '₹499', hot: s > 1.7 }] : s > 7 ? [{ t: 'price', v: '₹599' }] : []) +
        db(284, s, 'ok', v) +
        go(s, 0.6, 1.6, A, B, '₹599', 1) +
        (s > 1.8 && s < 3.7 ? txt(86, 344, 'Old price', 15, 'fill:var(--hotink)') : '') +
        go(s, 2.7, 3.6, A, C, 'delete') +
        go(s, 4.8, 5.7, B, A, '₹599', 1) +
        go(s, 6, 7, A, [86, 232], '₹599', 1)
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
    `The fix is to let one request fetch it while the others wait. This is a ${term('flight', 'single-flight lock')}.`,
    (s) => {
      let o = '';
      for (let i = 0; i < 9; i++) {
        const x = 40 + (i % 3) * 22,
          y = 110 + ((i / 3) | 0) * 20,
          k = ease(seg(s, 5.2 + i * 0.08, 6 + i * 0.08));
        if (k < 1) o += `<circle cx="${mix(x, 86, k)}" cy="${mix(y, 226, k)}" r="7" fill="var(--ink)"/>`;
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
        go(s, 3.9, 4.9, A, [86, 225], 'Asha', 1)
      );
    },
  ],
  [
    '',
    6,
    'If the whole cache goes down, all the traffic lands on the database, and it can go down too.',
    (s) => {
      const x = s > 0.9;
      return (
        lines() +
        (x ? rain(s, 1, 60, 0.08, A, B, 28) : rain(s, -0.8, 30, 0.1, A, C, 14)) +
        app(s) +
        box(86, s, x ? [] : [U1, U2, U3], x ? 'dead' : 'ok') +
        db(284, s, s > 2.2 ? 'stress' : 'ok') +
        (x ? tag(s, 0.9, 86, 150, 'Down') : '')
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
    `No spare? Then protect the database. Let in only what it can handle, and refuse the rest at once. That is ${term('shed', 'load shedding')}.`,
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
    'In an interview, never stop at “add a cache”. Say how copies get fresh, and what happens when the cache is empty or down.',
    recap([
      ['Good for', 'read often, changed rarely'],
      ['On a miss', 'read, then save a copy'],
      ['90% to 95%', 'halves database reads'],
      ['Every copy', 'needs a time limit'],
      ['Data changed', 'delete the copy'],
      ['Popular key', 'one fetches, others wait'],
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
