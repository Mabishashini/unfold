import {
  A,
  B,
  C,
  U1,
  U2,
  U3,
  app,
  big,
  box,
  db,
  ease,
  face,
  go,
  mix,
  pill,
  rain,
  recap,
  seg,
  srv,
  tag,
  txt,
  type Point,
  type Scene,
  type Story,
} from '../draw';

/* --- eviction: one entry leaves, user:4 comes in --- */
const leave = (s: number, name: string, meta: string[], v: number, pre?: (s: number) => number) => {
  const k = ease(seg(s, 2.8, 3.7)),
    n = ease(seg(s, 3.9, 4.6));
  return (
    big(
      box(
        0,
        s,
        meta.map((m, i) =>
          i === v
            ? n
              ? { t: 'user:4', v: 'new', hot: 1, dy: (1 - n) * -60, o: n }
              : { t: 'user:' + (i + 1), v: m, hot: s > 1.5 || (pre && pre(s) === i), dx: k * 190, o: 1 - k }
            : { t: 'user:' + (i + 1), v: m, hot: s < 1.5 && pre && pre(s) === i },
        ),
        'ok',
        '',
      ),
    ) +
    (n ? '' : pill(180, 34, 'user:4', 1)) +
    txt(180, 322, name, 24)
  );
};
const deepLines = (x?: number) => `<path d="M${A}L${C}M${A}L${B}${x ? 'M156 242H238' : ''}" stroke="var(--line)" stroke-width="1.4"/>`;
const CR: Point = [156, 242],
  DL: Point = [238, 242];
