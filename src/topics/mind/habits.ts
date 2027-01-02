import { term } from '../../content/terms';
import { clamp, mix, recap, seg, tag, txt, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, J, range } from '../../stories/kit';
import { arc, axes, mark, shape } from '../../stories/shapes';
import type { Page } from '..';

const PINK = '#d9578f';
const LINE = '#8d76c4';
/** A bedside lamp. (x, y) is the middle. */
const lamp = (x: number, y: number, on: number, z = 1) =>
  `<g transform="translate(${x} ${y}) scale(${z})">${J(
    on > 0 && shape('M-18 -6L-46 44H46L18 -6Z', 'butter', { o: 0.75 * on }),
    shape('M0 -6V34', 'none', { line: LINE, w: 5 }),
    shape('M-20 40a20 8 0 0 1 40 0Z', LINE),
    shape('M-13 -36H13L26 -4H-26Z', on > 0.5 ? '#ffd66e' : 'lav'),
  )}</g>`;
/** An open book. `k` opens it. */
const book = (x: number, y: number, k = 1, z = 1) =>
  `<g transform="translate(${x} ${y}) scale(${z})">${J(
    shape(`M0 -18Q${-20 * k} -30 ${-40 * k - 2} -20V20Q${-20 * k} 10 0 22Z`, 'card', { line: LINE, w: 2.5 }),
    shape(`M0 -18Q${20 * k} -30 ${40 * k + 2} -20V20Q${20 * k} 10 0 22Z`, 'card', { line: LINE, w: 2.5 }),
    k > 0.9 && shape('M-31 -8Q-20 -12 -9 -6M-31 4Q-20 0 -9 6M31 -8Q20 -12 9 -6M31 4Q20 0 9 6', 'none', { line: '#d5c4fb', w: 3 }),
  )}</g>`;
/** The calm feeling after: a slow, soft wave inside a round. */
const calm = (x: number, y: number, s: number, z = 1) =>
  `<g transform="translate(${x} ${y}) scale(${z})">${J(
    dot(0, 0, 30 + 3 * Math.sin(s * 1.6), '#c9f0df', 0.6),
    dot(0, 0, 24, '#c9f0df'),
    shape('M-15 0Q-7.5 -9 0 0T15 0', 'none', { line: '#4b9a7c', w: 3.5 }),
  )}</g>`;

