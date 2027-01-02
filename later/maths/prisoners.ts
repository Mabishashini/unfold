import { term } from '../../content/terms';
import { mix, recap, tag, txt, type Scene } from '../../draw';
import { dot, fade, grow, J, range } from '../../stories/kit';
import { arc, cell, during, follow, person, shape } from '../../stories/shapes';
import type { Page } from '..';

const LINE = '#8d76c4';
const PINK = '#d9578f';
/** Years in prison: [Asha, Ravi], for each row (Asha) and column (Ravi). 0 is silent, 1 is blame. */
const YEARS = [
  [
    [1, 1],
    [5, 0],
  ],
  [
    [0, 5],
    [3, 3],
  ],
];
const X = [160, 288];
const Y = [134, 248];
type Look = { o?: number; ring?: string };
const square = (r: number, c: number, { o = 1, ring = '' }: Look = {}) => {
  const [a, b] = YEARS[r][c];
  const line = (y: number, n: number, color: string, who: string) =>
    J(
      txt(X[c] - 48, y + 5, who, 15, 'text-anchor:start'),
      n === 0
        ? txt(X[c] - 4, y + 5, 'free', 15, 'text-anchor:start')
        : range(n).map((i) => `<rect x="${X[c] - 6 + i * 11.5}" y="${y - 9}" width="9" height="18" rx="3" fill="${color}"/>`),
    );
  return `<g opacity="${o}"><rect x="${X[c] - 59}" y="${Y[r] - 50}" width="118" height="100" rx="16" fill="var(--card)"${ring ? ` stroke="${ring}" stroke-width="3.5"` : ''}/>${line(Y[r] - 20, a, '#ec7fae', 'Asha')}${line(Y[r] + 20, b, '#8d76c4', 'Ravi')}</g>`;
};
const heads = J(
  txt(X[0], 70, 'Ravi: silent', 15),
  txt(X[1], 70, 'Ravi: blames', 15),
  txt(50, Y[0] - 4, 'Asha:', 15),
  txt(50, Y[0] + 15, 'silent', 15),
  txt(50, Y[1] - 4, 'Asha:', 15),
  txt(50, Y[1] + 15, 'blames', 15),
);
const shop = (x: number, y: number, c: string, name: string) =>
  J(
    shape(`M${x - 48} ${y}H${x + 48}V${y + 74}H${x - 48}Z`, 'card'),
    range(6).map((i) => shape(`M${x - 54 + i * 18} ${y - 22}h18v18a9 9 0 0 1 -18 0z`, i % 2 ? 'card' : c)),
    shape(`M${x - 34} ${y + 24}h28v50h-28z`, c),
    shape(`M${x + 4} ${y + 24}h32v26h-32z`, 'sky'),
    txt(x, y - 34, name, 16),
  );

