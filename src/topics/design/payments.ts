import { term } from '../../content/terms';
import { card, mix, recap, show, tag, txt, type Scene } from '../../draw';
import {
  ALERT,
  asks,
  bar,
  dot,
  fade,
  grow,
  head,
  J,
  left,
  node,
  path,
  pathTime,
  sums,
  trip,
  whole,
  wire,
  type Link,
  type Parts,
  type Step,
} from '../../stories/kit';
import { during, follow, move, person, shape } from '../../stories/shapes';
import type { Page } from '..';

const coin = (x: number, y: number, r = 17, o = 1) =>
  `<g opacity="${o}"><circle cx="${x}" cy="${y}" r="${r}" fill="#ffd873" stroke="#c99a2e" stroke-width="2"/>${txt(x, y + r * 0.36, '₹', r)}</g>`;
const cross = (x: number, y: number, r = 10) =>
  shape(`M${x - r} ${y - r}L${x + r} ${y + r}M${x + r} ${y - r}L${x - r} ${y + r}`, 'none', { line: '#a83a74', w: 4 });
const tick = (x: number, y: number) => shape(`M${x - 8} ${y}l6 7l11 -14`, 'none', { line: '#3d9d74', w: 4 });

const PARTS: Parts = {
  app: [54, 34, 'Asha’s app', 'mint', 92],
  pay: [180, 34, 'Payments', 'peach', 92],
  prov: [306, 34, 'Provider', 'hot', 86],
  db: [122, 112, 'Payment database', 'butter', 136],
  hook: [286, 112, 'Webhook receiver', 'sky', 130],
  queue: [302, 192, 'Queue', 'lav', 80],
  work: [176, 192, 'Result worker', 'sky', 116],
  order: [52, 192, 'Orders', 'mint', 80],
  ledger: [206, 256, 'Ledger', 'butter', 84],
  recon: [64, 300, 'Reconciler', 'lav', 100],
  file: [292, 300, 'Provider’s list', 'hot', 116],
};
const LINKS: Link[] = [
  ['app', 'pay'],
  ['pay', 'db'],
  ['pay', 'prov'],
  ['prov', 'hook'],
  ['hook', 'queue'],
  ['queue', 'work'],
  ['work', 'db'],
  ['work', 'ledger'],
  ['work', 'order'],
  ['recon', 'file'],
  ['recon', 'ledger'],
];
const PAY: Step[] = [
  ['app', 'pay', 'Pay ₹500 for order 81, key a91f'],
  ['pay', 'db', 'Write it down first: created'],
  ['pay', 'prov', 'Charge it, with the same key'],
];
const RESULT: Step[] = [
  ['prov', 'hook', 'Message: ₹500 was paid'],
  ['hook', 'queue', 'Check the signature, keep it, say OK'],
  ['queue', 'work', 'Seen this message before? Skip it'],
  ['work', 'db', 'Change the state: succeeded'],
  ['work', 'ledger', 'Same transaction: fill in the ledger'],
  ['work', 'order', 'Order 81 can be sent'],
];
const CHECK: Step[] = [
  ['recon', 'file', 'Get the provider’s list for yesterday'],
  ['recon', 'ledger', 'Compare it with ours, line by line'],
];

/** App on the left, our service in the middle, provider on the right. */
const trio = (y: number) =>
  J(
    wire([96, y], [132, y]),
    wire([228, y], [264, y]),
    node(54, y, 'App', { c: 'mint', w: 84, h: 52, z: 16 }),
    node(180, y, 'Payments', { c: 'peach', w: 96, h: 52, z: 16 }),
    node(306, y, 'Provider', { c: 'hot', w: 84, h: 52, z: 16 }),
  );
