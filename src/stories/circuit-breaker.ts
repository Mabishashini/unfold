import { term } from '../content/terms';
import { mix, recap, show, srv, tag, txt, type Mood, type Point, type Scene, type Story } from '../draw';
import { ALERT, dot, fade, grow, J, node, range, trip, wire } from './kit';

const A: Point = [96, 164],
  B: Point = [264, 164],
  G1: Point = [150, 164],
  G2: Point = [210, 164];
/** Orders calls Payments through a switch. `open` lifts the switch. */
const circuit = (s: number, open: number, m: Mood = 'ok', c = 'mint') => {
  const a = open * 38,
    x = 150 + 60 * Math.cos((a * Math.PI) / 180),
    y = 164 - 60 * Math.sin((a * Math.PI) / 180);
  return J(
    wire(A, G1),
    wire(G2, B),
    srv(58, 122, s, 'ok', 'Orders', 1, 'lav'),
    srv(302, 122, s, m, 'Payments'),
    `<path d="M150 164L${x} ${y}" stroke="${open > 0.5 ? 'var(--hotink)' : '#7fcfa8'}" stroke-width="7" stroke-linecap="round"/>`,
    dot(150, 164, 7, '#4b2340'),
    dot(210, 164, 7, '#4b2340'),
    node(180, 60, c === 'mint' ? 'Closed' : c === 'hot' ? 'Open' : 'Half-open', { c, w: 130 }),
  );
};

