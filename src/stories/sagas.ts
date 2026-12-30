import { term } from '../content/terms';
import { card, recap, show, tag, txt, type Point, type Scene, type Story } from '../draw';
import { ALERT, fade, J, node, range, store, trip, wire } from './kit';

const X = [66, 180, 294],
  N = ['Bus', 'Hotel', 'Payment'];
type St = '' | 'ok' | 'no' | 'undo' | 'lock';
const COL: Record<St, string> = { '': 'card', ok: 'mint', no: 'peach', undo: 'butter', lock: 'hot' };
const services = (y: number, st: St[], sub: string[] = []) => X.map((x, i) => node(x, y, N[i], { c: COL[st[i]], w: 98, h: 58, sub: sub[i] ?? '' })).join('');
const C: Point = [180, 84];
const coord = (label: string, st: St[], sub: string[] = [], o = 1) =>
  J(
    X.map((x) => wire(C, [x, 190])),
    node(180, 60, label, { w: 150, h: 48, o }),
    services(219, st, sub),
  );

const SCENES: Scene[] = [
  [
    'One action, three services',
    8.5,
    'Booking a trip needs a bus, a hotel and a payment. Each is its own service, with its own database.',
    (s) =>
      J(
        node(180, 50, 'Book my trip', { c: 'mint', w: 160 }),
        X.map((x, i) =>
          J(
            wire([180, 74], [x, 126]),
            node(x, 148, N[i], { c: 'sky', w: 98 }),
            store(x, 184, s),
            trip(
              s,
              0.6 + i * 0.4,
              [
                [180, 74],
                [x, 126],
              ],
              'book',
              1,
              0.9,
            ),
          ),
        ),
        fade(s, 3.4, 180, 304, 'No single transaction covers all three', 16, ALERT),
      ),
  ],
  [
    '',
    8,
    'So this can happen: the bus is booked, the hotel is booked, and then the payment fails.',
    (s) =>
      J(
        services(140, [s > 1 ? 'ok' : '', s > 2.4 ? 'ok' : '', s > 3.8 ? 'no' : ''], [s > 1 ? 'booked' : '', s > 2.4 ? 'booked' : '', s > 3.8 ? 'failed' : '']),
        wire([116, 140], [130, 140]),
        wire([230, 140], [244, 140]),
        s > 5 && tag(s, 5, 180, 230, 'Booked, but not paid', 18),
      ),
  ],
  [
    'Asking everyone first',
    9,
    `In ${term('twopc', 'two-phase commit')}, a coordinator asks: can you all do it? Only if everyone says yes does it say go.`,
    (s) => {
      const st: St = s > 6 ? 'ok' : s > 1.6 ? 'lock' : '';
      return J(
        coord(
          'Coordinator',
          [st, st, st],
          range(3).map(() => (s > 6 ? 'done' : s > 1.6 ? 'ready' : '')),
        ),
        X.map((x) => J(trip(s, 0.5, [C, [x, 190]], 'ready ?', 0, 1), trip(s, 2.6, [[x, 190], C], 'yes', 1, 1), trip(s, 4.8, [C, [x, 190]], 'go', 1, 1))),
        fade(s, 6.4, 180, 296, 'All together', 17),
      );
    },
  ],
  [
    '',
    8.5,
    'But if the coordinator dies after everyone said yes, they are stuck. They hold their locks and cannot decide alone.',
    (s) =>
      J(
        coord('Coordinator', ['lock', 'lock', 'lock'], ['locked', 'locked', 'locked'], s > 1.4 ? 0.3 : 1),
        s > 1.4 && tag(s, 1.4, 180, 122, 'Down', 18),
        fade(s, 3, 180, 300, 'Nobody else can book, either', 17, ALERT),
      ),
  ],
  [
    'The saga',
    8.5,
    `A ${term('sagapat', 'saga')} does it step by step. Each service finishes its own small transaction, then the next one starts.`,
    (s) =>
      J(
        services(150, [s > 1.4 ? 'ok' : '', s > 3.2 ? 'ok' : '', s > 5 ? 'ok' : ''], [s > 1.4 ? 'booked' : '', s > 3.2 ? 'booked' : '', s > 5 ? 'paid' : '']),
        trip(
          s,
          1.8,
          [
            [80, 100],
            [180, 100],
          ],
          'next',
          1,
          1.1,
        ),
        trip(
          s,
          3.6,
          [
            [180, 100],
            [290, 100],
          ],
          'next',
          1,
          1.1,
        ),
        s > 5.6 && tag(s, 5.6, 180, 240, 'Trip booked', 18),
      ),
  ],
  [
    '',
    9.5,
    `If a step fails, go backwards and undo the earlier ones. These are ${term('compensate', 'compensating actions')}.`,
    (s) =>
      J(
        services(
          150,
          [s > 6.2 ? 'undo' : 'ok', s > 4.2 ? 'undo' : 'ok', s > 1.4 ? 'no' : ''],
          [s > 6.2 ? 'cancelled' : 'booked', s > 4.2 ? 'cancelled' : 'booked', s > 1.4 ? 'failed' : ''],
        ),
        trip(
          s,
          2.8,
          [
            [290, 212],
            [180, 212],
          ],
          'cancel',
          0,
          1.2,
        ),
        trip(
          s,
          4.8,
          [
            [180, 212],
            [80, 212],
          ],
          'cancel',
          0,
          1.2,
        ),
        s > 6.8 && tag(s, 6.8, 180, 276, 'Clean again', 18),
      ),
  ],
  [
    '',
    8,
    'Undo is not magic. You can cancel a booking and refund money. You cannot unsend an email. Do such steps last.',
    (s) =>
      J(
        [
          ['Hold a seat', 'Easy to undo', 'mint'],
          ['Take a payment', 'Refund it', 'butter'],
          ['Send an email', 'Cannot undo', 'peach'],
        ].map(
          ([a, b, c], i) =>
            `<g opacity="${show(s, 0.4 + i * 1.5)}">${node(110, 74 + i * 84, a, { c, w: 166, h: 54 })}${txt(272, 80 + i * 84, b, 16, i === 2 ? ALERT : '')}</g>`,
        ),
      ),
  ],
  [
    'Who runs it?',
    9,
    `Two styles. In ${term('choreo', 'choreography')}, services react to each other’s events. In orchestration, one service tells each what to do.`,
    (s) =>
      J(
        txt(92, 40, 'Choreography', 15),
        ['Bus', 'Hotel', 'Pay'].map((t, i) =>
          J(i > 0 && wire([92, 44 + i * 76], [92, 26 + i * 76 + 6]), node(92, 74 + i * 76, t, { c: 'mint', w: 100, h: 42, o: show(s, 0.4 + i * 0.7) })),
        ),
        fade(s, 2.4, 92, 286, 'Simple when short', 14),
        txt(268, 40, 'Orchestration', 15),
        s > 3.2 &&
          J(
            node(268, 90, 'Trip service', { w: 130, h: 42, o: show(s, 3.2) }),
            ['Bus', 'Hotel', 'Pay'].map((t, i) => J(wire([268, 111], [212 + i * 56, 190]), node(212 + i * 56, 210, t, { c: 'mint', w: 52, h: 40, z: 13 }))),
          ),
        fade(s, 5, 268, 286, 'Easier to follow', 14),
      ),
  ],
  [
    '',
    9.5,
    `Saving data and sending an event are two steps. With an ${term('outbox', 'outbox')}, you save both in one database transaction.`,
    (s) =>
      J(
        node(120, 140, '', { c: 'card', w: 200, h: 190 }),
        txt(120, 70, 'One transaction', 15),
        card(34, 86, 172, ['booking: seat 12'], show(s, 0.6), 'mint'),
        card(34, 146, 172, ['outbox:', '  bus booked'], show(s, 1.4), 'butter'),
        wire([222, 170], [262, 170]),
        node(306, 170, 'Queue', { w: 88, h: 60 }),
        trip(
          s,
          3.4,
          [
            [210, 170],
            [264, 170],
          ],
          'bus booked',
          1,
          1.4,
        ),
        fade(s, 3, 180, 270, 'A small job sends what is waiting', 16),
        fade(s, 5.4, 180, 300, 'It may send twice, never zero times', 15),
      ),
  ],
  [
    '',
    8,
    'In the middle, others can see a half-done trip. So show it honestly, as pending, until the saga ends.',
    (s) =>
      J(
        ['Pending', 'Confirmed'].map((t, i) => node(100 + i * 160, 100, t, { c: i ? 'mint' : 'butter', w: 126, h: 56, z: 17, o: i && s < 4 ? 0.35 : 1 })),
        wire([164, 100], [196, 100]),
        card(80, 170, 200, ['Your trip', s > 4 ? 'All booked!' : 'We are booking it...'], show(s, 1), s > 4 ? 'mint' : 'card'),
      ),
  ],
  [
    'Recap',
    10,
    'In an interview, first try to keep it in one database. If you cannot, use a saga and name each undo step.',
    recap([
      ['Two-phase', 'all agree, may get stuck'],
      ['Saga', 'one step at a time'],
      ['Undo steps', 'go back if it fails'],
      ['Orchestrator', 'one place in charge'],
      ['Outbox', 'save and send together'],
      ['Pending', 'be honest meanwhile'],
    ]),
  ],
];

export const story: Story = {
  title: 'Distributed transactions',
  summary: 'One action across many services',
  scenes: SCENES,
  more: [
    ['#saga-interview', 'Interview questions'],
    ['#tx', 'Watch transactions'],
  ],
};
