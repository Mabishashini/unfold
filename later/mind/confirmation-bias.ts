import { term } from '../../content/terms';
import { clamp, ease, mix, recap, seg, tag, txt, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, J, range } from '../../stories/kit';
import { ball, during, shape } from '../../stories/shapes';
import type { Page } from '..';

const PINK = '#d9578f';
const LINE = '#8d76c4';
const GREEN = '#4b9a7c';
const tick = (x: number, y: number, k = 1) => k > 0 && shape(`M${x - 10} ${y}l8 8l15 -18`, 'none', { line: GREEN, w: 5, o: clamp(k) });
const no = (x: number, y: number, k = 1) => k > 0 && shape(`M${x - 9} ${y - 9}l18 18M${x + 9} ${y - 9}l-18 18`, 'none', { line: PINK, w: 5, o: clamp(k) });
/** Three numbers as a small rising staircase of balls. */
const three = (x: number, y: number, n: number[], c: string, o = 1, gap = 54) =>
  `<g opacity="${o}">${n.map((v, i) => ball(x + (i - 1) * gap, y, v, { c, r: 22, z: 18 })).join('')}</g>`;

const cloud = (x: number, y: number) =>
  J(
    shape(`M${x - 18} ${y + 6}a9 9 0 0 1 3 -17a13 13 0 0 1 25 -2a10 10 0 0 1 6 19Z`, '#9fbfee'),
    [-9, 1, 11].map((d) => shape(`M${x + d} ${y + 11}l-3 9`, 'none', { line: '#5d8fd6', w: 2.8 })),
  );
const sun = (x: number, y: number) =>
  J(
    dot(x, y + 3, 9, '#f5c95e'),
    range(8).map((i) => {
      const a = (i * Math.PI) / 4;
      return shape(`M${x + 13 * Math.cos(a)} ${y + 3 + 13 * Math.sin(a)}l${4 * Math.cos(a)} ${4 * Math.sin(a)}`, 'none', { line: '#f5c95e', w: 2.6 });
    }),
  );
/** The 12 days on which Meena washed her scooter. It rained on these. */
const RAIN = [2, 5, 6, 10];

