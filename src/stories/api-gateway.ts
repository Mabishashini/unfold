import { term } from '../content/terms';
import { card, phone, rain, recap, show, tag, txt, type Point, type Scene, type Story } from '../draw';
import { ALERT, bar, dot, fade, J, node, range, trip, wire } from './kit';
import { follow } from './shapes';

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

const SCENES: Scene[] = [
  [
    'Too many doors',
    7.5,
    'Your app grew into many small services. Now the phone has to know every address and talk to each one.',
    (s) =>
      J(
        Y.map((y) => wire([84, 164], [250, y])),
        phone(48, 112, s),
        services(),
        Y.map((y, i) =>
          trip(
            s,
            0.4 + i * 1.5,
            [
              [84, 164],
              [250, y],
            ],
            '?',
            0,
            1,
          ),
        ),
        fade(s, 5, 160, 320, 'Change one, and the app breaks', 15, ALERT),
      ),
    'microservices',
  ],
  [
    '',
    7.5,
    `An ${term('gateway', 'API gateway')} is one front door. The app talks to the gateway, and the gateway talks to the services.`,
    (s) =>
      J(
        gate(s),
        range(3).map((i) => trip(s, 0.4 + i * 2, [IN, GL], 'ask', 0, 0.6)),
        range(3).map((i) => trip(s, 1.1 + i * 2, [GR, [250, Y[i]]], 'ask', 1, 0.7)),
      ),
  ],
  [
    'What it does',
    8.5,
    `First, routing. It looks at the path and sends the request to the right service.`,
    (s) => {
      const p = ['/users', '/orders', '/pay'],
        i = Math.min(2, Math.floor(s / 2.6));
      return J(
        gate(s, s % 2.6 > 1.7 ? i : -1),
        range(3).map((k) => J(trip(s, 0.2 + k * 2.6, [IN, GL], p[k], 0, 0.7), trip(s, 1 + k * 2.6, [GR, [250, Y[k]]], p[k], 1, 0.7))),
      );
    },
  ],
  [
    '',
    8.5,
    `It checks who you are, once. A bad ${term('token', 'token')} stops here, and the services never see it.`,
    (s) =>
      J(
        gate(s, s > 2 && s < 4 ? 1 : -1, 'checks token'),
        trip(s, 0.4, [IN, GL], 'Asha', 1, 0.7),
        trip(s, 1.3, [GR, [250, 164]], 'Asha', 1, 0.7),
        trip(s, 4, [IN, GL], '???', 0, 0.7),
        s > 4.9 && tag(s, 4.9, 170, 260, '401', 18),
        fade(s, 5.8, 140, 310, 'Not allowed in', 15),
      ),
    'jwt',
  ],
  [
    '',
    8,
    'The boring jobs move here too: rate limits, TLS, logging. Each service no longer builds them again.',
    (s) =>
      J(
        node(180, 164, '', { w: 240, h: 230 }),
        txt(180, 80, 'Gateway', 20),
        ['TLS', 'Login check', 'Rate limits', 'Logs'].map((t, i) => node(180, 112 + i * 44, t, { c: 'card', w: 180, h: 36, o: show(s, 0.6 + i * 1) })),
        fade(s, 5.2, 180, 322, 'Written once', 17),
      ),
  ],
  [
    '',
    9,
    `It can ${term('aggregate', 'combine calls')}. The home screen asks once, and the gateway asks three services at the same time.`,
    (s) =>
      J(
        gate(s),
        trip(s, 0.4, [IN, GL], 'home', 0, 0.8),
        Y.map((y) => J(trip(s, 1.6, [GR, [250, y]], '?', 0, 0.8), trip(s, 2.8, [[250, y], GR], 'data', 1, 0.9))),
        trip(s, 4.2, [GL, IN], 'all of it', 1, 1),
        s > 5.6 && tag(s, 5.6, 170, 322, '1 trip on slow mobile data, not 3', 14),
      ),
  ],
  [
    'Be careful',
    8,
    `Everything goes through it, so it is a ${term('spof', 'single point of failure')}. Run several copies behind a load balancer.`,
    (s) =>
      J(
        node(180, 46, 'Load balancer', { c: 'mint', w: 150 }),
        [70, 180, 290].map((x, i) =>
          J(wire([180, 70], [x, 142]), node(x, 164, 'Gateway', { w: 90, o: i === 0 && s > 2.4 ? 0.35 : 1 }), wire([x, 188], [180, 250])),
        ),
        node(180, 272, 'Services', { c: 'sky', w: 200 }),
        rain(s, 0.2, 40, 0.16, [180, 70], [290, 142], 4),
        rain(s, 0.28, 40, 0.16, [180, 70], [180, 142], 4),
        s < 2.4 && rain(s, 0.2, 14, 0.16, [180, 70], [70, 142], 4),
        fade(s, 2.6, 70, 212, 'Down', 14, ALERT),
      ),
  ],
  [
    '',
    8,
    'Keep it thin. If business rules creep in, every team has to change the same place, and it slows everyone down.',
    (s) =>
      J(
        card(40, 60, 130, ['route', 'check login', 'limit', 'log'], 1, 'mint'),
        card(190, 60, 132, ['discounts', 'tax rules', 'refunds'], show(s, 1.6), 'peach'),
        txt(105, 186, 'Belongs here', 16),
        fade(s, 1.8, 256, 166, 'Does not', 16, ALERT),
        fade(s, 4, 180, 260, 'Rules live in the services', 18),
      ),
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
        node(92, 152, 'Route', { c: 'card', w: 96, h: 36 }),
        bar(206, 76, 124, 152, 'lav'),
        ['Login', 'Limit', 'Route'].map((t, i) => node(268, 104 + i * 46, t, { c: i === 0 && s > 6 ? 'peach' : 'card', w: 96, h: 36 })),
        boxes(92, (s > 2.2 && s < 3.4) || s > 6.6),
        boxes(268, s > 3.4 && s < 4.6),
        call(0.4, [0, 0.5, 1.3, 1.8], left, false),
        call(0.4, [0, 0.6, 1.2, 1.8, 2.3, 2.9], right, false),
        call(4.8, [0, 0.5, 1.3, 1.8], left, true),
        call(4.8, [0, 0.9], right.slice(0, 2), true),
        fade(s, 4.5, 180, 64, 'no login', 14),
        s > 6 && tag(s, 6, 180, 110, '401', 13),
        fade(s, 7.6, 180, 338, 'Many products can do both jobs', 16),
      );
    },
    'lb',
  ],
  [
    'Recap',
    10,
    'In an interview, add a gateway when you have several services, and say what it does and does not do.',
    recap([
      ['Add one when', 'you have several services'],
      ['Put here', 'login, limits, routing'],
      ['Keep out', 'discounts, business rules'],
      ['Slow phones', 'one call, many answers'],
      ['If it fails', 'all stops, so run copies'],
      ['Or a balancer?', 'often one tool does both'],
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
