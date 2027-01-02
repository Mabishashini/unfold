import { term } from '../../content/terms';
import { clamp, ease, mix, recap, seg, tag, txt, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, J, left, range } from '../../stories/kit';
import { arc, during, mark, shape, spotX } from '../../stories/shapes';
import type { Page } from '..';

const PINK = '#d9578f';
const LINE = '#8d76c4';
/** A wheel of fortune with 10 parts. `turn` is in parts. */
const SLOTS = [10, 42, 88, 27, 71, 65, 34, 93, 18, 56];
const wheel = (x: number, y: number, r: number, turn: number, z = 15) =>
  J(
    dot(x, y, r + 6, LINE),
    SLOTS.map((n, i) => {
      const at = (q: number, d: number) => {
        const a = ((i + q - turn) / 10) * 2 * Math.PI;
        return `${(x + d * Math.sin(a)).toFixed(1)} ${(y - d * Math.cos(a)).toFixed(1)}`;
      };
      const [u, v] = at(0, r * 0.74)
        .split(' ')
        .map(Number);
      return J(
        shape(`M${x} ${y}L${at(-0.5, r)}A${r} ${r} 0 0 1 ${at(0.5, r)}Z`, ['hot', 'butter', 'sky', 'mint', 'lav'][i % 5]),
        txt(u, v + z * 0.35, `${n}`, z),
      );
    }),
    dot(x, y, r * 0.16, '#ffffff'),
    shape(`M${x} ${y - r + 8}l-9 -22h18Z`, '#a83a74'),
  );
/** A simple jacket. */
const jacket = (x: number, y: number, z = 1, c = 'sky') =>
  `<g transform="translate(${x} ${y}) scale(${z})">${J(
    shape('M-20 -50L-46 -38L-66 30L-46 36L-38 4V56H38V4L46 36L66 30L46 -38L20 -50Q0 -36 -20 -50Z', c, { line: LINE, w: 2.5 }),
    shape('M0 -41V56M-26 24H-10M10 24H26', 'none', { line: LINE, w: 2.5 }),
  )}</g>`;

