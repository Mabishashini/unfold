import { term } from '../../content/terms';
import { clamp, mix, recap, show, txt, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, J, node, range, store, wire } from '../../stories/kit';
import { cell, during, follow, move, shape } from '../../stories/shapes';
import type { Page } from '..';

const PARTS: [name: string, c: string][] = [
  ['Catalogue', 'sky'],
  ['Cart', 'mint'],
  ['Orders', 'peach'],
  ['Payments', 'hot'],
];
/** A green tick or a pink cross. */
const tick = (x: number, y: number) => shape(`M${x - 7} ${y}l5 6l10 -12`, 'none', { line: '#3f9c75', w: 3.5 });
const cross = (x: number, y: number) => shape(`M${x - 7} ${y - 7}l14 14M${x + 7} ${y - 7}l-14 14`, 'none', { line: '#d9578f', w: 3.5 });

const SCENES: Scene[] = [
  [
    'One program',
    9.5,
    `This shop is a ${term('microservices-mono', 'monolith')}: one program, one database. Parts call each other directly, in a few billionths of a second.`,
    (s) => {
      const at: [number, number][] = [
        [116, 82],
        [244, 82],
        [244, 156],
        [116, 156],
        [180, 250],
      ];
      const t = [0.5, 1.5, 2.5, 3.5, 4.7];
      const two = s > 5.2 ? follow(s, [5.2, 6, 6.8, 7.6], [at[0], at[1], at[2], at[3]]) : undefined;
      return J(
        bar(40, 30, 280, 172, 'lav', 0.6),
        txt(180, 54, 'Shop, one program', 15.5),
        PARTS.map(([n, c], i) => node(at[[0, 1, 2, 3][i]][0], at[i][1] + 16, n, { c, w: 112, h: 50 })),
        wire([180, 204], [180, 244]),
        store(180, 240, s, { label: 'One database' }),
        s > 0.5 &&
          s < 5 &&
          dot(
            ...follow(
              s,
              t,
              at.map(([x, y], i) => [x + (i < 4 ? 44 : 0), y + (i < 4 ? 30 : 0)]),
            ),
            7,
          ),
        !!two && dot(two[0] + 44, two[1] + 30, 7),
      );
    },
  ],
  [
    'Everyone waits',
    10,
    'Then the company grows to four teams. They share one release. Meena’s team breaks one test, and nobody’s work goes out.',
    (s) => {
      const stop = s > 4.6;
      return J(
        PARTS.map(([n, c], i) => {
          const y = 48 + i * 62;
          const [x, yy] = move(s, 0.4 + i * 0.5, 1.8 + i * 0.5, [58, y], [58, y]);
          const bad = i === 2;
          const k = clamp((s - 0.5 - i * 0.4) / 1.2);
          return J(
            node(x, yy, n, { c, w: 98, h: 44 }),
            wire([110, y], [mix(110, 196, k), mix(y, 141, k)], false),
            s > 2.6 + i * 0.5 && (bad ? cross(134, mix(y, 141, 0.28)) : tick(134, mix(y, 141, 0.28))),
          );
        }),
        node(234, 141, 'One release', { c: stop ? 'alarm' : 'butter', w: 110, h: 66 }),
        wire([290, 141], [318, 141]),
        cell(334, 141, '', { c: stop ? 'alarm' : 'mint', w: 30, h: 66 }),
        fade(s, 5, 302, 90, stop ? 'stopped' : '', 17, ALERT),
        during(s, 6, 99, txt(180, 310, 'Three good changes wait', 18)),
        fade(s, 7, 180, 338, 'for one bad one', 18),
      );
    },
    'cicd',
  ],
  [
    'Split it',
    11,
    `So cut the program into small ones, ${term('microservices-def', 'microservices')}. Each has its own code, data and releases. Now a team can release alone, and a busy part can grow alone.`,
    (s) => {
      const k = grow(s, 0.5, 2);
      return J(
        k < 1 && bar(40, 30, 280, 172, 'lav', 0.6 * (1 - k)),
        PARTS.map(([n, c], i) => {
          const [x0, y0] = [
            [116, 90],
            [244, 90],
            [116, 160],
            [244, 160],
          ][i];
          const x = mix(x0, 48 + i * 88, k);
          const y = mix(y0, 72, k);
          const copies = i === 0 ? Math.floor(clamp((s - 5.2) / 2.4) * 4) : 0;
          return J(
            k >= 1 && wire([x, 96 + copies * 32], [x, 260]),
            range(copies).map((j) => bar(x - 41, 102 + j * 32, 82, 26, c)),
            node(x, y, n, { c, w: mix(104, 82, k), h: 44, z: 14 }),
            k >= 1 && i > 0 && cell(x, 176, `v${3 + i * 2 + (s > 2.2 + i * 0.8 ? 1 : 0)}`, { c: s > 2.2 + i * 0.8 ? 'butter' : 'card', w: 50, h: 36, z: 15 }),
            k >= 1 && store(x, 256, s, { color: 'butter', o: show(s, 2 + i * 0.25) }),
          );
        }),
        during(s, 2.4, 5.4, txt(180, 32, 'Each goes live by itself', 17)),
        during(s, 5.6, 99, txt(180, 32, 'Catalogue: 5 copies', 17)),
        fade(s, 7.4, 180, 346, 'The others stay as they were', 16),
      );
    },
  ],
  [
    'Now there is a network',
    11,
    `Calls now cross the network. They take near a millisecond, and they can fail. When one request needs five services, the failures add up.`,
    (s) => {
      const names = ['Gateway', 'Cart', 'Orders', 'Stock', 'Payments'];
      const k = (i: number) => s > 0.6 + i * 1.1;
      const up = [99.9, 99.8, 99.7, 99.6, 99.5];
      const n = names.filter((_, i) => k(i)).length;
      return J(
        names.map((name, i) => {
          const x = 64 + i * 57;
          const y = 44 + i * 46;
          return J(
            i > 0 &&
              k(i) &&
              J(shape(`M${x - 80} ${y - 27}V${y}H${x - 52}`, 'none', { line: '#d9578f', w: 2.5 }), shape(`M${x - 48} ${y}l-9 -5v10z`, '#d9578f')),
            node(x, y, name, { c: k(i) ? ['lav', 'mint', 'peach', 'sky', 'hot'][i] : 'card', w: 92, h: 36, z: 14.5 }),
          );
        }),
        txt(262, 48, 'each works 99.9%', 15),
        n > 0 && txt(84, 222, `${up[Math.max(0, n - 1)]}%`, 30),
        n > 0 && txt(84, 246, 'all work', 15),
        during(s, 6.6, 99, txt(180, 300, 'Five in a row: 0.1% becomes 0.5%', 17)),
        fade(s, 7.8, 180, 330, 'From 43 minutes down a month to 3.6 hours', 15.5, ALERT),
      );
    },
    'breaker',
  ],
  [
    'Not every call must wait',
    12,
    `Must the buyer wait for the email? No. So Orders writes an ${term('microservices-event', 'event')} to a log such as Kafka. If Email is down, nothing is lost: it catches up later.`,
    (s) => {
      const writes = [0.5, 2.2, 3.9];
      const up = s > 6.4;
      const x = (i: number) => 76 + i * 104;
      const mail = [7.1, 8, 8.9];
      const stock = writes.map((a) => a + 1.7);
      const count = (times: number[]) => times.filter((a) => s > a).length;
      return J(
        node(92, 42, 'Orders', { c: 'peach', w: 120, h: 50, z: 17 }),
        node(268, 42, count(writes.map((a) => a + 0.9)) ? `order ${6 + count(writes.map((a) => a + 0.9))} placed` : 'buyer', { c: 'mint', w: 132, h: 50 }),
        wire([154, 42], [200, 42]),
        bar(16, 126, 328, 66, 'card'),
        txt(180, 212, 'event log', 15),
        writes.map((a, i) =>
          J(
            s > a && s < a + 0.9 && dot(...move(s, a, a + 0.9, [92, 68], [x(i), 136]), 8, '#d9578f'),
            s > a + 0.9 && cell(x(i), 159, `order ${7 + i}`, { c: 'butter', w: 92, h: 42, z: 15 }),
          ),
        ),
        node(92, 292, 'Stock', { c: 'sky', w: 120, h: 50, z: 17 }),
        node(268, 292, up ? 'Email' : 'Email is down', { c: up ? 'lav' : 'alarm', w: 132, h: 50, z: 16 }),
        stock.map((a, i) => s > a - 0.8 && s < a && dot(...move(s, a - 0.8, a, [x(i), 182], [92, 266]), 7, '#7b9fe0')),
        mail.map((a, i) => s > a - 0.7 && s < a && dot(...move(s, a - 0.7, a, [x(i), 182], [268, 266]), 7, '#8d76c4')),
        txt(92, 342, `${count(stock)} done`, 16),
        txt(268, 342, up ? `${count(mail)} sent` : `${count(writes.map((a) => a + 0.9))} waiting`, 16, up ? '' : ALERT),
      );
    },
    'event-log',
  ],
  [
    'Split data',
    11,
    'One database saves the order and the payment together, or neither. Two databases cannot easily. If the payment fails, you must undo the order yourself.',
    (s) => {
      const fail = s > 4.4;
      const undone = s > 7.4;
      return J(
        node(90, 50, 'Orders', { c: 'peach', w: 116, h: 48, z: 17 }),
        node(270, 50, 'Payments', { c: 'hot', w: 116, h: 48, z: 17 }),
        wire([150, 50], [210, 50], s > 2.8),
        wire([90, 76], [90, 136]),
        wire([270, 76], [270, 136]),
        store(90, 130, s, { v: s > 2 ? (undone ? 'cancelled' : 'order 8') : '' }),
        store(270, 130, s, { v: '', mood: fail && s < 5.4 ? 'stress' : 'ok' }),
        s > 0.5 && s < 1.9 && dot(...move(s, 0.5, 1.8, [90, 78], [90, 136]), 8),
        s > 2.4 && s < 3.2 && dot(...move(s, 2.4, 3.2, [150, 50], [210, 50]), 8),
        s > 3.4 && s < 4.4 && dot(...move(s, 3.4, 4.3, [270, 78], [270, 136]), 8),
        fail && cross(270, 176),
        fade(s, 2, 90, 228, undone ? 'undone' : 'saved', 17),
        fade(s, 4.6, 270, 228, 'failed', 17, ALERT),
        s > 5.8 &&
          J(
            shape(`M270 246Q270 292 ${mix(270, 180, clamp((s - 5.8) / 0.7))} 292`, 'none', { line: '#d9578f', w: 2.5 }),
            s > 6.5 && shape(`M180 292Q90 292 90 ${mix(292, 244, clamp((s - 6.5) / 0.6))}`, 'none', { line: '#d9578f', w: 2.5 }),
            s > 7.1 && shape('M90 238l7 12h-14z', '#d9578f'),
          ),
        fade(s, 6.6, 180, 322, 'Cancel order 8', 18),
      );
    },
    'saga',
  ],
  [
    'Where to cut',
    12,
    'Where do you cut? Not by layer, or one small change, such as a gift note, needs three services. Cut by business area, and it needs one.',
    (s) => {
      const cols = ['Cart', 'Orders', 'Payments'];
      const rows = ['screens', 'rules', 'data'];
      const k = grow(s, 5.4, 6.8);
      const X = (i: number) => 130 + i * 92;
      const Y = (j: number) => 100 + j * 70;
      const hit = (j: number) => (s < 5.2 ? s > 1.6 + j * 1.1 : s > 7.2 + j * 0.5);
      return J(
        // The boxes around the parts: three rows first, then three columns.
        range(3).map((i) => k < 1 && `<g opacity="${1 - k}">${bar(82, Y(i) - 32, 268, 62, hit(i) && s < 5.2 ? 'butter' : 'lav', 0.75)}</g>`),
        range(3).map((i) => k > 0 && `<g opacity="${k}">${bar(X(i) - 43, 66, 86, 206, i === 1 && s > 7.2 ? 'mint' : 'lav', 0.8)}</g>`),
        cols.map((c, i) => txt(X(i), 52, c, 16)),
        rows.map((r, j) => txt(42, Y(j) + 5, r, 15)),
        range(9).map((n) => cell(X(n % 3), Y(Math.floor(n / 3)), '', { c: n % 3 === 1 && hit(Math.floor(n / 3)) ? 'hot' : 'card', w: 66, h: 42 })),
        rows.map((_, j) => hit(j) && txt(X(1), Y(j) + 5, '+ note', 15)),
        during(s, 4, 5.2, txt(180, 318, 'cut by layer: 3 releases', 19, ALERT)),
        during(s, 8.6, 99, txt(180, 318, 'cut by business area: 1 release', 19)),
      );
    },
  ],
  [
    'The worst of both',
    9.5,
    `If services share one database, or must be released together, you pay for the network and gain little. This is a ${term('microservices-dist', 'distributed monolith')}.`,
    (s) => {
      const change = s > 3.2;
      return J(
        PARTS.map(([n, c], i) => {
          const x = 50 + i * 87;
          const bad = s > 4 + i * 0.5 && i !== 2;
          return J(
            wire([x, 82], [mix(x, 180, 0.72), 196], bad),
            node(x, 58, n, { c: bad ? 'alarm' : c, w: 82, h: 46, z: 14 }),
            bad && cross(mix(x, mix(x, 180, 0.72), 0.45), mix(82, 196, 0.45)),
          );
        }),
        store(180, 190, s, { mood: change && s < 4.2 ? 'stress' : 'ok' }),
        during(s, 0.6, 99, txt(180, 288, 'One shared table: orders', 17)),
        fade(s, 2.4, 180, 318, 'Orders renames a column', 17, ALERT),
        fade(s, 6.2, 180, 346, 'Every other service breaks', 17),
      );
    },
  ],
  [
    'Move out slowly',
    12.5,
    `To leave a monolith, move one part out behind a gateway. Send it 1% of calls, then more. If it misbehaves, send them back. This is the ${term('microservices-fig', 'strangler fig')}.`,
    (s) => {
      const share = s < 2.4 ? 0 : s < 5 ? 1 : s < 7.6 ? 10 : 100;
      const gone = s > 9;
      const every = share === 0 ? 0 : share === 1 ? 14 : share === 10 ? 6 : 1;
      return J(
        node(180, 36, 'Gateway', { c: 'butter', w: 130, h: 46, z: 17 }),
        wire([150, 60], [110, 126]),
        wire([210, 60], [290, 158], share === 100),
        bar(14, 126, 206, 156, 'lav', 0.7),
        txt(117, 306, 'old program', 16),
        ['Catalogue', 'Cart', 'Orders', 'Payments'].map((n, i) =>
          node(66 + (i % 2) * 102, 170 + Math.floor(i / 2) * 66, n, {
            c: ['sky', 'mint', 'peach', 'hot'][i],
            w: 94,
            h: 48,
            z: 14.5,
            o: i === 3 && gone ? 0.25 : 1,
          }),
        ),
        node(290, 188, 'Payments', { c: 'hot', w: 100, h: 56, o: show(s, 0.5) }),
        fade(s, 0.9, 290, 238, 'new service', 15),
        range(60).map((i) => {
          const a = 0.3 + i * 0.2;
          const k = (s - a) / 0.8;
          const out = every > 0 && i % every === 0;
          const to: [number, number] = out ? [290, 158] : [110, 126];
          return k > 0 && k < 1 && dot(mix(out ? 210 : 150, to[0], k), mix(60, to[1], k), 6.5, out ? '#d9578f' : '#9d82e0');
        }),
        txt(290, 276, `${share}%`, 30),
        txt(290, 300, 'of payment calls', 14.5),
        fade(s, 9.2, 180, 342, 'Only now delete the old part', 17),
      );
    },
    'deploys',
  ],
  [
    'Recap',
    11,
    'In an interview, do not begin with twenty services. Begin with one tidy program, and split off a part when you can name the reason.',
    recap([
      ['Start with', 'a tidy monolith'],
      ['Split when', 'teams block each other'],
      ['You pay', 'network, data, tracing'],
      ['Can it wait?', 'send an event, not a call'],
      ['Cut by', 'business area, not layer'],
      ['Move out', 'one part, 1% of calls first'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Monolith or microservices',
    summary: 'One program or many, and what each costs',
    scenes: SCENES,
    more: [
      ['#gateway', 'API gateway'],
      ['#observe', 'Logs, metrics and traces'],
    ],
  },
  words: {
    'microservices-mono': [
      'Monolith',
      'All the code is built and released as one program. It is not an old mistake. You can still run many copies of it behind a load balancer.',
      'scaling',
    ],
    'microservices-def': [
      'Microservices',
      'Small programs that talk over the network, each owned by one team. “Small” is about the job it does, not the number of lines.',
    ],
    'microservices-event': [
      'Event',
      'A short note that something happened, such as “order 8 placed”. The writer does not know or wait for the readers. Each reader keeps its own place in the log.',
      'event-log',
    ],
    'microservices-fig': [
      'Strangler fig pattern',
      'Named after a plant that grows around a tree and slowly replaces it. The old and new parts run side by side, and the gateway decides who gets each call.',
    ],
    'microservices-dist': [
      'Distributed monolith',
      'Many programs that still cannot change alone. A sign: to release one, you must release three others on the same day.',
    ],
  },
  questions: [
    [
      'Orders and Payments have separate databases. How do you keep them in step?',
      [
        'Two-phase commit: everyone promises first, then everyone saves. It is correct, but locks wait, and a failed coordinator can block them all.',
        'A saga: each service saves alone, and a later failure starts steps that undo the earlier ones.',
        'With a saga, others can see the half-finished state, so give it a name, such as “waiting for payment”.',
        'If the two must always change together, perhaps they belong in one service.',
      ],
    ],
    [
      'When would you move from a monolith to microservices?',
      [
        'When teams block each other’s releases, and not because of traffic alone. A monolith can also run as many copies.',
        'When one part needs something different, such as GPUs, or far more copies.',
        'When one part must stay up even if the others fail.',
        'First separate the parts inside the monolith. If that is hard, a network will not help.',
      ],
    ],
    [
      'How would you split a running monolith without stopping it?',
      [
        'Put a gateway in front, and take out one part at a time. This is called the strangler fig pattern.',
        'Start with a part that few others depend on.',
        'Send a little traffic to the new service, compare, then send the rest.',
        'Move its data too. Until then, it is not really separate.',
      ],
    ],
    [
      'Orders needs the customer’s name, but that lives in another service. What now?',
      [
        'Call the customer service when needed. Simple, but slower, and it fails when that service is down.',
        'Or keep a small copy of the name in Orders, updated by events. Quick, but it may be a little old.',
        'Do not read the other service’s tables.',
      ],
    ],
  ],
};
