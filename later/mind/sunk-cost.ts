import { term } from '../../content/terms';
import { clamp, mix, recap, seg, tag, txt, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, J, left, range } from '../../stories/kit';
import { shape } from '../../stories/shapes';
import type { Page } from '..';

const PINK = '#d9578f';
const LINE = '#8d76c4';
const GREEN = '#4b9a7c';
const coin = (x: number, y: number, r = 14, o = 1, label = '₹') =>
  `<g opacity="${o}">${dot(x, y, r, '#e0aa3a')}${dot(x, y, r * 0.8, '#ffd66e')}${label && txt(x, y + r * 0.36, label, r * 1.05)}</g>`;
/** A cinema ticket, centred on x and y. */
const ticket = (x: number, y: number, z = 1, o = 1) =>
  `<g transform="translate(${x} ${y}) scale(${z})" opacity="${o}">${J(
    shape('M-52 -26H52V-9a9 9 0 0 0 0 18V26H-52V9a9 9 0 0 0 0 -18Z', 'butter', { line: '#d9a52c', w: 2 }),
    shape('M26 -22V22', 'none', { line: '#d9a52c', w: 2, more: 'stroke-dasharray="3 5"' }),
    txt(-12, 7, '₹400', 19),
  )}</g>`;
/** The time bar of the film. `k` is how much has played. */
const film = (y: number, k: number) => J(bar(40, y, 280, 12, 'card'), bar(40, y, 280 * k, 12, 'hot'), dot(40 + 280 * k, y + 6, 9, PINK));
const cross = (x: number, y: number, k: number, size = 30) =>
  k > 0 && shape(`M${x - size} ${y + size * 0.5}L${x - size + 2 * size * k} ${y + size * 0.5 - size * k}`, 'none', { line: PINK, w: 5 });

/** Money bars: 1 lakh is `L` pixels. */
const L = 34;
const sum = (s: number, more: number, back: number, verdict: string, good: boolean) =>
  J(
    left(20, 46, 'Already spent', 16),
    bar(20, 58, 8 * L * grow(s, 0.3, 1.5), 44, 'lav', s > 2.4 ? 0.35 : 1),
    s > 1.4 && left(34, 86, '₹8 lakh', 17),
    s > 2.4 && fade(s, 2.8, 244, 46, 'the same either way', 15),
    s > 3.4 && left(20, 142, 'Still to pay', 16),
    bar(20, 154, more * L * grow(s, 3.4, 4.2), 44, 'alarm'),
    fade(s, 4, 20 + more * L + 38, 182, `₹${more} lakh`, 17),
    s > 4.9 && left(20, 238, 'Will bring in', 16),
    bar(20, 250, back * L * grow(s, 4.9, 5.7), 44, 'mint'),
    fade(s, 5.5, 20 + back * L + 38, 278, `₹${back} lakh`, 17),
    s > 6.8 && tag(s, 6.8, 246, 230, verdict, 19),
    fade(s, 7.2, 180, 336, good ? '3 in, 1 out: ₹2 lakh better' : '1 in, 3 out: ₹2 lakh worse', 17, good ? '' : ALERT),
  );