const SCENES: Scene[] = [
  [
    'How one failure spreads',
    7.5,
    'Orders calls Payments. One day Payments gets very slow. It does not fail. It just does not answer.',
    (s) =>
      J(
        wire(A, B),
        srv(58, 122, s, 'ok', 'Orders', 1, 'lav'),
        srv(302, 122, s, s > 1.6 ? 'stress' : 'ok', 'Payments'),
        trip(s, 0.3, [A, B], 'pay', 0, 0.9),
        range(4).map((i) => s > 2 + i * 0.7 && node(mix(110, 220, i / 3), 164, 'pay', { c: 'hot', w: 44, h: 26, z: 13 })),
        fade(s, 4.6, 180, 290, 'Everyone is waiting', 17, ALERT),
      ),
  ],
  [
    '',
    8.5,
    `Every waiting call holds a place in Orders. Soon all places are taken, and Orders is stuck too. Then whoever calls Orders. This is a ${term('cascade', 'cascading failure')}.`,
    (s) => {
      const x = [58, 180, 302],
        n = ['Website', 'Orders', 'Payments'],
        t = [5, 2.8, 0.4];
      return J(
        wire([92, 150], [146, 150]),
        wire([214, 150], [268, 150]),
        x.map((v, i) => srv(v, 108, s, s > t[i] ? 'stress' : 'ok', n[i], 1, i === 1 ? 'lav' : 'sky')),
        s > 5.6 && tag(s, 5.6, 180, 270, 'One slow part, all of it down', 16),
      );
    },
    'microservices',
  ],
  [
    '',
    7.5,
    `Simplest fix: do not wait forever. Set a ${term('timeout', 'timeout')}. After, say, 1 second, give up and free the place.`,
    (s) => {
      const k = grow(s, 0.8, 3.8);
      return J(
        txt(180, 70, 'Waiting for Payments', 18),
        `<rect x="40" y="96" width="280" height="40" rx="16" fill="var(--card)"/><rect x="40" y="96" width="${280 * k}" height="40" rx="${Math.min(16, 140 * k)}" fill="var(--butter)"/>`,
        txt(180, 122, `${(2 * k).toFixed(1)} s of 2 s`, 16),
        s > 4 && tag(s, 4, 180, 200, 'Give up', 20),
        fade(s, 5, 180, 260, 'The slot is free again', 17),
      );
    },
  ],
  [
    'The breaker',
    8,
    `But with a dead service, each call still waits the full second. So remember the failures. A ${term('circuitbreaker', 'circuit breaker')} does this. Normally it is closed: calls go through.`,
    (s) =>
      J(
        circuit(s, 0),
        range(4).map((i) => trip(s, 0.4 + i * 1.8, [A, G1, G2, B], 'pay', 0, 0.45)),
        fade(s, 1.4, 180, 300, 'It counts the failures', 17),
      ),
  ],
  [
    '',
    8.5,
    'Too many failures, and it opens. Now calls fail at once, with no waiting. And Payments gets time to recover.',
    (s) => {
      const o = grow(s, 2.4, 2.8);
      return J(
        circuit(s, o, s < 5 ? 'stress' : 'ok', o > 0.5 ? 'hot' : 'mint'),
        s < 2.4 && txt(180, 232, `${Math.min(5, Math.floor(s * 2.2))} failures`, 17),
        range(3).map((i) => J(trip(s, 3 + i * 1.5, [A, G1], 'pay', 0, 0.4), trip(s, 3.5 + i * 1.5, [G1, A], 'no', 1, 0.4))),
        fade(s, 4, 180, 300, 'A quick no beats a slow no', 17),
      );
    },
  ],
  [
    '',
    9,
    'How do we know it is well again? After a while, let one test call through. This is half-open. It works? Close. It fails? Stay open.',
    (s) => {
      const ok = s > 5,
        o = ok ? 0 : 0.45;
      return J(
        circuit(s, o, 'ok', ok ? 'mint' : 'butter'),
        trip(s, 1.2, [A, G1, G2, B], 'test', 0, 0.6),
        trip(s, 3.4, [B, G2, G1, A], 'ok', 1, 0.45),
        ok && range(3).map((i) => trip(s, 5.4 + i * 0.9, [A, G1, G2, B], 'pay', 0, 0.35)),
        fade(s, 5.2, 180, 300, 'Back to normal, by itself', 17),
      );
    },
  ],
  [
    'Living without it',
    8.5,
    `What do users see meanwhile? Plan a ${term('fallback', 'fallback')}: an older answer, a simple version, or “we will do it later”.`,
    (s) =>
      J(
        [
          ['Recommendations down', 'Show best sellers', 'mint'],
          ['Prices slow', 'Show the last known price', 'butter'],
          ['Payments down', 'Keep the order, charge later', 'lav'],
        ].map(([a, b, c], i) => {
          const y = 66 + i * 90;
          return `<g opacity="${show(s, 0.4 + i * 1.7)}">${txt(180, y - 28, a, 15)}${node(180, y + 6, b, { c, w: 270, h: 48, z: 16 })}</g>`;
        }),
      ),
  ],
  [
    '',
    8.5,
    `Also give each service its own places. Then a slow one fills only its own. This is a ${term('bulkhead', 'bulkhead')}, like the walls inside a ship.`,
    (s) => {
      const full = Math.min(6, Math.floor(Math.max(0, s - 0.8) * 2));
      return J(
        txt(180, 50, 'Orders has 12 slots', 18),
        [
          ['Payments', full, 'hot'],
          ['Stock', 2, 'mint'],
        ].map(([n, k, c], i) =>
          J(
            node(96 + i * 168, 150, '', { c: 'card', w: 148, h: 130 }),
            range(6).map(
              (j) =>
                `<rect x="${44 + i * 168 + (j % 3) * 38}" y="${104 + Math.floor(j / 3) * 50}" width="30" height="40" rx="10" fill="var(--${j < Number(k) ? c : 'bg'})" stroke="var(--line)"/>`,
            ),
            txt(96 + i * 168, 242, String(n), 16),
          ),
        ),
        s > 4 && fade(s, 4, 96, 270, 'Full', 15, ALERT),
        s > 4.6 && fade(s, 4.6, 264, 270, 'Still fine', 15),
      );
    },
  ],
  [
    '',
    7.5,
    'How many failures are too many? Measure first. Too few, and it opens for nothing. Too many, and the harm is already done.',
    (s) =>
      J(
        [
          ['Open when', 'half of the last 20 calls fail'],
          ['Stay open', '30 seconds'],
          ['Then test', '1 call at a time'],
        ].map(([a, b], i) => node(180, 70 + i * 86, a, { c: ['peach', 'butter', 'mint'][i], w: 270, h: 66, sub: b, z: 17, o: show(s, 0.4 + i * 1.3) })),
        fade(s, 4.8, 180, 318, 'A common place to start', 15),
      ),
    'observe',
  ],
  [
    'Recap',
    10,
    'In an interview, for every call to another service, say the timeout, the breaker and what users see instead.',
    recap([
      ['Slow is worse', 'than failing at once'],
      ['Every call', 'needs a timeout'],
      ['Breaker opens', 'so the other side can rest'],
      ['One test call', 'decides if it may close'],
      ['Users see', 'an older or simpler answer'],
      ['Own slots', 'one slow part, not all'],
    ]),
  ],
];

export const story: Story = {
  title: 'Circuit breaker',
  summary: 'Stop calling what is already failing',
  scenes: SCENES,
  more: [
    ['#breaker-interview', 'Interview questions'],
    ['#idem', 'Watch idempotency and retries'],
  ],
};
