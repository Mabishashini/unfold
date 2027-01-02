import { term } from '../../content/terms';
import { mix, recap, tag, txt, type Point, type Scene } from '../../draw';
import { dot, fade, grow, J, node, range, wire } from '../../stories/kit';
import { arc, during, shape } from '../../stories/shapes';
import type { Page } from '..';

const LINE = '#8d76c4';
const PINK = '#d9578f';
const APP_A: Point = [60, 76];
const APP_B: Point = [300, 76];
const NPCI: Point = [180, 168];
const BANK_A: Point = [60, 262];
const BANK_B: Point = [300, 262];
const phone = ([x, y]: Point, label: string, c: string, inside = '', o = 1) =>
  `<g class="box" opacity="${o}">${J(
    `<rect x="${x - 27}" y="${y - 46}" width="54" height="92" rx="12" fill="var(--${c})"/><rect x="${x - 21}" y="${y - 36}" width="42" height="68" rx="5" fill="var(--card)"/>`,
    shape(`M${x - 6} ${y + 39}h12`, 'none', { line: LINE, w: 2.5 }),
    inside,
    txt(x, y + 66, label, 15),
  )}</g>`;
const bank = ([x, y]: Point, label: string, amount = '', o = 1, hot = false) =>
  `<g class="box" opacity="${o}">${J(
    shape(`M${x - 44} ${y - 18}L${x} ${y - 44}L${x + 44} ${y - 18}Z`, 'butter'),
    range(4).map((i) => shape(`M${x - 35 + i * 20} ${y - 14}h9v28h-9z`, 'butter')),
    shape(`M${x - 44} ${y + 17}h88v9h-88z`, 'butter'),
    txt(x, y + 46, label, 15),
    amount && `<rect x="${x - 40}" y="${y + 54}" width="80" height="27" rx="13" fill="var(--${hot ? 'hot' : 'card'})"/>${txt(x, y + 73, amount, 15)}`,
  )}</g>`;
const tick = ([x, y]: Point, s: number, a: number) =>
  s > a && J(dot(x, y - 4, 15 * grow(s, a, a + 0.4), '#7fc7a6'), s > a + 0.3 && shape(`M${x - 7} ${y - 4}l5 6l9 -11`, 'none', { line: '#fff', w: 3.5 }));
const hub = node(...NPCI, 'NPCI', { c: 'lav', w: 84, h: 56, z: 18 });
/** Which parts are bright in a step. The others stay pale. */
const stage = (on: string, { a = '₹5,000', b = '₹1,000', hotA = false, hotB = false, inA = '', inB = '' } = {}) => {
  const o = (id: string) => (on.includes(id) ? 1 : 0.35);
  const line = (p: Point, q: Point, id: string) => `<g opacity="${o(id)}">${wire(p, q)}</g>`;
  return J(
    line([88, 98], [140, 146], '1'),
    line([272, 98], [220, 146], '2'),
    line([94, 232], [142, 190], '3'),
    line([266, 232], [218, 190], '4'),
    phone(APP_A, 'Asha’s app', 'hot', inA, o('1')),
    phone(APP_B, 'Ravi’s app', 'mint', inB, o('2')),
    hub,
    bank(BANK_A, 'Asha’s bank', a, o('3'), hotA),
    bank(BANK_B, 'Ravi’s bank', b, o('4'), hotB),
  );
};
/** A dot with a word that moves along a line, for short lines where a label would not fit. */
const hop = (s: number, a: number, p: Point, q: Point, color = PINK) => {
  const k = grow(s, a, a + 1);
  return k > 0 && k < 1 && dot(mix(p[0], q[0], k), mix(p[1], q[1], k), 9, color);
};