const SCENES: Scene[] = [
  [
    'Find the rule',
    10,
    'The numbers 2, 4, 6 follow a secret rule. Ravi guesses “add 2 each time”. He tries more sets, and each time hears “yes, it fits”.',
    (s) =>
      J(
        three(150, 50, [2, 4, 6], 'butter'),
        fade(s, 0.4, 280, 56, 'fits', 18),
        s > 1.2 && tag(s, 1.2, 180, 116, 'His guess: add 2', 18),
        [
          [8, 10, 12],
          [20, 22, 24],
          [51, 53, 55],
        ].map((n, i) => {
          const a = 2.4 + i * 1.7;
          return s > a && J(three(150, 176 + i * 62, n, 'lav', grow(s, a, a + 0.5)), tick(280, 176 + i * 62, (s - a - 0.8) / 0.3));
        }),
      ),
  ],
  [
    'Sure, and wrong',
    10,
    'He is sure, and he is wrong. The rule was only “each number is bigger”. All his tests fit both rules, so they could not show the difference.',
    (s) => {
      const big = grow(s, 3.4, 4.8);
      return J(
        big > 0 && dot(180, 178, 164 * big, '#d5c4fb', 0.7),
        fade(s, 4.8, 180, 54, 'bigger each time', 18),
        dot(180, 224, 104, '#ffffff'),
        txt(180, 154, 'add 2 each time', 17),
        ['8, 10, 12', '20, 22, 24', '51, 53, 55'].map((t, i) => {
          const a = 0.4 + i * 0.8;
          return s > a && J(dot(114, 190 + i * 42, 7, GREEN), fade(s, a, 188, 196 + i * 42, t, 18));
        }),
        fade(s, 6.2, 92, 104, '1, 2, 9', 17, ALERT),
        fade(s, 6.9, 180, 90, '5, 6, 7', 17, ALERT),
        fade(s, 7.6, 268, 104, '3, 50, 51', 17, ALERT),
      );
    },
  ],
  [
    'A test that can fail',
    9.6,
    'One different test would have helped: 1, 2, 9. His guess says no. The answer is yes. So the guess must change.',
    (s) =>
      J(
        three(180, 64, [1, 2, 9], 'butter', 1, 66),
        bar(20, 126, 150, 92, 'card'),
        txt(95, 156, '“add 2” says', 16),
        no(95, 190, (s - 1.4) / 0.3),
        s > 2.8 && J(bar(190, 126, 150, 92, 'card'), txt(265, 156, 'the answer', 16)),
        tick(263, 190, (s - 3.6) / 0.3),
        s > 5 && J(bar(70, 262, 220, 52, 'hot', 1 - 0.5 * grow(s, 5.6, 6.4)), txt(180, 294, 'add 2 each time', 18)),
        s > 5.6 && shape(`M92 288H${92 + 176 * grow(s, 5.6, 6.4)}`, 'none', { line: PINK, w: 4 }),
        fade(s, 6.6, 180, 340, 'We learn from a surprise', 16, ALERT),
      ),
  ],
  [
    'The real study',
    7.4,
    `Peter Wason ran this task in 1960 with 29 students. Only 6 named the right rule first time. Most had mainly looked for ${term('confirmation-bias-fit', 'sets that fit')}.`,
    (s) =>
      J(
        range(29).map((i) => {
          const [c, r] = [i % 6, Math.floor(i / 6)];
          const right = [3, 8, 13, 17, 22, 27].includes(i);
          const k = clamp((s - 0.3 - i * 0.05) / 0.4);
          // The six move to the right, the others stay.
          const n = [3, 8, 13, 17, 22, 27].indexOf(i);
          const g = right ? grow(s, 2.8, 4.2) : 0;
          const x = mix(36 + c * 36, 296, g);
          const y = mix(60 + r * 50, 62 + n * 40, g);
          return (
            k > 0 &&
            J(
              dot(x, y - 8, 7 * k, right && g > 0 ? '#8fd6b6' : '#b59be8'),
              shape(`M${x - 13} ${y + 17}a13 14 0 0 1 26 0Z`, right && g > 0 ? '#8fd6b6' : '#b59be8', { o: k }),
            )
          );
        }),
        fade(s, 4.4, 126, 326, '23 not at first', 17),
        fade(s, 4.4, 296, 326, '6 right', 18, `fill:${GREEN}`),
      ),
  ],
  [
    'In daily life',
    10.6,
    'Meena says it always rains after she washes her scooter. She washed it 12 times, and it rained 4 times. Those four are what she remembers.',
    (s) => {
      const k = grow(s, 6, 7.4);
      return J(
        range(12).map((i) => {
          const wet = RAIN.includes(i);
          const a = 0.3 + i * 0.28;
          const [x, y] = [60 + (i % 4) * 80, 54 + Math.floor(i / 4) * 80];
          return `<g opacity="${clamp((s - a) / 0.3) * (wet ? 1 : 1 - 0.85 * k)}">${bar(x - 34, y - 34, 68, 68, 'card')}${wet ? cloud(x, y - 2) : sun(x, y - 4)}</g>`;
        }),
        during(s, 3.8, 6.1, txt(180, 300, '4 rainy, 8 dry', 20)),
        s > 6.6 && tag(s, 6.6, 180, 300, '“It always rains”', 20),
        fade(s, 7.8, 180, 342, '8 dry days forgotten', 16, ALERT),
      );
    },
    'correlation',
  ],
  [
    'Same facts, two readings',
    8.8,
    `In 1979, people for and against the death penalty read the same two studies. Each side found the study that ${term('confirmation-bias-agree', 'agreed with it')} more convincing.`,
    (s) => {
      const paper = (x: number, y: number, c: string) =>
        `<g transform="translate(${x} ${y})">${J(
          shape('M-32 -42H32V42H-32Z', 'card', { line: LINE, w: 2 }),
          bar(-22, -32, 44, 14, c),
          range(4).map((i) => bar(-22, -10 + i * 11, 44 - (i % 2) * 12, 5, 'lav')),
        )}</g>`;
      const scale = (x: number, a: number, tilt: number) => {
        const t = tilt * 15 * grow(s, a, a + 1.2);
        const r = (t * Math.PI) / 180;
        const end = (d: number) => [x + d * 56 * Math.cos(r), 226 + d * 56 * Math.sin(r)];
        return J(
          shape(`M${x} 226V300M${x - 26} 302H${x + 26}`, 'none', { line: LINE, w: 4 }),
          shape(`M${end(-1)}L${end(1)}`, 'none', { line: LINE, w: 4 }),
          [-1, 1].map((d) => bar(end(d)[0] - 17, end(d)[1] - 38, 34, 36, d < 0 ? 'mint' : 'peach')),
        );
      };
      return J(
        paper(130, 62, 'mint'),
        paper(230, 62, 'peach'),
        txt(52, 62, 'says it', 15),
        txt(52, 82, 'cuts crime', 15),
        txt(308, 62, 'says it', 15),
        txt(308, 82, 'does not', 15),
        s > 0.8 && arc2(s, 0.8),
        scale(94, 2.8, -1),
        scale(266, 4.6, 1),
        fade(s, 5.8, 180, 148, 'heavier = more convincing', 16, ALERT),
        txt(94, 332, 'people for', 17),
        txt(266, 332, 'people against', 17),
      );
    },
  ],
  [
    'Recap',
    9.4,
    'Before you decide, ask: “What would I expect to see if I were wrong?” Then go and look for exactly that.',
    recap([
      ['The bias', 'we favour what agrees'],
      ['It happens in', 'search, reading, memory'],
      ['More “yes”', 'is not always proof'],
      ['Better test', 'one that could fail'],
      ['Count', 'the misses too'],
    ]),
    'bayes',
  ],
];

