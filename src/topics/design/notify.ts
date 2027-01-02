import { term } from '../../content/terms';
import { clamp, mix, recap, show, tag, txt, type Scene } from '../../draw';
import {
  ALERT,
  asks,
  bar,
  dot,
  fade,
  grow,
  J,
  left,
  node,
  path,
  pathTime,
  range,
  sums,
  whole,
  wire,
  type Link,
  type Parts,
  type Step,
} from '../../stories/kit';
import { ball, during, follow, move, shape } from '../../stories/shapes';
import type { Page } from '..';

const phone = (x: number, y: number, w: number, h: number, c = 'sky') =>
  `<rect x="${x - w / 2}" y="${y}" width="${w}" height="${h}" rx="${Math.min(22, w / 5)}" fill="var(--${c})" stroke="var(--line)" stroke-width="2"/><path d="M${x - 11} ${y + 11}h22" stroke="var(--line)" stroke-width="3" stroke-linecap="round"/>`;
/** A banner on a phone screen: a coloured mark and its words. */
const banner = (x: number, y: number, w: number, a: string, b: string, c: string, o = 1) =>
  `<g opacity="${o}">${bar(x - w / 2, y - 24, w, 48, 'card')}${bar(x - w / 2 + 9, y - 13, 26, 26, c)}${left(x - w / 2 + 44, y - 3, a, 14.5)}${left(x - w / 2 + 44, y + 15, b, 13)}</g>`;
const cross = (x: number, y: number, r = 10) =>
  shape(`M${x - r} ${y - r}L${x + r} ${y + r}M${x + r} ${y - r}L${x - r} ${y + r}`, 'none', { line: '#a83a74', w: 4 });
const envelope = (x: number, y: number) =>
  J(bar(x - 30, y - 21, 60, 42, 'butter'), shape(`M${x - 27} ${y - 16}L${x} ${y + 5}L${x + 27} ${y - 16}`, 'none', { line: 'line' }));
const bubble = (x: number, y: number) =>
  J(
    shape(`M${x - 28} ${y - 20}h56a8 8 0 0 1 8 8v20a8 8 0 0 1 -8 8h-34l-14 12v-12h-8a8 8 0 0 1 -8 -8v-20a8 8 0 0 1 8 -8z`, 'mint'),
    [-13, 0, 13].map((d) => dot(x + d, y - 2, 3.5, '#8d76c4')),
  );

const PARTS: Parts = {
  shop: [58, 34, 'Order service', 'peach', 100],
  api: [202, 34, 'Notification API', 'sky', 126],
  log: [62, 106, 'Status log', 'butter', 88],
  prefs: [304, 106, 'Preferences', 'butter', 96],
  push: [68, 180, 'Push queue', 'lav', 92],
  mail: [180, 180, 'Email queue', 'lav', 96],
  sms: [292, 180, 'SMS queue', 'lav', 92],
  pushw: [68, 242, 'Push worker', 'hot', 96],
  mailw: [180, 242, 'Email worker', 'hot', 100],
  smsw: [292, 242, 'SMS worker', 'hot', 96],
  apns: [68, 302, 'Apple, Google', 'mint', 106],
  mailp: [180, 302, 'Email service', 'mint', 102],
  smsp: [292, 302, 'SMS gateway', 'mint', 100],
};
const LINKS: Link[] = [
  ['shop', 'api'],
  ['api', 'log'],
  ['api', 'prefs'],
  ['api', 'push'],
  ['api', 'mail'],
  ['api', 'sms'],
  ['push', 'pushw'],
  ['mail', 'mailw'],
  ['sms', 'smsw'],
  ['pushw', 'apns'],
  ['mailw', 'mailp'],
  ['smsw', 'smsp'],
  [
    'pushw',
    'log',
    [
      [11, 242],
      [11, 106],
    ],
  ],
];
const ACCEPT: Step[] = [
  ['shop', 'api', 'Order 81 has been sent'],
  ['api', 'log', 'Write it down, with its own id'],
  ['api', 'prefs', 'What has Asha allowed?'],
  ['api', 'push', 'Push only: leave one job there'],
];
const SEND: Step[] = [
  ['push', 'pushw', 'A worker takes the job'],
  ['pushw', 'apns', 'Hand it to Apple or Google'],
  ['pushw', 'log', 'Write down the answer: accepted'],
];

