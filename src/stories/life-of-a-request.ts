import { term } from '../content/terms';
import { clamp, mix, recap, show, srv, tag, txt, type Point, type Scene, type Story } from '../draw';
import { ALERT, bar, dot, fade, grow, head, J, left, node, range, store, trip, wire } from './kit';
import { cell, during, follow, move, shape } from './shapes';

const L: Point = [98, 150],
  R: Point = [262, 150];
const mono = (x: number, y: number, t: string, z = 15, more = '') =>
  `<text x="${x}" y="${y}" text-anchor="middle" style="font:500 ${z}px 'Geist Mono',monospace;${more}">${t}</text>`;
/** An arrow between the two life lines of the handshake, which grows from second `a`. */
const arrow = (s: number, a: number, y: number, toServer: boolean, label: string, c = '#8d76c4') => {
  if (s < a) return '';
  const k = clamp((s - a) / 0.9);
  const [x0, x1] = toServer ? [76, 284] : [284, 76];
  const at: Point = [mix(x0, x1, k), y + 26 * k];
  return J(shape(`M${x0} ${y}L${at}`, 'none', { line: c, w: 2.5 }), head([x0, y], at, c), k >= 1 && txt(180, y - 2, label, 15.5));
};
const URL_PARTS: [string, string, string, string, number][] = [
  ['https://', 'how to talk', 'private, and checked', 'mint', 82],
  ['example.com', 'who to ask', 'the name of a server', 'hot', 112],
  ['/shoes', 'what to get', 'one page of the shop', 'butter', 64],
];
const TRIPS: [string, string[], number, string][] = [
  ['Server in the US', ['TCP', 'TLS', 'page'], 200, '600 ms'],
  ['The same, with HTTP/3', ['TCP + TLS', 'page'], 200, '400 ms'],
  ['A CDN in your city', ['', '', ''], 10, '30 ms'],
];
const FILES: [string, number, number, string][] = [
  ['page', 0, 0.3, 'hot'],
  ['style.css', 0.3, 0.56, 'lav'],
  ['shop.js', 0.3, 0.66, 'sky'],
  ['shoe.jpg', 0.3, 0.95, 'butter'],
];
const FAILS: [string, string, string][] = [
  ['DNS', 'Address not found', 'butter'],
  ['TCP', 'Timed out, or refused', 'mint'],
  ['TLS', 'Connection not private', 'lav'],
  ['Balancer', '502 or 503: no good server', 'sky'],
  ['App', '500: a bug in the code', 'peach'],
];