const SCENES: Scene[] = [
  [
    'A wheel and a question',
    10.4,
    'A famous 1974 study spun a wheel, secretly fixed to stop at 10 or 65. Then it asked: what percentage of UN members are African countries?',
    (s) => {
      // The fixed wheel stops at 10 for some people, then at 65 for others.
      const spin = (a: number) => 1 - (1 - clamp((s - a) / 2.7)) ** 3;
      const turn = 3 + 17 * spin(0.3) + 25 * spin(5.3);
      return J(
        wheel(180, 160, 122, turn, 19),
        s > 3.1 && s < 5.3 && tag(s, 3.1, 180, 318, 'Some people see 10', 20),
        s > 8 && tag(s, 8, 180, 318, 'Others see 65', 20),
      );
    },
  ],
  [
    'The pull',
    9,
    `The wheel says nothing about the UN. Yet after 10, the typical guess was 25%. After 65, it was 45%. That first number is an ${term('anchoring-anchor', 'anchor')}.`,
    (s) => {
      const X = (v: number) => 30 + v * 3;
      const row = (y: number, from: number, guess: number, a: number, c: string) =>
        J(
          shape(`M${X(0)} ${y}H${X(100)}`, 'none', { line: 'line', w: 3 }),
          [0, 50, 100].map((v) => J(shape(`M${X(v)} ${y - 6}v12`, 'none', { line: 'line', w: 2 }), txt(X(v), y + 26, `${v}${v ? '%' : ''}`, 14))),
          s > a && J(dot(X(from), y, 17, LINE), txt(X(from), y + 6, `${from}`, 16, 'fill:#fff'), txt(X(from), y - 28, 'wheel', 15)),
          s > a + 1 && arc([X(from), y - 50], [X(guess), y - 50], from < guess ? -26 : 26, { k: seg(s, a + 1, a + 2) }),
          s > a + 1.9 && J(bar(X(guess) - 5, y - 40, 10, 50, c), fade(s, a + 1.9, X(guess) + (from < guess ? 54 : -54), y - 20, `guess ${guess}%`, 17, ALERT)),
        );
      return J(row(118, 10, 25, 0.4, 'hot'), row(276, 65, 45, 4, 'hot'));
    },
  ],
  [
    'Why it happens',
    9.4,
    `One explanation: we start at the anchor, move away from it step by step, and ${term('anchoring-adjust', 'stop too early')}. Researchers still debate the full cause.`,
    (s) => {
      // Steps that get shorter and stop before the true value.
      const stops = [44, 104, 146, 172, 186];
      const X = stops.reduce((x, v, i) => (i ? mix(x, v, ease(clamp((s - 0.5 - i * 0.9) / 0.7))) : v), 44);
      const hop = range(4).reduce((h, i) => h + Math.sin(Math.PI * clamp((s - 1.4 - i * 0.9) / 0.7)) * (26 - i * 5), 0);
      return J(
        '<g transform="translate(0 -28)">',
        shape('M24 200H340', 'none', { line: 'line', w: 3 }),
        bar(36, 150, 16, 100, 'lav'),
        txt(54, 276, 'anchor', 17),
        shape('M300 148V252', 'none', { line: '#4b9a7c', w: 4, more: 'stroke-dasharray="8 8"' }),
        txt(300, 276, 'true value', 17),
        stops.slice(1).map((x, i) => s > 2.1 + i * 0.9 && dot(x, 200, 5, '#d9a0c4')),
        dot(X, 200 - 12 - hop, 13, PINK),
        fade(s, 5.3, 186, 150, 'good enough?', 17, ALERT),
        s > 6 && J(shape(`M202 226H${202 + 86 * grow(s, 6, 6.8)}`, 'none', { line: PINK, w: 3 }), fade(s, 6.6, 245, 250, 'the gap', 16)),
        '</g>',
      );
    },
  ],
  [
    'On a price tag',
    10,
    'Meena sees ₹4,000 crossed out, then ₹1,999. It feels cheap. A similar jacket at ₹1,999, with no old price, feels ordinary.',
    (s) => {
      const cut = grow(s, 1.5, 2.3);
      const tagBox = (x: number, y: number, h: number) => J(shape(`M${x} ${y - 20}V${y}`, 'none', { line: LINE, w: 2 }), bar(x - 62, y, 124, h, 'card'));
      return J(
        jacket(94, 84, 1.15, 'sky'),
        tagBox(94, 172, 90),
        txt(94, 204, '₹4,000', 20),
        cut > 0 && shape(`M58 198H${58 + 72 * cut}`, 'none', { line: PINK, w: 3.5 }),
        fade(s, 2.6, 94, 242, '₹1,999', 25, ALERT),
        s > 4 && J(jacket(266, 84, 1.15, 'sky'), tagBox(266, 172, 90), fade(s, 4.4, 266, 226, '₹1,999', 25)),
        // How cheap each one feels.
        fade(s, 5.6, 180, 292, 'how cheap it feels', 16),
        s > 5.6 && J(bar(34, 308, 120 * grow(s, 5.9, 6.9), 26, 'hot'), bar(206, 308, 56 * grow(s, 6.5, 7.3), 26, 'lav')),
      );
    },
  ],
  [
    'Does it hold up?',
    10,
    `In 2014, 36 groups repeated older studies. Anchored guesses about facts came out strongly. For ${term('anchoring-pay', 'what people will pay')}, later results are weaker and mixed.`,
    (s) =>
      J(
        txt(180, 34, 'Facts: 36 groups try again', 17),
        range(36).map((i) => {
          const k = clamp((s - 0.4 - i * 0.07) / 0.5);
          return k > 0 && dot(spotX(i % 12, 12, 26), mix(50, 66 + Math.floor(i / 12) * 28, ease(k)), 10, '#8fd6b6', k);
        }),
        txt(180, 180, 'Strength of the pull (a sketch)', 16),
        left(24, 216, 'guessing a fact', 16),
        bar(24, 226, 312, 26, 'card'),
        bar(24, 226, 262 * grow(s, 3.6, 5), 26, 'mint'),
        left(24, 288, 'random number, then a price', 16),
        bar(24, 298, 312, 26, 'card'),
        bar(24, 298, 96 * grow(s, 5.6, 6.6), 26, 'butter'),
        // The spread between studies.
        s > 6.6 && shape(`M${120 - 84 * grow(s, 6.6, 7.4)} 311H${120 + 84 * grow(s, 6.6, 7.4)}`, 'none', { line: PINK, w: 3 }),
        fade(s, 7.2, 262, 316, 'mixed', 16, ALERT),
      ),
  ],
  [
    'Your own number first',
    9.4,
    'Before Ravi sells his scooter, he checks what similar ones sold for and writes ₹40,000. Now a first offer of ₹25,000 pulls him less.',
    (s) => {
      const X = (v: number) => 30 + (v - 20) * 10;
      const seen = [35, 37, 39, 41, 43, 45];
      return J(
        txt(180, 48, 'Similar scooters sold for', 17),
        seen.map((v, i) => {
          const k = clamp((s - 0.4 - i * 0.35) / 0.5);
          return k > 0 && dot(X(v), mix(70, 179, ease(k)), 9, '#8fd6b6');
        }),
        shape('M30 190H330', 'none', { line: 'line', w: 3 }),
        [20, 30, 40, 50].map((v) => J(shape(`M${X(v)} 190v8`, 'none', { line: 'line', w: 2 }), txt(X(v), 216, `${v}k`, 14))),
        s > 3 && J(shape(`M${X(40)} 98V190`, 'none', { line: '#4b9a7c', w: 5 }), during(s, 3, 99, txt(X(40), 88, 'his number: ₹40,000', 16))),
        s > 5 && mark(X(25), 228, 'first offer: ₹25,000'),
        // His answer starts at his own number, and the offer moves it only a little.
        s > 6 &&
          J(
            shape(`M${X(40)} 226V306`, 'none', { line: '#4b9a7c', w: 2.5, more: 'stroke-dasharray="4 7"' }),
            dot(X(mix(40, 37.6, grow(s, 6.4, 7.2))), 290, 11, PINK),
          ),
        fade(s, 6.9, X(40), 332, 'he moves only a little', 16, ALERT),
      );
    },
  ],
  [
    'Recap',
    9,
    'When a number comes first, pause and ask: “What would I say if I had never seen it?” Then look for your own facts.',
    recap([
      ['Anchor', 'the first number you see'],
      ['Effect', 'guesses stay near it'],
      ['Even random', 'numbers can pull a guess'],
      ['Old prices', 'make new ones feel cheap'],
      ['Protection', 'your own number first'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Anchoring',
    summary: 'The first number pulls you.',
    scenes: SCENES,
    more: [
      ['#percentages', 'Percentage traps'],
      ['#confirmation-bias', 'Confirmation bias'],
    ],
  },
  words: {
    'anchoring-anchor': [
      'Anchor',
      'A first number that later guesses stay close to. The 1974 paper by Amos Tversky and Daniel Kahneman made the idea famous. People first said if the true share was higher or lower than the wheel’s number, then gave their own guess. The guesses here are medians: the middle answer of each group.',
      'averages',
    ],
    'anchoring-adjust': [
      'Stop too early',
      'Called “insufficient adjustment”. It fits best when you choose the starting point yourself. When someone else gives the number, researchers still debate the cause. In the 1974 paper, students guessed 1×2×3×4×5×6×7×8 in five seconds: 512 was typical. Starting from 8 instead, it was 2,250. Both equal 40,320.',
    ],
    'anchoring-pay': [
      'What people will pay',
      'In a 2003 study, bids for goods followed the last two digits of each person’s social security number. Later attempts often found a smaller effect, or none.',
    ],
  },
  questions: [
    [
      'If I know about anchoring, am I safe?',
      [
        'No. In studies, warning people often helps only a little.',
        'Experts are pulled too: estate agents’ values moved with the listed price in a 1987 study.',
        'It helps to collect your own facts first, or to list reasons why the number may be wrong.',
      ],
    ],
    [
      'Should I name a salary first in a job talk?',
      [
        'If you know the market well, a first number with good reasons can pull the talk your way.',
        'If you do not know it, you may anchor yourself too low.',
        'An extreme number can end the talk or cost you trust.',
        'If they go first, return to your own researched number before you answer.',
      ],
    ],
    [
      'Is every first number a trick?',
      [
        'No. Some first numbers are useful facts, such as last year’s real price.',
        'The trap is giving weight to a number that tells you little.',
        'Ask where the number came from, and who chose it.',
      ],
    ],
  ],
};