const KINDS: [string, string][] = [
  ['P', 'hot'],
  ['E', 'butter'],
  ['S', 'mint'],
];

const SCENES: Scene[] = [
  [
    'What we are building',
    9,
    'The shop sends order 81, and Asha should hear about it. One event can become a push, an email or an SMS.',
    (s) =>
      J(
        [66, 180, 294].map((x, i) => wire([180, 76], [x, 156], s > 1.9 + i * 1.3)),
        node(180, 50, 'Order 81 is sent', { c: 'peach', w: 190, h: 56, z: 18 }),
        [0, 1, 2].map((i) => {
          const a = 0.8 + i * 1.3;
          if (s < a) return '';
          const [x, y] = move(s, a, a + 1.1, [180, 84], [66 + i * 114, 148]);
          return s < a + 1.1 && dot(x, y, 8);
        }),
        s > 1.9 &&
          `<g opacity="${show(s, 1.9)}">${phone(66, 162, 74, 128)}${bar(36, 192, 60, 26, 'card')}${bar(41, 198, 14, 14, 'hot')}${bar(60, 202, 30, 6, 'lav')}${txt(66, 318, 'Push', 17)}</g>`,
        s > 3.2 && `<g opacity="${show(s, 3.2)}"><g transform="translate(180 222) scale(1.35)">${envelope(0, 0)}</g>${txt(180, 318, 'Email', 17)}</g>`,
        s > 4.5 && `<g opacity="${show(s, 4.5)}"><g transform="translate(294 222) scale(1.25)">${bubble(0, 0)}</g>${txt(294, 318, 'SMS', 17)}</g>`,
      ),
  ],
  [
    'Ask before you draw',
    8.5,
    `Ask about the ${term('requirements', 'requirements')}. The big finding: a login code is urgent, while a discount offer can wait.`,
    (s) =>
      asks(s, [
        ['Which channels?', 'All three'],
        ['Login codes?', 'In seconds'],
        ['Offers?', 'Can wait'],
        ['Send one twice?', 'Very rarely'],
      ]),
  ],
  [
    'The numbers',
    8.5,
    'Say 50 million people get 6 messages a day. That is 300 million a day, or about 3,500 every second.',
    (s) =>
      sums(s, [
        ['People', '50 million'],
        ['Messages each, a day', '6'],
        ['Messages in a day', '300 million'],
        ['Messages a second', '3,500'],
      ]),
  ],
  [
    '',
    9,
    'Each SMS costs money. Say one is ₹0.15. Sending just 1% by SMS then costs ₹4.5 lakh a day. So push comes first.',
    (s) =>
      sums(s, [
        ['Push, 90%', '270 million'],
        ['Email, 9%', '27 million'],
        ['SMS, 1%', '3 million'],
        ['SMS bill for a day', '₹4,50,000'],
      ]),
  ],
  [
    'The design',
    pathTime(ACCEPT),
    `First, accepting. Any service can call one API. It saves the message, checks what Asha allows, and puts a job in a ${term('mq', 'queue')}.`,
    path(PARTS, LINKS, ACCEPT),
    'queue',
  ],
  [
    '',
    pathTime(SEND),
    'Next, sending. Each channel has its own workers, because each one talks to a different company with its own rules.',
    path(PARTS, LINKS, SEND),
  ],
  ['', 4, 'Here is all of it. Email and SMS work just like push, in their own columns.', whole(PARTS, LINKS, 4)],
  [
    'The last step is not ours',
    9,
    `We cannot reach a phone directly. Apple’s APNs and Google’s FCM can. We send them the message and the phone’s ${term('notify-token', 'token')}.`,
    (s) =>
      J(
        ['Shop', 'Bank', 'Chat'].map((t, i) => {
          const y = 78 + i * 88;
          return J(wire([92, y], [136, 166 + (i - 1) * 20]), node(54, y, t, { c: ['peach', 'butter', 'mint'][i], w: 76, h: 50, z: 16 }));
        }),
        wire([224, 166], [272, 166], true),
        node(180, 166, 'APNs, FCM', { c: 'lav', w: 92, h: 88, z: 15.5 }),
        phone(310, 96, 76, 140),
        range(3).map((i) => {
          const a = 0.5 + i * 1.8;
          const y = 78 + i * 88;
          const stops = [a, a + 0.8, a + 1.1, a + 1.8];
          const p = follow(s, stops, [[92, y], [136, 166 + (i - 1) * 20], [224, 166], [270, 166]]); // prettier-ignore
          return J(
            s > a && s < a + 1.8 && `<g class="move">${dot(p[0], p[1], 8)}</g>`,
            s > a + 1.8 &&
              `<g opacity="${show(s, a + 1.8)}">${bar(280, 124 + i * 32, 60, 25, 'card')}${bar(285, 130 + i * 32, 13, 13, ['peach', 'butter', 'mint'][i])}${bar(303, 133 + i * 32, 30, 6, 'lav')}</g>`,
          );
        }),
        fade(s, 1, 248, 262, 'one connection', 15),
        fade(s, 4, 180, 306, 'Token: the address of one app on one phone', 15),
        fade(s, 6, 180, 336, '“Accepted” does not mean “seen”', 17, ALERT),
      ),
  ],
  [
    'What Asha wants',
    10.5,
    `Check ${term('notify-prefs', 'preferences')} before sending, not after. Offers are off, so that message stops here. Login codes always pass.`,
    (s) =>
      J(
        txt(178, 34, 'Asha’s settings', 16),
        phone(314, 60, 66, 232),
        [
          ['Login code', 'always on', 'hot'],
          ['Order sent', 'on', 'mint'],
          ['50% off', 'off', 'butter'],
        ].map(([t, state, c], i) => {
          const y = 98 + i * 78;
          const a = 0.6 + i * 2.2;
          const on = i < 2;
          const at = follow(s, [a, a + 0.7, a + 1, a + 1.7], [[108, y], [140, y], [216, y], [on ? 292 : 216, y]]); // prettier-ignore
          return J(
            wire([102, y], [148, y]),
            on && wire([208, y], [282, y]),
            node(56, y, t, { c, w: 92, h: 48, z: 14.5 }),
            bar(150, y - 15, 56, 30, on ? 'mint' : 'card'),
            dot(on ? 191 : 165, y, 11, on ? '#5cc996' : '#b7a5dc'),
            txt(178, y + 34, state, 14.5),
            s > a && s < a + 0.75 && dot(at[0], y, 7),
            on && s > a + 1 && s < a + 1.7 && dot(at[0], y, 7),
            on && s > a + 1.7 && `<g opacity="${show(s, a + 1.7)}">${bar(290, y - 14, 48, 28, 'card')}${bar(296, y - 7, 14, 14, c)}</g>`,
            !on && s > a + 0.7 && J(cross(232, y), fade(s, a + 0.9, 232, y + 34, 'Not sent', 15, ALERT)),
          );
        }),
        fade(s, 7.8, 180, 336, 'Send too many, and people turn off everything', 15.5),
      ),
  ],
  [
    'One slow channel',
    12.5,
    'With one shared queue, a slow email service blocks everyone behind it. With a queue for each channel, only email waits.',
    (s) => {
      const two = s > 5.4;
      const order = [1, 0, 2, 1, 0, 0, 2, 1];
      if (!two) {
        return J(
          txt(180, 54, 'One queue', 19),
          bar(16, 122, 262, 56, 'card'),
          order.map((k, i) => ball(254 - i * 32, 150, KINDS[k][0], { c: KINDS[k][1], r: 14, z: 14 })),
          wire([280, 150], [300, 150]),
          node(324, 150, s > 1 ? 'Slow' : 'Email', { c: s > 1 ? 'alarm' : 'card', w: 54, h: 54, z: 15 }),
          s > 1 && `<circle cx="254" cy="150" r="${17 + ((s * 8) % 8)}" fill="none" stroke="#a83a74" stroke-width="2" opacity="${1 - ((s * 8) % 8) / 8}"/>`,
          fade(s, 1.6, 180, 218, 'P push, E email, S SMS', 15),
          fade(s, 2.6, 180, 272, 'Push works, but it cannot pass', 18, ALERT),
        );
      }
      const t = s - 5.4;
      return J(
        txt(180, 40, 'A queue for each channel', 19),
        KINDS.map(([k, c], r) => {
          const y = 96 + r * 78;
          const stuck = r === 1;
          return J(
            bar(16, y - 26, 242, 52, 'card'),
            wire([260, y], [290, y], !stuck),
            range(6).map((i) => {
              const n = stuck ? i : i - ((t * 1.2) % 1);
              const o = stuck ? 1 : i === 0 ? 1 - ((t * 1.2) % 1) : i === 5 ? (t * 1.2) % 1 : 1;
              return ball(232 - n * 36, y, k, { c, r: 14, z: 14, o });
            }),
            node(320, y, ['Push', 'Slow', 'SMS'][r], { c: stuck ? 'alarm' : 'mint', w: 60, h: 50, z: 15 }),
          );
        }),
        s > 7.6 && tag(s, 7.6, 180, 316, 'Only email waits', 20),
      );
    },
    'queue',
  ],
  [
    'The login code',
    11.5,
    'An offer for 50 million people fills the queue. Say we send 20,000 a second. A login code behind it waits 42 minutes! So keep urgent messages separate.',
    (s) => {
      const two = s > 6;
      const k = clamp((s - 0.8) / 4);
      const shift = (s * 1.6) % 1;
      return J(
        txt(180, 42, two ? 'Two queues' : 'One queue', 19),
        bar(14, 76, 258, 56, 'card'),
        range(8).map((i) => {
          const last = i === 7;
          if (last && two) return '';
          if (last) return ball(32, 104, '#', { c: 'hot', r: 15, z: 16 });
          return ball(252 - (i - (i > 0 ? shift * 0.25 : 0)) * 30, 104, '%', { c: 'butter', r: 13, z: 14 });
        }),
        wire([274, 104], [298, 104], true),
        node(324, 104, 'Send', { c: 'mint', w: 52, h: 52, z: 15 }),
        !two &&
          J(
            txt(180, 190, `${Math.round(42 * k)} minutes`, 30),
            fade(s, 1.4, 180, 222, 'before the login code goes out', 16),
            txt(180, 156, '% offer, # login code', 15),
            fade(s, 4.4, 180, 284, 'By then, the code has expired', 16, ALERT),
          ),
        two &&
          during(
            s,
            6,
            99,
            J(
              txt(140, 160, 'Offers: 42 minutes, and that is fine', 15),
              bar(14, 190, 258, 56, 'card'),
              wire([274, 218], [298, 218], true),
              node(324, 218, 'Send', { c: 'mint', w: 52, h: 52, z: 15 }),
              s < 8.4 && ball(...move(s, 6.6, 8.2, [32, 218], [252, 218]), '#', { c: 'hot', r: 15, z: 16 }),
              s > 8.4 && txt(140, 224, 'Gone in a second', 16),
              fade(s, 7, 140, 274, 'Urgent only, with its own workers', 15),
            ),
          ),
        s > 8.8 && tag(s, 8.8, 180, 320, 'Urgent never queues behind offers', 17),
      );
    },
  ],
  [
    'When sending fails',
    11,
    `Read the error before trying again. “Busy” means wait, with ${term('backoff', 'longer gaps')}. “Unregistered” means stop, and delete that token.`,
    (s) => {
      const gaps = [0, 1, 3, 7];
      const at = (n: number) => 40 + n * 38;
      const now = clamp((s - 0.6) / 4.4) * 7;
      return J(
        left(20, 40, '503: the provider is busy', 17),
        shape('M32 96H328', 'none', { line: 'line', w: 3 }),
        gaps.map((g, i) => now >= g && J(dot(at(g), 96, 15, i === 3 ? '#5cc996' : '#f58fb4'), txt(at(g), 101, `${i + 1}`, 15))),
        now >= 1 && txt((at(0) + at(1)) / 2, 72, '1 s', 14.5),
        now >= 3 && txt((at(1) + at(3)) / 2, 72, '2 s', 14.5),
        now >= 7 && txt((at(3) + at(7)) / 2, 72, '4 s', 14.5),
        fade(s, 5.2, at(7) - 20, 140, 'Sent', 17),
        during(
          s,
          5.6,
          99,
          J(
            shape('M24 168H336', 'none', { line: 'line', w: 1, o: 0.5 }),
            left(20, 202, '410: this token is no longer active', 17),
            node(88, 258, 'Token 7f3a', { c: s > 7.6 ? 'alarm' : 'lav', w: 130, h: 50, z: 16, o: s > 7.6 ? 0.45 : 1 }),
            wire([156, 258], [226, 258]),
            node(276, 258, 'APNs', { c: 'mint', w: 96, h: 50, z: 16 }),
            s > 6 && s < 6.8 && dot(mix(156, 226, grow(s, 6, 6.7)), 258, 8),
            s > 6.8 && s < 7.6 && dot(mix(226, 156, grow(s, 6.8, 7.5)), 258, 8, '#a83a74'),
            s > 7.6 && shape('M30 258H146', 'none', { line: '#a83a74', w: 3 }),
          ),
        ),
        fade(s, 7.8, 180, 320, 'Deleted. No more tries.', 17, ALERT),
      );
    },
    'idem',
  ],
  [
    'The same message twice',
    10.5,
    `A worker sends, then crashes before noting it. The next one sends again. Give both the same ${term('notify-collapse', 'id')}, and the phone shows one.`,
    (s) => {
      const second = s > 5;
      const merged = grow(s, 7.4, 8.1);
      return J(
        wire([118, 92], [198, 120]),
        wire([118, 232], [198, 176]),
        node(64, 92, 'Worker 1', { c: s > 2.4 ? 'alarm' : 'lav', w: 104, h: 52, z: 16, sub: s > 2.4 ? 'crashed' : 'sending' }),
        node(64, 232, 'Worker 2', { c: second ? 'lav' : 'card', w: 104, h: 52, z: 16, sub: s > 3.6 ? 'sends again' : 'waiting' }),
        phone(276, 50, 148, 240),
        s > 0.6 && s < 1.6 && dot(...move(s, 0.6, 1.5, [118, 92], [198, 120]), 9),
        s > 4 && s < 5 && dot(...move(s, 4, 4.9, [118, 232], [198, 176]), 9),
        s > 1.6 && s < 7.4 && banner(276, 104, 132, 'Order 81', 'is sent', 'hot', show(s, 1.6) * (1 - grow(s, 7, 7.4))),
        second && banner(276, mix(164, 104, merged), 132, 'Order 81', 'is sent', 'hot', show(s, 5)),
        during(s, 2.4, 99, txt(64, 148, '“Sent” not saved', 14, ALERT)),
        during(s, 5.2, 6.9, txt(276, 232, 'Twice', 20, ALERT)),
        during(s, 7.4, 99, J(txt(276, 222, 'Same id:', 16), txt(276, 246, 'order81-sent', 16))),
        s > 8.2 && tag(s, 8.2, 180, 326, 'The second replaces the first', 18),
      );
    },
    'idem',
  ],
  [
    'Too many',
    10,
    `Nine people like Asha’s photo in ten minutes. Nine buzzes would be awful. So set a ${term('notify-cap', 'cap')}, and group the rest into one.`,
    (s) => {
      const n = Math.min(9, Math.max(0, Math.floor((s - 0.4) / 0.55)));
      const grouped = s > 6.6;
      return J(
        phone(250, 30, 172, 262),
        range(9).map((i) => {
          const a = 0.4 + (i + 1) * 0.55;
          const shown = i < 2;
          return dot(30 + (i % 3) * 40, 84 + Math.floor(i / 3) * 52, 15, s > a ? (shown ? '#ec7fae' : '#b59be8') : '#ddd0f7');
        }),
        txt(70, 52, 'Likes', 17),
        txt(70, 246, `${n} of 9`, 18),
        s > 1.5 && banner(250, 84, 154, 'Ravi', 'liked your photo', 'hot', show(s, 1.5)),
        s > 2.05 && banner(250, 140, 154, 'Meena', 'liked your photo', 'hot', show(s, 2.05)),
        during(s, 2.8, 6.4, J(txt(250, 200, 'Limit reached: 2', 16, ALERT), txt(250, 224, 'The rest wait', 15))),
        grouped && banner(250, 196, 154, '7 more people', 'liked your photo', 'lav', show(s, 6.6)),
        s > 7.6 && tag(s, 7.6, 180, 326, '3 buzzes, not 9', 20),
      );
    },
    'rate',
  ],
  [
    'Quiet hours',
    10.5,
    'Asha sleeps from 22:00 to 8:00, in Asha’s own time zone. An offer at 23:40 waits for the morning. A login code does not.',
    (s) => {
      // The line runs from 20:00 to 10:00, which is 14 hours.
      const at = (h: number) => 30 + (300 * h) / 14;
      const now = 14 * clamp((s - 0.5) / 7.5);
      const offer = 3 + 40 / 60;
      const code = 6.5;
      const held = now > offer && now < 12;
      const night = '#3b2a5c';
      return J(
        bar(at(0), 110, 300, 70, 'butter'),
        shape(`M${at(2)} 110H${at(12)}V180H${at(2)}Z`, night),
        shape(`M${at(7) + 8} 128a18 18 0 1 0 6 32a21 21 0 0 1 -6 -32z`, '#ffe6a6'),
        txt(at(2), 204, '22:00', 15.5),
        txt(at(12), 204, '8:00', 15.5),
        shape(`M${at(now)} 102V188`, 'none', { line: '#d9578f', w: 3 }),
        now > offer &&
          J(
            dot(held ? at(now) : at(12), 86, 13, '#ffd873'),
            txt(held ? at(now) : at(12), 91, '%', 14),
            txt(Math.max(70, Math.min(290, held ? at(now) : at(12))), 62, held ? 'Offer waits' : 'Offer, 8:00', 15.5),
          ),
        now > code &&
          J(
            shape(`M${at(code)} 184V232`, 'none', { line: '#d9578f', w: 2 }),
            node(at(code), 252, 'Login code, 2:30', { c: 'hot', w: 160, h: 44, z: 15.5, sub: 'sent at once' }),
          ),
        s > 8 && tag(s, 8, 180, 320, 'Save the time zone too', 18),
      );
    },
  ],
  [
    'Recap',
    10,
    'In an interview, follow one message to the phone. At each step, ask two things: can it get lost, and can it go out twice?',
    recap([
      ['Before sending', 'check what people allow'],
      ['Queues', 'by channel and urgency'],
      ['Push', 'through APNs and FCM'],
      ['Errors', 'busy: retry. gone: delete'],
      ['Repeats', 'one id for each message'],
      ['Respect', 'caps and quiet hours'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Notifications',
    summary: 'Push, email and SMS to millions',
    scenes: SCENES,
    more: [
      ['#queue', 'Message queues'],
      ['#rate', 'Rate limiting'],
    ],
  },
  words: {
    'notify-token': [
      'Device token',
      'An address for one app on one phone, given by Apple or Google. It can change, so the app should send the newest one to your server. After the app is removed, it may take a while before the provider reports the token as dead.',
    ],
    'notify-prefs': [
      'Preferences',
      'What each person allows, for each kind of message and each channel. Many countries also have laws about marketing messages without permission.',
    ],
    'notify-collapse': [
      'Collapse id',
      'In APNs, a header called apns-collapse-id. Notifications with the same value are merged into one on the phone. On Android, a notification with the same tag replaces the one already shown.',
    ],
    'notify-cap': [
      'Frequency cap',
      'The most messages one person may get in a period, for example 2 in ten minutes. It uses the same counters as rate limiting.',
      'rate',
    ],
  },
  questions: [
    [
      'Can you promise that each notification is delivered exactly once?',
      [
        'No. A worker can crash between sending and saving, so nobody knows whether the message went out. Choose at least once, then hide repeats.',
        'To lose nothing, a job looks for messages that were saved but never sent, and queues them again.',
        'Give each message an id, check it before sending, and pass it to the provider when possible.',
        'SMS and email often have no way to take back a second copy.',
        'The provider accepting a message does not prove that the phone showed it.',
      ],
    ],
    [
      'The phone is switched off for two days. What does Asha see?',
      [
        'APNs keeps a notification for a while and tries again when the phone is back.',
        'It keeps only one for each app, usually the newest, so older ones are lost.',
        'So treat a push as a hint. The app should load the full list from your server when it opens.',
        'Set an end time on messages that are useless later, such as a login code.',
      ],
    ],
    [
      'Marketing wants to message all 50 million people at 9:00. How?',
      [
        'Do not create 50 million jobs in one request. Split the audience into batches, and let workers expand them.',
        'Use a separate, slower queue, so orders and login codes are not touched.',
        'Spread it over time: respect provider limits, and your own servers when people tap.',
        'Check preferences and quiet hours just before sending, because they may have changed.',
        'Have a stop button for a campaign with a mistake in it.',
      ],
    ],
    [
      'Where would you check preferences, and why there?',
      [
        'In the notification service, so each team cannot forget it.',
        'Check when the message is accepted, and again before sending if it was held.',
        'Keep preferences in a cache, because every message reads them.',
        'Security messages, such as login codes, skip the marketing switches.',
      ],
    ],
  ],
};
