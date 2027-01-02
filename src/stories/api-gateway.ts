import { term } from '../content/terms';
import { mix, phone, rain, recap, show, tag, txt, type Point, type Scene, type Story } from '../draw';
import { ALERT, bar, dot, fade, grow, J, left, node, range, wire } from './kit';
import { ball, during, follow, move, shape } from './shapes';

const Y = [70, 164, 258],
  NAMES = ['Users', 'Orders', 'Payments'];
const services = (hot = -1) => Y.map((y, i) => node(300, y, NAMES[i], { c: i === hot ? 'hot' : 'sky', w: 100, h: 52 })).join('');
const IN: Point = [84, 164],
  GL: Point = [126, 164],
  GR: Point = [214, 164];
const gate = (s: number, hot = -1, sub = '') =>
  J(
    wire(IN, GL),
    Y.map((y) => wire(GR, [250, y])),
    phone(48, 112, s),
    node(170, 164, 'Gateway', { w: 92, h: 110, sub }),
    services(hot),
  );

/** A call on its way, as a dot. */
const hop = (s: number, a: number, points: Point[], c = '#ec7fae', each = 0.7) => {
  const t = s - a;
  const stops = points.map((_, i) => i * each);
  return t > 0 && t < stops[stops.length - 1] && dot(...follow(t, stops, points), 8, c);
};
const DARK = '#4b2340';
const JOBS = ['TLS', 'Login', 'Limits', 'Logs'];

/** The refusal on its way back from the service to the phone, under the gateway. */
const arcBack = (k: number) => {
  const p = (t: number): Point => [(1 - t) ** 2 * 256 + 2 * t * (1 - t) * 170 + t * t * 92, (1 - t) ** 2 * 138 + 2 * t * (1 - t) * 230 + t * t * 138];
  return `<path d="M${range(21)
    .map((i) => p((i / 20) * k).map((v) => v.toFixed(1)))
    .join('L')}" fill="none" stroke="#d9578f" stroke-width="3"/>${dot(...p(k), 7, '#d9578f')}`;
};