/** Both papers are sent down to both groups. */
function arc2(s: number, a: number) {
  const k = ease(seg(s, a, a + 1.5));
  return k >= 1
    ? ''
    : J(
        [
          [130, 66, '#8fd6b6'],
          [130, 238, '#8fd6b6'],
          [230, 122, '#f0b48c'],
          [230, 294, '#f0b48c'],
        ].map(([x, to, c]) => dot(mix(Number(x), Number(to), k), mix(108, 196, k), 8, String(c))),
      );
}

export const page: Page = {
  story: {
    title: 'Confirmation bias',
    summary: 'We notice what agrees with us.',
    scenes: SCENES,
    more: [
      ['#correlation', 'Correlation and cause'],
      ['#bayes', 'What a positive test means'],
    ],
  },
  words: {
    'confirmation-bias-fit': [
      'Sets that fit',
      'Testing examples you expect to get a “yes” is called a positive test strategy. It is often sensible. It fails when your guess is narrower than the real rule, as it was here.',
    ],
    'confirmation-bias-agree': [
      'Agreed with it',
      'The study was by Charles Lord, Lee Ross and Mark Lepper, with 48 students. Later work often finds this uneven judging. The further claim, that reading both sides pushes people even further apart, has not held up as reliably.',
    ],
  },
  questions: [
    [
      'Is confirmation bias the same as lying or being stubborn?',
      [
        'No. It mostly happens without noticing, and to careful people too.',
        'You feel fair, because every fact you remember is true.',
        'The problem is the facts you did not look for, or quickly put aside.',
      ],
    ],
    [
      'You think a slow app is caused by the database. How do you avoid the trap?',
      [
        'Write what you would see if the database were not the cause.',
        'Check that first: is the app also slow on pages that never use the database?',
        'List at least two other causes before you read the logs.',
        'Ask a colleague to argue for a different cause.',
      ],
    ],
    [
      'Does this mean people never change their minds?',
      [
        'No. Clear evidence does move many people, often a little at a time.',
        'How strong the bias is depends on the topic and on how much we care.',
        'It is easier to change your mind when being wrong is safe.',
      ],
    ],
    [
      'Why is “it worked for me” weak evidence?',
      [
        'You see the times it worked, and may forget the times it did not.',
        'You do not see what would have happened without it.',
        'Count all four: did it and it worked, did it and it failed, and the same two without it.',
      ],
    ],
  ],
};
