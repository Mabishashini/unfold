import { term } from '../content/terms';
import { card, phone, rain, recap, show, srv, tag, txt, type Point, type Scene, type Story } from '../draw';
import { ALERT, fade, J, node, range, trip, wire } from './kit';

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
    8.5,
    'Is it a load balancer? Not quite. A load balancer picks a copy of one service. A gateway picks which service.',
    (s) =>
      J(
        txt(96, 40, 'Load balancer', 16),
        node(96, 82, 'Orders ?', { c: 'mint', w: 110 }),
        [40, 96, 152].map((x, i) => J(wire([96, 106], [x, 180]), srv(x, 180, s, 'ok', '', 0.62), fade(s, 0.8, x, 252, String(i + 1), 15))),
        txt(270, 40, 'Gateway', 16),
        node(270, 82, '/orders', { w: 110 }),
        ['Users', 'Orders', 'Pay'].map((t, i) =>
          J(wire([270, 106], [270, 150]), node(270, 168 + i * 48, t, { c: i === 1 && s > 2.4 ? 'hot' : 'sky', w: 104, h: 40 })),
        ),
        fade(s, 4.4, 180, 330, 'Big systems use both', 16),
      ),
  ],
  [
    'Recap',
    10,
    'In an interview, add a gateway when you have several services, and say what it does and does not do.',
    recap([
      ['Routing', 'path to service'],
      ['Login check', 'once, at the door'],
      ['Rate limits', 'before the services'],
      ['Combine', 'one call, many answers'],
      ['Several copies', 'no single failure'],
      ['Keep it thin', 'no business rules'],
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
