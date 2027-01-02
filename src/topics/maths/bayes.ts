import { term } from '../../content/terms';
import { mix, recap, tag, txt, type Scene } from '../../draw';
import { bar, dot, fade, grow, J, node, range } from '../../stories/kit';
import { during, shape } from '../../stories/shapes';
import type { Page } from '..';

const SICK = '#d9578f';
const WELL = '#b9a0f0';
/** 1,000 people, 40 in a row. The first 10 on the list have the condition, and they are spread around. */
const spot = (i: number): [number, number] => [24 + (i % 40) * 8, 30 + Math.floor(i / 40) * 10];
const ILL = [58, 171, 233, 349, 402, 518, 597, 706, 823, 934];
const isIll = new Set(ILL);
const HEALTHY = range(1000).filter((i) => !isIll.has(i));
/** 99 healthy people who still test positive: every tenth one. */
const ALARMS = range(99).map((i) => HEALTHY[i * 10 + (Math.floor(Math.abs(Math.sin(i * 127.1 + 3) * 1000)) % 10)]);
const isAlarm = new Set(ALARMS);
const circles = (ids: number[], r: number, color: string, o = 1) =>
  `<path d="${ids.map((i) => `M${spot(i)[0] - r} ${spot(i)[1]}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`).join('')}" fill="${color}" opacity="${o}"/>`;
const REST = HEALTHY.filter((i) => !isAlarm.has(i));

