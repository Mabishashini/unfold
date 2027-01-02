import { term } from '../../content/terms';
import { clamp, mix, recap, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, J, left, range } from '../../stories/kit';
import { during, say, shape } from '../../stories/shapes';
import type { Page } from '..';

const LINE = '#8d76c4';
const PINK = '#d9578f';
const NIGHT = '#4a5590';
const n = (v: number) => v.toFixed(1);
type Kind = 'awake' | 'dream' | 'light' | 'deep';
const COLOR: Record<Kind, string> = { awake: '#f0a95a', dream: PINK, light: '#9d86dc', deep: '#4a5590' };
/** Brain waves at time `t`: small and quick when awake, tall and slow in deep sleep. Values go from -1 to 1. */
const brain = (kind: Kind, t: number) => {
  const quick = 0.5 * Math.sin(t * 31) + 0.3 * Math.sin(t * 47 + 1) + 0.25 * Math.sin(t * 71 + 2);
  if (kind === 'awake') return 0.24 * quick;
  if (kind === 'dream') return 0.24 * (0.7 * Math.sin(t * 27 + 2) + 0.4 * Math.sin(t * 41) + 0.3 * Math.sin(t * 63));
  // Light sleep has short bursts of quick waves, called spindles.
  if (kind === 'light')
    return 0.3 * Math.sin(t * 11) + 0.16 * Math.sin(t * 19 + 1) + 0.4 * Math.sin(t * 52) * Math.exp(-((((t + 0.4) % 2.4) - 1.2) ** 2) / 0.045);
  return 0.78 * Math.sin(t * 4.2) + 0.14 * Math.sin(t * 9.1 + 1) + 0.05 * quick;
};
/** A strip of brain waves that runs past, like on a screen. */
const trace = (s: number, x: number, y: number, w: number, h: number, f: (t: number) => number, color: string, k = 1) =>
  k > 0 &&
  shape(`M${range(181).map((i) => `${n(x + (i / 180) * w * k)} ${n(y - f((i / 180) * k * (w / 90) + s * 0.55) * h)}`).join('L')}`, 'none', { line: color, w: 2.6 }); // prettier-ignore

/** One example night, 11 pm to 7 am. Each part: the stage, and the minute at which it ends. */
const PARTS: [Kind, number][] = [
  ['awake', 10], ['light', 30], ['deep', 80], ['light', 95], ['dream', 102],
  ['light', 130], ['deep', 168], ['light', 190], ['dream', 208],
  ['light', 250], ['deep', 265], ['light', 285], ['dream', 312],
  ['light', 375], ['dream', 410],
  ['light', 445], ['dream', 480],
]; // prettier-ignore
const stage = (m: number): Kind => (PARTS.find(([, end]) => m < end) ?? PARTS[PARTS.length - 1])[0];
const ROW: Record<Kind, number> = { awake: 0, dream: 1, light: 2, deep: 3 };
const X = (m: number) => 72 + (m / 480) * 272;
/** The stages of the night as a staircase. `to` is the minute reached. `cut` makes everything after it pale. */
const night = (to: number, top: number, step: number, cut = 999) =>
  J(
    PARTS.map(([kind, end], i) => {
      const from = i ? PARTS[i - 1][1] : 0;
      if (to <= from) return '';
      const stop = Math.min(end, to);
      const y = top + ROW[kind] * step;
      const lost = from >= cut;
      const pale = Math.max(from, Math.min(stop, cut));
      return J(
        i > 0 && shape(`M${n(X(from))} ${top + ROW[PARTS[i - 1][0]] * step}V${y}`, 'none', { line: LINE, w: 1.5, o: lost ? 0.3 : 1 }),
        // A part that runs past the cut is drawn in two pieces.
        [
          [from, pale, 1],
          [pale, stop, 0.28],
        ].map(([a, b, o]) => b > a && `<rect x="${n(X(a))}" y="${y - 11}" width="${n(X(b) - X(a))}" height="22" rx="3" fill="${COLOR[kind]}" opacity="${o}"/>`),
      );
    }),
  );
const names = (top: number, step: number) =>
  range(4).map(
    (i) => `<text x="62" y="${top + i * step + 5}" text-anchor="end" style="font-size:15px;font-weight:500">${['awake', 'REM', 'light', 'deep'][i]}</text>`,
  );
const hours = (y: number) =>
  [0, 120, 240, 360, 480].map((m, i) => say(X(m) + (i === 0 ? 8 : i === 4 ? -12 : 0), y, [['11 pm', '1 am', '3 am', '5 am', '7 am'][i]], 14));

