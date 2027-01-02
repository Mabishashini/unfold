import { term } from '../../content/terms';
import { card, clamp, mix, recap, show, tag, txt, type Scene } from '../../draw';
import {
  ALERT,
  asks,
  bar,
  dot,
  fade,
  grow,
  J,
  node,
  path,
  pathTime,
  range,
  store,
  sums,
  whole,
  wire,
  type Link,
  type Parts,
  type Step,
} from '../../stories/kit';
import { during, follow, move, person, shape } from '../../stories/shapes';
import type { Page } from '..';

const fill = (c: string) => (c.startsWith('#') ? c : `var(--${c})`);
/** A seat from above: a cushion with a back. */
const seat = (x: number, y: number, c: string, z = 1, ring = false) =>
  `<g transform="translate(${x} ${y}) scale(${z})"><rect x="-12" y="-13" width="24" height="8" rx="4" fill="${fill(c)}"/><rect x="-10" y="-3" width="20" height="15" rx="5" fill="${fill(c)}"${ring ? ' stroke="#d9578f" stroke-width="2.5"' : ''}/></g>`;
const ticket = (x: number, y: number, name: string, c: string, o = 1) =>
  `<g opacity="${o}">${shape(`M${x - 66} ${y - 28}h132v18a10 10 0 0 0 0 20v18h-132v-18a10 10 0 0 0 0 -20z`, c, { line: 'line', w: 1.6 })}${txt(x, y - 3, 'Seat C7', 18)}${txt(x, y + 17, name, 15)}</g>`;
/** A clock line. Minutes after 10:00 go from `x0` to `x1`. */
const clock = (y: number, x0: number, x1: number, last: number, marks: number[]) => ({
  at: (m: number) => mix(x0, x1, m / last),
  draw: J(
    shape(`M${x0} ${y}H${x1}`, 'none', { line: 'line', w: 3 }),
    marks.map((m) => J(dot(mix(x0, x1, m / last), y, 5, '#8d76c4'), txt(mix(x0, x1, m / last), y + 26, `10:${String(m).padStart(2, '0')}`, 14.5))),
  ),
});
/** The green of a free seat, strong enough on the pale background. */
const FREE = '#8fdcbc';
const ROWS = ['A', 'B', 'C', 'D', 'E'];
const TAKEN = [1, 4, 5, 10, 13, 19, 22, 25, 30, 31, 34, 37, 42];

const PARTS: Parts = {
  buyer: [180, 30, 'Buyer', 'mint', 76],
  room: [64, 98, 'Waiting room', 'hot', 112],
  gate: [180, 98, 'API gateway', 'card', 100],
  map: [304, 98, 'Seat map', 'sky', 88],
  line: [64, 172, 'Line', 'lav', 76],
  book: [180, 172, 'Booking service', 'peach', 124],
  copy: [304, 172, 'Cache', 'lav', 76],
  pay: [64, 242, 'Payments', 'mint', 88],
  db: [200, 242, 'Seat database', 'butter', 114],
  queue: [64, 302, 'Queue', 'lav', 80],
  work: [188, 302, 'Ticket worker', 'peach', 112],
  mail: [306, 302, 'Ticket email', 'mint', 96],
};
const LINKS: Link[] = [
  ['buyer', 'room'],
  ['buyer', 'gate'],
  ['room', 'line'],
  ['room', 'gate'],
  ['gate', 'map'],
  ['gate', 'book'],
  ['map', 'copy'],
  ['book', 'db'],
  ['book', 'pay'],
  ['pay', 'queue'],
  ['queue', 'work'],
  ['work', 'db'],
  ['work', 'mail'],
];
const HOLD: Step[] = [
  ['buyer', 'gate', 'Asha opens the seat map'],
  ['gate', 'map', 'Which seats look free?'],
  ['map', 'copy', 'A copy one second old is fine'],
  ['gate', 'book', 'Asha taps seat C7'],
  ['book', 'db', 'Hold C7 for 8 minutes, if free'],
];
const PAY: Step[] = [
  ['book', 'pay', 'Asha pays, with the booking id'],
  ['pay', 'queue', 'The money has arrived'],
  ['queue', 'work', 'A worker picks up the note'],
  ['work', 'db', 'Held by Asha? Then mark it sold'],
  ['work', 'mail', 'Send the ticket'],
];
const WAIT: Step[] = [
  ['buyer', 'room', 'A big sale: wait here first'],
  ['room', 'line', 'Take a place in the line'],
  ['room', 'gate', 'Your turn: go in with a pass'],
];

