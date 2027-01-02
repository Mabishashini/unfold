import { term } from '../../content/terms';
import { mix, recap, seg, txt, type Scene } from '../../draw';
import { dot, fade, grow, J, range } from '../../stories/kit';
import { axes, plot, shape } from '../../stories/shapes';
import type { Page } from '..';

const LINE = '#8d76c4';
/** Where person `i` of round `r` stands. */
const stand = (r: number, i: number): [number, number] => [14 + ((i + 0.5) / 2 ** r) * 332, 34 + r * 54];
/** 128 leaves on a round pond, from the middle outwards, each with the same share of the water. */
const PADS = range(128).map((i) => {
  const r = 133 * Math.sqrt((i + 0.5) / 128);
  const a = i * 2.39996;
  return [(180 + r * Math.cos(a)).toFixed(1), (152 + r * Math.sin(a)).toFixed(1)];
});
const SIZE = [15, 13, 11, 9, 7, 4.2];

const SCENES: Scene[] = [
  [
    'Forward this',
    10,
    'Asha sends a message to two people. Each of them sends it to two more, and so on. Every round has twice as many people.',
    (s) => {
      const t = (r: number) => 0.4 + (r - 1) * 1.6;
      return J(
        range(6).flatMap((r) =>
          range(2 ** r).map((i) => {
            if (!r) return '';
            const k = grow(s, t(r), t(r) + 0.9);
            const a = stand(r - 1, Math.floor(i / 2));
            const b = stand(r, i);
            return k > 0 && shape(`M${a}L${mix(a[0], b[0], k)} ${mix(a[1], b[1], k)}`, 'none', { line: LINE, w: 1.4, o: 0.7 });
          }),
        ),
        range(6).flatMap((r) =>
          range(2 ** r).map((i) => {
            const k = r ? grow(s, t(r), t(r) + 0.9) : 1;
            const a = r ? stand(r - 1, Math.floor(i / 2)) : stand(0, 0);
            const b = stand(r, i);
            return k > 0 && dot(mix(a[0], b[0], k), mix(a[1], b[1], k), SIZE[r], r ? '#ec7fae' : '#8d76c4');
          }),
        ),
        fade(s, 0, 222, 40, 'Asha', 17),
        txt(
          180,
          340,
          `Round ${Math.max(0, range(6).filter((r) => r && s > t(r) + 0.5).length)}: ${2 ** Math.max(0, range(6).filter((r) => r && s > t(r) + 0.5).length)} people`,
          20,
        ),
      );
    },
  ],
  [
    'Slow, slow, then huge',
    12,
    `This is ${term('exponential-word', 'exponential growth')}. Round 10 reaches about a thousand people, round 20 a million, and round 30 a billion.`,
    (s) => {
      const n = Math.min(30, Math.max(0, Math.floor((s - 0.4) * 3.6)));
      const people = 2 ** n;
      return J(
        axes(26, 262, 310, 150, 'rounds'),
        // The scale follows the newest bar, so the earlier ones keep shrinking.
        range(n + 1).map((i) => {
          const h = 140 * 2 ** (i - n);
          return h > 0.6 && `<rect x="${30 + i * 9.8}" y="${262 - h}" width="8" height="${h}" rx="2" fill="var(--${i === n ? 'hot' : 'lav'})"/>`;
        }),
        txt(180, 34, `Round ${n}`, 18),
        txt(180, 68, people.toLocaleString('en-US'), 25),
        txt(180, 90, 'new people', 15),
        fade(s, 9.4, 180, 330, 'The last bar is bigger than all before it', 16),
      );
    },
    'compound-interest',
  ],
  [
    'Fold a sheet',
    12,
    'Paper is about 0.1 mm thick, and every fold doubles it. You would soon get stuck. But if you could fold it 42 times?',
    (s) => {
      const steps = [
        [7, '1.3 cm', 'a 250-page book'],
        [10, '10 cm', 'a tea mug'],
        [23, '839 m', 'the tallest building'],
        [42, '440,000 km', 'past the Moon'],
      ] as const;
      const at = Math.min(3, Math.floor(Math.max(0, s - 0.3) / 2.7));
      const u = s - 0.3 - at * 2.7;
      const k = grow(u, 0, 1.3);
      const [folds, size, like] = steps[at];
      const h = 210 * k;
      const ref = [
        // Each drawing stands on the ground, at the same scale as the stack of paper.
        // A book lying flat, seen from its edge: two covers, a spine and the pages.
        shape('M196 64H344V250H196Z', '#fff') +
          shape(
            range(11)
              .map((i) => `M206 ${80 + i * 15.5}H344`)
              .join(''),
            'none',
            { line: '#d5c4fb', w: 1.5 },
          ) +
          shape('M344 52H204Q188 52 188 68V246Q188 262 204 262H344V250H208Q200 250 200 242V72Q200 64 208 64H344Z', '#8fcfb4'),
        shape('M192 66H258V246Q258 262 242 262H208Q192 262 192 246Z', 'mint') + shape('M258 104Q300 104 300 150T258 204', 'none', { line: '#8fcfb4', w: 12 }),
        shape('M206 262V200H214V150H220V104H225V56H227V104H232V150H238V200H246V262Z', 'mint'),
        dot(226, 79, 30, '#ddd6c8') + dot(216, 71, 7, '#c6beae') + dot(236, 87, 9, '#c6beae') + dot(222, 95, 4, '#c6beae'),
      ][at];
      return J(
        shape('M20 262H340', 'none', { line: LINE, w: 2 }),
        ref,
        h > 1 && `<rect x="76" y="${262 - h}" width="76" height="${h}" rx="3" fill="var(--hot)"/>`,
        h > 20 &&
          shape(
            range(13)
              .map((i) => 262 - (h * (i + 1)) / 14)
              .map((y) => `M76 ${y}H152`)
              .join(''),
            'none',
            { line: '#fff', w: 1.5, o: 0.7 },
          ),
        txt(114, 34, `${folds} folds`, 20),
        txt(114, 292, size, 20),
        txt(252, 292, like, 16),
        fade(s, 9.6, 180, 336, 'The Moon is about 384,000 km away', 16),
      );
    },
  ],
  [
    'The last step',
    11,
    'A plant on a pond doubles every day and covers it on day 30. When was it half covered? Not day 15. Day 29.',
    (s) => {
      // Quick through the early days, slow for the last three. 128 leaves fill the pond, so day 23 has one.
      const day = s < 4.6 ? 23 + Math.min(4, Math.floor(Math.max(0, s - 0.5) * 1.1)) : s < 6 ? 28 : s < 8.2 ? 29 : 30;
      const since = day < 28 ? s - 0.5 - (day - 23) / 1.1 : s - [4.6, 6, 8.2][day - 28];
      const now = 2 ** (day - 23);
      const k = day === 23 ? grow(s, 0.1, 0.8) : grow(since, 0, 0.7);
      return J(
        '<circle cx="180" cy="152" r="143" fill="var(--sky)"/>',
        PADS.slice(0, now).map(([x, y], i) => {
          const z = i < now / 2 && day > 23 ? 1 : k;
          return (
            z > 0 &&
            `<path transform="translate(${x} ${y}) rotate(${(i * 47) % 360}) scale(${z})" d="M3 0L11.6 -3.4A12.1 12.1 0 1 0 11.6 3.4Z" stroke="#e6f6ee" fill="${i % 3 ? '#9fd8bb' : '#8ccdac'}"/>`
          );
        }),
        txt(
          180,
          332,
          `Day ${day}: ${day === 30 ? 'full' : day === 29 ? 'half covered' : day === 28 ? 'a quarter covered' : `${((100 * now) / 128).toFixed(now > 2 ? 0 : 1)}% covered`}`,
          22,
        ),
      );
    },
  ],
  [
    'Why it surprises us',
    8.5,
    'We expect steady growth: the same amount added each time. At the start both look alike, so the danger is easy to miss.',
    (s) =>
      J(
        axes(34, 286, 300, 236, 'time'),
        shape('M34 286V244H124V286Z', 'butter', { o: s > 4 ? 0.9 : 0 }),
        plot(34, 286, 290, 230, (t) => 0.02 + t * 0.3, grow(s, 0.3, 2.4), LINE),
        plot(34, 286, 290, 230, (t) => 0.02 * 50 ** t, grow(s, 1.4, 5)),
        fade(s, 2.2, 290, 262, 'adding', 17),
        fade(s, 5, 214, 112, 'doubling', 17, 'fill:var(--hotink)'),
        fade(s, 6, 104, 228, 'hard to tell apart', 15),
      ),
  ],
  [
    'Nothing doubles for ever',
    8,
    'Real growth meets a limit. The message slows down when most people have already seen it. The curve bends into an S.',
    (s) => {
      const f = (t: number) => 0.9 / (1 + Math.exp(-(t - 0.5) * 13));
      const k = seg(s, 0.3, 5.5);
      const lit = Math.round((f(k) / 0.9) * 60);
      return J(
        axes(30, 232, 306, 190, 'time'),
        shape('M30 61H336', 'none', { line: LINE, w: 2, more: 'stroke-dasharray="6 6"' }),
        plot(30, 232, 296, 190, (t) => 0.9 * Math.exp((t - 0.5) * 13) * 0.98, Math.min(k, 0.505), '#e0b040', 3),
        plot(30, 232, 296, 190, f, k),
        fade(s, 0.4, 100, 52, 'everyone', 15),
        fade(s, 3.6, 104, 150, 'like doubling', 15),
        fade(s, 5.6, 284, 126, 'nobody left to tell', 15),
        range(60).map((i) => dot(27 + (i % 20) * 16, 288 + Math.floor(i / 20) * 20, 6, (i * 23) % 60 < lit ? '#ec7fae' : '#d5c4fb')),
      );
    },
  ],
  [
    'Recap',
    9,
    'When something doubles, ask how long one doubling takes. Then count doublings, not days.',
    recap([
      ['Each step', 'times 2, not plus 2'],
      ['10 doublings', 'about 1,000 times'],
      ['20 doublings', 'about a million times'],
      ['Half full', 'one doubling before full'],
      ['In real life', 'a limit always comes'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Exponential growth',
    summary: 'Slow, slow, then everything',
    scenes: SCENES,
    more: [
      ['#compound-interest', 'Compound interest'],
      ['#big-o', 'Big O'],
    ],
  },
  words: {
    'exponential-word': [
      'Exponential growth',
      'In every equal step of time it is multiplied by the same number, such as 2, or 1.1. It does not have to be fast at first.',
    ],
  },
  questions: [
    [
      'People say “exponential” when they mean “very fast”. What is the real meaning?',
      [
        'It is multiplied by the same number in every step.',
        'It can be slow for a long time: money growing 5% a year is exponential too.',
        'Something that adds a huge fixed amount each day is fast, but not exponential.',
      ],
    ],
    [
      'Cases of an illness double every 3 days. There are 100 today. How many in 30 days, if nothing changes?',
      [
        '30 days hold 10 doublings.',
        '10 doublings multiply by 1,024, so about 100,000.',
        '“If nothing changes” matters: people become immune or act differently, so real growth slows.',
      ],
    ],
    [
      'Why can you not fold real paper 42 times?',
      [
        'Each fold doubles the thickness and halves the area.',
        'Soon the folded edge needs more paper than you have left.',
        'The 42 folds are only a sum, to show how fast doubling runs away.',
      ],
    ],
  ],
};