const SCENES: Scene[] = [
  [
    'A busy night',
    10.5,
    'Asha goes to bed at 11 pm. From outside, little happens. But sensors on her head show that her brain keeps changing what it does.',
    (s) => {
      const m = 480 * clamp((s - 0.3) / 8.4);
      const kind = stage(m);
      const a = mix(-0.15, 1.15, m / 480);
      const clock = (23 * 60 + Math.floor(m / 10) * 10) % 1440;
      const rise = 2.5 * Math.sin(s * 1.7);
      return J(
        shape('M20 16H150V138H20Z', NIGHT),
        shape('M20 16H150V138H20Z', '#fbdcc2', { o: grow(m, 390, 470) }),
        `<clipPath id="sleep-window"><path d="M20 16H150V138H20Z"/></clipPath><g clip-path="url(#sleep-window)">${J(
          [[38, 40], [70, 110], [120, 36], [134, 98], [92, 62]].map(([x, y]) => dot(x, y, 1.8, '#fff', +(0.8 * (1 - grow(m, 380, 450))).toFixed(2))), // prettier-ignore
          dot(20 + 130 * a, 92 - 50 * Math.sin(Math.PI * clamp(a)), 13, '#fff1c9'),
        )}</g>`,
        shape('M20 16H150V138H20ZM85 16V138', 'none', { line: LINE, w: 4 }),
        bar(166, 16, 178, 122, 'card'),
        say(255, 46, [`${Math.floor(clock / 60) % 12 || 12}:${String(clock % 60).padStart(2, '0')} ${clock >= 1380 || clock >= 720 ? 'pm' : 'am'}`], 19),
        trace(s * 1.4, 176, 94, 158, 34, (t) => brain(kind, t), COLOR[kind]),
        // The bed, with Asha on her back.
        shape('M24 226V344M336 272V344', 'none', { line: '#a9795b', w: 9 }),
        shape('M28 290H332V322H28Z', '#fff'),
        shape('M28 316H332V326H28Z', '#a9795b'),
        shape('M36 292C32 262 50 254 92 258C106 260 108 282 102 292Z', '#e8dffd'),
        shape('M52 250C50 226 72 216 90 226C102 234 106 248 100 262C92 276 62 274 52 250Z', '#4b2340'),
        dot(84, 250, 20, '#e8b48f'),
        shape('M98 262H124V290H92Z', '#e8b48f'),
        shape(`M112 292C112 ${n(250 - rise)} 142 ${n(242 - rise)} 176 ${n(248 - rise)}C230 256 268 262 296 250C316 244 326 262 328 292Z`, 'sky', {
          line: LINE,
          w: 2,
        }),
        // Small sensors with wires to the screen.
        shape('M78 232C90 200 130 196 182 139M92 234C106 210 150 200 200 139', 'none', { line: LINE, w: 1.8 }),
        dot(78, 232, 4, PINK),
        dot(92, 234, 4, PINK),
      );
    },
  ],
  [
    'Going down',
    11.5,
    'As sleep gets deeper, brain waves grow slower and taller. Brain cells pause and fire together. In deep sleep she is hardest to wake.',
    (s) => {
      const rows: [Kind, string, number, number][] = [
        ['awake', 'Awake', 66, 0.3],
        ['light', 'Light sleep', 168, 2.7],
        ['deep', 'Deep sleep', 282, 5.3],
      ];
      return J(
        rows.map(([kind, name, y, a]) =>
          during(
            s,
            a,
            99,
            J(
              bar(16, y - 34, 328, kind === 'deep' ? 92 : 68, 'card'),
              left(20, y - 42, name, 16),
              trace(s, 28, y + (kind === 'deep' ? 12 : 0), 304, kind === 'awake' ? 34 : 44, (t) => brain(kind, t), COLOR[kind], grow(s, a, a + 1.4)),
            ),
          ),
        ),
        fade(s, 3.8, 246, 126, 'short, quick bursts', 15, ALERT),
        fade(s, 6.6, 266, 240, 'tall and slow', 15, ALERT),
      );
    },
  ],
  [
    'Dream sleep',
    12,
    `Then comes ${term('sleep-rem', 'REM sleep')}, with most of the vivid dreams. The brain is busy and the eyes dart about, but most body muscles are switched off.`,
    (s) => {
      // Quick jumps of the eye, with short rests.
      const jump = [0, 1, -1, 0.6, -0.8, 1, -0.3, 0.9, -1, 0];
      const look = (t: number) => {
        const q = ((t % 10) + 10) % 10;
        const i = Math.floor(q);
        return mix(jump[i], jump[(i + 1) % 10], grow(q - i, 0.72, 1));
      };
      const t = s * 1.6;
      const x = 180 + 46 * look(t);
      const off = clamp((s - 3.6) / 1);
      const row = (y: number, name: string, f: (q: number) => number, color: string, h: number) =>
        J(
          bar(16, y - 25, 328, 50, 'card'),
          left(28, y + 5, name, 15),
          shape(`M${range(171).map((i) => `${n(104 + i * 1.35)} ${n(y - f(t - 4 + (i / 170) * 4) * h)}`).join('L')}`, 'none', { line: color, w: 2.4 }), // prettier-ignore
        );
      return J(
        // A closed eye. The bulge of the eyeball moves under the lid.
        shape('M70 104Q180 8 290 104Q180 156 70 104Z', '#f0c3a4'),
        `<ellipse cx="${n(x)}" cy="90" rx="44" ry="33" fill="#fbe0cd"/>`,
        shape('M70 104Q180 156 290 104', 'none', { line: '#4b2340', w: 5 }),
        range(7).map((i) => {
          const u = 0.14 + i * 0.12;
          const px = 70 + 220 * u;
          const py = 104 + 52 * 2 * u * (1 - u);
          return shape(`M${n(px)} ${n(py)}l${n((u - 0.5) * 22)} 14`, 'none', { line: '#4b2340', w: 3.5 });
        }),
        shape('M84 50Q180 -6 276 50', 'none', { line: '#8a5a3c', w: 7 }),
        row(200, 'brain', (q) => brain('dream', q * 1.5), PINK, 46),
        row(260, 'eyes', look, '#4a86e8', 15),
        row(320, 'muscles', (q) => Math.sin(q * 57) * Math.sin(q * 23 + 1) * mix(1, 0.07, clamp((q + 4 - 5.8) / 0.8) * (off > 0 ? 1 : 0)), '#4b9a7c', 16),
      );
    },
  ],
  [
    'The whole night',
    14,
    'One round takes about 90 minutes, more or less. Early rounds have most of the deep sleep. Late rounds have most of the REM.',
    (s) => {
      const m = 480 * clamp((s - 0.3) / 8.5);
      return J(
        s > 9.2 && `<g opacity="${n(grow(s, 9.2, 9.8))}">${J(bar(X(28), 72, X(172) - X(28), 214, 'sky', 0.8))}</g>`,
        s > 10.2 && `<g opacity="${n(grow(s, 10.2, 10.8))}">${J(bar(X(280), 72, X(480) - X(280), 214, 'hot', 0.35))}</g>`,
        names(100, 54),
        range(4).map((i) => shape(`M72 ${100 + i * 54}H344`, 'none', { line: LINE, w: 1, o: 0.3 })),
        night(m, 100, 54),
        m < 480 && dot(+n(X(m)), 100 + ROW[stage(m)] * 54, 7, '#4b2340'),
        hours(312),
        s > 2.4 && J(shape(`M${X(10)} 50V44H${X(102)}V50`, 'none', { line: LINE, w: 2 }), fade(s, 2.4, X(62), 34, 'first round', 15)),
        fade(s, 9.4, X(100), 344, 'most deep sleep', 15.5, 'fill:#2f3d80'),
        fade(s, 10.4, X(385), 344, 'most REM', 15.5, ALERT),
      );
    },
  ],
  [
    'Practice while asleep',
    11.5,
    'What is sleep for? In rats, brain cells that fired along a path fire again in deep sleep, in order but faster. This seems to help memory.',
    (s) => {
      const at = (i: number, top: number): [number, number] => [56 + i * 62, top + (i % 2 ? -22 : 22)];
      const row = (top: number, on: (i: number) => number) =>
        J(
          shape(`M${range(5).map((i) => at(i, top).join(' ')).join('L')}`, 'none', { line: LINE, w: 3, o: 0.6 }), // prettier-ignore
          range(5).map((i) => {
            const [x, y] = at(i, top);
            return J(
              on(i) > 0 && dot(x, y, 22 + 7 * on(i), '#f5c95e', +(0.6 * on(i)).toFixed(2)),
              `<circle cx="${x}" cy="${y}" r="19" fill="${on(i) > 0.15 ? '#ffd66e' : '#e8dffd'}" stroke="${LINE}" stroke-width="2"/>`,
              say(x, y + 6, [`${i + 1}`], 16),
            );
          }),
        );
      const pulse = (t: number, long: number) => clamp(1 - Math.abs(t) / long);
      const q = (s - 5.2) % 1.3;
      return J(
        bar(12, 14, 336, 150, 'butter', 0.7),
        `<rect x="12" y="184" width="336" height="150" rx="10" fill="${NIGHT}" opacity=".28"/>`,
        left(28, 40, 'Day: walking a path', 16),
        row(100, (i) => pulse(s - 1 - i * 0.8, 0.6)),
        left(28, 210, 'Deep sleep: replay', 16),
        row(270, (i) => (s > 5.2 && s < 10.3 ? pulse(q - 0.15 - i * 0.12, 0.13) : 0)),
        s > 5.6 && s < 10.3 && fade(s, 5.6, 296, 210, 'again', 15, ALERT),
      );
    },
    'forgetting',
  ],
  [
    'When the night is cut',
    10,
    'Now an alarm rings at 5 instead of 7. Asha loses a quarter of this night, but more than half of its REM sleep.',
    (s) => {
      const cut = s > 1.6 ? 360 : 999;
      const k = grow(s, 3.2, 4.8);
      const q = grow(s, 5.6, 7.2);
      const meter = (y: number, name: string, now: number, right: string) =>
        J(
          left(20, y + 15, name, 15),
          bar(122, y, 180, 20, 'card'),
          `<rect x="122" y="${y}" width="${n(180 * now)}" height="20" rx="8" fill="${name === 'REM' ? PINK : '#9d86dc'}"/>`,
          say(328, y + 15, [right], 15),
        );
      const ring = s > 1 && s < 3 ? Math.sin(s * 40) * 2 : 0;
      return J(
        names(66, 36),
        night(480, 66, 36, cut),
        hours(208),
        s > 1 &&
          J(
            shape(`M${X(360)} 44V188`, 'none', { line: '#a83a74', w: 3 }),
            `<g transform="translate(${n(X(360) + ring)} 26)">${J(shape('M-13 10C-13 -14 13 -14 13 10L17 15H-17Z', '#f5c95e', { line: '#a83a74', w: 2 }), dot(0, 18, 3.5, '#a83a74'))}</g>`,
          ),
        fade(s, 1.6, X(425), 32, 'lost', 16, ALERT),
        s > 2.6 && say(212, 244, ['what is left'], 15),
        s > 2.6 && meter(260, 'whole night', 1 - 0.25 * k, `${Math.round(100 - 25 * k)}%`),
        s > 2.6 && meter(298, 'REM', 1 - (70 / 122) * q, `${Math.round(100 - (7000 / 122) * q)}%`),
      );
    },
    'caffeine',
  ],
  [
    'Recap',
    10,
    'Planning sleep in exact 90-minute blocks is mostly guessing. Rounds differ from person to person, and change through the night.',
    recap([
      ['One round', 'about 90 min, it varies'],
      ['Deep sleep', 'slow waves, early on'],
      ['REM', 'vivid dreams, later on'],
      ['In REM', 'body muscles switched off'],
      ['Waking early', 'loses mostly REM'],
      ['Why we dream', 'still not known'],
    ]),
  ],
];

