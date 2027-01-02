import { term } from '../../content/terms';
import { clamp, mix, recap, seg, tag, txt, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, J, left, range } from '../../stories/kit';
import { arc, axes, during, plot, shape } from '../../stories/shapes';
import type { Page } from '..';

const PINK = '#d9578f';
const LINE = '#8d76c4';
/** A laptop showing the report with `n` lines written. `open` (0 to 1) lights the screen. */
const laptop = (x: number, y: number, n = 0, open = 1, z = 1) =>
  `<g transform="translate(${x} ${y}) scale(${z})">${J(
    shape('M-70 -62a8 8 0 0 1 8 -8H62a8 8 0 0 1 8 8V34H-70Z', '#6b5596'),
    shape('M-62 -62H62V26H-62Z', open > 0.5 ? '#ffffff' : '#a895d0'),
    open > 0.5 && range(5).map((i) => bar(-48, -50 + i * 15, 96 * clamp(n - i) * (i % 3 === 2 ? 0.6 : 1), 7, 'lav')),
    shape('M-86 34H86L78 46H-78Z', LINE),
  )}</g>`;
/** A potted plant that stands up when it is watered. */
const plant = (x: number, y: number, k: number) =>
  `<g transform="translate(${x} ${y})">${J(
    shape(`M0 8Q0 -14 ${mix(18, 0, k)} ${mix(-20, -40, k)}`, 'none', { line: '#4b9a7c', w: 4 }),
    shape(`M0 -8q-26 ${mix(4, -12, k)} -28 ${mix(14, -24, k)}q22 -2 28 ${mix(-14, 24, k)}Z`, '#8fd6b6'),
    shape(`M2 -10q24 ${mix(4, -12, k)} 27 ${mix(14, -24, k)}q-22 -2 -27 ${mix(-14, 24, k)}Z`, '#8fd6b6'),
    shape('M-20 8H20L14 40H-14Z', 'peach', { line: LINE, w: 2 }),
  )}</g>`;
const tick = (x: number, y: number, k: number) => k > 0 && shape(`M${x - 9} ${y}l7 7l13 -15`, 'none', { line: '#4b9a7c', w: 4, o: clamp(k * 2) });