const SCENES: Scene[] = [
  [
    'A dull film',
    8.6,
    'Ravi paid ₹400 for a film. After half an hour he is bored. He thinks: “I paid, so I must stay.”',
    (s) => {
      const k = 0.25 * grow(s, 1, 4);
      return J(
        shape('M40 26H320V196H40Z', '#6b5596'),
        shape('M50 36H310V186H50Z', '#ffffff'),
        // On the screen, one cloud crosses very slowly.
        shape('M50 150H310V186H50Z', 'mint'),
        `<g transform="translate(${90 + s * 7} 92)">${shape('M-30 14a14 14 0 0 1 4 -27a20 20 0 0 1 38 -3a15 15 0 0 1 8 30Z', 'sky')}</g>`,
        film(214, k),
        left(40, 252, `${Math.round(120 * k)} min`, 15),
        txt(300, 252, '120 min', 15),
        // Seats, and Ravi in the middle one.
        range(5).map((i) => J(i === 2 && dot(180, 276, 17, '#f0b48c'), shape(`M${38 + i * 60} 350V304a14 14 0 0 1 14 -14h16a14 14 0 0 1 14 14V350Z`, 'hot'))),
        s > 4.4 && ticket(286, mix(330, 306, grow(s, 4.4, 5)), 0.9),
      );
    },
  ],
  [
    'Two choices',
    10.4,
    'Compare the two choices. The ₹400 is gone in both. The only difference is the next 90 minutes: bored here, or free outside.',
    (s) => {
      const gone = seg(s, 2, 2.6);
      const col = (x: number, name: string, free: boolean, a: number) =>
        J(
          bar(x - 78, 16, 156, 300, 'card'),
          txt(x, 46, name, 19),
          ticket(x, 92, 1, 1 - 0.55 * gone),
          cross(x, 92, gone, 46),
          fade(s, 2.4, x, 144, 'gone', 16),
          // The 90 minutes ahead, as a clock face filling up.
          s > a && shape(`M${x} 214m-42 0a42 42 0 1 0 84 0a42 42 0 1 0 -84 0`, free ? 'mint' : 'lav', { o: 0.55 }),
          s > a &&
            shape(
              `M${x} 214L${x} 172A42 42 0 ${grow(s, a, a + 1.4) > 0.6667 ? 1 : 0} 1 ${(x + 42 * Math.sin(grow(s, a, a + 1.4) * 4.712)).toFixed(1)} ${(214 - 42 * Math.cos(grow(s, a, a + 1.4) * 4.712)).toFixed(1)}Z`,
              free ? '#8fd6b6' : '#b59be8',
            ),
          fade(s, a + 0.9, x, 282, '90 min', 17),
          fade(s, a + 1.3, x, 304, free ? 'free' : 'bored', 17, free ? `fill:${GREEN}` : ALERT),
        );
      return J(col(94, 'Stay', false, 3.6), col(266, 'Leave', true, 5.4), fade(s, 7.6, 180, 344, 'Only this part is still open', 16));
    },
  ],
  [
    'A bigger bill',
    10.2,
    `Money you cannot get back is a ${term('sunk-cost-sunk', 'sunk cost')}. Asha’s app has cost ₹8 lakh. Finishing costs ₹3 lakh more, and it would earn only ₹1 lakh.`,
    (s) => sum(s, 3, 1, 'Stop', false),
  ],
  [
    'Not always “stop”',
    10.2,
    'Now change two numbers. ₹1 lakh more would bring in ₹3 lakh. Finishing is right, even though the whole project loses money.',
    (s) => sum(s, 1, 3, 'Finish', true),
  ],
  [
    'Same seats, other price',
    10,
    'In a 1985 study, random buyers of theatre season tickets got a discount. Full payers saw more plays in the first half. Later real-life studies are mixed.',
    (s) => {
      const chair = (x: number, y: number, k: number, c: string) =>
        k > 0 &&
        `<g opacity="${clamp(k * 3)}">${shape(`M${x - 15} ${y - 17}a7 7 0 0 1 7 -7h${16}a7 7 0 0 1 7 7V${y + 4}h-30Z`, c)}${shape(`M${x - 19} ${y + 2}h38v13h-38Z`, c, { o: 0.75 })}</g>`;
      const line = (y: number, price: string, n: number, a: number, c: string) =>
        J(
          left(20, y - 42, price, 17),
          range(5).map((i) => {
            const k = clamp(n - i) * clamp((s - a - i * 0.45) / 0.35);
            return J(
              shape(`M${40 + i * 52 - 19} ${y - 24}h38v40h-38Z`, 'card', { o: 0.6 }),
              k > 0.02 &&
                (n - i >= 1
                  ? chair(40 + i * 52, y, k, c)
                  : `<g opacity="${0.35 * k > 0 ? 1 : 0}">${shape(`M${40 + i * 52 - 19} ${y - 24}h${38 * clamp(n - i)}v40h${-38 * clamp(n - i)}Z`, c)}</g>`),
            );
          }),
          fade(s, a + 2.3, 312, y + 4, `${n}`, 24),
        );
      return J(
        line(92, 'Full price', 4.1, 0.4, 'hot'),
        line(212, 'Discount', 3.3, 3.6, 'lav'),
        txt(312, 46, 'plays each', 15),
        fade(s, 6.6, 180, 282, 'The plays were the same', 17),
        fade(s, 7.2, 180, 310, 'Only the past payment differed', 17, ALERT),
      );
    },
  ],
  [
    'Why it pulls',
    9.6,
    `Stopping means admitting a loss today, and that hurts. Paying a little more delays the ${term('sunk-cost-waste', 'hurt')}, while the loss quietly grows.`,
    (s) => {
      const n = 3 + Math.floor(clamp((s - 0.5) / 5.6) * 9.001);
      return J(
        txt(104, 44, 'Stop now', 18),
        txt(260, 44, 'Keep paying', 18),
        shape('M26 306H182M190 306H334', 'none', { line: LINE, w: 3 }),
        range(3).map((i) => coin(104, 288 - i * 32, 18)),
        range(Math.min(12, n)).map((i) => {
          const at = 0.5 + ((i - 3) / 9) * 5.6;
          const y = 288 - (i % 6) * 32;
          return coin(236 + Math.floor(i / 6) * 48, i < 3 ? y : mix(y - 60, y, grow(s, at + 0.55, at + 0.95)), 18);
        }),
        fade(s, 1.2, 104, 336, 'loss: small, felt now', 15),
        fade(s, 6.6, 260, 336, 'loss: larger, later', 15, ALERT),
      );
    },
  ],
  [
    'Recap',
    9.4,
    'Ask: “From today, is it worth what it still costs me?” If the answer is no, you are free to stop, whatever you paid before.',
    recap([
      ['Sunk cost', 'you cannot get it back'],
      ['It is the same', 'if you stay or leave'],
      ['Compare', 'only what comes next'],
      ['Sometimes', 'finishing is right'],
      ['Evidence', 'mixed with real money'],
    ]),
    'confirmation-bias',
  ],
];

