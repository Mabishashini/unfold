import { term } from '../content/terms';
import { recap, show, tag, txt, type Point, type Scene, type Story } from '../draw';
import { ALERT, fade, J, left, node, store, trip, wire } from './kit';

const LX = 84,
  RX = 276,
  Y = 176,
  U1: Point = [LX, 84],
  U2: Point = [RX, 84],
  D1: Point = [LX, 178],
  D2: Point = [RX, 178];
type Two = { a?: string; b?: string; cut?: boolean };
/** Two cities with a copy each. `cut` breaks the link between them. */
const two = (s: number, { a = '₹60', b = '₹60', cut = false }: Two = {}) =>
  J(
    wire(U1, D1),
    wire(U2, D2),
    wire([126, 212], [234, 212]),
    cut &&
      `<rect x="158" y="190" width="44" height="44" rx="14" fill="#f3ebff"/><path d="M168 200l24 24M192 200l-24 24" stroke="var(--hotink)" stroke-width="5" stroke-linecap="round"/>`,
    node(LX, 62, 'Asha', { c: 'mint', w: 90, h: 42 }),
    node(RX, 62, 'Ravi', { c: 'mint', w: 90, h: 42 }),
    store(LX, Y, s, { v: a, label: 'Chennai' }),
    store(RX, Y, s, { v: b, label: 'Mumbai' }),
  );