/** A dot that visits points, a second for each. Gone before and after. */
const runner = (s: number, a: number, points: [number, number][], color = '#ec7fae', step = 0.9) => {
  const stops = points.map((_, i) => a + i * step);
  if (s < a || s > stops[stops.length - 1]) return '';
  const [x, y] = follow(s, stops, points);
  return `<g class="move">${dot(x, y, 9, color)}</g>`;
};

const SCENES: Scene[] = [
  [
    'What we are building',
    9,
    `Asha pays ₹500 for order 81. A ${term('payments-provider', 'payment provider')} moves the money. We make sure it happens exactly once.`,
    (s) => {
      const [x, y] = follow(
        s,
        [0.5, 1.9, 2.6, 4],
        [
          [66, 130],
          [180, 92],
          [180, 92],
          [294, 124],
        ],
      );
      return J(
        shape('M66 150L180 92L294 150', 'none', { line: 'line', w: 2 }),
        `<g class="move">${coin(x, y, 18)}</g>`,
        node(180, 92, 'Provider', { c: 'hot', w: 116, h: 60, z: 17 }),
        person(66, 140, 'Asha', 'mint', 1),
        node(294, 180, 'The shop', { c: 'peach', w: 104, h: 76, z: 17 }),
        s > 4.6 && node(180, 292, 'Order 81', { c: 'card', w: 190, h: 62, z: 18, sub: '₹500, paid once', o: show(s, 4.6) }),
      );
    },
  ],
  [
    'Ask before you draw',
    8.5,
    `Settle the ${term('requirements', 'requirements')}. Let the provider’s own form take the card number, so it never touches our servers.`,
    (s) =>
      asks(s, [
        ['Who sees the card?', 'Provider only'],
        ['Charge twice?', 'Never'],
        ['Refunds?', 'Yes'],
        ['Wait for the bank?', 'Minutes'],
      ]),
  ],
  [
    'The numbers',
    9.5,
    'Traffic is small, even in a sale. Being right is the hard part. Say we lose 1 answer in 1,000. Then 5,000 payments a day are unclear.',
    (s) =>
      sums(s, [
        ['Payments each day', '5 million'],
        ['Payments a second', '58'],
        ['In a sale, ten times', '580'],
        ['Lost answers each day', '5,000'],
      ]),
  ],
  [
    'The design',
    pathTime(PAY),
    'First, asking for the money. We write the payment down before calling the provider. After a crash, we still know what we started.',
    path(PARTS, LINKS, PAY),
  ],
  [
    '',
    pathTime(RESULT),
    `Next, the result. The provider calls us with a ${term('payments-webhook', 'webhook')}. This path, not Asha’s screen, decides if the order is paid.`,
    path(PARTS, LINKS, RESULT),
  ],
  [
    '',
    pathTime(CHECK) + 0.6,
    `Last, a check every night. We compare our records with the provider’s, to find what we missed. This is ${term('payments-reconcile', 'reconciliation')}.`,
    path(PARTS, LINKS, CHECK),
  ],
  ['', 4, 'Here is all of it: asking, hearing back, and checking. Each one covers for the others.', whole(PARTS, LINKS, 4)],
  [
    'Charged twice',
    10,
    'The money moves, but the answer gets lost. Asha sees an error and taps Pay again. Now ₹1,000 is gone.',
    (s) =>
      J(
        trio(70),
        runner(s, 0.5, [[96, 70], [180, 70], [264, 70]]), // prettier-ignore
        runner(s, 2.5, [[264, 70], [228, 70]], '#9d82e0'), // prettier-ignore
        s > 3.3 && s < 5 && cross(246, 70),
        runner(s, 5, [[96, 70], [180, 70], [264, 70]]), // prettier-ignore
        during(s, 3.5, 5, txt(54, 122, 'Error?', 17, ALERT)),
        during(s, 5, 99, txt(54, 122, 'Pay again', 17, ALERT)),
        bar(50, 156, 260, 120, 'card'),
        txt(180, 184, 'Taken from Asha’s bank', 16),
        s > 2.3 && J(coin(...move(s, 2.3, 2.9, [306, 126], [90, 228]), 17), fade(s, 2.9, 180, 234, '₹500', 18)),
        s > 6.8 && J(coin(...move(s, 6.8, 7.4, [306, 126], [124, 228]), 17)),
        during(s, 7.4, 99, txt(252, 234, '+ ₹500', 18, ALERT)),
        s > 7.6 && tag(s, 7.6, 180, 314, '₹1,000 for one order', 20),
      ),
  ],
  [
    '',
    10.5,
    `So give each payment its own number, made once: an ${term('idem', 'idempotency key')}. The same key again means: do not charge, just repeat the answer.`,
    (s) =>
      J(
        trio(70),
        runner(s, 0.5, [[96, 70], [180, 70], [264, 70]]), // prettier-ignore
        runner(s, 2.5, [[264, 70], [228, 70]], '#9d82e0'), // prettier-ignore
        s > 3.3 && s < 4.6 && cross(114, 70),
        runner(s, 4.8, [[96, 70], [180, 70]]), // prettier-ignore
        runner(s, 7, [[180, 70], [96, 70]], '#5cc996'), // prettier-ignore
        txt(54, 122, 'key a91f', 16),
        left(40, 168, 'Known keys', 16),
        s > 0.9 && card(36, 180, 288, [`a91f   order 81   ₹500   ${s > 3.3 ? 'paid' : '...'}`], show(s, 0.9), s > 5.7 && s < 7 ? 'hot' : 'mint'),
        s > 5.7 && J(shape('M180 98V172', 'none', { line: '#d9578f' }), head([180, 98], [180, 176])),
        during(s, 5.9, 99, txt(180, 244, 'Found it. Already paid.', 17)),
        s > 7.9 && tag(s, 7.9, 180, 298, 'Charged once', 22),
      ),
    'idem',
  ],
  [
    'States, not true or false',
    10,
    `A payment is a ${term('fsm', 'state machine')}. Messages can arrive late or out of order, so a move that is not on the map is refused.`,
    (s) => {
      const [x, y] = follow(
        s,
        [0.6, 1.5, 2.6, 3.5],
        [
          [90, 46],
          [90, 142],
          [90, 142],
          [90, 238],
        ],
      );
      const on = (a: number) => s > a;
      const bounce = follow(
        s,
        [5.2, 6.1, 6.5, 7.1],
        [
          [268, 200],
          [178, 238],
          [178, 238],
          [246, 246],
        ],
      );
      return J(
        wire([90, 70], [90, 117], on(1.5)),
        wire([90, 166], [90, 213], on(3.5)),
        wire([160, 142], [206, 142]),
        wire([90, 262], [90, 295]),
        head([160, 142], [208, 142], '#8d76c4'),
        head([90, 262], [90, 297], '#8d76c4'),
        node(90, 46, 'Created', { c: on(0.3) ? 'mint' : 'card', w: 140, z: 17 }),
        node(90, 142, 'Processing', { c: on(1.5) ? 'mint' : 'card', w: 140, z: 17 }),
        node(90, 238, 'Succeeded', { c: on(3.5) ? 'mint' : 'card', w: 140, z: 17 }),
        node(90, 322, 'Refunded', { c: 'card', w: 140, z: 17 }),
        node(274, 142, 'Failed', { c: 'card', w: 132, z: 17 }),
        s > 0.6 && s < 3.9 && dot(x + 56, y, 7),
        s > 4.4 && J(during(s, 4.4, 99, txt(268, 188, 'Late message: “failed”', 14, ALERT)), dot(bounce[0], bounce[1] + (s < 5.2 ? 14 : 0), 9, '#a83a74')),
        s > 6.6 && tag(s, 6.6, 268, 296, 'Refused', 20),
        fade(s, 7.4, 268, 340, 'but written down', 15),
      );
    },
  ],
  [
    'No answer at all',
    10.5,
    'After 10 seconds, still no answer. Three different things may have happened, and from our side they look the same.',
    (s) =>
      J(
        txt(70, 34, 'We see', 16),
        txt(284, 34, 'What happened', 16),
        ['Request lost', 'Bank is slow', 'Answer lost'].map((t, i) => {
          const y = 90 + i * 92;
          const a = 0.5 + i * 1.9;
          return J(
            wire([112, y], [224, y]),
            node(70, y, s > a + 1.6 ? 'Silence' : 'Waiting', { c: s > a + 1.6 ? 'peach' : 'card', w: 84, h: 54, z: 16 }),
            i === 0 && J(runner(s, a, [[112, y], [168, y]]), s > a + 0.9 && cross(168, y)), // prettier-ignore
            i === 1 && runner(s, a, [[112, y], [224, y]]), // prettier-ignore
            i === 2 && J(runner(s, a, [[112, y], [224, y], [168, y]], '#ec7fae', 0.8), s > a + 1.6 && cross(168, y)), // prettier-ignore
            node(284, y, t, { c: ['lav', 'butter', 'mint'][i], w: 124, h: 54, z: 15, sub: s > a + 1.2 ? ['not charged', 'charged soon', 'charged'][i] : '' }),
          );
        }),
        s > 7 && tag(s, 7, 180, 334, 'A timeout is not a “no”', 19),
      ),
  ],
  [
    '',
    10.5,
    `So do not mark it as failed, or Asha will pay again. Keep it as processing, and ask the provider about key a91f until it knows.`,
    (s) => {
      const asksAt = [1, 3, 5.6];
      return J(
        node(66, 60, 'Payments', { c: 'peach', w: 104, h: 54, z: 16 }),
        node(294, 60, 'Provider', { c: 'hot', w: 100, h: 54, z: 16 }),
        wire([118, 60], [244, 60]),
        asksAt.map((a, i) =>
          J(
            trip(s, a, [[118, 60], [244, 60]], 'a91f?', 1, 0.8), // prettier-ignore
            trip(s, a + 0.9, [[244, 60], [118, 60]], i === 2 ? 'paid' : 'not yet', 0, 0.8), // prettier-ignore
          ),
        ),
        shape('M40 176H320', 'none', { line: 'line', w: 3 }),
        ['10 s', '30 s', '2 min'].map((t, i) => {
          const x = [70, 140, 280][i];
          const seen = s > asksAt[i];
          return J(dot(x, 176, 11, seen ? (i === 2 && s > 7.3 ? '#5cc996' : '#ec7fae') : '#cbb9f3'), txt(x, 208, t, 16));
        }),
        txt(180, 146, 'Ask again, with longer waits', 15),
        node(180, 268, s > 7.4 ? 'Succeeded' : 'Processing', {
          c: s > 7.4 ? 'mint' : 'butter',
          w: 230,
          h: 64,
          z: 20,
          sub: s > 7.4 ? 'Asha paid once' : 'Asha sees “We are checking”',
        }),
        fade(s, 8, 180, 332, 'No guessing, no second charge', 16),
      );
    },
    'idem',
  ],
  [
    'Trust, but check',
    10.5,
    'Anyone can call our webhook address, and real messages may come twice. Check the signature first, then the message id.',
    (s) => {
      const rows: [string, string, string, number][] = [
        ['msg 31', 'signed', 'mint', 308],
        ['msg 31', 'signed', 'lav', 200],
        ['msg 77', 'forged', 'alarm', 98],
      ];
      return J(
        txt(150, 34, 'Signature', 16),
        txt(250, 34, 'Message id', 16),
        bar(144, 48, 12, 260, 'sky'),
        bar(244, 48, 12, 260, 'butter'),
        rows.map(([id, sign, c, stop], i) => {
          const y = 88 + i * 90;
          const a = 0.5 + i * 2.5;
          const done = s > a + 1.9;
          return J(
            s > a - 0.3 && node(mix(52, stop, grow(s, a, a + 1.9)), y, id, { c, w: 78, h: 46, z: 15, sub: sign }),
            done && (i === 0 ? tick(308, y + 42) : cross(i === 1 ? 250 : 150, y, 9)),
            i > 0 && during(s, a + 1.9, 99, txt(i === 1 ? 308 : 200, y + 6, i === 1 ? 'Seen, skip' : 'Refused', 15, ALERT)),
          );
        }),
        fade(s, 8, 180, 340, 'Then answer OK fast, and work later', 16),
      );
    },
  ],
  [
    'Where the money is',
    10,
    `The ${term('payments-ledger', 'ledger')} records each movement on two sides, and both must be equal. If they are not, something is wrong.`,
    (s) => {
      const a = grow(s, 0.6, 1.4);
      const b = grow(s, 2.6, 3.4);
      const c = grow(s, 4.2, 5);
      // The beam leans towards the heavier side, and settles when both match.
      const tilt = 20 * (a - b * 0.9 - c * 0.1);
      const Lx = 92,
        Rx = 268;
      const block = (x: number, y: number, h: number, col: string, t: string, k: number) =>
        k > 0 && J(bar(x - 42, y - h - (1 - k) * 60, 84, h, col, k), k > 0.9 && txt(x, y - h / 2 + 6, t, 17));
      return J(
        shape('M180 76V262M152 264H208', 'none', { line: 'line', w: 5 }),
        shape(`M${Lx} ${76 + tilt}L${Rx} ${76 - tilt}`, 'none', { line: 'line', w: 5 }),
        dot(180, 76, 8, '#8d76c4'),
        shape(`M${Lx} ${76 + tilt}L${Lx - 50} ${204 + tilt}H${Lx + 50}Z`, 'none', { line: 'line', w: 1.6 }),
        shape(`M${Rx} ${76 - tilt}L${Rx - 50} ${204 - tilt}H${Rx + 50}Z`, 'none', { line: 'line', w: 1.6 }),
        bar(Lx - 54, 202 + tilt, 108, 9, 'lav'),
        bar(Rx - 54, 202 - tilt, 108, 9, 'lav'),
        block(Lx, 202 + tilt, 64, 'mint', '₹500', a),
        block(Rx, 202 - tilt, 44, 'peach', '₹490', b),
        block(Rx, 158 - tilt, 22, 'hot', '₹10', c),
        txt(Lx, 40, 'Came in', 17),
        txt(Rx, 40, 'Belongs to', 17),
        fade(s, 1.4, Lx, 250, 'from Asha', 15),
        fade(s, 3.4, Rx, 250, '₹490 the shop', 15),
        fade(s, 5, Rx, 274, '₹10 our fee', 15),
        s > 5.8 && tag(s, 5.8, 180, 308, '500 = 490 + 10', 20),
        fade(s, 7.4, 180, 344, 'Never edit a line. A refund adds new ones.', 15),
      );
    },
  ],
  [
    'The nightly check',
    10.5,
    'Some messages never arrive. At night, match both lists. Here the provider took ₹300 for order 84, and we never heard.',
    (s) => {
      const at = Math.min(4, Math.floor((s - 0.6) / 1.2));
      const rows: [string, string, string][] = [
        ['81', '₹500', '₹500'],
        ['82', '₹120', '₹120'],
        ['83', '₹950', '₹950'],
        ['84', 'waiting', '₹300'],
      ];
      return J(
        txt(86, 34, 'Our records', 17),
        txt(274, 34, 'Provider', 17),
        rows.map(([id, ours, theirs], i) => {
          const y = 76 + i * 56;
          const seen = at > i || (at === i && s > 1.4 + i * 1.2);
          const bad = i === 3 && seen;
          const fixed = bad && s > 7.6;
          const c = !seen ? 'card' : fixed ? 'mint' : bad ? 'alarm' : 'mint';
          return J(
            bar(16, y - 22, 140, 44, c),
            left(30, y + 6, id, 17),
            `<text x="144" y="${y + 6}" text-anchor="end" style="font-size:16px;font-weight:500">${fixed ? '₹300' : ours}</text>`,
            bar(204, y - 22, 140, 44, c),
            left(218, y + 6, id, 17),
            `<text x="332" y="${y + 6}" text-anchor="end" style="font-size:16px;font-weight:500">${theirs}</text>`,
            seen && (bad && !fixed ? cross(180, y, 8) : tick(178, y)),
          );
        }),
        during(s, 5.4, 7.4, txt(180, 300, 'Not the same', 19, ALERT)),
        s > 7.6 && tag(s, 7.6, 180, 296, 'Found and fixed', 20),
        fade(s, 8, 180, 340, 'Strange ones go to a person', 16),
      );
    },
  ],
  [
    'Recap',
    10,
    'In an interview, keep asking aloud: “What if it crashes right here?” That question leads to every part of this design.',
    recap([
      ['Same tap twice', 'one key, one charge'],
      ['Before calling', 'write the payment down'],
      ['Timeout', 'not a “no”, so ask again'],
      ['Webhook', 'check signature and id'],
      ['Ledger', 'both sides equal, add only'],
      ['Every night', 'compare both lists'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Payment system',
    summary: 'Charge once, and never lose track of money',
    scenes: SCENES,
    more: [
      ['#idem', 'Idempotency and retries'],
      ['#saga', 'Distributed transactions'],
    ],
  },
  words: {
    'payments-provider': [
      'Payment provider',
      'A company that connects to banks, cards and UPI for you, such as Razorpay or Stripe. It handles card numbers, which come with strict security rules (PCI DSS).',
    ],
    'payments-webhook': [
      'Webhook',
      'An HTTP request that another company sends to your server when something happens. Providers repeat it if you do not answer, so it can come more than once.',
    ],
    'payments-ledger': [
      'Double-entry ledger',
      'Every movement is written as at least two lines, one for each side, with the same total. Lines are only added, never changed.',
    ],
    'payments-reconcile': [
      'Reconciliation',
      'Comparing two records of the same money, line by line, and explaining every difference. Here: our ledger and the provider’s report.',
    ],
  },
  questions: [
    [
      'The provider does not answer in time. What do you do?',
      [
        'Keep the payment as processing. A timeout says nothing about the result.',
        'Ask for its status, or repeat the call with the same idempotency key.',
        'Never retry with a new key, because that may charge twice.',
        'A background job finds payments stuck in processing and asks again. The webhook or the nightly check settles the rest.',
        'Tell the customer that you are checking, not that it failed.',
      ],
    ],
    [
      'How do you make the charge endpoint idempotent?',
      [
        'The app creates one key for each payment and sends it with every try.',
        'Save the key under a unique rule before calling the provider, so two tries at once cannot both start.',
        'If the key is known, return the saved answer, or “still processing” if the first try has not finished.',
        'If the key comes with a different amount, refuse it.',
        'Send a key to the provider too.',
      ],
    ],
    [
      'Why keep a ledger, and not just a balance column?',
      [
        'A balance says how much, but not why.',
        'With lines you can rebuild the balance at any moment and audit it.',
        'Two equal sides reveal mistakes at once.',
        'Corrections are new lines, so history is never rewritten.',
      ],
    ],
    [
      'Could you wrap the charge and the order in one database transaction?',
      [
        'No. The provider is another company, outside your database.',
        'Save your own state first, then call, then save the result.',
        'If the order cannot be sent later, refund. That is a saga.',
        'Keep the payment state and the ledger lines in one local transaction.',
        'Save the webhook’s message id in it too. Saved earlier, a crash could make you skip a payment you never recorded.',
      ],
    ],
  ],
};