export const page: Page = {
  story: {
    title: 'Sunk cost',
    summary: 'Staying because you already paid.',
    scenes: SCENES,
    more: [
      ['#anchoring', 'Anchoring'],
      ['#confirmation-bias', 'Confirmation bias'],
    ],
  },
  words: {
    'sunk-cost-sunk': [
      'Sunk cost',
      'Money, time or effort that is already spent and cannot come back, whatever you do next. If you can resell it or get a refund, that part is not sunk.',
    ],
    'sunk-cost-waste': [
      'Hurt',
      'Hal Arkes and Catherine Blumer, who ran the 1985 study, thought the main reason is that we do not want to look wasteful, even to ourselves.',
    ],
  },
  questions: [
    [
      'How strong is the evidence?',
      [
        'When people read a story and say what they would do, the effect shows up often.',
        'With real money and real choices, results are mixed: some studies find it, others find little or nothing.',
        'The theatre study was small, and the gap was clear only in the first half of the season.',
      ],
    ],
    [
      'Should I always ignore what I have already spent?',
      [
        'Ignore the amount, but keep what you learned from it.',
        'Past work can make finishing cheaper. That is a fact about the future, so it counts.',
        'Breaking a promise or a contract can also have a future cost. Count that too.',
      ],
    ],
    [
      'Your team has spent a year on a system that does not work well. How do you decide?',
      [
        'Write down the cost to finish, and what it will bring from today on.',
        'Do the same for the best other option, including doing nothing.',
        'Leave the past year out of both lists.',
        'Agree early on a limit that will make you stop, before you feel attached.',
      ],
    ],
  ],
};