const SCENES: Scene[] = [
  [
    'Too many doors',
    9,
    'Your app is now many small programs, called services. The phone must know the address of each one. If one moves, old phone apps break.',
    (s) => {
      const moved = s > 4.6;
      const down = 62 * grow(s, 4.6, 5.4);
      return J(
        Y.map((y, i) => (i === 2 && moved ? '' : wire([84, 164], [250, y]))),
        moved && `<path d="M84 164L250 258" stroke="#d9578f" stroke-width="2" stroke-dasharray="5 5"/>`,
        phone(48, 112, s),
        [0, 1].map((i) => node(300, Y[i], NAMES[i], { c: 'sky', w: 100, h: 52 })),
        node(300, Y[2] + down, 'Payments', { c: moved ? 'hot' : 'sky', w: 100, h: 52, sub: moved ? 'new address' : '' }),
        moved && `<rect x="251" y="${Y[2] - 25}" width="98" height="50" rx="15" fill="none" stroke="#d9578f" stroke-width="1.6" stroke-dasharray="4 4"/>`,
        Y.map((y, i) =>
          hop(
            s,
            0.4 + i * 1.2,
            [
              [84, 164],
              [250, y],
            ],
            '#ec7fae',
            1,
          ),
        ),
        hop(
          s,
          5.6,
          [
            [84, 164],
            [250, 258],
          ],
          DARK,
          1,
        ),
        fade(s, 6.6, 150, 330, 'Nobody is there', 16, ALERT),
      );
    },
    'microservices',
  ],
  [
    'One front door',
    8,
    `So put one door in front: an ${term('gateway', 'API gateway')}. The phone knows only this address. The gateway looks at the path and sends the request on.`,
    (s) => {
      const p = ['/users', '/orders', '/pay'];
      const i = Math.min(2, Math.floor(s / 2.3));
      const t = s - i * 2.3;
      return J(
        gate(s, t > 1.7 && s < 7 ? i : -1),
        range(3).map((k) => J(hop(s, 0.2 + k * 2.3, [IN, GL], '#ec7fae', 0.6), hop(s, 1 + k * 2.3, [GR, [250, Y[k]]], '#ec7fae', 0.7))),
        t > 0.2 && tag(t, 0.2, 170, 78, p[i], 17),
      );
    },
  ],
  [
    'What it does',
    10,
    `Who are you? The gateway checks this once, for everyone. A bad ${term('token', 'token')} stops here with a 401. A good one goes on, with the name attached.`,
    (s) => {
      const a: Point = follow(
        s,
        [0.4, 0.7, 1.2, 2.2, 2.7, 3.2],
        [
          [98, 164],
          [108, 128],
          [170, 128],
          [170, 128],
          [226, 128],
          [236, 164],
        ],
      );
      const b: Point = follow(
        s,
        [4.6, 4.9, 5.4, 6.4, 6.9, 7.3],
        [
          [98, 164],
          [108, 128],
          [170, 128],
          [170, 128],
          [108, 128],
          [104, 262],
        ],
      );
      return J(
        gate(s, s > 3.2 && s < 4.6 ? 1 : -1, 'checks token'),
        s > 0.4 && s < 3.3 && ball(a[0], a[1], 'A', { c: 'mint', r: 15, z: 15 }),
        s > 1.5 && s < 3.3 && shape(`M${a[0] + 9} ${a[1] - 14}l5 6l10 -12`, 'none', { line: '#3f9c75', w: 4 }),
        fade(s, 3.3, 300, 122, 'from: Asha', 14),
        s > 4.6 && ball(b[0], b[1], '?', { c: 'card', r: 15, z: 15 }),
        s > 6.4 && tag(s, 6.4, 170, 262, '401', 18),
        fade(s, 7.4, 150, 318, 'The services never saw it', 16),
      );
    },
    'jwt',
  ],
  [
    '',
    10.5,
    'It knows who you are, not what you may do. Asha is logged in, but order 42 is Ravi’s. Only the Orders service knows that, so it says 403.',
    (s) => {
      const p = follow(
        s,
        [0.4, 1.2, 1.9, 2.8],
        [
          [84, 110],
          [150, 110],
          [196, 110],
          [262, 110],
        ],
      );
      const look = s > 3.4;
      return J(
        wire([82, 110], [128, 110]),
        wire([212, 110], [250, 110]),
        phone(48, 58, s),
        node(170, 110, 'Gateway', { w: 88, h: 76, sub: s > 1.2 ? 'Asha, OK' : '' }),
        node(300, 110, 'Orders', { c: look ? 'hot' : 'sky', w: 100, h: 60 }),
        s > 0.4 && s < 2.8 && ball(p[0], p[1] + (s > 1 && s < 2 ? 52 : 0), 'A', { c: 'mint', r: 13, z: 14 }),
        s > 0.4 && fade(s, 0.4, 180, 40, 'GET /orders/42', 17),
        look && `<path d="M300 142V196" stroke="#d9578f" stroke-width="2.5"/>`,
        `<g class="box">${bar(200, 198, 148, 84, 'card')}</g>`,
        left(216, 230, 'order 42', 16),
        left(216, 262, 'owner: Ravi', 16, look ? 'fill:var(--hotink)' : ''),
        s > 5 && arcBack(grow(s, 5, 6.2)),
        s > 6.2 && tag(s, 6.2, 76, 262, '403', 20),
        fade(s, 7, 180, 330, '401: who are you?  403: not yours', 16),
      );
    },
    'oauth',
  ],
  [
    '',
    11,
    'Three services each need TLS, login checks, limits and logs. That is 12 pieces to build. The gateway does them once: 4 pieces.',
    (s) => {
      const X = [66, 180, 294];
      const k = (i: number, j: number) => grow(s, 3 + j * 0.8 + i * 0.1, 3.8 + j * 0.8 + i * 0.1);
      const joined = s > 6.6;
      return J(
        bar(24, 16, 312, 92, 'lav', show(s, 2.4)),
        fade(s, 2.4, 180, 42, 'Gateway', 17),
        X.map((x) => node(x, 318, NAMES[X.indexOf(x)], { c: 'sky', w: 98, h: 44 })),
        [2, 1, 0].flatMap((i) =>
          JOBS.map((t, j) => {
            const o = show(s, 0.3 + i * 0.3 + j * 0.1);
            const q = k(i, j);
            return q === 1 && i
              ? ''
              : node(mix(X[i], 69 + j * 74, q), mix(162 + j * 36, 76, q), i && q ? '' : t, { c: 'card', w: mix(86, 68, q), h: 30, z: 14, o });
          }),
        ),
        !joined ? during(s, 1.4, 2.9, txt(180, 138, '12 pieces', 17, ALERT)) : fade(s, 6.8, 180, 190, '4 pieces, in one place', 18),
        fade(s, 7.6, 180, 222, 'Fix a bug once, not three times', 16),
      );
    },
  ],
  [
    '',
    11,
    `It can ${term('aggregate', 'combine calls')}. Say one trip on mobile data takes 100 ms. Three in a row take 300. One trip, with three quick calls inside, takes 110.`,
    (s) => {
      const lane = (y: number, a: number, ms: number, x: number, c: string, h = 40) => bar(30 + x, y, ms * grow(s, a, a + ms / 110), h, c);
      return J(
        left(30, 40, 'The phone asks three times', 16),
        [0, 1, 2].map((i) => J(lane(54, 0.4 + i, 97, i * 100, ['sky', 'mint', 'peach'][i]), fade(s, 1 + i, 78 + i * 100, 80, NAMES[i], 14))),
        fade(s, 3.4, 300, 124, '300 ms', 20, ALERT),
        fade(s, 4, 180, 176, 'The phone asks the gateway once', 16),
        s > 4.6 && lane(190, 4.6, 100, 0, 'lav', 92),
        fade(s, 5.2, 80, 241, 'trip', 15),
        s > 5.5 && [0, 1, 2].map((i) => lane(190 + i * 32, 5.5, 10 + i * 0.01, 102, ['sky', 'mint', 'peach'][i], 28)),
        fade(s, 6, 236, 232, 'three inside calls,', 14),
        fade(s, 6, 236, 251, 'at the same time', 14),
        fade(s, 7, 80, 316, '110 ms', 20),
        `<path d="M30 332H330" stroke="var(--line)" stroke-width="2"/>`,
        txt(34, 350, '0', 13),
        txt(314, 350, '300 ms', 13),
      );
    },
  ],
  [
    'When one is slow',
    14,
    `Payments gets slow. Calls waiting for it fill every ${term('gateway-slot', 'connection')}, so even Users gets none. The fix: each service gets its own share, and a time limit.`,
    (s) => {
      const split = s > 6.8;
      const slotX = (i: number) => 80 + i * 40 + (split ? (Math.floor(i / 2) - 1) * 14 : 0);
      const slow = range(6).map((i) => 0.4 + i * 0.55);
      const held = (i: number) => (split ? i > 3 && s > 7.8 + (i - 4) * 0.6 : s > slow[i] + 0.6);
      return J(
        txt(180, 32, split ? 'Each service has 2' : '6 connections', 17),
        bar(32, 104, 296, 88, 'lav'),
        range(6).map((i) => `<circle cx="${slotX(i)}" cy="148" r="15" fill="var(--card)"/>`),
        range(6).map((i) => held(i) && dot(slotX(i), 148, 11, DARK)),
        !split && slow.map((a, i) => s > a && s < a + 0.6 && dot(...move(s, a, a + 0.6, [180, 50], [slotX(i), 140]), 10, DARK)),
        !split && s > 4.4 && dot(...move(s, 4.4, 5, [60, 50], [60, 86]), 10),
        !split && fade(s, 5, 172, 84, 'Users call, no room', 15, ALERT),
        split &&
          [0, 1].map((i) => s > 7.2 + i * 0.6 && s < 7.8 + i * 0.6 && dot(...move(s, 7.2 + i * 0.6, 7.8 + i * 0.6, [294, 50], [slotX(4 + i), 140]), 10, DARK)),
        split && s > 8.6 && dot(...move(s, 8.6, 9.1, [294, 50], [294, 86]), 10, DARK, s > 10 ? 0.3 : 1),
        split && fade(s, 9.2, 222, 84, 'fails fast', 15, ALERT),
        split &&
          range(4).map((i) => {
            const a = 9.4 + i * 0.7;
            return (
              s > a &&
              s < a + 1.2 &&
              dot(
                ...follow(
                  s - a,
                  [0, 0.5, 1.2],
                  [
                    [66, 50],
                    [slotX(i % 2), 148],
                    [66, 258],
                  ],
                ),
                10,
              )
            );
          }),
        Y.map((_, i) => `<path d="M${66 + i * 114} 192V256" stroke="var(--line)" stroke-width="1.6"/>`),
        NAMES.map((t, i) => node(66 + i * 114, 280, t, { c: i === 2 ? 'alarm' : 'sky', w: 104, h: 48, sub: i === 2 ? 'slow' : '' })),
        split && fade(s, 10, 66, 334, 'Still fine', 16),
      );
    },
    'breaker',
  ],
  [
    '',
    8,
    `Every request goes through the gateway. If it dies, all stops: a ${term('spof', 'single point of failure')}. So run several copies behind a load balancer.`,
    (s) =>
      J(
        node(180, 46, 'Load balancer', { c: 'mint', w: 150 }),
        [70, 180, 290].map((x, i) =>
          J(wire([180, 70], [x, 142]), node(x, 164, 'Gateway', { w: 90, o: i === 0 && s > 2.4 ? 0.35 : 1 }), wire([x, 188], [180, 250])),
        ),
        node(180, 272, 'Services', { c: 'sky', w: 200 }),
        rain(s, 0.2, 16, 0.45, [180, 70], [290, 142], 0),
        rain(s, 0.35, 16, 0.45, [180, 70], [180, 142], 0),
        rain(s, 0.9, 16, 0.45, [290, 188], [180, 250], 0),
        rain(s, 1.05, 16, 0.45, [180, 188], [180, 250], 0),
        s < 2.4 && rain(s, 0.5, 4, 0.45, [180, 70], [70, 142], 0),
        fade(s, 2.6, 58, 216, 'Down', 15, ALERT),
        fade(s, 4, 180, 334, 'Calls go around it', 16),
      ),
    'lb',
  ],
  [
    '',
    12,
    'Do not put business rules here. If discounts live in the gateway, three teams must wait for one release. In the services, each team works alone.',
    (s) => {
      const T = ['Discounts', 'Tax rules', 'Refunds'];
      const own = s > 6.6;
      const k = grow(s, 6.6, 7.3);
      return J(
        !own && Y.map((y) => wire([116, y], [238, 164])),
        own && Y.map((y) => wire([116, y], [244, y])),
        !own &&
          node(290, 164, 'Gateway', { w: 100, h: 100, sub: s < 5 ? `release ${Math.max(1, Math.min(3, 1 + Math.floor((s - 0.4) / 1.5)))}` : 'release 3' }),
        own &&
          Y.map((y, i) =>
            node(296, y, `${['Shop', 'Tax', 'Payments'][i]}`, { c: s > 8.7 ? 'mint' : 'sky', w: 100, h: 52, o: k, sub: s > 8.7 ? 'released' : '' }),
          ),
        Y.map((y, i) => {
          const a = own ? 7.6 : 0.5 + i * 1.5;
          const [x, v] = s > a ? move(s, a, a + 1.1, [66, y], own ? [224, y] : [214, mix(y, 164, 0.8)]) : [66, y];
          const gone = s > a + 1.1;
          const tile = (u: number, w: number, o = 1) => node(u, w, T[i], { c: 'peach', w: 92, h: 40, z: 14, o });
          return J(s > a && tile(66, y, 0.35), !gone && tile(x, v));
        }),
        txt(64, 24, 'Three teams', 15),
        own ? fade(s, 8.8, 180, 330, 'All at the same time', 17) : fade(s, 1, 180, 330, 'One after another', 17, ALERT),
      );
    },
  ],
  [
    '',
    11.5,
    `A ${term('l7', 'layer 7')} load balancer can route by path too. A gateway also does work on each call: check the login, count it, maybe refuse it.`,
    (s) => {
      const call = (a: number, stops: number[], points: Point[], bad: boolean) => {
        const t = s - a;
        const end = stops[stops.length - 1];
        return t > 0 && t < end && dot(...follow(t, stops, points), 8, bad ? '#4b2340' : '#ec7fae');
      };
      const boxes = (x: number, lit: boolean) =>
        [
          [x - 42, 'Users'],
          [x + 42, 'Orders'],
        ].map(([v, t], i) => J(wire([x, 228], [Number(v), 264]), node(Number(v), 284, String(t), { c: i && lit ? 'hot' : 'sky', w: 76, h: 40, z: 14 })));
      const left: Point[] = [
        [92, 46],
        [92, 110],
        [92, 226],
        [134, 262],
      ];
      const right: Point[] = [
        [268, 46],
        [268, 104],
        [268, 146],
        [268, 190],
        [268, 228],
        [310, 262],
      ];
      return J(
        txt(92, 32, 'Layer 7 balancer', 16),
        txt(268, 32, 'API gateway', 16),
        wire([92, 42], [92, 76]),
        wire([268, 42], [268, 76]),
        bar(30, 76, 124, 152, 'lav'),
        bar(206, 76, 124, 152, 'lav'),
        call(0.4, [0, 0.5, 1.3, 1.8], left, false),
        call(0.4, [0, 0.6, 1.2, 1.8, 2.3, 2.9], right, false),
        call(4.8, [0, 0.5, 1.3, 1.8], left, true),
        call(4.8, [0, 0.9], right.slice(0, 2), true),
        node(92, 152, 'Route', { c: 'card', w: 96, h: 36 }),
        ['Login', 'Limit', 'Route'].map((t, i) => node(268, 104 + i * 46, t, { c: i === 0 && s > 6 ? 'peach' : 'card', w: 96, h: 36 })),
        boxes(92, (s > 2.2 && s < 3.4) || s > 6.6),
        boxes(268, s > 3.4 && s < 4.6),
        fade(s, 4.5, 180, 64, 'no login', 14),
        s > 6 && tag(s, 6, 180, 110, '401', 13),
        fade(s, 7.6, 180, 338, 'Nginx, Envoy and Kong can do both', 16),
      );
    },
    'lb',
  ],
  [
    'Recap',
    10,
    'In an interview, add a gateway when you have several services, say what it does, and then say how one slow service cannot take it down.',
    recap([
      ['Add one when', 'you have several services'],
      ['Skip it when', 'one service, one balancer'],
      ['Put here', 'login, limits, routing'],
      ['Services check', 'what this user may do'],
      ['Slow service', 'own share, plus a timeout'],
      ['If it fails', 'all stops, so run copies'],
    ]),
  ],
];

export const story: Story = {
  title: 'API gateway',
  summary: 'One front door for many services',
  scenes: SCENES,
  more: [
    ['#gateway-interview', 'Interview questions'],
    ['#rate', 'Watch rate limiting'],
  ],
};
