import { term } from '../../content/terms';
import { clamp, mix, recap, srv, txt, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, head, J, node, range, wire } from '../../stories/kit';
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
    `Better: the server does not say no. It holds the question until there is news, or about 30 seconds pass. Then the app asks again.`,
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
    `Even better: one answer that never ends. The server keeps adding lines to it. These are ${term('realtime-sse', 'server-sent events')}. If the line breaks, the browser connects again and says what it saw last.`,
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
    'Is anyone there?',
    12,
    `In a tunnel, a phone goes silent without a goodbye, and the server still thinks the line is open. So it sends a small ${term('realtime-ping', 'ping')} every 30 seconds.`,
    (s) => {
      const cut = s > 3.6;
      const closed = s > 8.4;
      const clock = Math.round(30 + 30 * clamp((s - 0.5) / 5) + 10 * clamp((s - 5.5) / 2.6));
      return J(
        cut && shape('M20 190V126Q20 76 74 76Q128 76 128 126V190Z', 'lav', { o: clamp((s - 3.6) / 0.6) }),
        !closed && shape(`M104 150H${cut ? 128 : 264}`, 'none', { line: 'line', w: 3, o: cut ? 0 : 1 }),
        cut && !closed && shape('M134 150H264', 'none', { line: 'line', w: 3, more: 'stroke-dasharray="6 8"' }),
        node(74, 150, 'Phone', { c: 'mint', w: 62, h: 76, z: 14.5 }),
        srv(306, 108, s, 'ok', '', 1),
        txt(306, 92, closed ? 'line closed' : 'line open', 15.5, closed ? ALERT : ''),
        s > 0.5 && s < 1.5 && dot(...move(s, 0.5, 1.4, [264, 150], [108, 150]), 9, '#8d76c4'),
        s > 1.6 && s < 2.6 && dot(...move(s, 1.6, 2.5, [108, 150], [264, 150]), 9, '#d9578f'),
        s > 5.5 && s < 6.6 && dot(...move(s, 5.5, 6.3, [264, 150], [140, 150]), 9, '#8d76c4', 1 - clamp((s - 6.2) / 0.4)),
        during(s, 0.5, 1.5, txt(190, 128, 'ping', 16)),
        during(s, 1.6, 3, txt(190, 128, 'pong', 16, ALERT)),
        during(s, 5.5, 7, txt(196, 128, 'ping', 16)),
        cut && txt(74, 214, 'tunnel', 15),
        txt(180, 268, `${clock} s`, 30),
        during(s, 1.8, 5.4, txt(180, 300, 'an answer: the phone is there', 17)),
        during(s, 6.8, 99, txt(180, 300, 'no answer within 10 seconds', 17, ALERT)),
        during(s, 8.6, 99, txt(180, 328, 'close it, and free its memory', 17)),
      );
    },
  ],
  [
    'The price of open lines',
    12,
    `Each open line lives on one server. So news goes to all servers, often with ${term('realtime-pubsub', 'Redis')}, and the one that holds Asha passes it on.`,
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
  ],
  [
    'Everyone comes back',
    12,
    `A server that held 50,000 lines restarts. If all reconnect in one second, the next server falls too. So each app waits a ${term('realtime-jitter', 'random time')}, up to 10 seconds.`,
    (s) => {
      const calm = s > 5.4;
      const k = calm ? grow(s, 5.8, 8.6) : grow(s, 0.8, 1.8);
      const x = (i: number) => 52 + i * 29;
      const noise = [1.04, 0.95, 1.02, 0.98, 1.06, 0.93, 1.01, 1.05, 0.97, 0.99];
      return J(
        txt(180, 36, calm ? 'Each app waits a random time' : 'Everyone at once', 18, calm ? '' : ALERT),
        shape('M34 225H330', 'none', { line: '#a83a74', w: 2, more: 'stroke-dasharray="6 6"' }),
        txt(240, 215, 'most it can take: 10,000', 15, ALERT),
        shape('M34 268H330', 'none', { line: 'line', w: 2 }),
        calm
          ? range(10).map((i) => {
              const q = clamp(k * 10 - i);
              return bar(x(i) - 11, 268 - 21.5 * noise[i] * q, 22, 21.5 * noise[i] * q, 'mint');
            })
          : J(bar(x(0) - 11, 268 - 215 * k, 22, 215 * k, 'alarm'), s > 1.9 && txt(x(0) + 46, 76, '50,000', 19, ALERT)),
        calm && s > 8.6 && txt(180, 150, 'about 5,000 in each second', 18),
        range(5).map((i) => txt(x(i * 2), 290, `${i * 2}`, 14.5)),
        txt(180, 312, 'seconds after the restart', 15),
        during(s, 2.8, 5.4, txt(180, 344, 'This server falls as well', 17, ALERT)),
        during(s, 9, 99, txt(180, 344, 'Nobody notices', 17)),
      );
    },
    'idem',
  ],
  [
    'When polling wins',
    12,
    'A million people follow one match, and all see the same score. So let apps ask every 2 seconds. A CDN keeps the answer, and your server hardly works.',
    (s) => {
      const beat = ((s - 0.6) % 2) / 2;
      const n = Math.floor(Math.max(0, s - 0.6) / 2);
      return J(
        range(70).map((i) => {
          const a = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
          const b = Math.abs(Math.sin(i * 78.233) * 12543.123) % 1;
          const t = ((s * 0.8 + b) % 1) * 2;
          const k = t < 1 ? t : 2 - t;
          return s > 0.3 + b && dot(mix(16 + a * 328, 60 + a * 240, k), mix(22, 122, k), 5, t < 1 ? '#9d82e0' : '#ec7fae');
        }),
        node(180, 148, `CDN: ${['2 - 0', '2 - 1', '3 - 1', '3 - 1', '3 - 2', '3 - 2', '3 - 2'][Math.min(6, n)]}`, { c: 'mint', w: 250, h: 52, z: 18 }),
        wire([180, 175], [180, 234]),
        s > 0.6 && beat < 0.5 && dot(180, mix(176, 234, beat < 0.25 ? beat * 4 : 2 - beat * 4), 8, '#d9578f'),
        srv(180, 236, s, 'ok', '', 0.9),
        txt(74, 224, '500,000', 20),
        txt(74, 246, 'a second', 15),
        txt(74, 266, 'end at the CDN', 15),
        fade(s, 2.6, 286, 262, '1 in 2 seconds', 17, ALERT),
        fade(s, 2.6, 286, 284, 'from each city', 15),
        fade(s, 6.5, 180, 344, 'The cost: a score up to 4 seconds old', 16.5),
      );
    },
    'cdn',
  ],
  [
    'Recap',
    11,
    'In an interview, first ask who needs to speak, and how late news may be. When the app is closed, none of these work: use push notifications.',
    recap([
      ['Same for all', 'polling, through a CDN'],
      ['Server speaks', 'SSE, over plain HTTP'],
      ['Both speak', 'WebSocket'],
      ['Many servers', 'publish news to all of them'],
      ['Silent lines', 'ping, then close'],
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
    'realtime-ping': [
      'Ping and pong',
      'WebSocket has these two tiny messages built in. They also stop proxies from closing a line that looks unused. Many proxies do that after about a minute.',
    ],
    'realtime-pubsub': [
      'Publish and subscribe',
      'Every server listens to a channel. A message sent to the channel reaches all of them. Redis does not keep these messages, so save them elsewhere if people must catch up. With many servers, keep a table of who is where.',
    ],
    'realtime-jitter': ['Jitter', 'A random wait, so that many machines do not act at the same moment. If the try fails, the next wait is longer.', 'idem'],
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