const SCENES: Scene[] = [
  [
    'Without a decision',
    7.6,
    'Did you lock the door today? You probably did, but you may not remember it. Your hands did it without a decision.',
    (s) => {
      const turn = 90 * grow(s, 1.9, 2.9);
      const slide = mix(90, 0, grow(s, 0.3, 1.4));
      const bolt = 34 * grow(s, 2.1, 2.9);
      return J(
        shape('M0 0H360V360H0Z', 'sky', { o: 0.5 }),
        shape('M60 24H236V344H60Z', 'peach', { line: LINE, w: 3 }),
        shape('M88 52H208V150H88ZM88 226H208V316H88Z', 'none', { line: '#d9a888', w: 3 }),
        shape('M246 24H300V344H246Z', 'lav'),
        shape('M248 168H284V206H248Z', '#4b2340'),
        shape(`M${226} 178H${228 + bolt}V196H226Z`, '#b9a9c9', { line: LINE, w: 2 }),
        shape('M176 158H236V216H176Z', 'card', { line: LINE, w: 2.5 }),
        // The key slides in and turns.
        `<g transform="translate(${202 - slide} 187) rotate(${turn})">${J(
          shape('M-44 -14a14 14 0 1 0 .1 0ZM-44 -6a6 6 0 1 1 -.1 0Z', '#f0c34e', { line: '#b98a1e', w: 2, more: 'fill-rule="evenodd"' }),
          shape('M-30 0H8M-4 0V9M4 0V9', 'none', { line: '#d9a52c', w: 6 }),
        )}</g>`,
        s > 3.4 && tag(s, 3.4, 148, 272, 'Locked', 20),
      );
    },
  ],
  [
    'The loop',
    9.6,
    `Each night Meena switches on her lamp. That is the ${term('habits-cue', 'cue')}. The action follows: she reads. The reward, feeling calm, makes her want to repeat it.`,
    (s) =>
      J(
        lamp(180, 76, grow(s, 0.3, 0.9), 1.15),
        txt(262, 80, 'Cue: lamp', 16),
        arc([226, 122], [286, 196], -18, { k: seg(s, 1.5, 2.3), w: 4 }),
        s > 2.3 && book(282, 242, grow(s, 2.3, 3.1), 1.1),
        fade(s, 2.7, 272, 300, 'Action: read', 16),
        arc([216, 262], [134, 262], -18, { k: seg(s, 4.1, 4.9), w: 4 }),
        s > 4.9 && calm(78, 240, s, 1.15),
        fade(s, 5.1, 86, 300, 'Reward: calm', 16),
        arc([72, 192], [132, 116], -18, { k: seg(s, 6.5, 7.3), w: 4 }),
        s > 7.3 && txt(180, 208, 'again', 18, ALERT),
      ),
  ],
  [
    'What repeating does',
    10,
    'At first the lamp leads to questions: read now, or later? After many nights, the lamp leads straight to the book.',
    (s) => {
      const k = clamp((s - 1) / 6.4);
      const nights = Math.max(1, Math.round(60 * k ** 1.5));
      // Early trips go over the top, later ones go straight.
      const trips = [0.5, 2.5, 4.2, 5.5, 6.5, 7.3];
      const now = trips.findIndex((a, i) => s >= a && s < a + [1.8, 1.4, 1, 0.75, 0.6, 0.5][i]);
      const q = now < 0 ? 0 : (s - trips[now]) / [1.8, 1.4, 1, 0.75, 0.6, 0.5][now];
      const over = now < 2;
      return J(
        shape('M84 200Q180 60 276 200', 'none', { line: 'line', w: mix(6, 1.5, k), o: 1 - 0.75 * k }),
        shape('M100 232H258', 'none', { line: PINK, w: mix(1, 15, k), o: 0.35 + 0.65 * k }),
        `<g opacity="${1 - 0.72 * k}">${bar(122, 42, 116, 62, 'card')}${txt(180, 69, 'Read now?', 15)}${txt(180, 89, 'Or later?', 15)}</g>`,
        lamp(62, 228, 1, 1.1),
        book(300, 232, 1, 1.05),
        now >= 0 &&
          (over
            ? dot((1 - q) ** 2 * 84 + 2 * q * (1 - q) * 180 + q * q * 276, (1 - q) ** 2 * 200 + 2 * q * (1 - q) * 60 + q * q * 200, 9, '#a83a74')
            : dot(mix(104, 254, q), 232, 9, '#a83a74')),
        txt(180, 318, `${nights === 1 ? 'night' : 'after'} ${nights}${nights === 1 ? '' : ' nights'}`, 19),
      );
    },
  ],
  [
    'Same place, same moment',
    9.6,
    'A habit grows between a cue and an action. Four nights with one cue strengthen one link. Four different cues leave four weak ones.',
    (s) => {
      const n = clamp((s - 0.4) / 5) * 4;
      const hop = (i: number) => clamp(n - i);
      const run = (i: number, x1: number, y1: number, x2: number, y2: number) => {
        const k = hop(i);
        return k > 0 && k < 1 && dot(mix(x1, x2, k), mix(y1, y2, k), 7, '#a83a74');
      };
      const ys = [196, 236, 276, 316];
      return J(
        n > 0 && shape('M100 84H250', 'none', { line: PINK, w: 1 + 4 * n }),
        lamp(62, 80, 1, 1),
        book(296, 84, 1, 1),
        range(4).map((i) => run(i, 104, 84, 250, 84)),
        shape('M20 154H340', 'none', { line: 'line', w: 1.4, o: 0.5 }),
        ys.map((y, i) => hop(i) > 0 && shape(`M100 ${y}L${mix(100, 250, hop(i))} ${mix(y, 256, hop(i))}`, 'none', { line: PINK, w: 2 })),
        ys.map((y, i) => run(i, 100, y, 250, 256)),
        ['bed', 'sofa', 'bus', 'desk'].map((t, i) => J(bar(20, ys[i] - 16, 80, 32, 'lav'), txt(60, ys[i] + 5, t, 15))),
        book(296, 256, 1, 1),
        s > 6 && J(fade(s, 6, 178, 130, 'one stronger link', 15, ALERT), fade(s, 6, 290, 318, 'four weak ones', 15, ALERT)),
      );
    },
  ],
  [
    'How long?',
    10.4,
    `You may hear “21 days”. One study followed 96 people. Where the pattern was clear, it took 18 to 254 days. The ${term('habits-median', 'median')} was 66.`,
    (s) => {
      const x = (d: number) => 26 + (d / 260) * 308;
      return J(
        shape(`M${x(0)} 200H${x(260)}`, 'none', { line: 'line', w: 3 }),
        [0, 50, 100, 150, 200, 250].map((d) => J(shape(`M${x(d)} 200v8`, 'none', { line: 'line', w: 2 }), txt(x(d), 228, `${d}`, 14))),
        txt(180, 252, 'days until it felt automatic', 15),
        bar(x(18), 158, (x(254) - x(18)) * grow(s, 1.8, 4.2), 30, 'lav'),
        s > 0.4 && J(shape(`M${x(21)} 152V106`, 'none', { line: '#8d76c4', w: 2.5, more: 'stroke-dasharray="4 6"' }), txt(x(21) + 24, 94, '“21 days”', 16)),
        s > 4.4 && J(shape(`M${x(66)} 156V190`, 'none', { line: PINK, w: 5 }), mark(x(66), 150, 'middle: 66', true)),
        fade(s, 2.2, x(18) + 12, 180, '18', 16),
        fade(s, 4, x(254) - 20, 180, '254', 16),
        s > 6.4 && tag(s, 6.4, 180, 306, 'People differ a lot', 20),
      );
    },
    'averages',
  ],
  [
    'A missed day',
    9,
    'Early repeats add the most. Later the line levels off. In that study, missing one day made almost no difference.',
    (s) => {
      const f = (d: number) => 0.92 * (1 - Math.exp(-d / 12));
      const far = 40 * clamp((s - 0.3) / 5);
      const at = (d: number) => [44 + (d / 40) * 282, 284 - f(d) * 206];
      const days = range(41).filter((d) => d <= far);
      const missed = 17;
      return J(
        axes(44, 284, 290, 214, 'days', 'feels automatic'),
        days
          .filter((d) => d !== missed)
          .map((d) => J(shape(`M${at(d)[0]} 283V${at(d)[1]}`, 'none', { line: '#d5c4fb', w: 4 }), dot(at(d)[0], at(d)[1], 3.6, PINK))),
        far > missed + 3 &&
          J(
            `<circle cx="${at(missed)[0]}" cy="${at(missed)[1] + 3}" r="5" fill="none" stroke="${LINE}" stroke-width="2.5" stroke-dasharray="3 3"/>`,
            txt(at(missed)[0] - 48, at(missed)[1] - 24, 'one day missed', 15),
          ),
        fade(s, 5.6, 256, 60, 'levels off', 16, ALERT),
      );
    },
  ],
  [
    'Recap',
    9.4,
    'To change a habit, work on the cue. Put the book on the pillow, and the phone in another room.',
    recap([
      ['Cue', 'starts it'],
      ['Reward', 'makes you want it again'],
      ['Repeat', 'same place, same moment'],
      ['Time needed', 'weeks to many months'],
      ['Missed a day', 'just go on tomorrow'],
    ]),
    'procrastination',
  ],
];