const SCENES: Scene[] = [
  [
    'Two rooms',
    10,
    'Police hold Asha and Ravi in separate rooms. Each can stay silent, or blame the other. They cannot talk.',
    (s) => {
      const k = grow(s, 2, 3);
      return J(
        shape('M16 60H172V290H16ZM188 60H344V290H188Z', 'card'),
        shape('M180 46V304', 'none', { line: LINE, w: 7 }),
        person(94, 180, 'Asha', 'hot', 1.1),
        person(266, 180, 'Ravi', 'lav', 1.1),
        s > 2 && J(shape(`M${94 - 56 * k} 84h${112 * k}v34h${-112 * k}z`, 'mint'), shape(`M${266 - 56 * k} 84h${112 * k}v34h${-112 * k}z`, 'mint')),
        fade(s, 2.9, 94, 107, 'silent?', 16),
        fade(s, 2.9, 266, 107, 'silent?', 16),
        s > 4.4 && J(shape('M38 126h112v34h-112z', 'butter'), shape('M210 126h112v34h-112z', 'butter')),
        fade(s, 4.6, 94, 149, 'blame?', 16),
        fade(s, 4.6, 266, 149, 'blame?', 16),
        s > 6 && dot(mix(128, 168, ((s * 0.9) % 1) ** 0.7), 220, 5, PINK, 1 - ((s * 0.9) % 1)),
        fade(s, 6, 180, 336, 'No message gets through', 17),
      );
    },
  ],
  [
    'The deal',
    11.5,
    'Each block is a year in prison. Both silent: 1 each. Both blame: 3 each. If only one blames, that one goes free and the other gets 5.',
    (s) =>
      J(
        heads,
        (
          [
            [0, 0],
            [1, 1],
            [1, 0],
            [0, 1],
          ] as const
        ).map(([r, c], i) => during(s, 0.5 + i * 2.2, 99, square(r, c))),
        fade(s, 9, 190, 336, 'Fewer blocks is better', 17),
      ),
  ],
  [
    'Think like Asha',
    12,
    'If Ravi is silent, blaming is better for Asha: free beats 1 year. If Ravi blames, it is better again: 3 years beats 5.',
    (s) => {
      const two = s > 5;
      const look = (r: number, c: number): Look => {
        const now = two ? 1 : 0;
        if (c !== now || s < 0.6) return { o: s < 0.6 ? 1 : 0.25 };
        return { ring: r === 1 && s > (two ? 6.8 : 2.4) ? PINK : '' };
      };
      return J(
        heads,
        [0, 1].flatMap((r) => [0, 1].map((c) => square(r, c, look(r, c)))),
        during(s, 2.4, 4.8, txt(190, 332, 'Free is better than 1 year', 18)),
        during(s, 6.8, 9.2, txt(190, 332, '3 years is better than 5', 18)),
        s > 9.6 && tag(s, 9.6, 190, 328, 'Blame, whatever Ravi does', 17),
      );
    },
  ],
  [
    'Both think the same',
    9.5,
    `Ravi reasons the same way. So both blame, and both get 3 years, though silence would have cost only 1 each. This is a ${term('prisoners-nash', 'Nash equilibrium')}.`,
    (s) => {
      const [x, y] = follow(
        s,
        [1.6, 2.8, 4.2, 5.4],
        [
          [X[0], Y[0]],
          [X[0], Y[1]],
          [X[0], Y[1]],
          [X[1], Y[1]],
        ],
      );
      const done = s > 5.4;
      return J(
        heads,
        [0, 1].flatMap((r) => [0, 1].map((c) => square(r, c, { o: done && r !== c ? 0.35 : 1 }))),
        `<rect x="${x - 63}" y="${y - 54}" width="126" height="108" rx="19" fill="none" stroke="${PINK}" stroke-width="4"/>`,
        during(s, 0.2, 1.4, txt(190, 332, 'Start: both silent', 18)),
        during(s, 1.6, 4, txt(190, 332, 'Asha switches to blame', 18)),
        during(s, 4.2, 6.6, txt(190, 332, 'Ravi switches to blame', 18)),
        s > 7 && tag(s, 7, 190, 328, 'From 2 years in total to 6', 17),
      );
    },
  ],
  [
    'Outside prison',
    10.5,
    'Two shops sell the same thing. Each cuts the price to win customers, and the other follows. They end with the same customers and less money.',
    (s) => {
      const cuts = range(6).filter((i) => s > 1 + i * 1.1).length;
      const left = 100 - 10 * Math.ceil(cuts / 2);
      const right = 100 - 10 * Math.floor(cuts / 2);
      const lean = left === right ? 0 : 1;
      return J(
        shop(94, 92, 'hot', 'Shop A'),
        shop(266, 92, 'lav', 'Shop B'),
        cell(94, 196, `₹${left}`, { c: 'butter', w: 92, h: 40, z: 21, ring: cuts % 2 === 1 }),
        cell(266, 196, `₹${right}`, { c: 'butter', w: 92, h: 40, z: 21, ring: cuts > 0 && cuts % 2 === 0 && s < 7.4 }),
        range(10).map((i) => {
          // While one shop is cheaper, two customers lean towards it.
          const side = i < 5 ? 94 : 266;
          const n = i % 5;
          const t = cuts ? 1 + (cuts - 1) * 1.1 : 0;
          const k = grow(s, t + 0.1, t + 0.7);
          const pull = lean ? k : 1 - k;
          const mover = i === 5 || i === 6;
          const x = side - 48 + n * 24 - (mover && cuts ? pull * 62 : 0);
          return person(x, 244, '', i < 5 ? 'hot' : 'lav', 0.33);
        }),
        fade(s, 8, 180, 314, 'Each still has 5 customers,', 17),
        fade(s, 8, 180, 338, 'but earns ₹30 less from each', 17),
      );
    },
  ],
  [
    'Play it many times',
    12,
    `If they meet again and again, trust can pay. One strong plan is ${term('prisoners-tit', 'tit for tat')}: start kind, then copy the other’s last move.`,
    (s) => {
      const ravi = [0, 0, 1, 0, 0, 0];
      const asha = [0, 0, 0, 1, 0, 0];
      const px = (i: number) => 92 + i * 47;
      const look = (v: number) => ({ c: v ? 'alarm' : 'mint', w: 40, h: 50 });
      return J(
        txt(36, 116, 'Ravi', 16),
        txt(36, 236, 'Asha', 16),
        range(6).map((i) => {
          const t = 0.4 + i * 1.4;
          return J(
            during(s, t, 99, J(txt(px(i), 64, `${i + 1}`, 15), cell(px(i), 110, '', look(ravi[i])))),
            s > t && i > 0 && arc([px(i - 1) + 6, 138], [px(i) - 4, 202], 0, { k: grow(s, t, t + 0.6), w: 2.2, color: ravi[i - 1] ? PINK : LINE }),
            during(s, i ? t + 0.6 : t, 99, cell(px(i), 230, '', look(asha[i]))),
          );
        }),
        cell(86, 306, '', { c: 'mint', w: 24, h: 24 }),
        txt(104, 311, 'silent', 15, 'text-anchor:start'),
        cell(206, 306, '', { c: 'alarm', w: 24, h: 24 }),
        txt(224, 311, 'blames', 15, 'text-anchor:start'),
        fade(s, 9.4, 180, 346, 'One blame back, then peace again', 16),
      );
    },
  ],
  [
    'Recap',
    9,
    'When everyone acts sensibly and the result is bad, do not look for bad people. Look at the rules, and change them.',
    recap([
      ['For each alone', 'blaming is always better'],
      ['For both', 'silence is better'],
      ['Nash equilibrium', 'nobody gains by changing'],
      ['Seen in', 'price wars, overfishing'],
      ['Ways out', 'repeat, agree, enforce'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'The prisoner’s dilemma',
    summary: 'Why good people end up worse off',
    scenes: SCENES,
    more: [
      ['#monty-hall', 'The three doors'],
      ['#sunk-cost', 'Sunk cost'],
    ],
  },
  words: {
    'prisoners-nash': ['Nash equilibrium', 'A result where nobody can do better by changing only their own choice. It can still be bad for everyone.'],
    'prisoners-tit': [
      'Tit for tat',
      'In the 1980s it won well-known computer contests of this repeated game. When moves can be misread, a more forgiving version often does better.',
    ],
  },
  questions: [
    [
      'If both would be better off silent, why do they not stay silent?',
      [
        'Neither can be sure of the other.',
        'Whatever the other does, blaming gives a shorter sentence.',
        'A promise alone does not change that, because breaking it still pays.',
      ],
    ],
    [
      'What can change the result?',
      [
        'Meeting again, with no known last round, so today’s blame has a cost tomorrow.',
        'A rule with a penalty, such as fishing limits that are checked.',
        'Real people also cooperate more than this simple model says, because they care about fairness and reputation.',
      ],
    ],
    [
      'Is every conflict a prisoner’s dilemma?',
      [
        'No. It needs one exact pattern: cheating is best for each, whatever the other does, yet both cheating is worse for both than both cooperating.',
        'In many situations people simply gain by working together.',
        'Price wars hurt the shops, but the customers gain. That is why shops are not allowed to agree on prices in many countries.',
      ],
    ],
  ],
};
