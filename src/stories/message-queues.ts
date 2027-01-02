import { term } from '../content/terms';
import { card, clamp, rain, recap, show, srv, tag, txt, type Point, type Scene, type Story } from '../draw';
import { dot, fade, J, node, range, trip, wire } from './kit';

const Q0: Point = [92, 164],
  Q1: Point = [128, 164],
  Q2: Point = [232, 164],
  W: Point = [272, 164];
/** A queue lying on its side with `n` messages waiting. */
const queue = (n: number, y = 164, label = 'Queue') =>
  J(
    `<rect x="126" y="${y - 24}" width="108" height="48" rx="18" fill="var(--butter)"/>`,
    range(Math.min(5, n)).map((i) => dot(216 - i * 19, y, 7)),
    label && txt(180, y + 44, label, 14),
  );
const line = (s: number, n: number, worker = 'Worker') =>
  J(wire(Q0, Q1), wire(Q2, W), node(50, 164, 'App', { c: 'mint', w: 80, h: 70 }), queue(n), srv(308, 124, s, 'ok', worker, 0.95));

const SCENES: Scene[] = [
  [
    'Do it later',
    8,
    'Someone signs up. The app sends an email, makes a thumbnail, tells analytics. The user waits for all of it.',
    (s) =>
      J(
        [
          ['Save user', 0.1, 'mint'],
          ['Send email', 1.2, 'peach'],
          ['Make thumbnail', 1.6, 'peach'],
          ['Analytics', 0.6, 'peach'],
        ].reduce<{ x: number; out: string }>(
          (a, [t, w, c], i) => {
            const k = clamp((s - 0.5 - a.x) / Number(w));
            return {
              x: a.x + Number(w),
              out:
                a.out +
                J(
                  txt(82, 68 + i * 52, String(t), 14),
                  `<rect x="${150 + a.x * 50}" y="${50 + i * 52}" width="${Number(w) * 50 * k}" height="28" rx="${Math.min(9, Number(w) * 25 * k)}" fill="var(--${c})"/>`,
                ),
            };
          },
          { x: 0, out: '' },
        ).out,
        s > 4.4 && tag(s, 4.4, 180, 292, 'The user waited 3.5 s', 17),
      ),
  ],
  [
    '',
    8,
    `Only saving the user is urgent. So save, leave a note, and answer at once. The list of notes is a ${term('mq', 'message queue')}. A worker reads it and does the rest.`,
    (s) =>
      J(
        line(s, s > 1.2 && s < 3 ? 1 : 0),
        trip(s, 0.4, [Q0, Q1], 'send email', 1, 0.8),
        trip(s, 3, [Q2, W], 'send email', 1, 0.9),
        fade(s, 1.4, 50, 226, 'Done already', 14),
        fade(s, 4.2, 308, 246, 'Working', 14),
      ),
  ],
  [
    'What it gives you',
    8.5,
    'It soaks up spikes. Orders pour in during a sale, the queue grows, and workers continue at a steady pace.',
    (s) => {
      const n = s < 3 ? Math.floor(s * 2) : Math.max(0, 6 - Math.floor((s - 3) * 1.1));
      return J(
        line(s, n),
        s < 3 && rain(s, 0, 30, 0.09, Q0, Q1, 8, 0.5),
        rain(s, 0.6, 9, 0.9, Q2, W, 0, 0.7),
        txt(180, 88, s < 3 ? 'Sale starts' : n ? 'Catching up' : 'All done', 18),
      );
    },
  ],
  [
    '',
    7.5,
    'Falling behind? Add more workers. They share the messages, and you do not have to change the app.',
    (s) => {
      const y = [90, 164, 238],
        more = s > 2.4;
      return J(
        wire(Q0, Q1),
        y.map((v, i) => (i === 1 || more) && wire(Q2, [274, v])),
        node(50, 164, 'App', { c: 'mint', w: 80, h: 70 }),
        queue(more ? Math.max(1, 5 - Math.floor((s - 2.4) * 1.4)) : 5),
        y.map((v, i) => (i === 1 || more) && node(312, v, 'Worker', { c: 'sky', w: 80, h: 48 })),
        y.map((v, i) => (i === 1 || more) && rain(s, (i === 1 ? 0.2 : 2.6) + i * 0.1, 14, 0.6, Q2, [274, v], 0, 0.6)),
      );
    },
  ],
  [
    'When a worker fails',
    9,
    `The message stays until the worker says ${term('ack', 'done')}. If it crashes first, the queue gives it to another worker.`,
    (s) => {
      const dead = s > 2.8;
      return J(
        wire(Q0, Q1),
        wire(Q2, [274, 104]),
        wire(Q2, [274, 224]),
        node(50, 164, 'App', { c: 'mint', w: 80, h: 70 }),
        queue(s < 7.4 ? 1 : 0),
        node(312, 104, 'Worker 1', { c: 'sky', w: 84, h: 50, o: dead ? 0.35 : 1 }),
        node(312, 224, 'Worker 2', { c: 'sky', w: 84, h: 50 }),
        trip(s, 0.6, [Q2, [274, 104]], 'order 7', 1, 0.9),
        dead && s < 4.4 && tag(s, 2.8, 300, 62, 'Crash', 14),
        trip(s, 4.4, [Q2, [274, 224]], 'order 7', 1, 0.9),
        trip(s, 6.4, [[274, 224], Q2], 'done', 0, 0.9),
      );
    },
  ],
  [
    '',
    8.5,
    `But maybe it crashed just before saying done. Then the work happens twice. This is ${term('atleast', 'at-least-once')} delivery. So make the work safe to repeat.`,
    (s) =>
      J(
        node(180, 46, 'order 7: charge ₹499', { c: 'butter', w: 220 }),
        txt(96, 104, 'First time', 15),
        card(24, 116, 146, ['order 7 seen?', 'no', 'charge, save 7'], show(s, 0.8), 'mint'),
        fade(s, 3, 264, 104, 'Second time', 15),
        card(192, 116, 146, ['order 7 seen?', 'yes', 'skip'], show(s, 3), 'lav'),
        s > 5 && tag(s, 5, 180, 250, 'Charged once', 18),
      ),
    'idem',
  ],
  [
    '',
    8.5,
    `Some messages always fail, like a broken address. After a few tries, move them aside to a ${term('dlq', 'dead letter queue')}, so they do not block the rest.`,
    (s) => {
      const t = Math.min(3, Math.floor(s / 1.5) + 1);
      return J(
        line(s, 3),
        s < 4.6 && range(3).map((i) => trip(s, 0.2 + i * 1.5, [Q2, W], 'bad', 0, 0.6)),
        s < 4.6 && txt(180, 96, `Try ${t}`, 18),
        s > 4.6 && wire([180, 188], [180, 262]),
        s > 4.6 && node(180, 284, 'Dead letters', { c: 'peach', w: 140, o: show(s, 4.6) }),
        trip(
          s,
          4.8,
          [
            [180, 190],
            [180, 262],
          ],
          'bad',
          0,
          0.8,
        ),
        fade(s, 6.2, 180, 330, 'Someone looks at it later', 15),
      );
    },
  ],
  [
    'Two more ideas',
    8.5,
    `In a queue, each message goes to one worker. What if three teams need it? With ${term('pubsub', 'publish and subscribe')}, everyone who signed up gets a copy.`,
    (s) =>
      J(
        node(180, 50, 'Order placed', { c: 'hot', w: 150 }),
        ['Email', 'Stock', 'Analytics'].map((t, i) =>
          J(
            wire([180, 74], [70 + i * 110, 190]),
            trip(
              s,
              0.6,
              [
                [180, 74],
                [70 + i * 110, 190],
              ],
              'order',
              1,
              1.2,
            ),
            node(70 + i * 110, 214, t, { c: s > 1.8 ? 'mint' : 'card', w: 92 }),
          ),
        ),
        fade(s, 3, 180, 280, 'Add a fourth without touching the app', 16),
      ),
  ],
  [
    '',
    9,
    `“Paid” must not come before “ordered”. A ${term('partition', 'partition')} keeps messages with the same key in order, and one worker reads each partition.`,
    (s) =>
      J(
        [
          ['Asha', 90, 'lav'],
          ['Ravi', 170, 'butter'],
          ['Meena', 250, 'mint'],
        ].map(([n, y, c], i) =>
          J(
            txt(46, Number(y) + 5, String(n), 15),
            `<rect x="80" y="${Number(y) - 24}" width="172" height="48" rx="18" fill="var(--card)"/>`,
            ['paid', 'sent', 'got it'].map((t, k) =>
              node(222 - k * 54, Number(y), t, { c: String(c), w: 51, h: 32, z: 13, o: show(s, 0.4 + k * 0.9 + i * 0.2) }),
            ),
            wire([254, Number(y)], [282, Number(y)]),
            node(314, Number(y), `W${i + 1}`, { c: 'sky', w: 56, h: 40 }),
          ),
        ),
        fade(s, 4.6, 180, 318, 'Paid always comes before sent', 16),
      ),
    'event-log',
  ],
  [
    'Recap',
    10,
    'In an interview, use a queue for work the user does not need to wait for. Then say what happens on failure.',
    recap([
      ['Use it when', 'nobody has to wait for it'],
      ['Say “done”', 'after the work, not before'],
      ['Expect repeats', 'make work safe to redo'],
      ['Bad messages', 'move aside, set an alert'],
      ['Order', 'only inside one partition'],
      ['Growing queue', 'add workers'],
    ]),
  ],
];

export const story: Story = {
  title: 'Message queues',
  summary: 'Accept work now, finish it later',
  scenes: SCENES,
  more: [
    ['#queue-interview', 'Interview questions'],
    ['#idem', 'Watch idempotency and retries'],
  ],
};