const SCENES: Scene[] = [
  [
    'What we are building',
    9,
    'Asha picks seat C7 for a concert and pays. The seat must end up with one person only, however many people want it.',
    (s) => {
      const mine = s > 2.6;
      const [x, y] = move(s, 0.6, 2.4, [330, 330], [60 + 6 * 32 + 6, 110 + 2 * 38 + 14]);
      return J(
        shape('M70 52Q180 22 290 52L276 72Q180 46 84 72Z', 'lav'),
        txt(180, 54, 'Stage', 15),
        ROWS.map((r, j) =>
          J(
            txt(24, 116 + j * 38, r, 15),
            range(9).map((i) => {
              const n = j * 9 + i;
              const it = j === 2 && i === 6;
              return seat(60 + i * 32, 110 + j * 38, it ? (mine ? '#ec7fae' : FREE) : TAKEN.includes(n) ? '#cdbfe6' : FREE, it && mine ? 1.15 : 1, it && mine);
            }),
          ),
        ),
        s < 3 && shape(`M${x} ${y}l0 22l6 -5l5 10l5 -3l-5 -9l8 -1z`, '#4b2340'),
        s > 3 && ticket(180, 320, 'Asha', 'butter', show(s, 3)),
      );
    },
  ],
  [
    'Ask before you draw',
    8.5,
    `Settle the ${term('requirements', 'requirements')}. Showing a slightly old seat map is fine. Selling one seat twice is not.`,
    (s) =>
      asks(s, [
        ['Choose your own seat?', 'Yes'],
        ['How long to pay?', '8 minutes'],
        ['Sell a seat twice?', 'Never'],
        ['Very big sales?', 'Yes'],
      ]),
  ],
  [
    'The numbers',
    9,
    'The stadium has 50,000 seats. At 10:00, a million people come at once. At two seats each, 1 in 40 will get them.',
    (s) =>
      sums(s, [
        ['Seats', '50,000'],
        ['Seats for each buyer', '2'],
        ['Buyers who can win', '25,000'],
        ['People at 10:00', '1 million'],
      ]),
  ],
  [
    'The design',
    pathTime(HOLD),
    `First, choosing a seat. Everyone reads a cached map. Only a tap on a seat reaches the database, and that makes a ${term('tickets-hold', 'hold')}.`,
    path(PARTS, LINKS, HOLD),
  ],
  ['', pathTime(PAY), 'Next, paying. The bank may take a while, so a worker finishes the booking when the money arrives.', path(PARTS, LINKS, PAY)],
  [
    '',
    pathTime(WAIT),
    'On a big day, a waiting room stands in front. It is small and simple, so a million people cannot break it easily.',
    path(PARTS, LINKS, WAIT),
  ],
  ['', 4, 'Here is all of it. Only the seat database decides who owns a seat.', whole(PARTS, LINKS, 4)],
  [
    'Two people, one seat',
    9.5,
    'Asha and Ravi tap C7 together. Both requests check, and both see “free”. Then both write “mine”. Two tickets, one seat.',
    (s) =>
      J(
        wire([92, 96], [146, 96]),
        wire([268, 96], [214, 96]),
        person(58, 62, 'Asha', 'mint', 0.9),
        person(302, 62, 'Ravi', 'peach', 0.9),
        seat(180, 98, s > 5.4 ? 'alarm' : s > 4.6 ? '#ec7fae' : FREE, 2.6),
        txt(180, 46, 'C7', 20),
        during(s, 0.5, 2.9, J(txt(58, 190, '1. Check', 17), txt(302, 190, '1. Check', 17))),
        s > 0.5 && s < 1.4 && J(dot(mix(92, 146, grow(s, 0.5, 1.3)), 96, 7), dot(mix(268, 214, grow(s, 0.5, 1.3)), 96, 7)),
        during(s, 1.5, 3.4, J(txt(119, 86, 'free', 16), txt(241, 86, 'free', 16))),
        during(s, 3.5, 99, J(txt(58, 190, '2. Write', 17), txt(302, 190, '2. Write', 17))),
        s > 3.6 && s < 4.6 && dot(mix(92, 146, grow(s, 3.6, 4.5)), 96, 7),
        s > 4.4 && s < 5.4 && dot(mix(268, 214, grow(s, 4.4, 5.3)), 96, 7),
        s > 4.8 && ticket(92, 250, 'Asha', 'mint', show(s, 4.8)),
        s > 5.6 && ticket(268, 250, 'Ravi', 'peach', show(s, 5.6)),
        s > 6.6 && tag(s, 6.6, 180, 320, 'Sold twice', 22),
      ),
    'isolation',
  ],
  [
    '',
    9.5,
    `So check and write in one step: “take C7 only if it is free”. This is a ${term('condupdate', 'conditional update')}. The database does one at a time, so Ravi’s changes nothing.`,
    (s) =>
      J(
        card(32, 24, 296, ["UPDATE seats SET status = 'held',", '  holder = :me, until = :end', "WHERE seat = 'C7'", "  AND status = 'free'"], show(s, 0.3)),
        wire([114, 184], [150, 184]),
        wire([246, 184], [210, 184]),
        node(64, 184, 'Asha', { c: 'mint', w: 96, h: 52, z: 17 }),
        node(296, 184, 'Ravi', { c: 'peach', w: 96, h: 52, z: 17 }),
        s > 1.6 && s < 2.8 && dot(...move(s, 1.6, 2.7, [114, 184], [152, 184]), 8),
        s > 3.4 && s < 4.6 && dot(...move(s, 3.4, 4.5, [246, 184], [208, 184]), 8),
        seat(180, 186, s > 2.8 ? '#ec7fae' : FREE, 2.1),
        s > 2.8 ? fade(s, 2.8, 180, 244, 'Asha’s', 16) : txt(180, 244, 'free', 16),
        s > 3 && node(90, 298, '1 row changed', { c: 'mint', w: 150, h: 50, o: show(s, 3), sub: 'C7 is held', z: 15.5 }),
        s > 4.8 && node(270, 298, '0 rows changed', { c: 'peach', w: 150, h: 50, o: show(s, 4.8), sub: 'pick another seat', z: 15.5 }),
        fade(s, 6.4, 180, 348, 'One winner, always', 17),
      ),
    'isolation',
  ],
  [
    'The empty hold',
    10.5,
    'Asha closes the app without paying. If the hold lasted for ever, C7 would stay empty. So each hold ends after 8 minutes.',
    (s) => {
      const k = clamp((s - 1) / 5);
      const min = Math.floor(8 * (1 - k));
      const sec = Math.floor((8 * (1 - k) - min) * 60);
      const free = k >= 1;
      const ravi = s > 7.2;
      const r = 74;
      const len = 2 * Math.PI * r;
      return J(
        `<circle cx="180" cy="130" r="${r}" fill="var(--card)" stroke="#e0d3f8" stroke-width="12"/>`,
        !free &&
          `<circle cx="180" cy="130" r="${r}" fill="none" stroke="#ec7fae" stroke-width="12" stroke-linecap="round" stroke-dasharray="${(len * (1 - k)).toFixed(1)} ${len}" transform="rotate(-90 180 130)"/>`,
        seat(180, 116, ravi ? 'peach' : free ? FREE : '#ec7fae', 2.6),
        txt(180, 176, free ? (ravi ? 'Ravi’s' : 'free') : `${min}:${String(sec).padStart(2, '0')}`, 20),
        `<g opacity="${s > 2 ? 0.3 : 1}">${person(48, 100, 'Asha', 'mint', 0.85)}</g>`,
        during(s, 2, 99, txt(56, 218, 'left', 15, ALERT)),
        s > 6.4 && J(person(312, 100, 'Ravi', 'peach', 0.85), dot(...move(s, 6.6, 7.2, [290, 136], [232, 130]), 7, ravi ? 'none' : '#ec7fae')),
        txt(180, 262, free ? (ravi ? 'Held by Ravi, 8 new minutes' : 'The hold has ended') : 'Held by Asha', 18),
        fade(s, 8, 180, 312, 'The seat is never lost', 17),
      );
    },
  ],
  [
    '',
    10.5,
    'A cleaning job may run late. So nobody waits for it: when Ravi taps, the update also accepts a hold that has run out.',
    (s) => {
      const c = clock(150, 40, 320, 12, [0, 8, 9, 11]);
      const now = 12 * clamp((s - 0.5) / 7.5);
      return J(
        c.draw.replace(/<text[^>]*>10:09<\/text>/, ''),
        bar(c.at(0), 84, (c.at(8) - c.at(0)) * clamp(now / 8), 40, 'mint'),
        now > 6 && txt((c.at(0) + c.at(8)) / 2, 110, 'Asha’s hold', 16),
        now > 9 && bar(c.at(9), 84, (c.at(12) - c.at(9)) * clamp((now - 9) / 3), 40, 'peach'),
        during(s, 6.2, 99, J(txt(c.at(9) + 14, 66, 'Ravi, 10:09', 15, ALERT), dot(c.at(9), 104, 7, '#a83a74'))),
        during(s, 7.4, 99, txt(c.at(11) - 10, 202, 'cleaner runs', 15)),
        shape(`M${c.at(now)} 130V168`, 'none', { line: '#d9578f', w: 2 }),
        card(20, 228, 320, ["WHERE seat = 'C7' AND (", "  status = 'free' OR", "  status = 'held' AND until &lt; now())"], show(s, 2), 'card'),
        fade(s, 7.6, 180, 334, 'The clock frees the seat, not the job', 16),
      );
    },
  ],
  [
    'Paid too late',
    10.5,
    'Asha pays at the last moment. The bank answers at 10:09, one minute after the hold ended. By then, Ravi has the seat.',
    (s) => {
      const c = clock(176, 40, 320, 12, [0, 7, 8, 9]);
      const now = 12 * clamp((s - 0.5) / 7);
      const label = (m: number, y: number, t: string, a = '') =>
        now > m &&
        J(
          dot(c.at(m), 176, 8, '#a83a74'),
          shape(`M${c.at(m)} 168V${y + 8}`, 'none', { line: '#a83a74', w: 1.6 }),
          txt(c.at(m) - (m === 7 ? 46 : 0), y, t, 15, a),
        );
      return J(
        shape('M40 176H320', 'none', { line: 'line', w: 3 }),
        txt(40, 202, '10:00', 14.5),
        txt(c.at(8), 202, '10:08', 14.5),
        dot(c.at(0), 176, 5, '#8d76c4'),
        dot(c.at(8), 176, 5, '#8d76c4'),
        bar(c.at(0), 118, (c.at(8) - c.at(0)) * clamp(now / 8), 32, 'mint'),
        now > 6 && txt(c.at(3.4), 140, 'Asha’s hold', 15),
        now > 8.4 && bar(c.at(8.4), 118, (c.at(12) - c.at(8.4)) * clamp((now - 8.4) / 3.6), 32, 'peach'),
        now > 11.2 && txt(c.at(10.4), 140, 'Ravi’s', 15),
        label(7, 92, 'Asha taps Pay'),
        label(9, 62, 'Money arrives', ALERT),
        s > 7.6 && J(seat(180, 256, 'alarm', 2), fade(s, 7.6, 92, 262, 'Asha paid', 17), fade(s, 7.6, 268, 262, 'Ravi holds it', 17)),
        s > 8 && tag(s, 8, 180, 322, 'Who gets it?', 20),
      );
    },
  ],
  [
    '',
    10,
    'Before charging, extend the hold so the bank has time. If money still comes late, check the seat again. Taken? Refund at once.',
    (s) => {
      const c = { at: (m: number) => mix(40, 320, m / 12) };
      const more = grow(s, 1.6, 2.8);
      const [x, y] = follow(
        s,
        [4.4, 5.2, 6, 6.8],
        [
          [180, 168],
          [180, 226],
          [180, 226],
          [272, 292],
        ],
      );
      return J(
        bar(40, 36, c.at(8) - 40, 36, 'mint'),
        bar(c.at(8) - 8, 36, (c.at(12) - c.at(8) + 8) * more, 36, 'butter'),
        txt(c.at(3.6), 60, 'Asha’s hold', 16),
        more > 0.95 && txt(c.at(10), 60, 'to 10:12', 15),
        s > 0.6 && J(dot(c.at(7), 54, 8, '#a83a74'), txt(c.at(7), 98, 'Pay', 15, ALERT)),
        during(
          s,
          3.2,
          99,
          J(
            wire([180, 190], [180, 212], s > 5.2),
            wire([140, 254], [104, 284]),
            wire([220, 254], [256, 284], s > 6.8),
            node(180, 164, 'Money comes late', { c: 'peach', w: 180, h: 48, z: 17 }),
            node(180, 234, 'Still free, or Asha’s?', { c: 'card', w: 186, h: 42, z: 16 }),
            node(92, 308, 'Yes: Asha’s', { c: 'mint', w: 136, h: 46, z: 16 }),
            node(268, 308, 'No: refund', { c: s > 6.8 ? 'hot' : 'lav', w: 136, h: 46, z: 16 }),
          ),
        ),
        s > 4.4 && s < 7 && dot(x, y - 2, 8),
        fade(s, 7.6, 180, 350, 'The seat decides, not the payment', 15.5),
      );
    },
    'saga',
  ],
  [
    'A million at 10:00',
    9.5,
    'A million people refreshing every 5 seconds is 200,000 requests a second. The site goes down, and nobody can buy.',
    (s) => {
      const bad = s > 3.2;
      return J(
        range(90).map((i) => {
          const [a, b, c] = [1, 2, 3].map((n) => Math.abs(Math.sin(i * 12.9898 * n + n) * 43758.5453) % 1);
          const x0 = 16 + a * 328;
          const t = ((s + b * 1.6) % 1.6) / 1.6;
          const load = clamp((s - (i % 30) * 0.1) / 0.5);
          const stopped = bad && t > 0.7;
          const x = stopped ? 60 + c * 240 : mix(x0, 180 + (c - 0.5) * 60, t);
          const y = stopped ? 120 + a * 64 : mix(16, 200, t);
          return `<g opacity="${load}">${dot(x, y, 5, i % 3 ? '#9d82e0' : '#ec7fae')}</g>`;
        }),
        store(180, 200, s, { mood: bad ? 'stress' : 'ok', label: '' }),
        txt(180, 290, `${Math.round(200 * clamp((s - 0.3) / 3)) * 1000 >= 1000 ? `${Math.round(200 * clamp((s - 0.3) / 3))},000` : '0'} a second`, 19),
        s > 4.4 && tag(s, 4.4, 180, 328, 'Nobody can buy', 20),
      );
    },
  ],
  [
    'The waiting room',
    11.5,
    'So let people in slowly. Say 5,000 are inside, and each needs 5 minutes: then 1,000 enter every minute. Even if all buy, it takes 25 minutes.',
    (s) => {
      const step = Math.max(0, s - 0.8);
      return J(
        txt(92, 32, 'In line', 17),
        txt(286, 32, 'Inside: 5,000', 16),
        bar(14, 46, 158, 168, 'lav', 0.5),
        bar(226, 46, 120, 168, 'mint', 0.6),
        shape('M200 50V112M200 148V210', 'none', { line: 'line', w: 7 }),
        // People in line, each moving up as the front one goes in.
        range(64).map((i) => {
          const at = i - step * 2;
          const spot = (n: number): [number, number] => [158 - (Math.floor(n / 8) % 2 ? 7 - (n % 8) : n % 8) * 18.6, 70 + Math.floor(n / 8) * 28];
          if (at >= 0) {
            const lo = Math.floor(at);
            const [a, b] = [spot(lo), spot(lo + 1)];
            return lo < 39 && dot(mix(a[0], b[0], at - lo), mix(a[1], b[1], at - lo), 7, '#9d82e0');
          }
          const k = clamp(-at / 2);
          const end: [number, number] = [244 + (i % 5) * 21, 72 + (Math.floor(i / 5) % 5) * 30];
          const out = -at > 12;
          return !out && dot(mix(158, end[0], k), k < 0.5 ? mix(70, 130, k * 2) : mix(130, end[1], k * 2 - 1), 7, '#ec7fae');
        }),
        txt(200, 236, '1,000 a minute', 16),
        fade(s, 3, 180, 272, '5,000 inside ÷ 5 minutes each', 16),
        fade(s, 5, 180, 300, '25,000 buyers ÷ 1,000 = 25 minutes', 16),
        fade(s, 7.4, 180, 336, 'A signed pass stops anyone skipping the line', 15, ALERT),
      );
    },
    'rate',
  ],
  [
    'Recap',
    10,
    'In an interview, draw the life of one seat: free, held, sold. Then say what moves it, and what happens if that step fails.',
    recap([
      ['One seat', 'free, held, then sold'],
      ['Two buyers', 'check and write together'],
      ['No payment', 'hold ends after 8 minutes'],
      ['Late money', 'check the seat, or refund'],
      ['Seat map', 'cached, may be a bit old'],
      ['Big sale', 'let in 1,000 a minute'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Ticket booking',
    summary: 'One seat, thousands of buyers',
    scenes: SCENES,
    more: [
      ['#isolation', 'Isolation and locks'],
      ['#payments', 'Payment system'],
    ],
  },
  words: {
    'tickets-hold': [
      'Hold',
      'A promise that a seat is yours for a short time, saved as a name and an end time. It is not a database lock, which should last only milliseconds.',
    ],
  },
  questions: [
    [
      'How do you stop two people from buying the same seat?',
      [
        'Let one place decide: the row for that seat in the database.',
        'Use one update that changes it only if it is free, then look at how many rows changed.',
        'A lock with SELECT ... FOR UPDATE also works, but keep it very short.',
        'A unique rule on show and seat in the tickets table is a good second wall.',
        'Do not trust the seat map, because it may be old.',
      ],
    ],
    [
      'Why not keep a database lock open while the person pays?',
      [
        'Paying takes minutes, and an open transaction uses up a connection all that time.',
        'If the server restarts, the lock is gone.',
        'Save a hold with an end time instead. It survives a restart and ends by itself.',
        'Some designs keep holds in Redis, which can expire them. The database must still make the final check when the seat is sold.',
      ],
    ],
    [
      'Someone wants three seats together. What changes?',
      [
        'Hold all three in one transaction, or none of them.',
        'Always lock seats in the same order, so two buyers cannot wait for each other.',
        'If one seat is gone, cancel the rest and show the map again.',
      ],
    ],
    [
      'How do you make the waiting room fair?',
      [
        'People who come before 10:00 get a random place, so a faster connection does not win.',
        'Later arrivals join at the end.',
        'The pass is signed, belongs to one account and expires.',
        'Limit seats and tries for each account to slow down bots.',
        'Show the real place in line, so people stop refreshing.',
      ],
    ],
  ],
};
