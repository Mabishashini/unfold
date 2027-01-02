import { term } from '../content/terms';
import { card, recap, show, tag, txt, type Scene, type Story } from '../draw';
import {
  ALERT,
  asks,
  bar,
  dot,
  fade,
  grow,
  J,
  left,
  node,
  path,
  pathTime,
  range,
  store,
  sums,
  trip,
  wire,
  whole,
  type Link,
  type Parts,
  type Step,
} from './kit';

const PARTS: Parts = {
  user: [180, 30, 'Browser', 'mint'],
  lb: [180, 96, 'Load balancer', 'card', 116],
  make: [78, 166, 'Create service', 'peach', 118],
  open: [268, 166, 'Redirect service', 'sky', 130],
  ids: [56, 244, 'Counter', 'lav', 80],
  db: [172, 244, 'Key-value store', 'butter', 120],
  cache: [308, 244, 'Cache', 'lav', 76],
  queue: [252, 300, 'Queue', 'peach', 76],
  stats: [110, 300, 'Analytics database', 'mint', 148],
};
const LINKS: Link[] = [
  ['user', 'lb'],
  ['lb', 'make'],
  ['lb', 'open'],
  ['make', 'ids'],
  ['make', 'db'],
  ['open', 'cache'],
  ['open', 'db'],
  ['open', 'queue'],
  ['queue', 'stats'],
];
const WRITE: Step[] = [
  ['user', 'lb', 'Someone pastes a long link'],
  ['lb', 'make', 'Any free server can take it'],
  ['make', 'ids', 'Take the next number, make the code'],
  ['make', 'db', 'Save the code with its long link'],
];
const READ: Step[] = [
  ['user', 'lb', 'Someone opens a short link'],
  ['lb', 'open', 'Reads have their own service'],
  ['open', 'cache', 'Look in the cache first'],
  ['open', 'db', 'Not there? Ask the store'],
];
const ASYNC: Step[] = [
  ['open', 'queue', 'Leave a note: one click'],
  ['queue', 'stats', 'Count the notes later'],
];