const SCENES: Scene[] = [
  [
    'Who is involved',
    11,
    `Asha sends Ravi ₹200. The apps hold no money: it sits in two banks. ${term('upi-npci', 'NPCI')} runs the system in the middle that connects them.`,
    (s) =>
      J(
        s > 3.4 &&
          during(s, 3.4, 99, J(wire([88, 98], [140, 146]), wire([272, 98], [220, 146]), wire([94, 232], [142, 190]), wire([266, 232], [218, 190]), hub)),
        phone(APP_A, 'Asha’s app', 'hot', '', grow(s, 0.1, 0.6)),
        phone(APP_B, 'Ravi’s app', 'mint', '', grow(s, 0.7, 1.2)),
        during(s, 1.6, 99, bank(BANK_A, 'Asha’s bank', '₹5,000')),
        during(s, 2.3, 99, bank(BANK_B, 'Ravi’s bank', '₹1,000')),
        s > 5 &&
          [0, 1, 2, 3].map((i) =>
            hop(
              s,
              5 + i * 0.8,
              [NPCI[0] + [-40, 40, -38, 38][i], NPCI[1] + [-22, -22, 22, 22][i]],
              [
                [88, 98],
                [272, 98],
                [94, 232],
                [266, 232],
              ][i] as Point,
              LINE,
            ),
          ),
        fade(s, 8.4, 180, 250, 'Money moves only', 15),
        fade(s, 8.4, 180, 270, 'between banks', 15),
      ),
  ],
  [
    'Find the account',
    8.5,
    `Asha types ravi@bank, a ${term('upi-id', 'UPI ID')}. NPCI asks the service behind Ravi’s app which account it points to. Asha never sees the account number.`,
    (s) =>
      J(
        stage('12', { inA: txt(60, 74, '₹200', 15) + during(s, 0.2, 99, txt(60, 92, 'to Ravi', 12.5)) }),
        hop(s, 0.8, [88, 98], [140, 146]),
        during(s, 1.9, 4.6, txt(180, 242, 'Who is ravi@bank?', 16)),
        hop(s, 2.4, [220, 146], [272, 98]),
        hop(s, 4.8, [272, 98], [220, 146], '#7fc7a6'),
        during(s, 5.8, 99, J(node(180, 238, 'Ravi’s bank', { c: 'mint', w: 116, h: 36, z: 16 }), txt(180, 278, 'account found', 15))),
      ),
  ],
  [
    'Asha’s bank pays out',
    10.5,
    `Asha types the ${term('upi-pin', 'UPI PIN')}. It is locked on the phone, so the app cannot read it. Only the bank checks it, then takes ₹200 from the account.`,
    (s) => {
      const done = s > 6.6;
      const pad = J(
        range(4).map((i) => s > 0.5 + i * 0.4 && dot(46 + i * 9.4, 76, 3.8, PINK)),
        s > 2.3 && J(shape('M53 64V58a7 7 0 0 1 14 0V64', 'none', { line: LINE, w: 3 }), shape('M50 64h20v4h-20z', '#8d76c4')),
      );
      return J(
        stage('13', { a: done ? '₹4,800' : '₹5,000', hotA: done, inA: pad }),
        hop(s, 2.8, [88, 98], [140, 146]),
        hop(s, 3.9, [142, 190], [94, 232]),
        during(s, 2.8, 4.8, txt(180, 232, 'locked PIN', 16)),
        during(s, 5.2, 7.4, txt(180, 232, 'PIN is right', 16)),
        hop(s, 7.2, [94, 232], [142, 190], '#7fc7a6'),
        during(s, 8, 99, node(180, 232, '₹200 taken', { c: 'hot', w: 122, h: 38, z: 16 })),
      );
    },
    'public-key',
  ],
  [
    'Ravi’s bank adds it',
    9,
    'Only then does NPCI tell Ravi’s bank to add ₹200. When that bank says yes, both apps show success. All this usually takes seconds.',
    (s) => {
      const done = s > 2.2;
      return J(
        stage(s > 4.6 ? '1234' : '4', {
          a: '₹4,800',
          b: done ? '₹1,200' : '₹1,000',
          hotB: done && s < 5,
          inA: J(tick(APP_A, s, 5.6)),
          inB: J(tick(APP_B, s, 5.6)),
        }),
        hop(s, 0.5, [218, 190], [266, 232]),
        during(s, 0.5, 2, txt(180, 232, 'add ₹200', 16)),
        during(s, 2.4, 4.4, txt(180, 232, 'added', 16)),
        hop(s, 3.2, [266, 232], [218, 190], '#7fc7a6'),
        hop(s, 4.6, [140, 146], [88, 98], '#7fc7a6'),
        hop(s, 4.6, [220, 146], [272, 98], '#7fc7a6'),
        s > 6.4 && tag(s, 6.4, 180, 244, 'Done', 20),
      );
    },
  ],
  [
    'The banks settle later',
    11,
    `The accounts change at once, but the banks pay each other later, in batches. They add up all payments and move only the difference. This is ${term('upi-settle', 'settlement')}.`,
    (s) => {
      const flows = [
        [200, 1],
        [500, 1],
        [400, -1],
        [300, 1],
        [300, -1],
      ];
      const net = s > 6.4;
      return J(
        bank([62, 104], 'Asha’s bank'),
        bank([298, 104], 'Ravi’s bank'),
        flows.map(([v, way], i) => {
          const t = 0.4 + i * 0.8;
          const y = 42 + i * 32;
          const k = grow(s, t, t + 0.8);
          return (
            k > 0 &&
            `<g opacity="${net ? 0.3 : 1}">${J(way > 0 ? arc([116, y], [244, y], 0, { k, color: PINK }) : arc([244, y], [116, y], 0, { k, color: LINE }), k > 0.9 && txt(180, y - 6, `₹${v}`, 14))}</g>`
          );
        }),
        during(s, 4.8, 99, J(txt(40, 226, 'to Ravi’s bank', 16, 'text-anchor:start'), txt(320, 226, '₹1,000', 18, 'text-anchor:end'))),
        during(s, 5.6, 99, J(txt(40, 254, 'to Asha’s bank', 16, 'text-anchor:start'), txt(320, 254, '₹700', 18, 'text-anchor:end'))),
        s > 6.4 && shape('M40 268H320', 'none', { line: LINE, w: 2 }),
        during(s, 6.4, 99, J(txt(40, 292, 'really moved', 16, 'text-anchor:start'), txt(320, 292, '₹300', 20, 'text-anchor:end'))),
        s > 7.6 && arc([62, 312], [298, 312], 22, { k: grow(s, 7.6, 9), w: 5 }),
      );
    },
    'payments',
  ],
  [
    'The PIN only sends',
    10,
    'To receive money, you never enter your PIN. A message that says “enter your PIN to get ₹2,000” is a trick: the PIN sends your money out.',
    (s) => {
      const out = grow(s, 4.4, 6);
      return J(
        '<rect x="90" y="18" width="180" height="246" rx="26" fill="var(--hot)"/><rect x="102" y="36" width="156" height="206" rx="12" fill="var(--card)"/>',
        fade(s, 0.3, 180, 70, 'You won ₹2,000', 17),
        fade(s, 1, 180, 94, 'Enter PIN to receive', 14),
        range(4).map((i) => `<circle cx="${138 + i * 28}" cy="126" r="9" fill="${s > 2 + i * 0.4 ? PINK : 'none'}" stroke="${LINE}" stroke-width="2"/>`),
        during(s, 3.9, 99, J(txt(180, 180, 'your balance', 14), txt(180, 212, `₹${Math.round(mix(5000, 3000, out)).toLocaleString('en-IN')}`, 24))),
        range(6).map((i) => {
          const t = 4.4 + i * 0.25;
          const k = grow(s, t, t + 1.1);
          return (
            k > 0 && k < 1 && dot(mix(232, 344, k), mix(206, 120 + i * 8, k), 10, '#f2cf73') + txt(mix(232, 344, k), mix(206, 120 + i * 8, k) + 5, '₹', 13)
          );
        }),
        s > 6.2 && tag(s, 6.2, 180, 300, 'PIN = money goes out', 19),
        fade(s, 7.2, 180, 342, 'Receiving needs no PIN at all', 17),
      );
    },
  ],
  [
    'Recap',
    9,
    'If a payment shows “pending”, wait and check its status before you pay again. Money that was taken but not delivered should be returned.',
    recap([
      ['The app', 'asks, but holds no money'],
      ['NPCI', 'connects all the banks'],
      ['First', 'taken from the payer'],
      ['Then', 'added for the receiver'],
      ['Later', 'banks pay the difference'],
      ['PIN', 'never needed to receive'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'How UPI works',
    summary: 'Money that moves in seconds',
    scenes: SCENES,
    more: [
      ['#payments', 'Payment system'],
      ['#qr-code', 'QR codes'],
    ],
  },
  words: {
    'upi-npci': ['NPCI', 'National Payments Corporation of India. It runs UPI and passes messages between apps and banks.'],
    'upi-id': ['UPI ID', 'A short address for a bank account, such as name@bank. Paying to a phone number or a QR code leads to one of these.'],
    'upi-pin': [
      'UPI PIN',
      'A secret that approves a payment from your account, or lets you check your balance. Your bank checks it. Some apps also let you use a fingerprint or face instead. Some small or approved payments work without it.',
    ],
    'upi-settle': ['Settlement', 'Banks paying each other what they owe. For UPI it happens in batches, through accounts at the Reserve Bank of India.'],
  },
  questions: [
    [
      'Money left Asha’s account, but Ravi’s bank did not answer. What happens?',
      [
        'The payment is pending: nobody is sure yet whether the money was added.',
        'The system checks the status instead of simply sending it again.',
        'If it was not added, the amount goes back to Asha. RBI rules give a deadline: one day after the payment, for person to person. After that, the bank owes ₹100 for each day.',
        'Each payment has its own ID, so the systems can ask again without paying twice. If Asha pays again in the app, that is a new payment.',
      ],
    ],
    [
      'Why take the money first and add it second?',
      [
        'If the first step fails, nothing has happened, and no one loses.',
        'If the second step fails, the first can be reversed.',
        'The other way round, Ravi could spend money that Asha never had.',
      ],
    ],
    [
      'How can one payment app work with many different banks?',
      [
        'All of them speak the same agreed message format through NPCI.',
        'The app connects through a partner bank, and does not need a deal with every bank.',
        'That is why you can use one company’s app with another bank’s account.',
      ],
    ],
  ],
};