const SCENES: Scene[] = [
  [
    'Busy, but not with it',
    9.4,
    'Ravi’s report is due on Friday. First he sorts some papers, waters a plant and washes a cup. The page is still empty.',
    (s) => {
      const neat = grow(s, 0.3, 1.5);
      const wet = grow(s, 2.5, 3.7);
      const clean = grow(s, 4.5, 5.7);
      return J(
        laptop(180, 108, 0, 1, 1.25),
        shape('M14 306H346', 'none', { line: LINE, w: 4 }),
        // Papers straighten into a pile.
        range(4).map(
          (i) =>
            `<g transform="translate(${70 + [-18, 14, -8, 20][i] * (1 - neat)} ${298 - i * 9}) rotate(${[-16, 12, 22, -10][i] * (1 - neat)})">${shape('M-32 -4H32V4H-32Z', 'card', { line: LINE, w: 1.8 })}</g>`,
        ),
        plant(180, 264, wet),
        range(3).map((i) => {
          const k = seg(s, 2.3 + i * 0.3, 2.9 + i * 0.3);
          return k > 0 && k < 1 && dot(170 + i * 10, mix(196, 256, k), 4, '#7fb2f0');
        }),
        // The stain on the cup fades.
        shape('M262 256H310V290a14 14 0 0 1 -14 14H276a14 14 0 0 1 -14 -14Z', 'sky', { line: LINE, w: 2.2 }),
        shape('M310 266q18 0 18 13t-18 13', 'none', { line: LINE, w: 3.5 }),
        shape('M272 268q8 8 14 0t14 4v12q-12 8 -28 2Z', '#b98a6a', { o: 0.7 * (1 - clean) }),
        tick(70, 334, seg(s, 1.5, 1.9)),
        tick(180, 334, seg(s, 3.7, 4.1)),
        tick(286, 334, seg(s, 5.7, 6.1)),
        s > 6.6 && tag(s, 6.6, 180, 86, 'Report: 0 lines', 18),
      );
    },
  ],
  [
    'What he avoids',
    8.6,
    `Opening the page brings a bad feeling: boredom, doubt or worry. Turning away makes it drop at once. Ravi is escaping the ${term('procrastination-feeling', 'feeling')}, not the work.`,
    (s) => {
      const open = s > 0.6 && s < 4.6;
      const level = 0.12 + 0.76 * grow(s, 0.8, 3.6) - 0.68 * grow(s, 4.7, 5.5);
      return J(
        laptop(118, 156, 0, open ? 1 : 0, 1.12),
        during(s, 0.6, 4.4, txt(118, 250, 'page open', 17)),
        fade(s, 5, 118, 250, 'page closed', 17),
        // A tall meter for the feeling.
        bar(250, 60, 54, 230, 'card'),
        bar(256, 284 - 218 * level, 42, 218 * level, level > 0.5 ? 'alarm' : 'mint'),
        txt(277, 42, 'bad feeling', 16),
        s > 5.8 && tag(s, 5.8, 277, 324, 'Relief', 18),
      );
    },
  ],
  [
    'Relief is a reward',
    8.6,
    'That relief works like a reward. Each time Ravi turns away and feels better, turning away gets easier to repeat.',
    (s) => {
      const from = [0.5, 2.7, 4.6];
      const long = [1.9, 1.5, 1.2];
      const now = from.findIndex((a, i) => s >= a && s < a + long[i]);
      const past = from.filter((a, i) => s >= a + long[i]).length;
      const w = 3 + from.reduce((t, a, i) => t + 4.5 * seg(s, a, a + long[i]), 0);
      const q = now < 0 ? 0 : seg(s, from[now], from[now] + long[now]);
      const P = [180, 120],
        M = [300, 150],
        Q = [284, 262];
      const at = (i: number) => (1 - q) ** 2 * P[i] + 2 * q * (1 - q) * M[i] + q * q * Q[i];
      return J(
        shape('M180 120Q60 150 76 262', 'none', { line: LINE, w: 2, more: 'stroke-dasharray="3 8"' }),
        shape('M180 120Q300 150 284 262', 'none', { line: PINK, w, o: 0.75 }),
        laptop(180, 92, 0, 1, 0.95),
        bar(18, 262, 116, 54, 'card'),
        txt(76, 295, 'start', 18),
        bar(220, 262, 128, 54, past && s < from[past - 1] + long[past - 1] + 0.5 ? 'mint' : 'hot'),
        txt(284, 295, 'turn away', 18),
        now >= 0 && dot(at(0), at(1), 10, '#a83a74'),
        past > 0 && txt(284, 342, `relief ${past} ${past === 1 ? 'time' : 'times'}`, 16, ALERT),
      );
    },
    'habits',
  ],
  [
    'Across one term',
    9.6,
    'In a small 1997 study, students who often delayed reported less stress early in the term. Later they had more, and lower grades.',
    (s) =>
      J(
        axes(40, 270, 296, 190, '', 'stress'),
        plot(40, 270, 290, 190, (t) => 0.3 + 0.24 * t, seg(s, 0.3, 2.8), LINE),
        plot(40, 270, 290, 190, (t) => 0.12 + 0.8 * t ** 2.1, seg(s, 3, 6), PINK),
        txt(84, 296, 'early term', 15),
        txt(296, 296, 'late term', 15),
        fade(s, 2.6, 96, 190, 'on time', 16),
        fade(s, 5.8, 226, 112, 'often delays', 16, ALERT),
        fade(s, 6.6, 180, 334, 'A sketch of the pattern, not exact data', 14),
      ),
  ],
  [
    'Shrink the start',
    9.6,
    `So make the start feel smaller. “Write the report” is heavy. “Type the title” takes one minute, and the ${term('procrastination-next', 'next step')} is then easier to see.`,
    (s) => {
      const split = grow(s, 1.6, 2.8);
      const done = grow(s, 4, 5.2);
      const rows = ['type the title', 'list three points', 'write point one', 'write the rest'];
      return J(
        rows.map((t, i) => {
          const y = mix(92 + i * 36, 66 + i * 62, split);
          return J(bar(18, y - 24, 158, mix(37, 48, split), i === 0 && split > 0.9 ? 'mint' : 'lav'), split > 0.9 && fade(s, 2.7, 97, y + 5, t, 15));
        }),
        during(s, -1, 1.5, txt(97, 142, 'write the report', 16)),
        tick(198, 64, seg(s, 5.2, 5.6)),
        // The page fills: the title first, then a first line.
        bar(222, 62, 122, 176, 'card'),
        bar(238, 80, 78 * done, 14, 'hot'),
        range(3).map((i) => bar(238, 112 + i * 22, [90, 74, 84][i] * grow(s, 5.9 + i * 0.5, 6.5 + i * 0.5), 8, 'lav')),
        fade(s, 5.3, 283, 270, 'started', 17, ALERT),
      );
    },
  ],
  [
    'Pick the moment',
    9.4,
    `Then decide when. “When it is 9:00, I open the file.” Such ${term('procrastination-ifthen', 'if-then plans')} help on average, though how much varies between studies.`,
    (s) => {
      const k = grow(s, 0.4, 3);
      const t = 8 + k;
      const hand = (turn: number, long: number, w: number) =>
        shape(`M180 104L${(180 + long * Math.sin(turn * 6.2832)).toFixed(1)} ${(104 - long * Math.cos(turn * 6.2832)).toFixed(1)}`, 'none', {
          line: '#4b2340',
          w,
        });
      return J(
        dot(180, 104, 84, LINE),
        dot(180, 104, 77, '#ffffff'),
        range(12).map((i) => dot(180 + 66 * Math.sin((i * Math.PI) / 6), 104 - 66 * Math.cos((i * Math.PI) / 6), i === 9 ? 6 : 3, i === 9 ? PINK : LINE)),
        hand(t / 12, 38, 6),
        hand(t, 56, 4),
        dot(180, 104, 6, '#4b2340'),
        s > 3.3 && arc([180, 194], [180, 218], 0, { k: seg(s, 3.1, 3.9), w: 4 }),
        laptop(180, 288, 1 + 1.5 * grow(s, 4.8, 6.4), s > 4.1 ? 1 : 0, 0.92),
        fade(s, 3.2, 306, 110, '9:00', 22),
        s > 4.4 && left(272, 282, 'file open', 16),
      );
    },
  ],
  [
    'Recap',
    9,
    'If you have put something off today, skip the blame. Ask “what is the smallest first step?” and do only that.',
    recap([
      ['The cause', 'often a feeling, not time'],
      ['Relief', 'teaches us to avoid'],
      ['Later', 'less time, more stress'],
      ['First step', 'make it very small'],
      ['When', 'choose a clear moment'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Why we put things off',
    summary: 'Often about feelings, not time.',
    scenes: SCENES,
    more: [
      ['#habits', 'How habits form'],
      ['#multitasking', 'Multitasking'],
    ],
  },
  words: {
    'procrastination-feeling': [
      'Feeling',
      'Researchers such as Fuschia Sirois and Timothy Pychyl describe putting things off as a way to repair your mood now, at a cost to you later. It is not the only cause: a far-off deadline and being easily distracted matter too.',
    ],
    'procrastination-next': [
      'Next step',
      'One action you could do right now without planning, such as “open the file”. “Work on the report” is not a step, because you still have to decide what to do.',
    ],
    'procrastination-ifthen': [
      'If-then plan',
      'A plan that ties an action to a clear moment: “when X happens, I do Y”. Psychologists call it an implementation intention. It works best when you already want to do the thing.',
    ],
  },
  questions: [
    [
      'Is putting things off the same as being lazy?',
      [
        'No. Lazy means not wanting to make an effort at all.',
        'People who put things off often work hard, on something else.',
        'They usually want to do the task, and feel bad about the delay.',
        'Waiting on purpose, for a good reason, is not procrastination either.',
      ],
    ],
    [
      'Will a better timetable fix it?',
      [
        'Sometimes, when the real problem is an unclear or far-off deadline.',
        'But if the task feels bad, you can avoid the timetable too.',
        'So also ask what feels bad: is it boring, unclear, or scary to fail at?',
        'Then change that part: ask for help, make it smaller, or work beside a friend.',
      ],
    ],
    [
      'Does being hard on yourself help?',
      [
        'It may not. It adds one more bad feeling to the same task.',
        'In a 2010 study, students who forgave themselves for delaying before one exam delayed less before the next.',
        'That was one study, and it shows a link, not proof of a cause.',
      ],
    ],
    [
      'Some people say they work best under pressure. Do they?',
      [
        'A close deadline can help people focus.',
        'But it leaves no time to check, ask for help, or recover from a surprise.',
        'Feeling fast at the end is not the same as doing better work.',
      ],
    ],
  ],
};
