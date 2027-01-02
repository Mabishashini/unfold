import { term } from '../content/terms';
import { phone, rain, recap, show, srv, tag, txt, type Mood, type Point, type Scene, type Story } from '../draw';
import { ALERT, bar, dot, fade, grow, J, left, node, range, trip, wire } from './kit';
import { shape } from './shapes';

const L: Point = [92, 164],
  R: Point = [266, 164];
const pair = (s: number, m: Mood = 'ok', o: { label?: string } = {}) => J(wire(L, R), phone(52, 112, s), srv(308, 122, s, m, o.label ?? 'Server'));

/** A small cross: this message got lost. */
const lost = (x: number, y: number) => shape(`M${x - 8} ${y - 8}l16 16m0 -16l-16 16`, 'none', { line: '#a83a74', w: 4 });

const SCENES: Scene[] = [
  [
    'Did it work?',
    9,
    'The app asks and hears nothing. Did the request get lost, or only the reply? From here, they look the same.',
    (s) =>
      J(
        pair(s),
        trip(s, 0.4, [L, [180, 164]], 'pay', 0, 0.8),
        s > 1.2 && s < 3.4 && tag(s, 1.2, 180, 90, 'Request lost', 16),
        trip(s, 3.6, [L, R], 'pay', 0, 1),
        trip(s, 4.9, [R, [180, 164]], 'done', 1, 0.7),
        s > 5.7 && tag(s, 5.7, 180, 90, 'Reply lost', 16),
        fade(s, 6.4, 180, 300, 'One of these already paid', 17, ALERT),
      ),
  ],
  [
    '',
    7.5,
    `Most failures are short. A quick restart, a dropped packet. So ${term('retry', 'trying again')} often just works.`,
    (s) =>
      J(
        pair(s, s > 1 && s < 2.8 ? 'dead' : 'ok'),
        trip(s, 0.4, [L, R], 'ask', 0, 0.9),
        trip(s, 3.2, [L, R], 'ask', 0, 0.9),
        trip(s, 4.4, [R, L], '200', 1, 0.9),
        s > 5.4 && tag(s, 5.4, 180, 280, 'Second try worked', 17),
      ),
  ],
  [
    'How to retry',
    8.5,
    `But a thousand apps trying again at the same moment can keep a weak server down. This is a ${term('retrystorm', 'retry storm')}.`,
    (s) => {
      const w = s % 2.6;
      return J(
        range(5).map((i) => wire([50, 60 + i * 52], [262, 164])),
        range(5).map((i) => dot(40, 60 + i * 52, 14, '#b9f0d6')),
        w > 0.3 && w < 1.3 && range(5).map((i) => rain(w, 0.3, 4, 0.05, [54, 60 + i * 52], [262, 164], 4, 0.7)),
        srv(304, 122, s, w > 0.9 && w < 2.2 ? 'stress' : 'ok', 'Server'),
        fade(s, 1.4, 160, 334, 'Everyone comes back together', 15, ALERT),
      );
    },
  ],
  [
    '',
    8.5,
    `So wait longer each time: 1 second, then 2, 4, 8. This is ${term('backoff', 'exponential backoff')}. The server gets time to recover.`,
    (s) => {
      const t = [0, 1, 3, 7, 15];
      return J(
        txt(180, 60, 'Tries', 17),
        `<path d="M30 164H336" stroke="var(--line)" stroke-width="2"/>`,
        t.map((v, i) => {
          const x = 36 + v * 19.4,
            on = show(s, 0.4 + i * 1.1);
          return J(
            dot(x, 164, 10, '#ec7fae', on),
            i > 0 && `<g opacity="${on}">${txt(36 + ((t[i - 1] + v) / 2) * 19.4, i < 2 ? 204 : 144, `${v - t[i - 1]} s`, 15)}</g>`,
          );
        }),
        fade(s, 5.8, 180, 250, 'Then give up, and say so', 17),
      );
    },
  ],
  [
    '',
    8.5,
    `But if all wait the same time, all come back together. So add a little random time. This is ${term('backjitter', 'jitter')}.`,
    (s) => {
      const r = [0.1, 0.35, 0.52, 0.68, 0.9, 0.22, 0.8, 0.45, 0.6, 0.02];
      return J(
        left(30, 60, 'Same wait', 17),
        `<path d="M30 110H330" stroke="var(--line)" stroke-width="2"/>`,
        [0, 1, 2].map((g) => range(5).map((i) => dot(50 + g * 120, 110 - i * 8 + 4, 6, '#ec7fae', show(s, 0.6 + g * 0.6)))).flat(),
        left(30, 190, 'With jitter', 17),
        `<path d="M30 236H330" stroke="var(--line)" stroke-width="2"/>`,
        r.map((v, i) => dot(44 + v * 276, 236, 6, '#7fcfa8', show(s, 3 + i * 0.12))),
        fade(s, 5, 180, 290, 'Spread out, so each one gets served', 16),
      );
    },
  ],
  [
    '',
    11.5,
    'The answer tells you what to do. 503: busy, so retry. 429: too many, so wait longer. 400: the request itself is wrong, and will fail again.',
    (s) => {
      const lane = (y: number, a: number, code: string, wait: number, note: string) =>
        J(
          wire([86, y], [274, y]),
          trip(
            s,
            a,
            [
              [274, y],
              [86, y],
            ],
            code,
            0,
            1,
          ),
          wait > 0 && s > a + 1.1 && s < a + 1.2 + wait && bar(92, y - 7, 176 * grow(s, a + 1.1, a + 1.1 + wait), 14, 'butter'),
          wait > 0 &&
            trip(
              s,
              a + 1.2 + wait,
              [
                [86, y],
                [274, y],
              ],
              'again',
              0,
              0.9,
            ),
          wait > 0 &&
            trip(
              s,
              a + 2.2 + wait,
              [
                [274, y],
                [86, y],
              ],
              '200',
              1,
              0.9,
            ),
          !wait && s > a + 1.1 && lost(104, y),
          fade(s, a + 1.1, 180, y + 36, note, 15, wait ? '' : ALERT),
        );
      return J(
        bar(18, 36, 66, 290, 'mint'),
        txt(51, 186, 'App', 16),
        bar(276, 36, 66, 290, 'sky'),
        txt(309, 186, 'Server', 16),
        lane(80, 0.3, '503', 0.5, '503: wait a little, retry'),
        lane(178, 3.6, '429', 1.8, '429: wait longer, retry'),
        lane(276, 8, '400', 0, '400: stop, fix it'),
      );
    },
  ],
  [
    'Safe to repeat',
    10,
    `No answer, and your ${term('timeout', 'timeout')} is over. The hard case: maybe the server did the work, and only its reply got lost. Try again, and Asha may pay twice.`,
    (s) =>
      J(
        pair(s),
        node(270, 50, s < 1.6 ? 'Paid: ₹0' : s < 6.3 ? 'Paid: ₹500' : 'Paid: ₹1,000', {
          c: s < 1.6 ? 'card' : s < 6.3 ? 'butter' : 'hot',
          w: 150,
          h: 46,
          z: 17,
        }),
        trip(s, 0.4, [L, R], 'pay ₹500', 0, 1.1),
        trip(s, 1.9, [R, [170, 164]], 'done', 1, 0.8),
        s > 2.7 && s < 5 && lost(172, 164),
        s > 1.6 && s < 5 && J(bar(20, 260, 130, 18, 'card'), bar(20, 260, 130 * grow(s, 1.6, 4.2), 18, 'butter')),
        s > 1.6 && s < 5 && left(20, 304, s < 4.2 ? 'Waiting' : 'Timed out', 16, s < 4.2 ? '' : ALERT),
        trip(s, 5.1, [L, R], 'pay ₹500', 0, 1.1),
        s > 6.9 && tag(s, 6.9, 180, 290, 'Paid twice', 20),
      ),
  ],
  [
    '',
    9,
    `Set a name twice, same result. Add ₹500 twice, not the same. An action that is safe to repeat is ${term('idempotent', 'idempotent')}.`,
    (s) => {
      const n = s < 1.4 ? 0 : s < 3 ? 1 : 2;
      return J(
        node(96, 60, 'Set name', { c: 'mint', w: 140 }),
        node(264, 60, 'Add ₹500', { c: 'peach', w: 140 }),
        range(n).map((i) =>
          J(node(96, 130 + i * 56, 'Asha', { c: 'card', w: 110, h: 44 }), node(264, 130 + i * 56, i ? '₹1,000' : '₹500', { c: 'card', w: 110, h: 44 })),
        ),
        fade(s, 4, 96, 262, 'Still Asha', 17),
        fade(s, 4.6, 264, 262, 'Too much', 17, ALERT),
      );
    },
  ],
  [
    '',
    9.5,
    `To make a payment safe, send an ${term('idem', 'idempotency key')}. The server remembers the key and returns the first result again.`,
    (s) =>
      J(
        pair(s),
        node(290, 50, s > 1.6 ? 'key 7: paid' : 'no keys yet', { c: 'butter', w: 126, h: 40, z: 14 }),
        trip(s, 0.4, [L, R], 'pay, key 7', 0, 1.1),
        trip(s, 1.9, [R, [186, 164]], 'done', 1, 0.7),
        s > 2.7 && s < 4.2 && tag(s, 2.7, 180, 110, 'Lost', 16),
        trip(s, 4.4, [L, R], 'pay, key 7', 0, 1.1),
        trip(s, 6, [R, L], 'done', 1, 1.1),
        s > 7.2 && tag(s, 7.2, 180, 290, 'Paid once', 19),
      ),
    'payments',
  ],
  [
    '',
    12.5,
    `Can a network deliver ${term('exactlyonce', 'exactly once')}? No. Send once, and it may be lost. Retry, and it may come twice. So retry, and skip repeats.`,
    (s) => {
      const lane = (y: number, a: number, name: string, label: string, kind: 0 | 1 | 2) => {
        const first = kind > 0 && s > a + 1;
        const second = kind > 0 && s > a + 3.6;
        const n = !first ? 0 : second && kind === 1 ? 2 : 1;
        const end = kind ? second : s > a + 0.9;
        return J(
          left(22, y - 34, name, 16),
          wire([48, y], [238, y]),
          dot(36, y, 14, '#b9f0d6'),
          node(290, y, n === 1 ? '1 time' : `${n} times`, {
            c: !end ? 'card' : kind === 2 ? 'mint' : 'peach',
            w: 104,
            h: 54,
            z: 17,
            sub: kind === 2 && second ? 'repeat skipped' : '',
          }),
          !kind &&
            trip(
              s,
              a,
              [
                [48, y],
                [150, y],
              ],
              label,
              0,
              0.9,
            ),
          !kind && s > a + 0.9 && lost(152, y),
          kind > 0 &&
            trip(
              s,
              a,
              [
                [48, y],
                [238, y],
              ],
              label,
              0,
              1,
            ),
          kind > 0 &&
            trip(
              s,
              a + 1.3,
              [
                [238, y],
                [140, y],
              ],
              'ok',
              1,
              0.7,
            ),
          kind > 0 && s > a + 2 && s < a + 2.6 && lost(138, y),
          kind > 0 &&
            trip(
              s,
              a + 2.6,
              [
                [48, y],
                [238, y],
              ],
              label,
              0,
              1,
            ),
        );
      };
      return J(lane(86, 0.3, 'Send once', 'hi', 0), lane(190, 2, 'Retry', 'hi', 1), lane(294, 6.4, 'Retry, with an id', 'hi, id 7', 2));
    },
    'queue',
  ],
  [
    'Recap',
    10,
    'In an interview, whenever you say retry, also say backoff, jitter, a limit, and why repeating is safe.',
    recap([
      ['Timeout', 'maybe it did work'],
      ['Retry', 'busy yes, bad request no'],
      ['Waiting', 'longer each time, random'],
      ['Limit', 'a few tries, then say so'],
      ['Payments', 'same key on every try'],
      ['Exactly once', 'retry, then skip repeats'],
    ]),
  ],
];

export const story: Story = {
  title: 'Idempotency and retries',
  summary: 'Try again without doing it twice',
  scenes: SCENES,
  more: [
    ['#idem-interview', 'Interview questions'],
    ['#breaker', 'Watch circuit breaker'],
  ],
};
