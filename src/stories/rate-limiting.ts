import { term } from '../content/terms';
import { card, mix, rain, recap, seg, show, srv, tag, txt, type Point, type Scene, type Story } from '../draw';
import { ALERT, bar, dot, fade, grow, J, left, node, range, store, trip, wire } from './kit';
import { ball, move, shape } from './shapes';

const LINE = (y: number) => `<path d="M24 ${y}H336" stroke="var(--line)" stroke-width="2"/>`;
const COIN = '#e9b94a';
const DARK = '#4b2340';

const SCENES: Scene[] = [
  [
    'Why say no',
    7,
    'One user, or one buggy script, sends thousands of requests. Everyone else gets a slow app.',
    (s) =>
      J(
        rain(s, 0.3, 100, 0.07, [100, 90], [180, 196], 20),
        rain(s, 0.3, 6, 1.2, [260, 90], [180, 196], 2, 1),
        node(96, 66, 'One script', { c: 'peach', w: 120 }),
        node(264, 66, 'Everyone else', { c: 'mint', w: 130 }),
        srv(180, 196, s, s > 1.8 ? 'stress' : 'ok', 'Server', 1.1),
      ),
  ],
  [
    '',
    8.5,
    `So count, and refuse the extra ones. This is a ${term('ratelimit', 'rate limiter')}. The reply is 429, too many requests, and it says when to try again.`,
    (s) =>
      J(
        wire([180, 62], [180, 250]),
        node(180, 38, 'Script', { c: 'peach', w: 110 }),
        node(180, 166, 'Rate limiter', { c: 'hot', w: 150, sub: '3 a minute' }),
        srv(180, 246, s, 'ok', '', 1),
        range(3).map((i) =>
          trip(
            s,
            0.4 + i * 0.8,
            [
              [180, 62],
              [180, 142],
              [180, 250],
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
            [180, 62],
            [180, 142],
          ],
          '4',
          0,
          0.7,
        ),
        trip(
          s,
          4.4,
          [
            [180, 142],
            [180, 62],
          ],
          '429',
          1,
          1.1,
        ),
        s > 5.6 && card(206, 76, 142, ['429', 'Retry-After: 30'], show(s, 5.6), 'card'),
      ),
  ],
  [
    'Four ways to count',
    10.5,
    `Simplest: count each minute, then start from zero. A ${term('fixedwin', 'fixed window')}. But it has a hole: 5 at the end of one minute, and 5 more right after.`,
    (s) => {
      const x = mix(28, 332, seg(s, 0.4, 6));
      const at = (w: number, i: number) => (w ? 192 + i * 15 : 108 + i * 15);
      return J(
        [0, 1].map((w) => {
          const n = range(5).filter((i) => at(w, i) < x).length;
          return J(
            `<rect x="${28 + w * 156}" y="76" width="148" height="124" rx="20" fill="var(--card)"/>`,
            txt(102 + w * 156, 60, `Minute ${w + 1}`, 16),
            range(n).map((i) => dot(at(w, i), 138, 7)),
            txt(102 + w * 156, 228, `Count: ${n} of 5`, 16),
          );
        }),
        s < 6 && shape(`M${x} 76V200`, 'none', { line: '#8d76c4', w: 2.5 }),
        s > 6.4 && `<rect x="96" y="112" width="168" height="52" rx="26" fill="none" stroke="var(--hotink)" stroke-width="3"/>`,
        s > 6.8 && tag(s, 6.8, 180, 284, '10 in a few seconds', 17),
        fade(s, 7.8, 180, 330, 'Each count still says: fine', 16),
      );
    },
  ],
  [
    '',
    9,
    `To close the hole, remember the time of every request and count the last 60 seconds. A ${term('slidewin', 'sliding window')}. Exact, but it needs memory for every request.`,
    (s) => {
      const x = 40 + grow(s, 0.6, 6.4) * 150;
      const at = [44, 62, 90, 128, 176, 214, 250, 288, 310];
      const inside = at.filter((a) => a >= x && a <= x + 130).length;
      return J(
        LINE(140),
        `<rect x="${x}" y="82" width="130" height="116" rx="20" fill="var(--lav)" opacity=".75"/>`,
        at.map((a) => dot(a, 140, 8, a >= x && a <= x + 130 ? '#ec7fae' : '#cbb9d9')),
        txt(x + 65, 68, 'Last 60 seconds', 15),
        txt(180, 250, `${inside} requests counted`, 20),
        fade(s, 2.4, 180, 292, 'Each dot is a stored time', 15),
      );
    },
  ],
  [
    '',
    12.5,
    `There is a ${term('rate-sliding-counter', 'cheaper way')}: keep only two counts. We are 15 seconds into this minute, so 75% of the last minute still counts.`,
    (s) => {
      const k = grow(s, 0.8, 2.6);
      const x = 30 + 37.5 * k;
      return J(
        bar(30, 62, 148, 64, 'butter'),
        bar(182, 62, 148, 64, 'card'),
        bar(182, 62, 38 * k, 64, 'mint'),
        txt(104, 44, 'Last minute: 80', 15),
        txt(258, 44, 'This minute: 30', 15),
        `<rect x="${x}" y="54" width="150" height="80" rx="16" fill="#8d76c4" fill-opacity=".16" stroke="#8d76c4" stroke-width="3"/>`,
        txt(x + 75, 158, 'last 60 seconds', 14),
        [
          ['75% of 80', '60', 'butter'],
          ['All of this minute', '30', 'mint'],
          ['About 90, limit 100', 'OK', 'hot'],
        ].map(([a, b, c], i) => {
          const o = show(s, 3.4 + i * 1.8);
          return `<g opacity="${o}">${bar(40, 184 + i * 54, 280, 44, c)}${left(58, 212 + i * 54, a, 16)}<text x="302" y="${213 + i * 54}" text-anchor="end" style="font-size:19px;font-weight:600">${b}</text></g>`;
        }),
      );
    },
  ],
  [
    '',
    10,
    `Or think of a bucket. Tokens drip in at a steady speed, and each request takes one. A full bucket allows a short burst. Empty means 429. A ${term('tokenbucket', 'token bucket')}.`,
    (s) => {
      const n =
        s < 3.4 ? Math.min(5, 1 + Math.floor(s / 0.7)) : s < 6.4 ? Math.max(0, 5 - Math.floor((s - 3.4) / 0.35)) : Math.min(5, Math.floor((s - 5.7) / 0.7));
      return J(
        `<path d="M118 120v116a22 22 0 0 0 22 22h80a22 22 0 0 0 22-22v-116" fill="var(--card)" stroke="var(--line)" stroke-width="3"/>`,
        range(n).map((i) => dot(150 + (i % 3) * 30, 232 - Math.floor(i / 3) * 30, 12, COIN)),
        (s < 3.4 || s > 5.7) && dot(180, 40 + ((s / 0.7) % 1) * 80, 9, COIN),
        txt(262, 66, '1 a second', 15),
        range(5).map(
          (i) =>
            s > 3.4 + i * 0.35 &&
            s < 4.2 + i * 0.35 &&
            J(
              dot(...move(s, 3.4 + i * 0.35, 4.2 + i * 0.35, [180, 210], [326, 210]), 14, '#ec7fae'),
              dot(...move(s, 3.4 + i * 0.35, 4.2 + i * 0.35, [180, 210], [326, 210]), 8, COIN),
            ),
        ),
        s > 5.2 && dot(...move(s, 5.2, 5.8, [30, 210], [92, 210]), 14, '#ec7fae', s > 7.8 ? 0.4 : 1),
        s > 5.9 && tag(s, 5.9, 60, 256, '429', 16),
        txt(180, 304, s < 3.4 ? `${n} saved` : s < 5.2 ? 'A burst of 5 passes' : s < 6.4 ? 'Empty' : 'Filling up again', 18),
      );
    },
  ],
  [
    '',
    13,
    'In code, nothing drips. Save two numbers for each user: tokens left, and the last time. On each request, work out how many were added since.',
    (s) => {
      const x = (t: number) => 60 + t * 80;
      const at = mix(0, 3, grow(s, 1.8, 5.2));
      const arrived = s > 1.2;
      const got = 2 + Math.floor(at + 0.01);
      const paid = s > 7.4;
      const end = s > 8.6;
      return J(
        `<path d="M44 74H324" stroke="var(--line)" stroke-width="2.5"/>`,
        range(4).map((i) => J(shape(`M${x(i)} 67v14`, 'none', { line: 'line' }), txt(x(i), 102, `10:00:0${i}`, 14))),
        dot(x(0), 74, 7, '#8d76c4'),
        txt(x(0), 50, 'Last time', 15),
        arrived && J(dot(x(3), 74, 9, '#d9578f', show(s, 1.2)), fade(s, 1.2, x(3), 50, 'Request', 15, ALERT)),
        s > 1.8 && shape(`M${x(0)} 74H${x(at)}`, 'none', { line: '#d9578f', w: 5 }),
        range(5).map((i) => {
          const gone = i === 4 && paid;
          const [cx, cy] = gone ? move(s, 7.4, 8.4, [84 + i * 48, 156], [x(3), 74]) : [84 + i * 48, 156];
          return J(
            `<circle cx="${84 + i * 48}" cy="156" r="19" fill="none" stroke="var(--line)" stroke-width="1.6" stroke-dasharray="4 4"/>`,
            i < got && !(gone && end) && dot(cx, cy, 17, COIN),
          );
        }),
        txt(180, 208, paid ? '5 - 1 = 4 left' : got > 2 ? `2 + ${got - 2} s × 1 a second = ${got}` : '2 tokens left', 17),
        `<g class="box">${bar(54, 236, 252, 88, end ? 'mint' : 'lav')}</g>`,
        left(76, 272, 'tokens', 17),
        left(76, 304, 'last time', 17),
        `<text x="286" y="272" text-anchor="end" style="font-size:18px;font-weight:600">${end ? 4 : 2}</text><text x="286" y="304" text-anchor="end" style="font-size:18px;font-weight:600">10:00:0${end ? 3 : 0}</text>`,
      );
    },
  ],
  [
    '',
    9.5,
    `${term('leakybucket', 'Leaky bucket')}: requests wait in a line and leave at a steady pace. If the line is full, new ones are refused. Nginx limits requests this way.`,
    (s) => {
      const into = [0, 1, 2, 3, 4, 5, 6, 10, 11].map((i) => 0.4 + i * 0.25);
      const spill = [7, 8, 9].map((i) => 0.4 + i * 0.25);
      const out = (i: number) => 1.6 + i * 1.1;
      const n = into.filter((a) => s > a + 0.5).length - range(7).filter((i) => s > out(i)).length;
      return J(
        [...into, ...spill].map((a) => s > a && s < a + 0.5 && dot(...move(s, a, a + 0.5, [180, 26], [180, 112]), 9)),
        `<path d="M112 106v84l46 36h44l46-36v-84" fill="var(--card)" stroke="var(--line)" stroke-width="3"/>`,
        range(Math.max(0, Math.min(6, n))).map((i) => dot(152 + (i % 3) * 28, 190 - Math.floor(i / 3) * 28, 9)),
        spill.map((a, i) => s > a + 0.5 && dot(...move(s, a + 0.5, a + 1.3, [180, 104], [40 + i * 26, 262]), 9, DARK, s > 7 ? 0.5 : 1)),
        fade(s, 3, 66, 300, 'Refused', 16, ALERT),
        rain(s, 1.6, 7, 1.1, [180, 228], [180, 318], 0, 1),
        fade(s, 2, 264, 284, 'One at a time', 16),
      );
    },
  ],
  [
    'In a real system',
    12.5,
    'Three servers, each counting to 5 alone, let 15 through. So they must share one counter, usually in Redis.',
    (s) => {
      const X = [70, 180, 290];
      const shared = s > 5;
      const n = Math.min(5, Math.floor(Math.max(0, s - 0.5) / 0.5));
      const hits = range(5).map((i) => 5.8 + i * 0.75);
      const total = hits.filter((a) => s > a + 0.6).length;
      return J(
        shared && X.map((x) => wire([x, 116], [180, 232])),
        shared &&
          hits.map((a, i) =>
            trip(
              s,
              a,
              [
                [X[i % 3], 116],
                [180, 232],
              ],
              '+1',
              1,
              0.6,
            ),
          ),
        X.map((x) => srv(x, 34, s, 'ok', '', 0.95)),
        !shared &&
          X.map((x) =>
            J(
              txt(x, 84, String(n), 24),
              range(n).map((i) => dot(x - 28 + i * 14, 146, 5.5)),
            ),
          ),
        !shared && s > 3 && tag(s, 3, 180, 206, 'Limit 5, passed 15', 18),
        shared && store(180, 226, s, { v: `${total} of 5`, label: 'Shared counter', color: 'lav', o: show(s, 5) }),
        s > 9.9 &&
          J(
            `<path d="M290 116L214 220" stroke="#d9578f" stroke-width="2.5"/>`,
            fade(s, 9.9, 290, 84, '429', 18, ALERT),
            fade(s, 9.9, 180, 344, 'The sixth is refused, anywhere', 16),
          ),
      );
    },
  ],
  [
    '',
    14,
    `The count is 4, the limit 5. Two servers both read 4, and both let one in. ${term('rate-atomic', 'INCR')} adds and answers in one step: only one hears 5.`,
    (s) => {
      const L: Point = [66, 92];
      const R: Point = [294, 92];
      const two = s > 7;
      const t = two ? s - 7 : s;
      const v = two ? (t > 3 ? 6 : t > 1.6 ? 5 : 4) : t > 3.9 ? 5 : 4;
      const say = (who: 0 | 1) => (two ? (who ? (t > 4 ? '6: refuse' : '') : t > 2.6 ? '5: let in' : '') : t > 3.9 ? 'let in' : t > 1.6 ? 'read 4' : '');
      const S: Point[] = [
        [150, 232],
        [210, 232],
      ];
      return J(
        wire([66, 124], S[0]),
        wire([294, 124], S[1]),
        two
          ? J(
              trip(s, 7.6, [[66, 124], S[0]], 'INCR', 1, 0.9),
              trip(s, 8.8, [S[0], [66, 124]], '5', 1, 0.8),
              trip(s, 9, [[294, 124], S[1]], 'INCR', 1, 0.9),
              trip(s, 10.2, [S[1], [294, 124]], '6', 1, 0.8),
            )
          : [0, 1].map((i) => {
              const top: Point = i ? [294, 124] : [66, 124];
              return J(trip(s, 0.6, [S[i], top], '4', 0, 0.9), trip(s, 2.8, [top, S[i]], 'write 5', 1, 1));
            }),
        [L, R].map(([x, y], i) => {
          const what = say(i as 0 | 1);
          return node(x, y, `Server ${i + 1}`, { c: what.includes('let') ? 'mint' : what ? 'butter' : 'sky', w: 112, h: 60, sub: what });
        }),
        txt(180, 40, two ? 'Add and answer together' : 'Read, then write', 18),
        store(180, 226, s, { v: String(v), label: 'Counter', color: 'lav' }),
        !two && fade(s, 4.4, 180, 346, '2 went in, only 1 was counted', 16, ALERT),
        two && fade(s, 11.3, 180, 346, 'Redis runs them one after another', 16),
      );
    },
    'race-conditions',
  ],
  [
    '',
    12,
    'What do you count by? A whole college can share one IP address, so one busy student blocks everyone. Count by user or API key when you can.',
    (s) => {
      const X = range(6).map((i) => 50 + i * 52);
      const per = s > 6;
      const fill = Math.min(1, seg(s, 0.6, 2.8));
      return J(
        txt(180, 32, 'College, one IP address', 16),
        X.map((x, i) =>
          J(
            !per && wire([x, 90], [180, 186]),
            ball(x, 70, '', { c: i === 2 ? 'peach' : !per && s > 3.2 ? '#cbb9d9' : 'mint', r: 18 }),
            !per && i !== 2 && s > 3.4 && fade(s, 3.4 + i * 0.1, x, 75, '429', 13),
          ),
        ),
        !per &&
          J(
            rain(s, 0.3, 24, 0.12, [X[2], 90], [180, 186], 6, 0.6),
            bar(60, 190, 240, 44, 'card'),
            bar(60, 190, 240 * fill, 44, fill === 1 ? 'alarm' : 'butter'),
            txt(180, 258, 'One limit for the IP', 16),
            fade(s, 3.6, 180, 306, 'Five students did nothing wrong', 17, ALERT),
          ),
        per &&
          J(
            X.map((x, i) => {
              const h = (i === 2 ? 120 : [24, 40, 0, 16, 32, 20][i]) * grow(s, 6.6, 8);
              return J(
                `<path d="M${x} 90V120" stroke="var(--line)" stroke-width="1.6"/>`,
                bar(x - 18, 122, 36, 124, 'card'),
                bar(x - 18, 246 - h, 36, h, i === 2 && s > 8 ? 'alarm' : 'butter'),
              );
            }),
            s > 8.2 && tag(s, 8.2, X[2], 272, '429', 15),
            fade(s, 6.4, 180, 318, 'One limit for each user', 17),
          ),
      );
    },
  ],
  [
    '',
    10.5,
    `What if the counter is down? ${term('failopen', 'Fail open')} lets everyone in: fine for most APIs. Fail closed lets no one in: safer where people guess one-time codes.`,
    (s) => {
      const open = s > 2;
      const side = (x: number, pass: boolean, from: number) =>
        range(6).map((i) => {
          const a = from + i * 0.8;
          const stop = pass ? 290 : 186 - i * 5;
          const k = seg(s, a, a + 1);
          if (k === 0 || (pass && k === 1)) return '';
          return dot(x + (pass ? 0 : ((i * 17) % 50) - 25), mix(110, stop, k), 8);
        });
      return J(
        store(180, 14, s, { mood: 'dead' }),
        txt(180, 96, 'Counter is down', 15),
        [92, 268].map((x) => bar(x - 62, 112, 124, 184, 'card')),
        shape(open ? 'M34 204L44 244M150 204L140 244' : 'M34 204H150', 'none', { line: '#8d76c4', w: 6 }),
        shape('M210 204H326', 'none', { line: '#d9578f', w: 6 }),
        open && side(92, true, 2.3),
        open && side(268, false, 2.3),
        txt(92, 322, 'Fail open', 17),
        txt(268, 322, 'Fail closed', 17),
        fade(s, 4, 92, 344, 'most APIs', 15),
        fade(s, 5.4, 268, 344, 'one-time codes', 15),
      );
    },
  ],
  [
    'Recap',
    10,
    'In an interview, token bucket is a safe first answer. Then say where the counter lives, how two servers stay correct, and what happens if it fails.',
    recap([
      ['First answer', 'token bucket'],
      ['It stores', 'tokens and the last time'],
      ['Fixed window', 'double at the edge'],
      ['Many servers', 'one counter, one step'],
      ['Count by', 'user or key, not only IP'],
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