const SCENES: Scene[] = [
  [
    'Eviction rules',
    6.5,
    'The cache is full, so who leaves? LRU removes the entry unused for longest. A good default for most apps.',
    (s) => leave(s, 'LRU, least recently used', ['2 s ago', '40 s ago', '9 s ago'], 1),
  ],
  [
    '',
    6.5,
    'LFU removes the entry used the fewest times. Good for steady favourites, but old favourites can stay too long.',
    (s) => leave(s, 'LFU, least frequently used', ['9 uses', '5 uses', '1 use'], 2),
  ],
  [
    '',
    6,
    'FIFO removes whoever arrived first, even if it is still popular. Very simple to build.',
    (s) => leave(s, 'FIFO, first in first out', ['came 1st', 'came 2nd', 'came 3rd'], 0),
  ],
  [
    '',
    6,
    'Random just picks one. It needs no bookkeeping, and often does better than you would expect.',
    (s) => leave(s, 'Random', ['', '', ''], 1, (s) => Math.floor(s * 9) % 3),
  ],
  [
    '',
    6.5,
    'MRU removes the entry used most recently. It helps when you read a long list in a loop, over and over.',
    (s) => leave(s, 'MRU, most recently used', ['2 s ago', '40 s ago', '9 s ago'], 0),
  ],
  [
    '',
    7,
    'CLOCK gives a second chance. Used lately? Clear the mark and move on. The first one without a mark leaves.',
    (s) => leave(s, 'CLOCK, second chance', [s < 1.1 ? 'marked' : 'cleared', 'no mark', 'marked'], 1, (s) => (s < 1.4 ? 0 : 1)),
  ],
  [
    '',
    6.5,
    'Shortest TTL removes the entry that was about to expire anyway. Redis offers this rule too.',
    (s) => leave(s, 'Shortest TTL', ['50 s left', '8 s left', '30 s left'], 1),
  ],
  [
    '',
    7,
    'Segmented LRU has two areas. New entries are on trial, and a second use moves them to safety. Trial entries leave first.',
    (s) => leave(s, 'Segmented LRU', ['safe', 'safe', 'on trial'], 2),
  ],
  [
    '',
    7.5,
    'ARC keeps a recent side and a frequent side, and shifts the space between them as traffic changes.',
    (s) => {
      const f = 0.5 + 0.24 * Math.sin((s - 0.5) * 1.3),
        w = 300 * f;
      return `<rect x="30" y="110" width="300" height="110" rx="20" fill="var(--butter)" stroke="none"/><path d="M50 110h${w - 20}v110h${-(w - 20)}a20 20 0 0 1-20-20v-70a20 20 0 0 1 20-20z" fill="var(--lav)" stroke="none"/><g style="color:var(--ink)">${face(30 + w / 2, 152, 'ok', s)}${face(30 + w + (300 - w) / 2, 152, 'ok', s)}</g>${txt(30 + w / 2, 196, 'Recent', 15)}${txt(30 + w + (300 - w) / 2, 196, 'Frequent', 15)}${txt(180, 322, 'ARC, adaptive replacement', 22)}`;
    },
  ],
  [
    '',
    7.5,
    'W-TinyLFU guards the door. A newcomer gets in only if it is asked for more often than the one it would replace.',
    (s) => {
      const k = ease(seg(s, 0.6, 1.6)),
        b = ease(seg(s, 3.6, 4.8));
      return (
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
        ) +
        pill(mix(180, 340, b), mix(-20, 36, k) - b * 60, 'user:4, seen 2×', 1, 1 - b) +
        (s > 4.4 ? tag(s, 4.4, 180, 34, 'Rejected', 18) : '') +
        txt(180, 322, 'W-TinyLFU', 24)
      );
    },
  ],
  [
    'Ways to read and write',
    7,
    'Cache-aside had the app do the work. With read-through, the cache fetches missing data itself.',
    (s) =>
      deepLines(1) +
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
    'Write-through saves to the cache and the database before saying done. Fresh reads, slower writes.',
    (s) =>
      deepLines(1) +
      app(s) +
      box(86, s, s > 1.4 ? [{ t: 'price', v: '₹599' }] : []) +
      db(284, s, 'ok', s > 2.8 ? '₹599' : '') +
      go(s, 0.4, 1.4, A, C, '₹599', 1) +
      go(s, 1.8, 2.8, CR, DL, '₹599', 1) +
      (s > 3.6 ? tag(s, 3.6, 180, 128, 'Done', 20) : ''),
  ],
  [
    '',
    7.5,
    'Write-back says done at once and updates the database later. Very fast, but a crash in between loses data.',
    (s) =>
      deepLines(1) +
      app(s) +
      box(86, s, s > 1.4 ? [{ t: 'price', v: '₹599', hot: s < 5.4 }] : []) +
      db(284, s, 'ok', s > 5.4 ? '₹599' : '₹499') +
      go(s, 0.4, 1.4, A, C, '₹599', 1) +
      (s > 1.6 ? tag(s, 1.6, 180, 128, 'Done', 20) : '') +
      go(s, 4.4, 5.4, CR, DL, 'later', 1),
  ],
  [
    '',
    6.5,
    'Write-around skips the cache and goes straight to the database. Good for data that is rarely read back.',
    (s) =>
      deepLines() +
      app(s) +
      box(86, s, [], 'sleep') +
      db(284, s, 'ok', s > 1.6 ? 'Saved' : '') +
      go(s, 0.6, 1.6, A, B, 'log line', 1) +
      go(s, 2.6, 3.6, A, B, 'log line', 1) +
      go(s, 4.4, 5.4, A, B, 'log line', 1),
  ],
  [
    '',
    7,
    'Refresh-ahead renews a popular copy just before it expires, so nobody has to wait for it.',
    (s) => {
      const k = s < 3.6 ? 1 - s / 4.2 : 1 - (s - 3.6) / 9;
      return (
        deepLines(1) +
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
    'Famous problems',
    8.5,
    'Penetration: people ask for something that does not exist, so it always misses. Remember "not found" for a short time.',
    (s) => {
      const f = s > 5;
      return (
        deepLines() +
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
    'Avalanche: many copies expire together and the database is flooded. Jitter gives each a slightly different timer.',
    (s) => {
      const e = s < 1.6 ? 1 - s / 1.6 : 0,
        f = s > 5.4,
        q = s - 5.4;
      return (
        deepLines() +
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
    'Hot key: one celebrity profile overloads one cache machine. Keep copies of it on several machines.',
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
  ],
  [
    'Recap',
    10,
    'You do not need every rule in an interview. Know LRU and LFU well, and when each one fails.',
    recap([
      ['LRU', 'the usual default'],
      ['LFU', 'steady favourites'],
      ['W-TinyLFU, ARC', 'modern, mix both'],
      ['Write-through', 'fresh, slower writes'],
      ['Write-back', 'fast, can lose data'],
      ['Jitter', 'expiry spread out'],
    ]),
  ],
];

export const story: Story = {
  title: 'Caching, deeper',
  summary: 'Eviction rules and more',
  color: 'butter',
  scenes: SCENES,
  covers: [
    'LRU, LFU, FIFO, random, MRU, CLOCK, segmented LRU, ARC, W-TinyLFU',
    'Read-through, write-through, write-back, write-around, refresh-ahead',
    'Penetration, avalanche, hot key',
    'What to remember',
  ],
  more: [
    ['#caching-break', 'Compare LRU, LFU and FIFO yourself'],
    ['#caching-interview', 'Interview questions'],
  ],
};
