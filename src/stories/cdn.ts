import { term } from '../content/terms';
import { card, clamp, mix, recap, show, srv, tag, txt, type Point, type Scene, type Story } from '../draw';
import { ALERT, bar, dot, fade, grow, J, left, node, range, trip, wire } from './kit';
import { during, move, shape } from './shapes';

const ME: Point = [60, 196],
  EDGE: Point = [180, 130],
  ORIGIN: Point = [300, 196];
const three = (s: number, v = '') =>
  J(
    wire(ME, EDGE),
    wire(EDGE, ORIGIN),
    node(56, 214, 'You', { c: 'mint', w: 76, h: 60 }),
    node(180, 112, 'Edge', { w: 110, h: 54, sub: v || 'Chennai' }),
    srv(304, 172, s, 'ok', 'Origin'),
  );

const SCENES: Scene[] = [
  [
    'Distance is slow',
    10,
    'Your server is in Virginia, about 14,000 km from Chennai. Light in a glass cable needs about 140 ms to go there and back. Faster code cannot fix that.',
    (s) => {
      const k = clamp((s - 0.6) / 5.6);
      const out = k < 0.5;
      const q = out ? k * 2 : 2 - k * 2;
      // The cable is a curve from Chennai to Virginia.
      const x = mix(64, 296, q);
      const y = 190 + 4 * 62 * q * (1 - q);
      return J(
        shape('M64 190Q180 314 296 190', 'none', { line: '#b9a8e0', w: 6 }),
        node(64, 166, 'Chennai', { c: 'mint', w: 96, h: 60 }),
        srv(296, 110, s, 'ok', ''),
        txt(296, 96, 'Virginia', 15),
        txt(180, 284, '14,000 km', 17),
        s > 0.6 && k < 1 && dot(x, y, 10, out ? '#4b2340' : '#d9578f'),
        txt(180, 60, `${Math.round(k * 140)} ms`, 38),
        fade(s, 6.4, 180, 330, 'For one trip there and back', 17, ALERT),
      );
    },
  ],
  [
    '',
    10,
    `If the distance is the problem, move the files closer. A ${term('cdn', 'CDN')} keeps copies in hundreds of places. Each user gets a ${term('cdn-near', 'near one')}, so the trip takes about 10 ms.`,
    (s) => {
      const c: [string, number, number, number][] = [
        ['Chennai', 76, 84, -1],
        ['Frankfurt', 284, 84, 1],
        ['Tokyo', 76, 272, -1],
        ['São Paulo', 284, 272, 1],
      ];
      return J(
        c.map(([, x, y]) => wire([180, 178], [x, y])),
        srv(180, 136, s, 'ok', '', 0.95),
        c.map(([n, x, y], i) => node(x, y, n, { c: s > 1.6 + i * 0.3 ? 'lav' : 'card', w: 104 })),
        c.map(
          ([, x, y], i) =>
            s > 0.6 + i * 0.3 &&
            s < 1.7 + i * 0.3 &&
            dot(...move(s, 0.6 + i * 0.3, 1.6 + i * 0.3, [180, 178], [x + (180 - x) * 0.3, y < 180 ? 114 : 242]), 8, '#d9578f'),
        ),
        // The users of each city, and their short trips.
        c.flatMap(([, x, y, side], i) =>
          range(3).map((j) => {
            const from: Point = [x - 32 + j * 32, y < 180 ? 26 : 330];
            const to: Point = [x - 20 + j * 20, y < 180 ? 53 : 303];
            const t = (s - 3.4 - j * 0.35 - i * 0.1 + side * 0.05) % 1.2;
            return s > 3 && J(dot(from[0], from[1], 8, '#7fcfa8', show(s, 3)), s > 3.8 && s < 8.4 && dot(...move(t, 0.1, 0.9, from, to), 4, '#d9578f'));
          }),
        ),
        fade(s, 5, 180, 246, '10 ms', 20),
      );
    },
    'dnsdeep',
  ],
  [
    'How it works',
    8.5,
    `The first visitor waits. The near server, called the ${term('edge', 'edge')}, has no copy yet. So it asks your server, called the origin.`,
    (s) =>
      J(
        three(s, s > 5 ? 'photo saved' : ''),
        trip(s, 0.5, [ME, EDGE, ORIGIN], 'photo ?', 0, 1),
        trip(s, 3.2, [ORIGIN, EDGE, ME], 'photo', 1, 1.2),
        s > 1.6 && s < 3.2 && tag(s, 1.6, 180, 60, 'Miss', 17),
      ),
  ],
  [
    '',
    7.5,
    'Everyone after that gets the copy from the edge. It is quick, and your own server does nothing. One copy serves a whole city.',
    (s) =>
      J(
        three(s, 'photo saved'),
        range(4).map((i) => J(trip(s, 0.4 + i * 1.6, [ME, EDGE], 'photo ?', 0, 0.7), trip(s, 1.2 + i * 1.6, [EDGE, ME], 'photo', 1, 0.7))),
        s > 1.2 && tag(s, 1.2, 180, 60, 'Hit', 17),
        fade(s, 3, 300, 150, 'Resting', 14),
      ),
  ],
  [
    '',
    12.5,
    `It helps even when nothing can be stored. A new connection needs three ${term('rtt', 'round trips')}, there and back. With an edge, two of them are short.`,
    (s) => {
      // 300 pixels for 420 ms.
      const px = 300 / 420;
      const lane = (y: number, a: number, name: string, parts: [string, number, string][]) => {
        let x = 30;
        let at = a;
        const total = parts.reduce((n, p) => n + p[1], 0);
        return J(
          left(30, y - 20, name, 17),
          parts.map(([t, ms, c]) => {
            const w = ms * px;
            const time = ms / 120;
            const k = clamp((s - at) / time);
            const o = J(k > 0 && bar(x, y, Math.max(2, w * k - 2), 48, c), w > 60 && k === 1 && txt(x + w / 2, y + 30, t, 15));
            x += w;
            at += time + 0.1;
            return o;
          }),
          s > at && txt(x + (x > 250 ? -28 : 42), y + (x > 250 ? 74 : 31), `${total} ms`, 19, ALERT),
        );
      };
      return J(
        lane(78, 0.5, 'Straight to Virginia', [
          ['TCP', 140, 'butter'],
          ['TLS', 140, 'lav'],
          ['Page', 140, 'hot'],
        ]),
        lane(222, 5, 'Through an edge in Chennai', [
          ['TCP', 10, 'butter'],
          ['TLS', 10, 'lav'],
          ['Page', 150, 'hot'],
        ]),
        fade(s, 7.4, 180, 304, 'TCP and TLS end nearby', 16),
        fade(s, 8.8, 180, 332, 'The long line is already open', 16),
      );
    },
    'https',
  ],
  [
    'What may be stored',
    12.5,
    `The edge finds copies by address. With tracking tags in it, the same photo is stored twice and misses twice. So leave tags out of the ${term('cdn-key', 'cache key')}.`,
    (s) => {
      const good = s > 6.6;
      const t = good ? s - 6.4 : s;
      const second = t > 2.6;
      const saved = good ? (t > 1.9 ? ['cat.jpg'] : []) : s > 4.4 ? ['cat.jpg?from=mail', 'cat.jpg?from=chat'] : s > 1.9 ? ['cat.jpg?from=mail'] : [];
      return J(
        txt(180, 30, good ? 'Key: address without “from”' : 'Key: the full address', 17),
        t > 0.3 && !second && node(180, 72, 'cat.jpg?from=mail', { c: 'mint', w: 190, h: 40 }),
        second && node(180, 72, 'cat.jpg?from=chat', { c: 'mint', w: 190, h: 40 }),
        wire([180, 94], [180, 132], t > 0.6),
        bar(60, 134, 240, 126, 'lav'),
        txt(180, 156, 'Edge', 15),
        saved.map((n, i) => node(180, 184 + i * 44, n, { c: 'card', w: 200, h: 38 })),
        txt(
          180,
          304,
          good ? (second ? 'Second visit: hit' : 'First visit: miss') : second ? 'Second visit: miss again' : 'First visit: miss',
          19,
          good && second ? '' : ALERT,
        ),
        txt(180, 336, `Trips to the origin: ${good ? 1 : second ? 2 : 1}`, 16),
      );
    },
    'hash-tables',
  ],
  [
    '',
    12,
    'The origin did not say that Asha’s page is private. So the edge keeps it, and Ravi gets it too. Mark personal pages “private” or “no-store”.',
    (s) => {
      const fixed = s > 7.4;
      return J(
        wire([64, 110], [150, 170]),
        wire([64, 250], [150, 190]),
        wire([216, 180], [266, 180]),
        node(64, 92, 'Asha', { c: 'mint', w: 92, h: 52 }),
        node(64, 268, 'Ravi', { c: 'peach', w: 92, h: 52 }),
        `<rect x="134" y="134" width="88" height="92" rx="16" fill="var(--lav)"/>${txt(178, 160, 'Edge', 16)}`,
        s > 3 && !fixed && node(178, 194, 'Asha’s page', { c: 'hot', w: 84, h: 34, z: 13 }),
        fixed && txt(178, 198, 'empty', 15),
        srv(304, 138, s, 'ok', 'Origin'),
        s > 0.4 && s < 1.2 && dot(...move(s, 0.4, 1.2, [104, 130], [304, 180]), 8, '#4b2340'),
        s > 1.6 && s < 2.9 && node(...move(s, 1.6, 2.8, [266, 180], [178, 194]), 'Asha’s page', { c: 'hot', w: 84, h: 34, z: 13 }),
        s > 4 && s < 4.9 && dot(...move(s, 4, 4.8, [92, 234], [124, 210]), 8, '#4b2340'),
        s > 5.2 && !fixed && node(...move(s, 5.2, 6.4, [146, 246], [64, 322]), 'Asha’s page', { c: 'hot', w: 84, h: 34, z: 13 }),
        during(s, 6.4, 7.3, txt(200, 328, 'a data leak', 18, ALERT)),
        during(s, 7.6, 99, card(112, 22, 232, ['Cache-Control: private'], 1, 'butter')),
        during(s, 8, 99, txt(224, 290, 'Now nothing is kept', 17)),
      );
    },
  ],
  [
    'Keeping it fresh',
    12.5,
    `The origin says ${term('cachecontrol', 'how long a copy lives')}. After that, the edge asks: still version 7? A tiny ${term('cdn-304', '304')} says yes, and no photo is sent again.`,
    (s) => {
      const again = grow(s, 8.6, 9.2);
      const k = s < 8.6 ? 1 - clamp((s - 0.6) / 4) : again;
      return J(
        card(42, 24, 276, ['Cache-Control: max-age=3600', 'ETag: "v7"'], 1, 'butter'),
        bar(42, 100, 276, 22, 'card'),
        bar(42, 100, 276 * k, 22, 'hot'),
        txt(180, 152, `${Math.round(60 * k)} minutes left`, 19),
        wire([128, 236], [262, 236]),
        node(76, 236, 'Edge', { w: 104, h: 84, sub: 'photo, v7' }),
        srv(298, 194, s, 'ok', 'Origin'),
        trip(
          s,
          5.2,
          [
            [128, 236],
            [262, 236],
          ],
          'v7 ?',
          0,
          1.3,
        ),
        trip(
          s,
          7.1,
          [
            [262, 236],
            [128, 236],
          ],
          '304',
          1,
          1.3,
        ),
        fade(s, 9, 180, 338, 'Same copy, one more hour', 17),
      );
    },
  ],
  [
    '',
    11,
    `You release new code, but edges still hold the old file. So give the new file a new name. No old copy can match it. Or ${term('purge', 'purge')}: delete it on every edge.`,
    (s) => {
      const fresh = s > 2.2;
      const k = grow(s, 5, 6);
      return J(
        txt(180, 30, 'index.html, kept only briefly', 15),
        card(50, 42, 260, ['&lt;script src=', fresh ? '  "app.b2.js">' : '  "app.a1.js">'], 1, fresh ? 'mint' : 'card'),
        during(s, 2.2, 5, txt(180, 124, 'a new name for new code', 16, ALERT)),
        s > 3 && wire([180, 136], [180, 186], true),
        bar(40, 190, 280, 130, 'lav'),
        txt(180, 214, 'Edge', 16),
        node(110, 264, 'app.a1.js', { c: 'card', w: 116, h: 54, o: fresh ? 0.45 : 1, sub: fresh ? 'not asked for' : '' }),
        k > 0 &&
          `<g opacity="${k}" transform="translate(${60 * (1 - k)} 0)">${node(250, 264, 'app.b2.js', { c: 'mint', w: 116, h: 54, sub: 'from origin' })}</g>`,
        during(s, 3.6, 5, txt(250, 268, 'not here', 16, ALERT)),
        fade(s, 6.6, 180, 346, 'Such files can be kept for a year', 16),
      );
    },
  ],
  [
    'More to know',
    8,
    `Most CDNs ${term('pullpush', 'pull')} a file when someone first asks. For a big launch, you can push it out before anyone does.`,
    (s) =>
      J(
        txt(96, 44, 'Pull', 20),
        txt(264, 44, 'Push', 20),
        [96, 264].map((x) => J(wire([x, 100], [x, 206]), srv(x, 62, s, 'ok', '', 0.7), node(x, 226, 'Edge', { w: 100 }))),
        fade(s, 0.6, 96, 290, 'User asks first', 15),
        trip(
          s,
          1,
          [
            [96, 206],
            [96, 118],
          ],
          '?',
          0,
          0.8,
        ),
        trip(
          s,
          2,
          [
            [96, 118],
            [96, 206],
          ],
          'file',
          1,
          0.8,
        ),
        fade(s, 3.4, 264, 290, 'Ready before', 15),
        trip(
          s,
          3.8,
          [
            [264, 118],
            [264, 206],
          ],
          'file',
          1,
          0.9,
        ),
      ),
  ],
  [
    '',
    11.5,
    `A hit song’s cover expires everywhere at once. Six edges, six requests. Put one more layer in between, an ${term('cdn-shield', 'origin shield')}. It asks once, and all share the answer.`,
    (s) => {
      const on = s > 5;
      const xs = range(6).map((i) => 40 + i * 56);
      const k = grow(s, 5, 5.8);
      return J(
        xs.map((x) => wire([x, 84], on ? [180 + (x - 180) * 0.3, 168] : [180 + (x - 180) * 0.12, 250])),
        on && wire([180, 200], [180, 250]),
        xs.map((x) => node(x, 62, 'Edge', { w: 50, h: 44, z: 14 })),
        k > 0 && node(180, 184, 'Shield', { c: 'mint', w: 150 * k + 10, h: 40, o: k }),
        srv(180, 250, s, !on && s > 1.6 && s < 4 ? 'stress' : 'ok', '', 0.85),
        txt(270, 292, 'Origin', 15),
        !on &&
          xs.map(
            (x, i) => s > 0.5 + i * 0.05 && s < 1.7 + i * 0.05 && dot(...move(s, 0.5 + i * 0.05, 1.6 + i * 0.05, [x, 84], [180 + (x - 180) * 0.12, 250]), 8),
          ),
        on && xs.map((x) => s > 6.2 && s < 7.2 && dot(...move(s, 6.2, 7.1, [x, 84], [180 + (x - 180) * 0.3, 166]), 8)),
        s > 7.5 && s < 8.3 && dot(...move(s, 7.5, 8.2, [180, 204], [180, 250]), 9, '#d9578f'),
        during(s, 1.8, 4.6, txt(76, 292, '6 requests', 19, ALERT)),
        during(s, 8.2, 99, txt(76, 292, '1 request', 19)),
      );
    },
    'video',
  ],
  [
    'Recap',
    10,
    'In an interview, add a CDN for images, video or users far away. Then name the cache key, how copies expire, and what must never be stored.',
    recap([
      ['Why it helps', 'distance, not slow code'],
      ['Nothing to store?', 'still saves 2 long trips'],
      ['Personal page', 'private or no-store'],
      ['Too many misses', 'check the cache key'],
      ['New version', 'new file name'],
      ['All expire at once', 'an origin shield'],
    ]),
  ],
];

export const story: Story = {
  title: 'CDN',
  summary: 'Files from a place near you',
  scenes: SCENES,
  more: [
    ['#cdn-interview', 'Interview questions'],
    ['#caching', 'Watch caching'],
  ],
};
