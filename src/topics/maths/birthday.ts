import { term } from '../../content/terms';
import { clamp, mix, recap, seg, tag, txt, type Scene } from '../../draw';
import { dot, fade, grow, J, range } from '../../stories/kit';
import { axes, ball, plot, shape } from '../../stories/shapes';
import type { Page } from '..';

/** A fixed list of numbers that look random, from 0 to 1. */
const rnd = (i: number) => {
  const v = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};
/** The chance that nobody matches, for a room of `n` people. */
const none = (n: number) => range(n).reduce((p, i) => (p * (365 - i)) / 365, 1);
const NONE = range(62).map(none);
const DAYS = range(23).map((i) => Math.floor(rnd(i + 400) * 365));
const dayAt = (d: number): [number, number] => [30 + (d % 23) * 13 + 5.5, 86 + Math.floor(d / 23) * 13 + 5.5];
const YEAR = range(365)
  .map((d) => `M${30 + (d % 23) * 13} ${86 + Math.floor(d / 23) * 13}h11v11h-11z`)
  .join('');

const ring = (i: number, n: number, r = 128): [number, number] => [180 + r * Math.sin((i / n) * Math.PI * 2), 158 - r * Math.cos((i / n) * Math.PI * 2)];
const STAGES = [
  [2, 1],
  [5, 10],
  [10, 45],
  [23, 253],
];

/** 119 used codes out of 10,000. The last one repeats an earlier one. */
const CODES = range(119).map((i) => Math.floor(rnd(i === 118 ? 31 : i + 1) * 10000));
const codeAt = (c: number): [number, number] => [40 + (c % 100) * 2.8, 18 + Math.floor(c / 100) * 2.8];