const SCENES: Scene[] = [
  [
    'What we are building',
    8,
    'Paste a long link and get a short one. Anyone who opens the short one lands on the long page.',
    (s) =>
      J(
        card(20, 50, 320, ['https://shop.example/sale/shoes', '?color=pink&amp;size=6&amp;from=story'], show(s, 0.3)),
        s > 1.8 && wire([180, 110], [180, 150], true),
        s > 2.2 && node(180, 178, 'unf.ld/k7Qp2xB', { c: 'mint', w: 220, h: 54, z: 19, o: show(s, 2.2) }),
        s > 4 && wire([180, 208], [180, 242], true),
        s > 4.4 && node(180, 268, 'The shoes page', { c: 'peach', w: 180, h: 50, z: 17, o: show(s, 4.4) }),
      ),
  ],
  [
    'Ask before you draw',
    8.5,
    `Start with ${term('requirements', 'requirements')}. The answers decide the design, and interviewers want to see you ask.`,
    (s) =>
      asks(s, [
        ['Can links be edited?', 'No'],
        ['Do they expire?', 'If you want'],
        ['Do we count clicks?', 'Yes'],
        ['What matters most?', 'Fast opening'],
      ]),
  ],
  [
    'The numbers',
    9.5,
    'Say people make 100 million links a month. That is only 40 a second. But say each is opened about 100 times: 4,000 reads a second.',
    (s) =>
      sums(s, [
        ['New links each month', '100 million'],
        ['New links a second', '40'],
        ['Opens for each link', '100'],
        ['Opens a second', '4,000'],
      ]),
  ],
  [
    '',
    8.5,
    'Storage is small. Five years of links fit in about 3 TB. So the hard part is reading fast, not space.',
    (s) =>
      sums(s, [
        ['One link', '500 bytes'],
        ['Links in five years', '6 billion'],
        ['All of it', '3 TB'],
      ]),
  ],
  [
    'Two calls',
    9,
    `The whole API is two calls. One makes a link. The other answers with a ${term('redirect', 'redirect')}: go there instead.`,
    (s) =>
      J(
        left(24, 40, 'Make one', 15),
        card(20, 52, 320, ['POST /links', '{ "url": "https://shop..." }'], show(s, 0.4), 'mint'),
        card(20, 112, 320, ['201  unf.ld/k7Qp2xB'], show(s, 1.6)),
        s > 3 && left(24, 188, 'Open one', 15),
        card(20, 200, 320, ['GET /k7Qp2xB'], show(s, 3.2), 'sky'),
        card(20, 242, 320, ['302  Location: https://shop...'], show(s, 4.4)),
      ),
  ],
  [
    '',
    9.5,
    'With 301, the browser remembers and may never ask us again. With 302, it asks each time, so we can count clicks.',
    (s) =>
      J(
        [
          ['301, moved for good', 'mint'],
          ['302, moved for now', 'lav'],
        ].map(([t, c], i) => {
          const y = 78 + i * 134;
          return J(
            txt(180, y - 40, t, 16),
            node(62, y, 'Browser', { c: 'card', w: 92 }),
            node(298, y, 'Us', { c, w: 92 }),
            wire([108, y], [252, y]),
            range(3).map(
              (n) =>
                (i === 1 || n === 0) &&
                trip(
                  s,
                  0.6 + n * 2,
                  [
                    [112, y],
                    [248, y],
                  ],
                  'open',
                  i,
                  1.1,
                ),
            ),
            fade(s, 5.6, 180, y + 46, i ? 'We see 3 clicks' : 'We see 1 click of 3', 15, i ? '' : ALERT),
          );
        }),
      ),
  ],
  [
    'Making the code',
    9,
    `How long should a code be? With small letters, big letters and digits, there are 62 signs: ${term('base62', 'base 62')}. Seven of them give 3.5 trillion codes.`,
    (s) =>
      J(
        [...'k7Qp2xB'].map((c, i) => node(36 + i * 48, 76, c, { c: 'mint', w: 42, h: 54, z: 22, o: show(s, 0.3 + i * 0.25) })),
        [
          ['5 characters', '916 million', 40],
          ['6 characters', '57 billion', 120],
          ['7 characters', '3.5 trillion', 328],
        ].map(([a, b, w], i) =>
          J(
            s > 2.6 + i && left(16, 148 + i * 58, a as string, 14),
            s > 2.6 + i && `<text x="344" y="${148 + i * 58}" text-anchor="end" style="font-size:15px;font-weight:600">${b}</text>`,
            bar(16, 156 + i * 58, (w as number) * grow(s, 2.6 + i, 3.4 + i), 18, i === 2 ? 'hot' : 'lav'),
          ),
        ),
      ),
  ],
  [
    '',
    9,
    `Idea one: ${term('hashing', 'hash')} the long link and keep seven characters. But two links can get the same code, so you must check.`,
    (s) =>
      J(
        node(90, 60, 'Link A', { c: 'mint', w: 110 }),
        node(270, 60, 'Link B', { c: 'peach', w: 110 }),
        wire([90, 84], [90, 116]),
        wire([270, 84], [270, 116]),
        node(90, 138, 'hash', { c: 'lav', w: 110, h: 40 }),
        node(270, 138, 'hash', { c: 'lav', w: 110, h: 40 }),
        s > 1.6 &&
          J(wire([90, 158], [160, 206], true), wire([270, 158], [200, 206], true), node(180, 228, 'k7Qp2xB', { c: 'card', w: 150, z: 18, o: show(s, 1.6) })),
        s > 3.4 && tag(s, 3.4, 180, 282, 'Same code', 18),
        fade(s, 5, 180, 314, 'Add something to one, and hash again', 14.5),
      ),
  ],
  [
    '',
    9,
    'Idea two: count. Give each link the next number and write it in base 62. No two can ever be the same.',
    (s) =>
      J(
        range(3).map((i) => {
          const a = 0.4 + i * 1.5,
            y = 70 + i * 72;
          return (
            s > a &&
            J(
              node(66, y, `${125 + i}`, { c: 'butter', w: 92, h: 50, z: 20, o: show(s, a) }),
              txt(180, y + 5, `2 × 62 + ${1 + i}`, 16),
              node(294, y, `2${1 + i}`, { c: 'mint', w: 92, h: 50, z: 20, o: show(s, a + 0.5) }),
            )
          );
        }),
        fade(s, 5.4, 180, 286, 'Start very high, and codes have 7 characters', 14.5),
      ),
  ],
  [
    '',
    12.5,
    `But every link asks the same counter. It gets too busy, and if it dies, all stops: a ${term('spof', 'single point of failure')}. So each server takes a ${term('idblock', 'block of numbers')}.`,
    (s) => {
      const blocks = s > 4.6;
      const t = s - 4.6;
      const asked = Math.floor(Math.max(0, s - 0.8) / 0.16);
      const given = Math.min(3, Math.max(0, Math.floor((t + 0.1) / 1)));
      return J(
        node(180, 54, 'Counter', {
          w: 176,
          c: blocks ? 'lav' : 'hot',
          sub: blocks ? `asked ${given} ${given === 1 ? 'time' : 'times'}` : `asked ${asked} times`,
          h: 58,
        }),
        ['1 to 1,000', '1,001 to 2,000', '2,001 to 3,000'].map((label, i) => {
          const x = 64 + i * 116;
          const a = 0.1 + i;
          return J(
            wire([180, 84], [x, 150]),
            !blocks &&
              range(9).map((n) => {
                const k = (s - 0.3 - n * 0.48 - i * 0.16) / 0.5;
                return k > 0 && k < 1 && dot(x + (180 - x) * k, 150 - 66 * k, 6);
              }),
            blocks &&
              trip(
                t,
                a,
                [
                  [180, 84],
                  [x, 150],
                ],
                'block',
                1,
                0.9,
              ),
            node(x, 176, `Server ${i + 1}`, { c: 'sky', w: 104, h: 50 }),
            t > a + 1 && txt(x, 224, label, 13.5),
            t > a + 1 && bar(x - 46, 236, 92, 12, 'card'),
            blocks && bar(x - 46, 236, 92 * grow(t, a + 1, a + 7), 12, 'hot'),
          );
        }),
        !blocks && fade(s, 0.8, 180, 268, 'Every new link waits for it', 16, ALERT),
        !blocks && fade(s, 1.8, 180, 296, 'If it stops, no new links', 16, ALERT),
        fade(s, 8.2, 180, 292, '3,000 links, only 3 questions', 17),
        fade(s, 9.4, 180, 320, 'A crash wastes a few numbers. We have plenty.', 14.5),
      );
    },
    'unique-ids',
  ],
  [
    'Where links live',
    9,
    `We only ever ask one thing: this code, which link? That is what a ${term('kv', 'key-value store')} is for. Too many links? ${term('sharding', 'Shard')} by the code.`,
    (s) =>
      J(
        node(180, 46, 'k7Qp2xB', { c: 'mint', w: 150, z: 18 }),
        range(3).map((i) =>
          J(
            wire([180, 70], [66 + i * 114, 130]),
            store(66 + i * 114, 130, s, { v: `${i + 1}`, label: `Shard ${i + 1}`, color: i === 1 && s > 1.8 ? 'mint' : 'butter' }),
          ),
        ),
        trip(
          s,
          0.6,
          [
            [180, 70],
            [180, 134],
          ],
          'k7Q...',
          1,
          1.1,
        ),
        card(40, 236, 280, ['k7Qp2xB  https://shop.exa...', 'expires  30 June 2030'], show(s, 2.6)),
      ),
    'shard',
  ],
  [
    'Opening fast',
    9.5,
    `A few links get most of the clicks. Keep those in a ${term('cache', 'cache')}, and most opens never touch the database.`,
    (s) =>
      J(
        node(54, 110, 'Browser', { c: 'mint', w: 84 }),
        node(180, 110, 'Open links', { c: 'sky', w: 96 }),
        node(302, 60, 'Cache', { w: 92, h: 54 }),
        wire([96, 110], [132, 110]),
        wire([228, 110], [256, 66]),
        wire([228, 110], [268, 164]),
        store(302, 140, s, { label: 'Links' }),
        range(10).map((i) =>
          trip(
            s,
            0.4 + i * 0.5,
            i === 6
              ? [
                  [96, 110],
                  [228, 110],
                  [256, 66],
                  [228, 110],
                  [268, 168],
                ]
              : [
                  [96, 110],
                  [228, 110],
                  [256, 66],
                ],
            '?',
            i !== 6,
            0.6,
          ),
        ),
        s > 3 && J(bar(30, 262, 300, 22, 'card'), bar(30, 262, 300 * 0.9 * grow(s, 3, 5), 22, 'hot')),
        fade(s, 3, 180, 308, '90% answered from memory', 16),
      ),
  ],
  [
    'Counting clicks',
    9,
    `People should not wait for our statistics. Redirect first, drop a note in a ${term('mq', 'queue')}, and count later.`,
    (s) =>
      J(
        node(60, 80, 'Browser', { c: 'mint', w: 92 }),
        node(212, 80, 'Open links', { c: 'sky', w: 104 }),
        wire([106, 80], [160, 80]),
        trip(
          s,
          0.4,
          [
            [106, 80],
            [160, 80],
            [106, 80],
          ],
          'go',
          1,
          0.8,
        ),
        fade(s, 2, 60, 128, 'Already gone', 14.5),
        wire([212, 104], [212, 160]),
        node(212, 184, 'Queue', { c: 'butter', w: 130, h: 48 }),
        range(4).map((i) =>
          trip(
            s,
            2.4 + i * 0.5,
            [
              [212, 104],
              [212, 160],
            ],
            '+1',
            0,
            0.6,
          ),
        ),
        wire([212, 208], [212, 254]),
        node(212, 280, 'Statistics', { c: 'peach', w: 180, h: 52, sub: `${Math.round(1204 + 4 * grow(s, 5, 7))} clicks`, o: show(s, 4) }),
      ),
    'event-log',
  ],
  [
    'The whole design',
    pathTime(WRITE),
    `Now put it together, one path at a time. First the ${term('writepath', 'write path')}: making a short link.`,
    path(PARTS, LINKS, WRITE),
  ],
  [
    '',
    pathTime(READ),
    `The ${term('readpath', 'read path')}: opening a link. This happens 100 times more often, so it has its own service and a cache.`,
    path(PARTS, LINKS, READ),
  ],
  [
    '',
    pathTime(ASYNC),
    `The ${term('asyncpath', 'async path')}: counting clicks. The person has already left, so this can take its time.`,
    path(PARTS, LINKS, ASYNC),
  ],
  ['', 4, 'Here is all of it. Can you find the write path, the read path and the async path yourself?', whole(PARTS, LINKS, 4)],
  [
    'What can break?',
    9.5,
    `Expect this question. If the cache dies, ${term('replica', 'replicas')} carry the reads. If the counter dies, old links still open.`,
    (s) =>
      J(
        [
          ['Cache is down', 'Slower, still works', 'mint'],
          ['Counter is down', 'Use the block you have', 'mint'],
          ['One shard is down', 'Its replica takes over', 'mint'],
          ['Spam links', 'Limit links per user', 'butter'],
        ].map(
          ([a, b, c], i) =>
            s > 0.3 + i * 1.5 &&
            `<g opacity="${show(s, 0.3 + i * 1.5)}">${node(88, 56 + i * 68, a, { c: 'peach', w: 144, h: 50, z: 14 })}${dot(174, 56 + i * 68, 3)}${node(264, 56 + i * 68, b, { c, w: 162, h: 50, z: 14 })}</g>`,
        ),
      ),
  ],
  [
    'Recap',
    10,
    'In an interview, go in this order: ask, count, API, data, then the slow or risky parts.',
    recap([
      ['Say first', '100 reads for each write'],
      ['Code length', '7 characters is plenty'],
      ['No clashes', 'count, do not guess'],
      ['Counter', 'give each server a block'],
      ['Speed', 'cache the popular links'],
      ['301 or 302?', '302 if you count clicks'],
    ]),
  ],
];

export const story: Story = {
  title: 'URL shortener',
  summary: 'Tiny links that open instantly',
  scenes: SCENES,
  more: [
    ['#url-interview', 'Interview questions'],
    ['#caching', 'Watch caching'],
    ['#shard', 'Watch sharding'],
  ],
};