const SCENES: Scene[] = [
  [
    'A positive test',
    7.5,
    'Ravi takes a test for a rare condition. The test is right 90 times in 100, and it says positive. So is it 90% sure?',
    (s) =>
      J(
        '<rect x="110" y="30" width="140" height="224" rx="28" fill="var(--card)"/>',
        '<rect x="146" y="62" width="68" height="110" rx="14" fill="var(--sky)"/>',
        '<ellipse cx="180" cy="212" rx="20" ry="15" fill="var(--sky)"/>',
        s < 1.4 && dot(180, mix(40, 210, grow(s, 0.3, 1.3)), 7, SICK),
        shape(`M156 94H${156 + 48 * grow(s, 1.6, 2.4)}`, 'none', { line: SICK, w: 6, o: s > 1.6 ? 1 : 0 }),
        shape(`M156 138H${156 + 48 * grow(s, 2.8, 3.8)}`, 'none', { line: SICK, w: 6, o: s > 2.8 ? 1 : 0 }),
        fade(s, 4, 180, 290, 'Positive', 22),
        s > 5.2 && tag(s, 5.2, 180, 328, 'Is it 90% sure?', 19),
      ),
  ],
  [
    'Count real people',
    6,
    'Do not guess. Count. Here are 1,000 people, one dot each. The condition is rare: only 10 of them have it.',
    (s) => {
      const k = grow(s, 0.2, 2.2);
      return J(
        circles(range(Math.floor(1000 * k)), 2.8, WELL, 0.75),
        s > 3 && circles(ILL, 2.8 + 2.4 * grow(s, 3, 3.6), SICK),
        fade(s, 0.6, 96, 312, '1,000 people', 18),
        fade(s, 3.4, 262, 312, '10 have it', 18, 'fill:var(--hotink)'),
      );
    },
  ],
  [
    'Test everyone',
    9,
    `The test finds 9 of the 10. But it is also wrong for 10% of the 990 healthy people. That is 99 ${term('bayes-false', 'false alarms')}.`,
    (s) => {
      const line = mix(22, 280, grow(s, 0.4, 4));
      const passed = (i: number) => spot(i)[1] < line;
      return J(
        circles(HEALTHY, 2.8, WELL, 0.4),
        circles(ALARMS.filter(passed), 4, '#e8a33d'),
        circles(ILL, 4.6, SICK),
        ILL.slice(0, 9)
          .filter(passed)
          .map((i) => `<circle cx="${spot(i)[0]}" cy="${spot(i)[1]}" r="8" fill="none" stroke="${SICK}" stroke-width="2"/>`),
        s < 4.1 && shape(`M14 ${line}H346`, 'none', { line: '#8d76c4', w: 3 }),
        s > 4.6 && dot(28, 312, 6, SICK),
        fade(s, 4.6, 98, 318, '9 found, 1 missed', 15),
        s > 6.2 && dot(206, 312, 6, '#e8a33d'),
        fade(s, 6.2, 274, 318, '99 false alarms', 15),
      );
    },
  ],
  [
    'Look only at the positives',
    9.5,
    'Now keep only the 108 people who tested positive. Just 9 of them have it. That is 1 in 12, or about 8%, not 90%.',
    (s) => {
      const all = [...ILL.slice(0, 9), ...ALARMS];
      return J(
        circles(REST.concat(ILL[9]), 2.8, WELL, 0.4 * (1 - grow(s, 0.3, 1.2))),
        all.map((id, i) => {
          const ill = i < 9;
          const n = i - 9;
          const row = ill ? i : Math.floor(n / 11);
          const col = ill ? 0 : 1 + (n % 11);
          const k = grow(s, 1 + row * 0.15, 2.6 + row * 0.15);
          const [x, y] = spot(id);
          return dot(mix(x, 37 + col * 26, k), mix(y, 42 + row * 26, k), mix(4, 9, k), ill ? SICK : '#f0c27a');
        }),
        s > 4.4 && shape('M24 28H50V264H24Z', 'none', { line: SICK, w: 2.5 }),
        fade(s, 4.6, 54, 292, '9 have it', 16, 'fill:var(--hotink)'),
        fade(s, 5.6, 226, 292, '99 do not', 16),
        s > 7 && tag(s, 7, 180, 332, '9 out of 108: about 8%', 19),
      );
    },
  ],
  [
    'The base rate',
    9,
    `The same test means more when the condition is common. How common it is before testing is called the ${term('bayes-base', 'base rate')}.`,
    (s) =>
      J(
        txt(180, 32, 'Of 100 positives, how many are real', 16),
        [
          ['1 in 100 have it', 9 / 108, '8%'],
          ['1 in 10 have it', 90 / 180, '50%'],
          ['1 in 2 have it', 450 / 500, '90%'],
        ].map(([label, share, text], i) => {
          const t = 0.4 + i * 2.4;
          const y = 92 + i * 90;
          const k = grow(s, t + 0.2, t + 1.4);
          return (
            s > t &&
            J(
              fade(s, t, 28, y - 12, String(label), 16, 'text-anchor:start'),
              bar(26, y, 240, 38, 'butter'),
              k > 0 && bar(26, y, 240 * Number(share) * k, 38, 'hot'),
              fade(s, t + 1.2, 310, y + 27, String(text), 23),
            )
          );
        }),
      ),
    'percentages',
  ],
  [
    'Test again',
    9.5,
    'A second, different test helps a lot. Of the 9, about 8 are positive again. Of the 99, only about 10 are. Now it is 45%.',
    (s) => {
      const k = grow(s, 2.6, 3.8);
      const left = [8, 9];
      return J(
        range(108).map((i) => {
          const ill = i < 9;
          const n = ill ? i : i - 9;
          const row = ill ? i : Math.floor(n / 11);
          const col = ill ? 0 : 1 + (n % 11);
          const keep = ill ? n < left[0] : n % 10 === 4;
          const order = ill ? n : Math.floor(n / 10);
          const x0 = 37 + col * 26,
            y0 = 34 + row * 21;
          const x1 = ill ? 80 + (order % 2) * 40 : 236 + (order % 2) * 40;
          const y1 = 50 + Math.floor(order / 2) * 38;
          if (!keep) return k < 1 && dot(x0, y0, 8, ill ? SICK : '#f0c27a', (s > 1.4 ? 0.35 : 1) * (1 - k));
          return dot(mix(x0, x1, k), mix(y0, y1, k), mix(8, 14, k), ill ? SICK : '#f0c27a');
        }),
        during(s, 0.3, 2.6, txt(180, 250, 'Everyone who was positive', 17)),
        s > 4.2 && node(100, 264, 'about 8 have it', { c: 'hot', w: 148, h: 42 }),
        s > 5.2 && node(256, 264, 'about 10 do not', { c: 'butter', w: 148, h: 42 }),
        s > 6.8 && tag(s, 6.8, 180, 324, 'From 8% to 45%', 21),
      );
    },
  ],
  [
    'Recap',
    9,
    'For any alarm, ask two things: how often is it wrong, and how rare is the thing it looks for?',
    recap([
      ['Base rate', 'how common it is before'],
      ['Rare things', 'many alarms are false'],
      ['Right 90%', 'is not “90% sure”'],
      ['Best method', 'count 1,000 people'],
      ['A second test', 'makes it much clearer'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'What a positive test means',
    summary: 'Rare things and false alarms',
    scenes: SCENES,
    more: [
      ['#monty-hall', 'The three doors'],
      ['#percentages', 'Percentage traps'],
    ],
  },
  words: {
    'bayes-false': ['False alarm', 'The test says yes, but the true answer is no. Also called a false positive.'],
    'bayes-base': ['Base rate', 'How common something is before you look at any test. Forgetting it is a very common mistake, even for experts.'],
  },
  questions: [
    [
      'A test is right 90% of the time and yours is positive. Why are you not 90% likely to have the condition?',
      [
        'The 90% is about the test: how often it is right for people whose answer we know.',
        'You want the other direction: of the people who test positive, how many have it.',
        'When the condition is rare, healthy people are so many that their few errors outnumber the real cases.',
      ],
    ],
    [
      'Does this mean testing is useless?',
      [
        'No. In our example the chance went from 1% to about 8%, so the result tells you something.',
        'A second, different test can make it much clearer, as long as it does not fail for the same reason as the first.',
        'Symptoms or known contact raise the chance before testing, so the same result then means more. A doctor weighs all of this.',
      ],
    ],
    [
      'Where else does this appear?',
      [
        'Fraud alerts: most payments are honest, so many alerts are false.',
        'Spam and security alarms.',
        'Any search for something rare. The rule behind it is called Bayes’ theorem.',
      ],
    ],
  ],
};
