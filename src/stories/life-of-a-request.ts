import { term } from '../content/terms';
import { card, recap, show, srv, tag, txt, type Point, type Scene, type Story } from '../draw';
import { bar, fade, grow, J, left, node, range, store, trip, wire } from './kit';

const L: Point = [98, 150],
  R: Point = [262, 150];
const ends = (s: number, right = 'Server') => J(wire(L, R), node(54, 150, 'Browser', { c: 'mint', w: 88, h: 84 }), srv(306, 108, s, 'ok', right));

const SCENES: Scene[] = [
  [
    'Finding the server',
    6.5,
    'You type an address and press enter. The page appears in under a second. A lot happens in between.',
    (s) =>
      J(
        card(50, 60, 260, ['https://example.com'], 1, 'card'),
        s > 1 && node(180, 190, 'Page', { c: 'mint', w: 200, h: 130, o: show(s, 4.2), z: 22 }),
        s < 4.2 && s > 1 && range(3).map((i) => `<circle cx="${156 + i * 24}" cy="190" r="${5 + 3 * Math.abs(Math.sin(s * 3 + i))}" fill="var(--hot)"/>`),
      ),
  ],
  [
    '',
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
    `If nobody remembers the answer, a ${term('resolver', 'resolver')} asks step by step: the root, then .com, then the site itself.`,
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
    6.5,
    `Every answer is remembered for a while, set by its ${term('ttl', 'TTL')}. So most visits skip all of those steps.`,
    (s) =>
      J(
        node(180, 80, 'Saved on your device', { c: 'mint', w: 210, h: 50 }),
        card(66, 130, 228, ['example.com', '203.0.113.10', `valid for ${Math.max(200, 300 - Math.floor(s * 20))} s`]),
        s > 2.6 && tag(s, 2.6, 180, 260, 'No DNS trip needed', 17),
      ),
  ],
  [
    'Opening a connection',
    8,
    `Next, a ${term('tcp', 'TCP handshake')}. Three short messages make sure both sides can hear each other.`,
    (s) =>
      J(
        ends(s),
        trip(s, 0.5, [L, R], 'SYN', 0, 1.2),
        trip(s, 2.2, [R, L], 'SYN-ACK', 1, 1.2),
        trip(s, 3.9, [L, R], 'ACK', 0, 1.2),
        s > 5.4 && tag(s, 5.4, 180, 270, 'Connected', 19),
      ),
  ],
  [
    '',
    8,
    `Then ${term('tls', 'TLS')}. The server proves who it is with a certificate, and both agree on a secret key.`,
    (s) =>
      J(
        ends(s),
        trip(s, 0.5, [L, R], 'Hello', 0, 1.1),
        trip(s, 1.9, [R, L], 'Certificate', 1, 1.3),
        s > 3.6 && node(180, 150, 'Locked', { c: 'hot', w: 96, h: 34, o: show(s, 3.6) }),
        fade(s, 4.4, 180, 260, 'Nobody in between can read it', 17),
      ),
    'https',
  ],
  [
    '',
    8.5,
    `Each step is a ${term('rtt', 'round trip')}, and distance makes it slower. HTTP/3 joins two steps to save one trip.`,
    (s) =>
      J(
        [
          ['TCP, then TLS', 86, ['TCP', 'TLS', 'Request'], 0.6],
          ['HTTP/3', 206, ['Both at once', 'Request'], 3],
        ].map(([n, y, steps, a]) =>
          J(
            left(30, Number(y) - 14, String(n), 17),
            (steps as string[]).map((t, i) => {
              const k = grow(s, Number(a) + i * 0.7, Number(a) + 0.6 + i * 0.7);
              return J(
                bar(30 + i * 102, Number(y), 96 * k, 44, i === (steps as string[]).length - 1 ? 'hot' : 'lav'),
                k > 0.9 && txt(78 + i * 102, Number(y) + 27, t, 14),
              );
            }),
          ),
        ),
        fade(s, 5.4, 180, 300, 'Chennai to the US: about 0.2 s a trip', 15),
      ),
  ],
  [
    'Getting the page',
    9,
    'Now the real question: GET / please. Inside, it passes a load balancer, an app server and a database.',
    (s) => {
      const p: Point[] = [
        [180, 50],
        [180, 122],
        [180, 200],
        [180, 262],
      ];
      return J(
        wire(p[0], p[3]),
        node(180, 34, 'Browser', { c: 'mint', w: 120, h: 40 }),
        node(180, 112, 'Load balancer', { w: 140, h: 40 }),
        node(180, 188, 'App server', { c: 'sky', w: 120, h: 40 }),
        store(180, 252, s),
        trip(s, 0.5, p, 'GET /', 0, 0.9),
        trip(s, 4, [...p].reverse(), 'HTML', 1, 0.9),
      );
    },
  ],
  [
    '',
    8,
    'The browser reads the HTML and finds more to fetch: styles, scripts, images. Then it draws the page.',
    (s) =>
      J(
        node(180, 56, 'HTML', { c: 'mint', w: 110 }),
        ['CSS', 'JS', 'Images'].map((t, i) =>
          J(wire([180, 80], [70 + i * 110, 142]), node(70 + i * 110, 162, t, { c: s > 1.4 + i * 0.7 ? 'butter' : 'card', w: 88, h: 42 })),
        ),
        s > 4 && node(180, 262, 'Page drawn', { c: 'hot', w: 200 * grow(s, 4, 4.8), h: 54, z: 18, o: show(s, 4) }),
      ),
    'browser',
  ],
  [
    '',
    7,
    `The connection ${term('keepalive', 'stays open')}, so the next click skips the hellos and goes straight to the question.`,
    (s) =>
      J(
        ends(s),
        range(3).map((i) => J(trip(s, 0.5 + i * 1.9, [L, R], 'GET', 0, 0.8), trip(s, 1.5 + i * 1.9, [R, L], '200', 1, 0.8))),
        fade(s, 1, 180, 262, 'One connection, many requests', 17),
      ),
  ],
  [
    'Recap',
    10,
    'Asked what happens when you type a URL? Walk through these six in order, then go deeper where they ask.',
    recap([
      ['First', 'DNS gives the address'],
      ['Then', 'TCP connects, TLS locks'],
      ['Distance', 'each round trip costs'],
      ['Then', 'GET, and the HTML comes'],
      ['Last', 'fetch the rest, and draw'],
      ['Next click', 'skips most of this'],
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