const SCENES: Scene[] = [
  [
    'The question',
    8,
    'There are 23 people in a room, and 365 days in a year. How likely is it that two of them share a birthday?',
    (s) =>
      J(
        txt(180, 40, '23 people, 365 days', 19),
        shape(YEAR, 'card'),
        DAYS.map((d, i) => {
          const k = grow(s, 0.3 + i * 0.2, 0.9 + i * 0.2);
          const [x, y] = dayAt(d);
          return k > 0 && dot(x, mix(56, y, k), 6.5);
        }),
        s > 5.6 && tag(s, 5.6, 180, 326, 'Is it 23 ÷ 365, about 6%?', 17),
      ),
  ],
  [
    'The usual mistake',
    7,
    'We tend to think of our own birthday. You against 22 others is only 22 chances, so a match with you is rare.',
    (s) =>
      J(
        range(22).map((i) => {
          const [x, y] = ring(i, 22, 126);
          const k = grow(s, 0.3 + i * 0.16, 0.8 + i * 0.16);
          return k > 0 && shape(`M180 158L${180 + (x - 180) * k} ${158 + (y - 158) * k}`, 'none', { line: '#d9578f', w: 2 });
        }),
        range(22).map((i) => ball(...ring(i, 22, 126), '', { r: 12, c: 'lav' })),
        ball(180, 158, 'You', { r: 28, c: 'hot', z: 17 }),
        fade(s, 4.6, 180, 332, '22 pairs: about a 6% chance', 18),
      ),
  ],
  [
    'Count the pairs',
    10,
    'But any two people may match. Count the pairs: 5 people make 10 pairs, and 23 people make 253.',
    (s) => {
      const at = Math.min(3, Math.floor(Math.max(0, s - 0.3) / 2.2));
      const [n, pairs] = STAGES[at];
      const k = clamp((s - 0.3 - at * 2.2) / 1.1);
      const all = range(n).flatMap((i) => range(i).map((j) => [j, i]));
      return J(
        shape(
          all
            .slice(0, Math.ceil(all.length * k))
            .map(([i, j]) => `M${ring(i, n).map((v) => v.toFixed(1))}L${ring(j, n).map((v) => v.toFixed(1))}`)
            .join('') || 'M0 0',
          'none',
          { line: '#d9578f', w: n > 10 ? 1 : 2.2, o: n > 10 ? 0.6 : 1 },
        ),
        range(n).map((i) => ball(...ring(i, n), '', { r: n > 10 ? 11 : 15, c: 'lav' })),
        txt(180, 334, `${n} people, ${pairs} ${pairs === 1 ? 'pair' : 'pairs'}`, 21),
      );
    },
  ],
  [
    'Work it out',
    11.5,
    `It is easier to work out the ${term('birthday-opposite', 'opposite')}: nobody matches. Each new person must miss every day already taken, and that gets harder.`,
    (s) => {
      const n = Math.max(1, Math.min(23, Math.floor((s - 0.2) * 2.6) + 1));
      return J(
        txt(180, 36, n < 2 ? 'Person 1: any day is fine' : `Person ${n}: ${366 - n} days still free`, 18),
        range(n).map((i) => {
          const h = NONE[i + 1] * 220;
          return `<rect x="${18 + i * 13}" y="${300 - h}" width="10" height="${h}" rx="3" fill="var(--${i === 22 ? 'hot' : 'lav'})"/>`;
        }),
        shape('M14 190H318', 'none', { line: '#d9578f', w: 2, more: 'stroke-dasharray="6 6"' }),
        txt(338, 195, '50%', 14),
        txt(166, 326, 'chance that nobody matches', 16),
        s > 9 && tag(s, 9, 250, 84, '49.3% at 23', 18),
      );
    },
  ],
  [
    'The answer',
    7,
    'So 23 people have a 50.7% chance of a match. With 50 people it is 97%. It is certain only with 366.',
    (s) => {
      const k = seg(s, 0.3, 4.5);
      const point = (n: number): [number, number] => [44 + (n / 60) * 280, 290 - (1 - NONE[n]) * 220];
      const at = (t: number) => {
        const n = Math.floor(t * 60);
        return 1 - mix(NONE[n], NONE[n + 1], t * 60 - n);
      };
      return J(
        axes(44, 290, 290, 226, 'people in the room', 'chance of a match'),
        plot(44, 290, 280, 220, at, k),
        s > 2.2 && shape(`M${point(23)[0]} 290V${point(23)[1]}H44`, 'none', { line: '#8d76c4', w: 1.8, more: 'stroke-dasharray="5 5"' }),
        s > 2.2 && dot(...point(23), 7),
        fade(s, 2.4, 226, 190, '23 people: 50.7%', 16),
        s > 4.1 && dot(...point(50), 7),
        fade(s, 4.3, 284, 124, '50 people: 97%', 16),
      );
    },
  ],
  [
    'Computers meet it too',
    9.5,
    'Random codes clash early as well. With 10,000 possible codes, just 119 random ones already give a 50% chance of a repeat.',
    (s) => {
      const n = Math.min(119, Math.floor(Math.max(0, s - 0.3) * 17));
      const [x, y] = codeAt(CODES[118]);
      return J(
        shape('M36 14H324V302H36Z', 'card'),
        CODES.slice(0, n).map((c) => dot(...codeAt(c), 3.4, '#8d76c4')),
        n === 119 && dot(x, y, 6, '#d9578f'),
        n === 119 && `<circle cx="${x}" cy="${y}" r="${13 + 2 * Math.sin(s * 4)}" fill="none" stroke="#d9578f" stroke-width="3"/>`,
        n < 119 ? txt(180, 334, `${n} codes used`, 18) : txt(180, 334, '119 used, and one repeats', 18),
      );
    },
    'hash-tables',
  ],
  [
    'Recap',
    9,
    'When something “amazing” happens in a group, ask how many pairs could have done it. Often it is not so amazing.',
    recap([
      ['23 people', '50.7% chance of a match'],
      ['Count pairs', '23 people make 253'],
      ['Easier sum', '100% minus “no match”'],
      ['A match with you', 'still rare, about 6%'],
      ['In computing', 'random IDs clash early'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'The birthday surprise',
    summary: '23 people, one shared birthday',
    scenes: SCENES,
    more: [
      ['#monty-hall', 'The three doors'],
      ['#hash-tables', 'Hash tables'],
    ],
  },
  words: {
    'birthday-opposite': ['The opposite', 'Something happens, or it does not. The two chances add up to 100%, so knowing one gives you the other.'],
  },
  questions: [
    [
      'Does this mean someone in a room of 23 probably shares your birthday?',
      ['No. That needs a match with one fixed day.', 'With 22 other people it is about 6%.', 'The 50.7% is for any two people, on any day.'],
    ],
    [
      'How do you work out the 50.7%?',
      [
        'Find the chance that nobody matches: 364/365 × 363/365, and so on, down to 343/365.',
        'That comes to 49.3%.',
        'Take it from 100%: 50.7%.',
        'This treats every day as equally likely and leaves out 29 February. Real birthdays are a little uneven, which makes a match slightly more likely.',
      ],
    ],
    [
      'Why does this matter when you choose random IDs or hashes?',
      [
        'Repeats become likely near the square root of the number of possible values, not near the full number.',
        'For 10,000 values, half a chance comes at 119.',
        'So use a much larger space, or check for a clash before saving.',
      ],
    ],
  ],
};
