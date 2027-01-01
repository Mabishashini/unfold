import { term } from '../content/terms';
import { card, rain, recap, show, srv, tag, txt, type Scene, type Story } from '../draw';
import { ALERT, dot, fade, grow, J, node, range, store, trip, wire } from './kit';

const LINE = (y: number) => `<path d="M24 ${y}H336" stroke="var(--line)" stroke-width="2"/>`;

const SCENES: Scene[] = [
  [
    'Why say no',
    7,
    'One user, or one buggy script, sends thousands of requests. Everyone else gets a slow app.',
    (s) =>
      J(
        rain(s, 0.3, 80, 0.07, [100, 90], [180, 196], 20),
        rain(s, 0.3, 5, 1.2, [260, 90], [180, 196], 2, 1),
        node(96, 66, 'One script', { c: 'peach', w: 120 }),
        node(264, 66, 'Everyone else', { c: 'mint', w: 130 }),
        srv(180, 196, s, s > 1.8 ? 'stress' : 'ok', 'Server', 1.1),
      ),
  ],
  [
    '',
    8,
    `A ${term('ratelimit', 'rate limiter')} counts requests and stops the extra ones. The reply is 429, which means too many requests.`,
    (s) =>
      J(
        wire([180, 66], [180, 220]),
        node(180, 48, 'User', { c: 'mint' }),
        node(180, 146, 'Rate limiter', { c: 'hot', w: 140, sub: '3 a minute' }),
        srv(180, 222, s, 'ok', '', 0.95),
        range(3).map((i) =>
          trip(
            s,
            0.4 + i * 0.8,
            [
              [180, 70],
              [180, 124],
              [180, 224],
            ],
            String(i + 1),
            0,
            0.6,
          ),
        ),
        trip(
          s,
          3.4,
          [
            [180, 70],
            [180, 124],
          ],
          '4',
          0,
          0.7,
        ),
        trip(
          s,
          4.4,
          [
            [250, 146],
            [300, 60],
          ],
          '429',
          1,
          1,
        ),
        fade(s, 5.2, 290, 40, 'Try later', 15, ALERT),
      ),
  ],
  [
    'Four ways to count',
    7.5,
    `${term('fixedwin', 'Fixed window')}: count requests in each minute, and start again from zero when the next minute begins.`,
    (s) => {
      const n = Math.floor(Math.max(0, s - 0.5) / 0.42);
      return J(
        [0, 1].map((w) =>
          J(
            `<rect x="${28 + w * 156}" y="80" width="148" height="140" rx="20" fill="var(--card)"/>`,
            txt(102 + w * 156, 66, `Minute ${w + 1}`, 16),
            range(Math.max(0, Math.min(5, n - w * 8))).map((i) => dot(54 + w * 156 + i * 24, 150, 9)),
            n - w * 8 > 5 && fade(s, w * 3.4 + 2.7, 102 + w * 156, 200, 'Rest are blocked', 14, ALERT),
          ),
        ),
        txt(180, 266, 'Limit: 5 a minute', 17),
      );
    },
  ],
  [
    '',
    8.5,
    'It has a hole. Five requests at the end of one minute and five at the start of the next: ten in a few seconds.',
    (s) =>
      J(
        [0, 1].map((w) =>
          J(
            `<rect x="${28 + w * 156}" y="80" width="148" height="110" rx="20" fill="var(--card)"/>`,
            txt(102 + w * 156, 66, `Minute ${w + 1}`, 16),
            range(5).map((i) => dot(w ? 194 + i * 14 : 110 + i * 14, 136, 6.5, '#ec7fae', show(s, 0.6 + w * 2 + i * 0.2))),
          ),
        ),
        s > 4 && `<rect x="100" y="112" width="160" height="48" rx="24" fill="none" stroke="var(--hotink)" stroke-width="3"/>`,
        s > 4.4 && tag(s, 4.4, 180, 240, '10 at once, limit was 5', 17),
      ),
  ],
  [
    '',
    8,
    `${term('slidewin', 'Sliding window')}: always look at the last 60 seconds, wherever you are. No edge to cheat.`,
    (s) => {
      const x = 40 + grow(s, 0.6, 6.4) * 150,
        at = [44, 62, 90, 128, 176, 214, 250, 288, 310];
      const inside = at.filter((a) => a >= x && a <= x + 130).length;
      return J(
        LINE(150),
        `<rect x="${x}" y="96" width="130" height="108" rx="20" fill="var(--lav)" opacity=".75"/>`,
        at.map((a) => dot(a, 150, 8, a >= x && a <= x + 130 ? '#ec7fae' : '#cbb9d9')),
        txt(x + 65, 84, 'Last 60 seconds', 15),
        txt(180, 256, `${inside} requests counted`, 19),
      );
    },
  ],
  [
    '',
    9,
    `${term('tokenbucket', 'Token bucket')}: tokens drip in at a steady rate, and each request takes one. Saved tokens allow a short burst.`,
    (s) => {
      const n =
        s < 3.4 ? Math.min(5, 1 + Math.floor(s / 0.7)) : s < 5.4 ? Math.max(0, 5 - Math.floor((s - 3.4) / 0.35)) : Math.min(5, Math.floor((s - 5.4) / 0.8));
      return J(
        `<path d="M118 110v110a22 22 0 0 0 22 22h80a22 22 0 0 0 22-22v-110" fill="var(--card)" stroke="var(--line)" stroke-width="3"/>`,
        range(n).map((i) => dot(150 + (i % 3) * 30, 216 - Math.floor(i / 3) * 30, 12, '#e9b94a')),
        dot(180, 40 + ((s / 0.7) % 1) * 60, 9, '#e9b94a'),
        txt(268, 66, '1 a second', 15),
        s > 3.4 &&
          s < 5.4 &&
          range(5).map((i) =>
            trip(
              s,
              3.4 + i * 0.35,
              [
                [180, 200],
                [320, 200],
              ],
              'go',
              1,
              0.7,
            ),
          ),
        txt(180, 286, s > 3.4 && s < 5.4 ? 'Burst of 5' : `${n} saved`, 18),
      );
    },
  ],
  [
    '',
    8,
    `${term('leakybucket', 'Leaky bucket')}: requests wait in a line and leave at a steady pace. Smooth for the server, slower for the user.`,
    (s) => {
      const n = Math.max(0, Math.min(6, Math.floor(s / 0.25)) - Math.floor(Math.max(0, s - 1.5) / 1.1));
      return J(
        rain(s, 0, 7, 0.22, [180, 20], [180, 110], 40, 0.6),
        `<path d="M118 100v80l44 36h36l44-36v-80" fill="var(--card)" stroke="var(--line)" stroke-width="3"/>`,
        range(n).map((i) => dot(156 + (i % 3) * 24, 178 - Math.floor(i / 3) * 26, 9)),
        rain(s, 1.5, 6, 1.1, [180, 218], [180, 300], 0, 1),
        txt(286, 262, 'One at a time', 15),
      );
    },
  ],
  [
    'In a real system',
    8.5,
    'With many servers, each one sees only part of the traffic. Keep the counter in one shared place, such as Redis.',
    (s) =>
      J(
        [70, 180, 290].map((x, i) =>
          J(
            wire([x, 114], [180, 222]),
            srv(x, 36, s, 'ok', '', 0.9),
            trip(
              s,
              0.8 + i * 1.3,
              [
                [x, 116],
                [180, 222],
              ],
              '+1',
              1,
              0.9,
            ),
          ),
        ),
        store(180, 216, s, { v: String([0, 1, 2, 3][s < 1.7 ? 0 : s < 3 ? 1 : s < 4.3 ? 2 : 3]), label: 'Shared counter', color: 'lav' }),
        fade(s, 5, 180, 336, 'Add and check in one step', 15),
      ),
    'race-conditions',
  ],
  [
    '',
    8,
    'Count by user or API key when you can. Many people can share one IP address. And always say when to come back.',
    (s) =>
      J(
        card(48, 50, 264, ['429 Too Many Requests', 'Retry-After: 30', 'RateLimit-Remaining: 0'], show(s, 0.4), 'peach'),
        ['User', 'API key', 'IP'].map((t, i) => node(72 + i * 108, 206, t, { c: i < 2 ? 'mint' : 'card', w: 92, o: show(s, 2 + i * 0.6) })),
        fade(s, 4, 126, 256, 'Fair', 15),
        fade(s, 4.4, 288, 256, 'Rough', 15, ALERT),
      ),
  ],
  [
    '',
    8.5,
    `If the counter itself is down, choose. ${term('failopen', 'Fail open')} lets everyone in. Fail closed lets no one in.`,
    (s) =>
      J(
        store(180, 30, s, { mood: 'dead' }),
        txt(180, 128, 'Counter is down', 16),
        node(96, 200, 'Fail open', { c: 'mint', w: 140, h: 60, sub: 'most APIs', o: show(s, 1.4) }),
        node(264, 200, 'Fail closed', { c: 'peach', w: 140, h: 60, sub: 'login attempts', o: show(s, 3) }),
        fade(s, 4.6, 180, 280, 'Which mistake hurts less?', 18),
      ),
  ],
  [
    'Recap',
    10,
    'In an interview, token bucket is a safe first answer. Then say where the counter lives and what happens if it fails.',
    recap([
      ['First answer', 'token bucket'],
      ['Fixed window', 'double at the edge'],
      ['Count by', 'user or key, not only IP'],
      ['Many servers', 'one shared counter'],
      ['Say no with', '429, and when to return'],
      ['Counter down?', 'decide: open or closed'],
    ]),
  ],
];

export const story: Story = {
  title: 'Rate limiting',
  summary: 'Stop one user from using everything',
  scenes: SCENES,
  more: [
    ['#rate-interview', 'Interview questions'],
    ['#gateway', 'Watch API gateway'],
  ],
};