export const page: Page = {
  story: {
    title: 'How habits form',
    summary: 'Cue, action, reward, repeat.',
    scenes: SCENES,
    more: [
      ['#procrastination', 'Why we put things off'],
      ['#averages', 'Mean, median and mode'],
    ],
  },
  words: {
    'habits-cue': ['Cue', 'The signal that starts a habit. It can be a place, a time, a thing you see, a feeling, or the action you just finished.'],
    'habits-median': [
      'Median',
      'The middle person when everyone is put in order. Half needed fewer days and half needed more. The numbers come from Phillippa Lally and others, online in 2009. Only 39 of the 96 people gave a clear enough curve, and the study ran for 12 weeks, so the longest times are forecasts.',
      'averages',
    ],
  },
  questions: [
    [
      'Is a habit the same as doing something often?',
      [
        'Not quite. A habit is started by its cue, with little thought.',
        'You may visit a friend every week and still plan it each time.',
        'The test: would you start doing it in that place without deciding to?',
      ],
    ],
    [
      'Why do old habits come back in an old place?',
      [
        'The link between the cue and the action fades slowly.',
        'When the same cue returns, it can start the same action again.',
        'So it helps to remove the cue, or to give it a new action.',
      ],
    ],
    [
      'Do I need a big reward?',
      [
        'No. A small good feeling straight after the action is often enough.',
        'A reward that comes weeks later teaches the habit less.',
        'Choose a version of the action that you enjoy a little.',
      ],
    ],
  ],
};