export const page: Page = {
  story: { title: 'Sleep cycles', summary: 'What happens through the night', scenes: SCENES, more: [['#caffeine', 'Caffeine'], ['#forgetting', 'Why we forget']] }, // prettier-ignore
  words: {
    'sleep-rem': [
      'REM sleep',
      'Short for rapid eye movement. The heart, the breathing muscle and the eye muscles keep working. Other muscles are almost fully relaxed, which probably stops us acting out our dreams.',
    ],
  },
  questions: [
    [
      'Does the brain rest all night?',
      [
        'No. It changes the way it works, several times.',
        'In deep sleep, many cells fall silent and fire again together, which makes slow, tall waves.',
        'In REM sleep, it is about as active as when awake.',
      ],
    ],
    [
      'Is light sleep wasted time?',
      [
        'No. In adults it is about half of the night.',
        'Its short bursts of quick waves, called spindles, are linked with learning.',
        'Waking for a moment between rounds is normal too. We mostly forget it.',
      ],
    ],
    [
      'Do we know why we sleep?',
      [
        'Only partly. Long loss of sleep clearly harms attention, memory and health.',
        'There is good evidence that sleep helps to keep new memories.',
        'The idea that sleep washes waste out of the brain is popular, but studies disagree.',
      ],
    ],
    [
      'What makes us sleepy at night?',
      [
        'Two things. The longer we are awake, the more the need for sleep builds up.',
        'And a clock in the brain, set mainly by light, tells night from day.',
        'That is why you can feel more awake in the morning after a night with no sleep.',
      ],
    ],
  ],
};