const SCENES: Scene[] = [
  [
    'Two copies',
    8,
    'Asha and Ravi share one account, with a copy in Chennai and one in Mumbai. She spends ₹40 of ₹100, and both copies learn it.',
    (s) =>
      J(
        two(s, { a: s > 1.4 ? '₹60' : '₹100', b: s > 3.2 ? '₹60' : '₹100' }),
        trip(s, 0.4, [U1, D1], '- ₹40', 1, 1),
        trip(
          s,
          2,
          [
            [126, 212],
            [234, 212],
          ],
          '₹60',
          1,
          1.2,
        ),
        s > 4 && tag(s, 4, 180, 310, 'They agree', 18),
      ),
  ],
  [
    '',
    7.5,
    `Then the link between them breaks. Both still run, but they cannot talk to each other. This is a ${term('partitionnet', 'network partition')}.`,
    (s) => J(two(s, { cut: s > 1 }), s > 2.4 && tag(s, 2.4, 180, 310, 'Now what?', 18)),
  ],
  [
    'The choice',
    9,
    `Ravi asks Mumbai: how much is left? Choice one: say “I am not sure, try later”. Never wrong, but no answer. This is ${term('cons', 'consistency')}.`,
    (s) =>
      J(
        two(s, { a: s > 1.4 ? '₹40' : '₹60', cut: true }),
        trip(s, 0.4, [U1, D1], '- ₹20', 1, 1),
        trip(s, 2.2, [U2, D2], 'balance ?', 0, 1),
        trip(s, 3.8, [D2, U2], 'sorry', 0, 1),
        s > 5.2 && tag(s, 5.2, 180, 310, 'Never wrong, not always there', 16),
      ),
  ],
  [
    '',
    9,
    `Choice two: always answer. Mumbai says what it last knew, which may be old. This is ${term('avail', 'availability')}.`,
    (s) =>
      J(
        two(s, { a: s > 1.4 ? '₹40' : '₹60', cut: true }),
        trip(s, 0.4, [U1, D1], '- ₹20', 1, 1),
        trip(s, 2.2, [U2, D2], 'balance ?', 0, 1),
        trip(s, 3.8, [D2, U2], '₹60', 1, 1),
        s > 5.2 && tag(s, 5.2, 180, 310, 'Always there, maybe old', 16),
      ),
  ],
  [
    '',
    8.5,
    `That is the ${term('captheorem', 'CAP theorem')}. When the link is broken, you get one: always right, or always an answer. You cannot have both.`,
    (s) =>
      J(
        node(180, 60, 'The network splits', { c: 'peach', w: 200 }),
        wire([150, 84], [96, 156]),
        wire([210, 84], [264, 156]),
        node(94, 186, 'Consistency', { c: 'lav', w: 140, h: 60, sub: 'right, or no answer', o: show(s, 1) }),
        node(266, 186, 'Availability', { c: 'mint', w: 140, h: 60, sub: 'maybe old', o: show(s, 2.2) }),
        fade(s, 4, 180, 270, 'Splits will happen,', 16),
        fade(s, 4.4, 180, 294, 'so you do have to choose', 16),
      ),
  ],
  [
    '',
    8.5,
    'Choose for each feature, not for the whole app. What hurts more: a wrong answer, or no answer?',
    (s) =>
      J(
        [
          ['Bank balance', 'Correct', 'lav'],
          ['Last seat on a bus', 'Correct', 'lav'],
          ['Likes on a photo', 'Answer', 'mint'],
          ['Shopping cart', 'Answer', 'mint'],
        ].map(([a, b, c], i) => `<g opacity="${show(s, 0.4 + i * 1.2)}">${left(34, 60 + i * 66, a, 17)}${node(276, 54 + i * 66, b, { c, w: 110, h: 44 })}</g>`),
      ),
    'tickets',
  ],
  [
    'It is a scale',
    8.5,
    `${term('strong', 'Strong consistency')}: after a write, everyone sees the new value. Easy to think about, but each write must wait for the copies.`,
    (s) =>
      J(
        two(s, { a: s > 1.4 ? '₹40' : '₹60', b: s > 2.8 ? '₹40' : '₹60' }),
        trip(s, 0.4, [U1, D1], '- ₹20', 1, 1),
        trip(
          s,
          1.7,
          [
            [126, 212],
            [234, 212],
          ],
          '₹40',
          1,
          1,
        ),
        trip(
          s,
          3.1,
          [
            [234, 212],
            [126, 212],
          ],
          'got it',
          0,
          1,
        ),
        trip(s, 4.5, [D1, U1], 'Done', 1, 0.9),
        fade(s, 2, 180, 312, 'Asha waits for Mumbai too', 16),
      ),
    'repl',
  ],
  [
    '',
    8.5,
    `${term('eventual', 'Eventual consistency')}: for a moment, copies may differ. Then they all agree. Fast, and fine for likes and views.`,
    (s) =>
      J(
        two(s, { a: s > 1.4 ? '101' : '100', b: s > 5.4 ? '101' : '100' }),
        trip(s, 0.4, [U1, D1], 'like', 1, 1),
        trip(s, 1.7, [D1, U1], 'Done', 1, 0.8),
        trip(
          s,
          4,
          [
            [126, 212],
            [234, 212],
          ],
          '101',
          1,
          1.3,
        ),
        txt(180, 312, s < 1.4 ? '' : s < 5.4 ? 'Different for a moment' : 'The same again', 17),
      ),
  ],
  [
    '',
    8.5,
    `There is a middle way: ${term('causal', 'causal')}. Things that belong together stay in order. So nobody sees a reply before its question.`,
    (s) =>
      J(
        txt(96, 50, 'Without it', 17, ALERT),
        node(96, 100, 'Yes, 5 pm!', { c: 'peach', w: 130, o: show(s, 0.6) }),
        node(96, 160, '?', { c: 'card', w: 130, o: show(s, 1.2) }),
        txt(264, 50, 'With it', 17),
        node(264, 100, 'Meet today?', { c: 'mint', w: 130, o: show(s, 2.6) }),
        node(264, 160, 'Yes, 5 pm!', { c: 'lav', w: 130, o: show(s, 3.6) }),
        fade(s, 5, 180, 250, 'The question always comes first', 17),
      ),
  ],
  [
    '',
    8.5,
    `Even with a good link there is a price: waiting for every copy is slower. ${term('pacelc', 'PACELC')} is the name for both choices together.`,
    (s) =>
      J(
        [
          ['Ask one copy', 60, 'mint', 'quick, maybe old'],
          ['Ask most copies', 150, 'butter', 'slower, safer'],
          ['Ask all copies', 260, 'peach', 'slowest'],
        ].map(([a, w, c, n], i) => {
          const y = 60 + i * 84,
            k = Math.min(1, Math.max(0, (s - 0.5 - i * 1.3) / 1.1));
          return J(
            left(34, y, String(a), 17),
            `<rect x="34" y="${y + 12}" width="${Number(w) * k}" height="28" rx="${Math.min(10, (Number(w) * k) / 2)}" fill="var(--${c})"/>`,
            k === 1 &&
              `<text x="${Number(w) > 200 ? 330 : 44 + Number(w)}" y="${Number(w) > 200 ? y : y + 31}" ${Number(w) > 200 ? 'text-anchor="end"' : ''} style="font-size:14px">${n}</text>`,
          );
        }),
      ),
  ],
  [
    'Recap',
    10,
    'In an interview, name one feature that must be correct and one that must always answer. That shows you get it.',
    recap([
      ['The link breaks', 'it will, so plan for it'],
      ['Money, seats', 'refuse if you are not sure'],
      ['Likes, carts', 'answer, even if old'],
      ['“Pick two”', 'really C or A, in a split'],
      ['No split?', 'still slower or staler'],
      ['Decide', 'for each feature'],
    ]),
  ],
];

export const story: Story = {
  title: 'Consistency and CAP',
  summary: 'A right answer, or any answer?',
  scenes: SCENES,
  more: [
    ['#cap-interview', 'Interview questions'],
    ['#repl', 'Watch replication'],
  ],
};