const SCENES: Scene[] = [
  [
    'Reading the address',
    9.5,
    'You type an address and press enter. First, the browser cuts it into three parts: how to talk, who to ask, and what to get.',
    (s) => {
      const xs = [91, 188, 276];
      return J(
        bar(36, 30, 288, 54, 'card'),
        `<g opacity="0.3">${mono(180, 62, 'https://example.com/shoes', 17)}</g>`,
        URL_PARTS.map(([t, a, b, c, w], i) => {
          const at = 1 + i * 2;
          const [x, y] = move(s, at, at + 1, [xs[i], 57], [88, 146 + i * 74]);
          const k = grow(s, at, at + 1);
          return J(
            bar(x - w / 2 - 6 * k - 1, y - 20 - 4 * k, w + 12 * k, 40 + 8 * k, c, grow(s, 0.3, 0.8)),
            mono(x, y + 5, t),
            fade(s, at + 1, 254, y - 2, a, 18),
            fade(s, at + 1, 254, y + 20, b, 15, 'fill:var(--dim)'),
          );
        }),
      );
    },
  ],
  [
    'Finding the server',
    7.5,
    `Computers find each other by number, not by name. ${term('dns', 'DNS')} turns the name into an IP address.`,
    (s) =>
      J(
        wire(L, R),
        node(54, 150, 'Browser', { c: 'mint', w: 88, h: 84 }),
        node(306, 150, 'DNS', { c: 'butter', w: 88, h: 84 }),
        trip(s, 0.6, [L, R], 'example.com ?', 0, 1.4),
        trip(s, 2.6, [R, L], '203.0.113.10', 1, 1.4),
        s > 4.4 && tag(s, 4.4, 180, 260, 'Now it has an address', 17),
      ),
    'dnsdeep',
  ],
  [
    '',
    9,
    `What if nobody near knows the number? A ${term('resolver', 'resolver')} asks step by step: first the root, then .com, then the site itself.`,
    (s) => {
      const y = [70, 160, 250],
        names = ['Root', '.com', 'example.com'],
        says = ['ask .com', 'ask example.com', '203.0.113.10'];
      return J(
        y.map((v) => wire([116, 160], [232, v])),
        node(64, 160, 'Resolver', { c: 'lav', w: 100, h: 60 }),
        names.map((n, i) => node(290, y[i], n, { c: 'butter', w: 112 })),
        y.map((v, i) =>
          trip(
            s,
            0.5 + i * 2.5,
            [
              [116, 160],
              [232, v],
              [116, 160],
            ],
            i === 2 && s > 6.4 ? 'found' : '?',
            i === 2 && s > 6.4,
            0.9,
          ),
        ),
        y.map((v, i) => fade(s, 1.6 + i * 2.5, 290, v + 40, says[i], 13)),
      );
    },
  ],
  [
    '',
    11,
    `Each answer is remembered for a while, as long as its ${term('ttl', 'TTL')} says. So the next visit stops at the first place that still knows.`,
    (s) => {
      const names: [string, string][] = [
        ['Browser', 'mint'],
        ['Your device', 'mint'],
        ['Resolver', 'lav'],
        ['DNS servers', 'butter'],
      ];
      const y = (i: number) => 50 + i * 72;
      const at: Point[] = names.map((_, i) => [88, y(i)]);
      const one = s > 0.5 && s < 5.4;
      const p = follow(s, [0.5, 1.2, 1.9, 2.6, 3.4, 4.1, 4.8], [at[0], at[1], at[2], at[3], at[2], at[1], at[0]]);
      const again = follow(
        s,
        [6.6, 7.3, 8],
        [
          [12, 50],
          [38, 50],
          [12, 50],
        ],
      );
      const left = Math.max(200, 300 - Math.floor(Math.max(0, s - 4.8) * 25));
      return J(
        wire([88, y(0)], [88, y(3)]),
        names.map(([n, c], i) => node(88, y(i), n, { c, w: 128, h: 44 })),
        names
          .slice(0, 3)
          .map(
            (_, i) =>
              s > 4.9 - i * 0.7 &&
              J(
                cell(262, y(i), '', { c: 'card', w: 168, h: 46, o: show(s, 4.9 - i * 0.7) }),
                txt(262, y(i) - 3, '203.0.113.10', 15),
                txt(262, y(i) + 15, `for ${left} s more`, 13.5),
              ),
          ),
        one && dot(p[0] + 52, p[1] + 16, 8, '#d9578f'),
        s > 6.6 && s < 8.2 && dot(again[0], again[1], 8, '#d9578f'),
        during(s, 0.6, 5.6, txt(180, 330, 'First visit: all the way down', 17)),
        during(s, 6.4, 99, txt(180, 330, 'Next visit: the browser knows', 17)),
      );
    },
  ],
  [
    'Opening a connection',
    10,
    `Next, a ${term('tcp', 'TCP handshake')}: both sides say hello and agree where to start counting. With these counts, they notice when a piece is lost.`,
    (s) =>
      J(
        node(76, 36, 'Browser', { c: 'mint', w: 108, h: 44 }),
        node(284, 36, 'Server', { c: 'sky', w: 108, h: 44 }),
        shape('M76 60V276M284 60V276', 'none', { line: '#cbbcec', w: 2 }),
        arrow(s, 0.5, 92, true, 'SYN: I start at 100'),
        arrow(s, 2.3, 150, false, 'SYN-ACK: I start at 700', '#d9578f'),
        arrow(s, 4.1, 208, true, 'ACK: understood'),
        s > 5.8 &&
          J(
            shape(`M50 92h-10V${mix(92, 176, grow(s, 5.8, 6.6))}h10`, 'none', { line: '#a83a74', w: 2.5 }),
            fade(s, 6.6, 180, 306, 'One trip there and back,', 17),
            fade(s, 6.6, 180, 330, 'and the browser may speak', 17),
          ),
      ),
    'tcpudp',
  ],
  [
    '',
    11,
    `But anyone on the way could read plain text. So comes ${term('tls', 'TLS')}. A certificate proves that the server is the real one, and both sides agree on a secret key.`,
    (s) => {
      const locked = s > 5.6;
      const seen = s > 7.4 ? '9f c2 7a e1' : s > 5 ? '' : s > 1.2 ? 'GET /shoes' : '';
      return J(
        wire(L, R),
        wire([180, 158], [180, 226]),
        node(54, 150, 'Browser', { c: 'mint', w: 88, h: 84 }),
        srv(306, 108, s, 'ok', 'Server'),
        locked && bar(98, 136, 164 * grow(s, 5.6, 6.3), 28, 'lav'),
        trip(s, 0.4, [L, R], 'GET /shoes', 0, 1.6),
        trip(s, 2.9, [L, R], 'hello', 0, 0.9),
        trip(s, 4, [R, L], 'certificate', 1, 1.3),
        trip(s, 6.7, [L, R], '9f c2 7a e1', 0, 1.6),
        node(180, 262, seen, { c: seen ? (s > 7 ? 'card' : 'alarm') : 'card', w: 170, h: 52, z: 18 }),
        txt(180, 312, 'what the Wi-Fi owner sees', 15.5),
        during(s, 0.4, 2.6, txt(180, 60, 'Without TLS', 18, ALERT)),
        during(s, 3, 5.4, txt(180, 60, 'Who are you? Prove it', 18)),
        during(s, 6, 99, txt(180, 60, 'With TLS', 18)),
      );
    },
    'https',
  ],
  [
    'Add up the trips',
    12,
    `India to the US and back takes about 200 ms, and no code makes light faster. So save ${term('rtt', 'round trips')}, or answer from a server nearby.`,
    (s) =>
      J(
        TRIPS.map(([name, parts, ms, total], i) => {
          const a = 0.5 + i * 3;
          const y = 56 + i * 104;
          const w = ms / 2;
          return (
            s > a - 0.1 &&
            J(
              left(28, y, name, 17),
              parts.map((t, j) => {
                const span = ms === 200 ? 0.8 : 0.1;
                const k = clamp((s - a - j * span) / span);
                return J(
                  bar(28 + j * w, y + 14, Math.max(0, w * k - 3), 44, j === parts.length - 1 ? 'hot' : 'lav'),
                  k >= 1 && t && txt(28 + (j + 0.5) * w - 1, y + 42, t, 14.5),
                );
              }),
              fade(s, a + parts.length * 0.8 - (ms === 10 ? 1.6 : 0), [296, 270, 84][i], i ? y + 43 : y, total, 19, ALERT),
            )
          );
        }),
        fade(s, 8.4, 180, 344, 'time until the page starts to come', 15),
      ),
    'cdn',
  ],
  [
    'Inside',
    13,
    'Now GET /shoes arrives. A load balancer picks an app server, which checks its cache, then the database. Often this is quicker than the trip itself.',
    (s) => {
      const at: Record<string, Point> = { out: [110, 14], lb: [110, 68], app: [110, 168], cache: [282, 168], db: [110, 292] };
      const stops: [number, Point][] = [
        [0.5, at.out],
        [1.2, at.lb],
        [2, at.lb],
        [2.8, at.app],
        [3.8, at.app],
        [4.6, at.cache],
        [5.2, at.cache],
        [6, at.app],
        [6.2, at.app],
        [7, at.db],
        [8.2, at.db],
        [9, at.app],
        [9.3, at.app],
        [10.3, at.out],
      ];
      const p = follow(
        s,
        stops.map((x) => x[0]),
        stops.map((x) => x[1]),
      );
      const ms = Math.round(mix(0, 1, clamp((s - 1.2) / 0.8)) + 8 * clamp((s - 2.8) / 1) + clamp((s - 4.6) / 0.6) + 10 * clamp((s - 7) / 1.2));
      return J(
        wire([110, 14], [110, 240]),
        wire([172, 168], [228, 168]),
        s > 0.5 && s < 10.3 && dot(...p, 8, '#d9578f'),
        node(110, 68, 'Load balancer', { w: 136, h: 46, c: s > 1.1 && s < 2.1 ? 'hot' : 'lav' }),
        node(110, 168, 'App server', { c: s > 2.7 && s < 3.9 ? 'hot' : 'sky', w: 124, h: 50 }),
        node(282, 168, 'Cache', { c: s > 4.5 && s < 5.3 ? 'hot' : 'mint', w: 104, h: 50 }),
        store(110, 240, s, { label: 'Database' }),
        during(s, 1.8, 99, txt(212, 73, '1 ms', 16)),
        during(s, 3.4, 99, txt(54, 126, '8 ms', 16)),
        during(s, 5, 99, J(txt(282, 128, '1 ms', 16), txt(282, 214, 'not here', 15, ALERT))),
        during(s, 8, 99, txt(184, 284, '10 ms', 16)),
        txt(290, 282, `${ms} ms`, 28),
        txt(290, 306, 'inside, so far', 14.5),
      );
    },
    'lb',
  ],
  [
    'Drawing the page',
    11,
    'The browser reads the HTML and fetches the files it names, all at once. It waits for the styles before it draws. The photo can come later.',
    (s) => {
      const k = clamp((s - 0.5) / 7.5);
      const x = (t: number) => 104 + t * 236;
      const styled = k > 0.56;
      const photo = k > 0.95;
      return J(
        FILES.map(([name, a, b, c], i) => J(left(20, 46 + i * 38, name, 15), k > a && bar(x(a), 30 + i * 38, (x(b) - x(a)) * clamp((k - a) / (b - a)), 24, c))),
        k > 0 && shape(`M${x(k)} 22V176`, 'none', { line: '#d9578f', w: 2 }),
        bar(96, 194, 168, 146, 'card'),
        shape('M96 216H264', 'none', { line: 'line', w: 1.5 }),
        [110, 122, 134].map((v) => dot(v, 205, 3.5, '#d5c4fb')),
        !styled && txt(180, 284, k > 0.3 ? 'waiting for styles' : 'empty', 15.5, 'fill:var(--dim)'),
        styled &&
          `<g opacity="${clamp((k - 0.56) * 20)}">${J(txt(180, 238, 'Shoes', 17), bar(184, 252, 66, 10, 'lav'), bar(184, 270, 50, 10, 'lav'), bar(184, 302, 66, 24, 'hot'), photo ? bar(108, 250, 66, 76, 'butter') : shape('M108 250h66v76h-66z', 'none', { line: 'line', w: 1.5, more: 'stroke-dasharray="5 5"' }))}</g>`,
        photo && shape('M114 304c10 0 16 -6 20 -16c8 10 20 10 34 16v8h-54z', 'hot'),
      );
    },
    'browser',
  ],
  [
    'The next click',
    11,
    `The connection ${term('keepalive', 'stays open')}, and the shared files are saved. So the first page took four trips, and each click after it takes one.`,
    (s) => {
      const first = ['TCP', 'TLS', 'page', 'files'];
      const files = ['style.css', 'shop.js', 'logo.svg'];
      const hop = (a: number) => s > a && s < a + 1 && dot(...((): Point => follow(s, [a, a + 0.5, a + 1], [L, R, L]))(), 8, '#d9578f');
      const done = range(4).filter((i) => s > 1.4 + i * 1.1).length;
      const clicks = range(2).filter((i) => s > 6.9 + i * 1.3).length;
      return J(
        wire(L, R),
        node(54, 150, 'Browser', { c: 'mint', w: 88, h: 84 }),
        srv(306, 108, s, 'ok', 'Server'),
        range(4).map((i) => hop(0.4 + i * 1.1)),
        range(2).map((i) => hop(5.9 + i * 1.3)),
        txt(180, 46, s < 5.6 ? 'First visit' : 'Next clicks', 19),
        s < 5.6 && first.map((t, i) => i < done && cell(72 + i * 72, 82, t, { c: i === 2 ? 'hot' : 'lav', w: 64, h: 34, z: 15 })),
        s >= 5.6 && ['/bags', '/hats'].map((t, i) => i < clicks && cell(132 + i * 96, 82, t, { c: 'hot', w: 84, h: 34, z: 15 })),
        bar(20, 236, 320, 76, 'card', 0.6),
        txt(180, 334, 'saved in the browser', 15),
        files.map((t, i) => s > 4.7 + i * 0.25 && node(74 + i * 106, 274, t, { c: 'butter', w: 98, h: 42, o: show(s, 4.7 + i * 0.25) })),
      );
    },
  ],
  [
    'When it breaks',
    12.5,
    'The error shows how far you got. “Address not found”: DNS failed. 502: you reached the site, but no app server behind it gave a good answer.',
    (s) => {
      const i = Math.min(4, Math.floor(Math.max(0, s - 0.4) / 2.1));
      const t = s - 0.4 - i * 2.1;
      const y = (j: number) => 40 + j * 66;
      const at = mix(y(0) - 22, y(i), clamp(t / (0.3 + i * 0.12)));
      const broke = t > 0.3 + i * 0.12;
      return J(
        wire([66, y(0)], [66, y(4)]),
        FAILS.map(([n, msg, c], j) =>
          J(
            node(66, y(j), n, { c: j === i && broke ? 'alarm' : c, w: 100, h: 42 }),
            (j < i || (j === i && broke)) && node(236, y(j), msg, { c: 'card', w: 224, h: 42, o: j === i ? show(t, 0.3 + i * 0.12) : 1 }),
          ),
        ),
        s > 0.4 && t < 1.9 && dot(66 - 38, at, 7, '#d9578f'),
        txt(180, 348, 'the further down, the closer to your code', 15),
      );
    },
    'observe',
  ],
  [
    'Recap',
    11,
    'Asked what happens when you type a URL? Walk this list in order, name what each step costs, and go deeper where they ask.',
    recap([
      ['DNS', 'name to address, often saved'],
      ['TCP, then TLS', 'one trip each'],
      ['Distance', 'costs more than the code'],
      ['Inside', 'balancer, app, cache, data'],
      ['Browser', 'waits for CSS, then draws'],
      ['To speed it up', 'CDN, saved files, HTTP/3'],
    ]),
  ],
];

export const story: Story = {
  title: 'Life of a request',
  summary: 'From pressing enter to seeing the page',
  scenes: SCENES,
  more: [
    ['#request-interview', 'Interview questions'],
    ['#lb', 'Watch load balancing'],
  ],
};
