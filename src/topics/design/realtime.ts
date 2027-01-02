import { term } from '../../content/terms';
import { clamp, mix, recap, srv, txt, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, head, J, node, range, wire } from '../../stories/kit';
import { during, move, shape } from '../../stories/shapes';
import type { Page } from '..';

/** Two life lines: the phone on the left, the server on the right. Time runs down. */
const TOP = 62;
const [L, R] = [70, 290];
const lines = () =>
  J(
    node(L, 30, 'Phone', { c: 'mint', w: 100, h: 42 }),
    node(R, 30, 'Server', { c: 'sky', w: 100, h: 42 }),
    shape(`M${L} 54V334M${R} 54V334`, 'none', { line: '#cbbcec', w: 2 }),
  );
/** An arrow between the life lines that grows from second `a`. */
const arrow = (s: number, a: number, y: number, right: boolean, c = '#8d76c4', label = '', drop = 10) => {
  if (s < a) return '';
  const k = clamp((s - a) / 0.5);
  const [x0, x1] = right ? [L + 6, R - 6] : [R - 6, L + 6];
  const x = mix(x0, x1, k);
  const d = right ? 1 : -1;
  return J(
    shape(`M${x0} ${y}L${x} ${y + drop * k}`, 'none', { line: c, w: 2.5 }),
    shape(`M${x} ${y + drop * k}l${-10 * d} -6v11z`, c),
    label && k >= 1 && txt(180, y - 3, label, 14.5, c === '#d9578f' ? ALERT : ''),
  );
};

