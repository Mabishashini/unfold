import { term } from '../../content/terms';
import { clamp, recap, txt, type Scene } from '../../draw';
import { fade, grow, J, node, range } from '../../stories/kit';
import { arc, cell, during, mark, shape } from '../../stories/shapes';
import type { Page } from '..';

const LINE = '#8d76c4';
const at = (x: number, y: number, z: number, inside: string) => `<g transform="translate(${x} ${y}) scale(${z})">${inside}</g>`;
const car = (x: number, y: number, z = 1) =>
  at(
    x,
    y,
    z,
    J(
      shape('M-36 10V-2Q-36 -8 -29 -9L-20 -11L-10 -25H11L23 -11L32 -8Q37 -6 37 0V10Z', 'hot'),
      shape('M-13 -11L-6 -20H1V-11ZM5 -11V-20H9L16 -11Z', 'card'),
      [-20, 21].map((u) => `<circle cx="${u}" cy="10" r="7.5" fill="#6b4a75"/><circle cx="${u}" cy="10" r="3" fill="var(--card)"/>`),
    ),
  );
const goat = (x: number, y: number, z = 1) =>
  at(
    x,
    y,
    z,
    J(
      shape('M-22 2V20M-13 2V20M7 2V20M16 2V20', 'none', { line: '#a98d78', w: 5 }),
      shape('M-26 -4Q-26 -16 -14 -16H10L18 -30L30 -24L34 -16L24 -13L21 2Q20 8 12 8H-16Q-26 8 -26 -4Z', '#d8c3b0'),
      shape('M19 -29Q14 -41 5 -40M24 -28Q22 -40 13 -43', 'none', { line: '#8a6f5c', w: 3 }),
      shape('M28 -14L27 -6L24 -13Z', '#a98d78'),
      shape('M-26 -8L-32 -14', 'none', { line: '#a98d78', w: 4 }),
      '<circle cx="25" cy="-22" r="1.8" fill="#4b2340"/>',
    ),
  );
/** A door. `k` (0 to 1) is how far it is open. */
const door = (x: number, y: number, k = 0, inside = '', { c = 'lav', w = 92, h = 160, name = '', o = 1 } = {}) => {
  const leaf = w * (1 - 0.86 * k);
  return `<g opacity="${o}">${J(
    shape(`M${x - w / 2 - 5} ${y + h / 2}V${y - h / 2 - 5}H${x + w / 2 + 5}V${y + h / 2}`, 'card', { line: LINE, w: 2 }),
    k > 0.5 && inside,
    `<rect x="${x - w / 2}" y="${y - h / 2}" width="${leaf}" height="${h}" rx="4" fill="var(--${c})"/>`,
    k < 0.1 && `<circle cx="${x + w / 2 - 11}" cy="${y + 8}" r="4" fill="${LINE}"/>`,
    k < 0.1 && name && txt(x, y - 20, name, 30),
  )}</g>`;
};
const X = [66, 180, 294];