const SCENES: Scene[] = [
  [
    'Is it here yet?',
    11,
    `Asha waits for her dinner. Plain HTTP only answers questions, so her app asks every 5 seconds: any news? This is ${term('realtime-poll', 'polling')}.`,
    (s) =>
      J(
        lines(),
        range(5).map((i) => {
          const a = 0.5 + i * 1.5;
          const y = TOP + 12 + i * 53;
          const news = i === 4;
          return J(
            arrow(s, a, y, true, '#8d76c4', i ? '' : 'any news?', 8),
            arrow(s, a + 0.6, y + 29, false, news ? '#d9578f' : '#b9a8e0', news ? 'on the way' : 'no', 8),
          );
        }),
        fade(s, 8, 180, 355, '5 questions, 1 useful answer', 16),
      ),
  ],
  [
    'The bill',
    9,
    '100,000 people asking every 5 seconds makes 20,000 requests a second. Nearly all get “no”. And news can still be 5 seconds late.',
    (s) => {
      const n = Math.round(20 * clamp((s - 0.4) / 2.6));
      return J(
        range(60).map((i) => {
          const a = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
          const b = Math.abs(Math.sin(i * 78.233) * 12543.123) % 1;
          const t = ((s * 0.8 + b) % 1) * 2;
          const x0 = 20 + a * 320;
          const k = t < 1 ? t : 2 - t;
          return s > b * 2 && dot(mix(x0, 180 + (a - 0.5) * 50, k), mix(20, 128, k), 5, t < 1 ? '#9d82e0' : '#d3c8ea');
        }),
        srv(180, 132, s, s > 2.6 ? 'stress' : 'ok'),
        txt(180, 250, `${n ? `${n},000` : '0'} a second`, 22),
        during(s, 3.6, 99, J(bar(40, 276, 280, 28, 'lav'), bar(40, 276, 7, 28, 'hot'))),
        fade(s, 3.8, 180, 332, 'mostly “no”, and a little news', 16),
      );
    },
  ],
  [
    'Long polling',
    11.5,
    `Better: the server does not say no. It keeps the question open until there is news, or about 30 seconds have passed. Then the app asks again.`,
    (s) => {
      const h = 120 * clamp((s - 1.2) / 3.6);
      const h2 = 74 * clamp((s - 6.8) / 2.2);
      return J(
        lines(),
        arrow(s, 0.5, 76, true, '#8d76c4', 'any news?'),
        bar(R - 9, 88, 18, h, 'butter'),
        during(s, 2, 99, txt(222, 154, 'waiting', 16)),
        arrow(s, 4.9, 208, false, '#d9578f', 'on the way'),
        arrow(s, 6.1, 244, true, '#8d76c4', 'any news?'),
        bar(R - 9, 256, 18, h2, 'butter'),
        during(s, 7.2, 99, txt(222, 300, 'waiting', 16)),
        fade(s, 8, 180, 355, 'News arrives at once', 15.5),
      );
    },
  ],
  [
    'Server-sent events',
    11.5,
    `With ${term('realtime-sse', 'server-sent events')}, one answer never ends. The server adds a line whenever something happens. If it breaks, the browser reconnects and says what it saw last.`,
    (s) => {
      const cut = s > 6 && s < 7.6;
      const msg = (a: number, y: number, t: string) => {
        if (s < a) return '';
        const k = clamp((s - a) / 0.9);
        return node(mix(262, 122, k), y, t, { c: 'hot', w: 112, h: 32, z: 14.5 });
      };
      return J(
        node(44, 30, 'Phone', { c: 'mint', w: 72, h: 40 }),
        node(316, 30, 'Server', { c: 'sky', w: 76, h: 40 }),
        bar(28, 58, 32, 282, 'mint', 0.6),
        bar(300, 58, 32, 282, 'sky', 0.7),
        s > 0.5 && bar(62, 70, 236 * clamp((s - 0.5) / 0.8), 130, 'card', cut || s > 6 ? 0.45 : 1),
        msg(1.6, 92, '1: cooking'),
        msg(3, 134, '2: packed'),
        msg(4.4, 176, '3: picked up'),
        during(s, 6, 7, txt(180, 226, 'connection lost', 16, ALERT)),
        s > 7.4 &&
          s < 99 &&
          J(
            during(s, 7.5, 99, txt(180, 226, 'I have up to 3', 16)),
            shape(`M70 240H${mix(70, 290, clamp((s - 7.4) / 0.6))}`, 'none', { line: '#8d76c4', w: 2.5 }),
            s > 8 && head([70, 240], [296, 240], '#8d76c4'),
          ),
        s > 8 && bar(62, 252, 236 * clamp((s - 8) / 0.5), 60, 'card'),
        msg(8.5, 282, '4: outside'),
      );
    },
  ],
  [
    'WebSocket',
    10.5,
    `A ${term('realtime-ws', 'WebSocket')} starts as an HTTP request, then changes into an open line. Now both sides can speak at any time, as in a chat.`,
    (s) => {
      const open = s > 2.6;
      const talk: [number, boolean, string][] = [
        [3.2, false, 'outside your gate'],
        [4.6, true, 'coming down'],
        [5.2, false, 'blue scooter'],
        [6.6, true, 'I see you'],
      ];
      return J(
        node(44, 30, 'Phone', { c: 'mint', w: 72, h: 40 }),
        node(316, 30, 'Server', { c: 'sky', w: 76, h: 40 }),
        bar(28, 58, 32, 282, 'mint', 0.6),
        bar(300, 58, 32, 282, 'sky', 0.7),
        s > 0.5 && shape(`M66 82H${mix(66, 294, clamp((s - 0.5) / 0.6))}`, 'none', { line: '#8d76c4', w: 2.5 }),
        s > 1.1 && head([66, 82], [298, 82], '#8d76c4'),
        during(s, 0.9, 99, txt(180, 74, 'GET, please upgrade', 15)),
        s > 1.7 && shape(`M294 112H${mix(294, 66, clamp((s - 1.7) / 0.6))}`, 'none', { line: '#d9578f', w: 2.5 }),
        s > 2.3 && head([294, 112], [62, 112]),
        during(s, 2, 99, txt(180, 104, '101 Switching Protocols', 15, ALERT)),
        open && bar(62, 126, 236, 206 * clamp((s - 2.6) / 0.5), 'card'),
        talk.map(([a, right, t], i) => {
          if (s < a) return '';
          const k = clamp((s - a) / 0.8);
          const w = t.length * 8 + 22;
          const from = right ? 68 + w / 2 : 292 - w / 2;
          const to = right ? 292 - w / 2 : 68 + w / 2;
          return node(mix(from, to, k), 154 + i * 48, t, { c: right ? 'mint' : 'hot', w, h: 34, z: 14.5 });
        }),
      );
    },
    'chat',
  ],
  [
    'The price of open lines',
    12,
    `Open lines live on one server. So news must reach the server that holds Asha. And when a server restarts, everyone on it reconnects at once.`,
    (s) => {
      const down = s > 5.4;
      const xs = [70, 180, 290];
      return J(
        node(180, 32, 'Order service', { c: 'peach', w: 130, h: 42 }),
        node(180, 100, 'Publish to all servers', { c: 'lav', w: 192, h: 40 }),
        wire([180, 54], [180, 79]),
        xs.map((x) => wire([180, 121], [x, 158])),
        xs.map((x, i) => srv(x, 160, s, i === 1 && down ? 'dead' : 'ok', '', 0.72)),
        s > 0.6 && s < 1.3 && dot(...move(s, 0.6, 1.2, [180, 54], [180, 80]), 7),
        s > 1.5 && s < 2.6 && xs.map((x) => dot(...move(s, 1.5, 2.5, [180, 121], [x, 158]), 7)),
        range(15).map((i) => {
          const home = Math.floor(i / 5);
          const x = 32 + i * 21 + home * 0;
          const y = 304;
          const moved = home === 1 && down;
          const k = moved ? clamp((s - 6.6 - (i % 5) * 0.06) / 0.6) : 1;
          const to = moved ? (i % 2 ? 0 : 2) : home;
          const asha = i === 6;
          const gone = moved && s < 6.6;
          return J(
            !gone && shape(`M${x} ${y}L${mix(x, xs[to], k)} ${mix(y, 224, k)}`, 'none', { line: moved ? '#d9578f' : 'line', w: moved ? 2.2 : 1.4 }),
            dot(x, y, 9, asha ? '#ec7fae' : '#a9dcc2'),
          );
        }),
        s > 2.8 && s < 4 && dot(...move(s, 2.8, 3.8, [180, 224], [158, 304]), 7),
        // After the restart, the next news finds Asha on another server.
        s > 7.8 && s < 8.5 && dot(...move(s, 7.8, 8.4, [180, 54], [180, 80]), 7),
        s > 8.6 && s < 9.5 && [xs[0], xs[2]].map((x) => dot(...move(s, 8.6, 9.4, [180, 121], [x, 158]), 7)),
        s > 9.6 && s < 10.7 && dot(...move(s, 9.6, 10.6, [290, 224], [158, 304]), 7),
        txt(158, 334, 'Asha', 15, ALERT),
        during(s, 5.4, 99, txt(180, 250, 'restarting', 15, ALERT)),
      );
    },
    'idem',
  ],
  [
    'Recap',
    10,
    'In an interview, ask who needs to speak. Only the server? Server-sent events are simpler. Both, and often? WebSocket.',
    recap([
      ['Polling', 'simple, news may be late'],
      ['Long polling', 'hold the question open'],
      ['SSE', 'server speaks, over HTTP'],
      ['WebSocket', 'both speak, any time'],
      ['App is closed', 'use push notifications'],
      ['On reconnect', 'random wait, then catch up'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Live updates',
    summary: 'Polling, server-sent events and WebSocket',
    scenes: SCENES,
    more: [
      ['#chat', 'Real-time chat'],
      ['#notify', 'Notifications'],
    ],
  },
  words: {
    'realtime-poll': [
      'Polling',
      'Asking again and again at a fixed time. It is easy to build and works everywhere, so it is a good choice when news may be a minute late.',
    ],
    'realtime-sse': [
      'Server-sent events',
      'Also called SSE. Plain text over a normal HTTP answer. Browsers have it built in as EventSource, which reconnects and sends the last event id. The server must give each event an id, and keep recent events, to fill the gap. AI chat apps often stream words this way.',
    ],
    'realtime-ws': [
      'WebSocket',
      'A standard way to keep one two-way connection open, over the same ports as the web. After the start, it is no longer HTTP. Reconnecting and catching up are your job.',
      'chat',
    ],
  },
  questions: [
    [
      'Design live scores for a cricket match with a million viewers.',
      [
        'Only the server speaks, so choose server-sent events, or polling a cached address.',
        'Everyone sees the same score, so a CDN that keeps it for 2 seconds can answer a million people.',
        'With open lines, plan the number of servers by connections, not by requests.',
        'Send a full score now and then, so a lost message does not leave anyone wrong for long.',
      ],
    ],
    [
      'A server with 50,000 WebSockets must be updated. What do you do?',
      [
        'Stop giving it new connections.',
        'Close the old ones in small groups over a few minutes.',
        'Each app waits a random time before it reconnects, so they do not all arrive together.',
        'After reconnecting, the app sends the last id it saw and gets what it missed.',
      ],
    ],
    [
      'What is a known limit of server-sent events?',
      [
        'They carry text, in one direction only.',
        'With HTTP/1.1, a browser opens about 6 connections to one site, so many open tabs can use them up.',
        'HTTP/2 shares one connection, which mostly removes that problem.',
        'Some proxies collect the answer before passing it on, so buffering must be switched off.',
      ],
    ],
  ],
};