const SCENES: Scene[] = [
  [
    'The game',
    9,
    'Behind one door is a car. Behind the other two are goats. Asha wants the car, and picks door 1.',
    (s) => {
      const k = s < 2.4 ? grow(s, 0.3, 1) : 1 - grow(s, 3, 3.8);
      return J(
        X.map((x, i) => door(x, 150, k, i === 1 ? car(x + 6, 190, 1) : goat(x + 6, 196, 1), { name: `${i + 1}`, c: i === 0 && s > 5 ? 'hot' : 'lav' })),
        during(s, 0.9, 3.2, txt(180, 300, 'One possible set-up', 17)),
        s > 5 && mark(66, 240, 'Asha’s pick'),
        fade(s, 6.4, 214, 312, 'Chance it hides the car: 1 in 3', 17),
      );
    },
  ],
  [
    'A goat appears',
    6,
    'The host knows where the car is, and opens a door that hides a goat. Here it is door 3. Should Asha switch to door 2?',
    (s) => {
      const k = grow(s, 0.5, 1.5);
      return J(
        X.map((x, i) => door(x, 150, i === 2 ? k : 0, goat(x + 6, 196), { name: `${i + 1}`, c: i === 0 ? 'hot' : 'lav' })),
        mark(66, 240, 'Asha’s pick'),
        s > 3 && arc([72, 58], [174, 58], -56, { w: 3, k: grow(s, 3, 3.9) }),
        fade(s, 3.2, 180, 322, 'Stay with 1, or switch to 2?', 19),
      );
    },
  ],
  [
    'Not half and half',
    9.5,
    'Two doors are left, so it feels like 50/50. It is not. The first pick was right 1 time in 3, and a goat does not change that.',
    (s) => {
      const open = grow(s, 4.4, 5.2);
      const k = grow(s, 5.6, 6.8);
      return J(
        X.map((x, i) => door(x, 128, i === 2 ? open : 0, goat(x + 6, 170), { name: `${i + 1}`, c: i === 0 ? 'hot' : 'lav', h: 136 })),
        s > 0.5 && shape('M22 212V222H110V212', 'none', { line: '#d9578f' }),
        s > 0.5 && node(66, 252, '1/3', { c: 'hot', w: 72, h: 44, z: 21 }),
        s > 2 && shape(`M136 212V222H${338 - 114 * k}V212`, 'none', { line: LINE }),
        s > 2 && node(237 - 57 * k, 252, '2/3', { c: 'butter', w: 92, h: 44, z: 21 }),
        during(s, 2.2, 5, txt(237, 304, 'shared by doors 2 and 3', 15)),
        fade(s, 7, 196, 312, 'Now all on door 2', 18),
      );
    },
  ],
  [
    'Play every case',
    11,
    'Check it. Asha picks door 1 and always switches. The car can be in three places, and switching wins in two of them.',
    (s) =>
      J(
        range(3).map((r) => {
          const t = 0.4 + r * 2.8;
          if (s < t) return '';
          const y = 62 + r * 100;
          const shown = r === 2 ? 1 : 2;
          const last = r === 0 ? 2 : r;
          const openDoor = r === 0 ? 1 : shown;
          const final = r === 0 ? 2 : last;
          const k = grow(s, t + 0.7, t + 1.2);
          const end = grow(s, t + 1.6, t + 2);
          return during(
            s,
            t,
            99,
            J(
              range(3).map((i) =>
                door(
                  48 + i * 76,
                  y,
                  i === openDoor ? k : i === final ? end : 0,
                  i === r ? car(48 + i * 76 + 4, y + 16, 0.62) : goat(48 + i * 76 + 5, y + 18, 0.62),
                  { w: 52, h: 70, c: i === 0 ? 'hot' : 'lav' },
                ),
              ),
              end > 0.3 && node(296, y, r === 0 ? 'Loses' : 'Wins', { c: r === 0 ? 'alarm' : 'mint', w: 92, h: 42, z: 17 }),
            ),
          );
        }),
        s > 8.9 && txt(180, 344, 'Switching wins 2 out of 3', 19),
      ),
  ],
  [
    'Try 100 doors',
    8.5,
    'Pick 1 door out of 100. The host opens 98 goat doors and leaves one shut. Would you still trust your first pick?',
    (s) => {
      const open = Math.floor(clamp((s - 1.2) / 3.6) * 98);
      let seen = 0;
      return J(
        range(100).map((i) => {
          const keep = i === 0 || i === 66;
          const gone = !keep && seen++ < open;
          const x = 36 + (i % 10) * 32;
          const y = 26 + Math.floor(i / 10) * 27;
          return `<rect x="${x - 9}" y="${y - 11}" width="18" height="22" rx="3" fill="var(--${i === 0 ? 'hot' : i === 66 && s > 5 ? 'butter' : 'lav'})" opacity="${gone ? 0.18 : 1}"/>`;
        }),
        s > 5 && shape('M25 13H47V39H25Z', 'none', { line: '#d9578f', w: 3 }),
        s > 5 && shape('M217 175H239V201H217Z', 'none', { line: LINE, w: 3 }),
        s > 5.2 && node(92, 322, 'Yours: 1%', { c: 'hot', w: 136, h: 46, z: 18 }),
        s > 6.4 && node(262, 322, 'The other: 99%', { c: 'butter', w: 164, h: 46, z: 18 }),
      );
    },
  ],
  [
    'The rule that matters',
    10,
    `It works because the host ${term('monty-hall-knows', 'knows')}. If the host opens a door by luck and it happens to be a goat, then it really is 50/50.`,
    (s) => {
      // Asha holds door 1. The car is at door `c`, and the host opens door `h` without knowing.
      const cases = [
        [1, 2],
        [1, 3],
        [2, 3],
        [3, 2],
        [2, 2],
        [3, 3],
      ];
      return J(
        txt(92, 28, 'car, and door opened', 15),
        cases.map(([c, h], r) => {
          const y = 62 + r * 46;
          const spoiled = c === h;
          return (
            s > 0.4 + r * 0.7 &&
            during(
              s,
              0.4 + r * 0.7,
              99,
              J(
                `<g opacity="${spoiled && s > 5 ? 0.35 : 1}">${range(3)
                  .map((i) => cell(44 + i * 48, y, i + 1 === h && !spoiled ? '' : '', { c: i === 0 ? 'hot' : 'lav', w: 42, h: 38, o: i + 1 === h ? 0.35 : 1 }))
                  .join('')}${car(44 + (c - 1) * 48, y + 5, 0.46)}${spoiled ? '' : goat(44 + (h - 1) * 48, y + 6, 0.46)}</g>`,
                s > 5 &&
                  node(266, y, spoiled ? 'car shown, game over' : c === 1 ? 'Staying wins' : 'Switching wins', {
                    c: spoiled ? 'card' : c === 1 ? 'hot' : 'mint',
                    w: 164,
                    h: 36,
                    z: 14,
                    o: spoiled ? 0.6 : 1,
                  }),
              ),
            )
          );
        }),
        fade(s, 7.4, 180, 342, 'Goat shown: 2 cases against 2', 17),
      );
    },
    'bayes',
  ],
  [
    'Recap',
    9,
    'When someone gives you new information, ask how they chose it. A choice made by someone who knows tells you more.',
    recap([
      ['First pick', 'right 1 time in 3'],
      ['The host', 'never opens the car door'],
      ['Switching', 'wins 2 times in 3'],
      ['100 doors', 'the same idea, easy to see'],
      ['If by luck', 'then it is 50/50'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'The three doors',
    summary: 'Why you should switch',
    scenes: SCENES,
    more: [
      ['#bayes', 'What a positive test means'],
      ['#birthday', 'The birthday surprise'],
    ],
  },
  words: {
    'monty-hall-knows': [
      'The host knows',
      'The host always opens a different door from yours, and always one with a goat. This puzzle is often called the Monty Hall problem, after a TV host.',
    ],
  },
  questions: [
    [
      'Two doors are left. Why is it not 50/50?',
      [
        'Two choices do not have to be equally likely.',
        'Your first pick was made when there were three doors, so it is right 1 time in 3.',
        'In the other 2 times in 3, the host has to leave the car behind the last door.',
      ],
    ],
    [
      'Can switching lose?',
      [
        'Yes, 1 time in 3, when your first pick was the car.',
        'A good choice can still lose once.',
        'Play many games and switching wins about twice as often as staying.',
      ],
    ],
    [
      'What changes if the host does not know where the car is?',
      [
        'Sometimes the host would show the car by accident.',
        'If a goat appears by luck, staying and switching are equal.',
        'The same open door means different things, depending on how it was chosen.',
      ],
    ],
  ],
};
