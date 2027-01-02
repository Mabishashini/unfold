import { term } from '../../content/terms';
import { clamp, recap, txt, type Point, type Scene } from '../../draw';
import { dot, fade, grow, J, node, range } from '../../stories/kit';
import { axes, during, follow, plot, shape } from '../../stories/shapes';
import type { Page } from '..';

const PINK = '#d9578f';
const NOISE = '#6f58b0';
const GREEN = '#3a9d6a';
const n = (v: number) => v.toFixed(1);
const TAU = Math.PI * 2;
/** A curve around the height y. `f` takes x and returns how far up it goes. */
const curve = (x: number, y: number, w: number, f: (x: number) => number, color: string, width = 4, dash = '') =>
  w > 1 &&
  shape(
    `M${range(161)
      .map((i) => `${n(x + (i / 160) * w)} ${n(y - f(x + (i / 160) * w))}`)
      .join('L')}`,
    'none',
    { line: color, w: width, more: dash && `stroke-dasharray="${dash}"` },
  );
const flat = (x: number, y: number, w: number) => shape(`M${x} ${y}h${w}`, 'none', { line: 'line', w: 1.4, o: 0.5, more: 'stroke-dasharray="3 6"' });
const ear = (x: number, y: number, z = 1) =>
  `<g transform="translate(${x} ${y}) scale(${z})">${shape('M-4 -42C22 -50 36 -26 30 -2C27 14 16 18 14 32C12 46 -6 48 -10 34Z', '#f3c3a2')}${shape('M0 -26C16 -30 22 -14 16 -2C12 6 4 4 4 14', 'none', { line: '#c98a62', w: 3 })}</g>`;
/** The front of a jet engine, with blades that turn. */
const engine = (x: number, y: number, s: number) =>
  J(
    dot(x, y, 42, '#8d76c4'),
    dot(x, y, 35, '#e9e0fb'),
    range(10).map((i) => {
      const a = (i / 10) * TAU + s * 2.4;
      return shape(
        `M${x} ${y}L${n(x + 33 * Math.cos(a))} ${n(y + 33 * Math.sin(a))}A33 33 0 0 1 ${n(x + 33 * Math.cos(a + 0.34))} ${n(y + 33 * Math.sin(a + 0.34))}Z`,
        '#a996d8',
      );
    }),
    dot(x, y, 9, '#4b3a6b'),
  );

/** The late answer: what is left of a wave of `hz` after an answer that comes 0.1 milliseconds late. Five milliseconds are shown. */
const LATE = 0.1;
const wave = (hz: number, ms: number) => Math.sin((TAU * hz * ms) / 1000);

const SCENES: Scene[] = [
  [
    'The hum in the cabin',
    9,
    'An aircraft cabin hums for hours. Sound is air, pressed together and spread out again. A low hum does this about 100 times a second.',
    (s) => {
      const long = 92;
      const t = s * 0.55 * TAU;
      const k = clamp(s / 1.2);
      return J(
        engine(54, 120, s),
        ear(318, 120, 1.15),
        range(27).flatMap((c) =>
          range(7).map((r) => {
            const x0 = 106 + c * 7.2 + (r % 2) * 3.6;
            const x = x0 + k * 10 * Math.sin((TAU * x0) / long - t);
            return dot(x, 72 + r * 16, 2.7, NOISE, 0.85);
          }),
        ),
        txt(200, 36, 'Air, pressed and spread', 16),
        flat(100, 268, 206),
        // Where the dots come together, the pressure is high.
        curve(100, 268, 206, (x) => -k * 36 * Math.cos((TAU * x) / long - t), PINK, 4.5),
        fade(s, 1.4, 50, 254, 'pressure', 15),
        fade(s, 1.4, 50, 274, 'of the air', 15),
        fade(s, 2.6, 203, 338, 'High where the dots are close', 16, 'fill:var(--hotink)'),
      );
    },
    'planes',
  ],
  [
    'Two sounds add up',
    12,
    'When two sounds meet, their pressures add. In step, they get louder. Shift one by half a wave, so it pushes when the other pulls, and both vanish.',
    (s) => {
      const t = s * 2;
      const shift = Math.PI * grow(s, 4, 7.4);
      const a = (x: number) => 26 * Math.sin(x / 15 - t);
      const b = (x: number) => 26 * Math.sin(x / 15 - t + shift);
      const k = clamp(s / 1);
      return J(
        [66, 156, 276].map((y) => flat(20, y, 320)),
        curve(20, 66, 320 * k, a, NOISE, 4.5),
        curve(20, 156, 320 * k, b, GREEN, 4.5),
        curve(20, 276, 320 * grow(s, 1.2, 2.2), (x) => a(x) + b(x), PINK, 5),
        txt(56, 26, 'First', 16),
        txt(62, 117, 'Second', 16),
        fade(s, 1.2, 66, 207, 'Together', 16, 'fill:var(--hotink)'),
        during(s, 2, 4.6, txt(180, 350, 'In step: louder', 18)),
        during(s, 4.6, 7.4, txt(180, 350, 'Shifting the second sound', 18)),
        fade(s, 7.8, 180, 350, 'Opposite: silence', 18, 'fill:var(--hotink)'),
      );
    },
  ],
  [
    'Inside the headphone',
    12.5,
    `A microphone hears the noise outside. A chip works out the ${term('noise-cancelling-opposite', 'opposite wave')}, and the speaker plays it. Often a second microphone near the ear checks the rest.`,
    (s) => {
      const on = grow(s, 5.6, 7);
      const t = s * 3;
      const p = follow(s, [1.4, 2.8, 3.1, 4.8], [
        [84, 122],
        [158, 62],
        [202, 62],
        [202, 152],
      ] as Point[]);
      const back =
        s > 7.6 &&
        s < 9.6 &&
        follow(s, [7.6, 9], [
          [262, 128],
          [212, 68],
        ] as Point[]);
      return J(
        // The cup from the side: shell, foam, and the ear on the right.
        shape('M262 74H186C124 74 104 128 104 182S124 290 186 290H262V264H190C152 264 134 226 134 182S152 100 190 100H262Z', '#cbb8f5'),
        shape('M250 66h26q12 0 12 12v24q0 12 -12 12h-26zM250 250h26q12 0 12 12v24q0 12 -12 12h-26z', '#9a82d6'),
        ear(310, 184, 1.1),
        // Noise comes in from the left. Inside, the speaker's wave is added to it.
        flat(8, 184, 280),
        curve(8, 184, 92 * clamp(s / 0.8), (x) => 30 * Math.sin(x / 11 - t), NOISE, 4.5),
        curve(138, 184, 50, (x) => 20 * Math.sin(x / 11 - t), NOISE, 4.5),
        curve(222, 184, 66, (x) => 20 * (1 - 0.92 * on) * Math.sin(x / 11 - t), on > 0.5 ? PINK : NOISE, 4.5),
        shape('M194 166H204L218 148V220L204 202H194Z', s > 4.8 ? GREEN : '#a99fc4'),
        shape('M84 122L158 62M202 84V146M262 128L212 68', 'none', { line: 'line', w: 1.6, more: 'stroke-dasharray="3 5"' }),
        dot(84, 122, 9, s > 1 ? PINK : '#a99fc4'),
        dot(262, 130, 8, s > 7.4 ? PINK : '#a99fc4'),
        node(186, 50, 'Chip', { c: 'butter', w: 74, h: 40 }),
        s > 1.4 && s < 4.8 && dot(p[0], p[1], 7, s > 2.9 ? GREEN : PINK),
        back && dot(back[0], back[1], 7, PINK),
        txt(54, 104, 'Microphone', 15),
        txt(44, 244, 'Noise', 16),
        fade(s, 3.4, 206, 244, 'Speaker', 15),
        during(s, 4.9, 7.2, txt(180, 332, 'The opposite wave starts', 17)),
        fade(s, 7.8, 180, 332, 'Almost flat at the ear', 17, 'fill:var(--hotink)'),
      );
    },
  ],
  [
    'Why low sounds',
    11.5,
    'Say the answer comes 0.1 milliseconds late. A low wave changes slowly, so that hardly matters. A higher wave has already changed, and much is left.',
    (s) => {
      const panel = (y: number, hz: number, a: number, name: string, result: string) => {
        const f = (x: number) => ((x - 20) / 320) * 5;
        const k = grow(s, a, a + 1);
        const left = grow(s, a + 2, a + 3);
        return (
          s > a &&
          J(
            flat(20, y, 320),
            left > 0 &&
              shape(
                `M20 ${y}L${range(161)
                  .map((i) => `${20 + i * 2} ${n(y - 34 * left * (wave(hz, f(20 + i * 2)) - wave(hz, f(20 + i * 2) - LATE)))}`)
                  .join('L')}L340 ${y}Z`,
                '#f58fb4',
                { o: 0.85 },
              ),
            curve(20, y, 320 * k, (x) => 34 * wave(hz, f(x)), NOISE, 3.5),
            curve(20, y, 320 * grow(s, a + 0.8, a + 1.8), (x) => -34 * wave(hz, f(x) - LATE), GREEN, 3.5),
            txt(180, y - 48, name, 16),
            fade(s, a + 3, 180, y + 60, result, 17, 'fill:var(--hotink)'),
          )
        );
      };
      return J(
        panel(82, 100, 0.2, 'Low hum: 100 waves a second', '6% left'),
        panel(232, 1000, 4.2, 'Higher: 1,000 waves a second', '62% left'),
        during(
          s,
          1,
          99,
          J(
            dot(38, 340, 6, NOISE),
            txt(74, 345, 'noise', 15),
            dot(136, 340, 6, GREEN),
            txt(178, 345, 'answer', 15),
            dot(246, 340, 6, '#f58fb4'),
            txt(296, 345, 'what is left', 15),
          ),
        ),
      );
    },
  ],
  [
    'Steady or sudden',
    11,
    `A steady hum repeats, so the chip ${term('noise-cancelling-adapt', 'adjusts')} until very little is left. A clap is sudden. By the time the chip answers, some has passed.`,
    (s) => {
      const now = 30 + 300 * clamp((s - 0.4) / 8);
      const hum = (x: number) => 17 * Math.sin(x / 7.5);
      const clap = (x: number, at: number) => (x < at ? 0 : 44 * Math.exp(-(x - at) / 11) * Math.sin((x - at) / 2.1));
      const learn = (x: number) => 1 - 0.93 * clamp((x - 50) / 70);
      return J(
        txt(104, 30, 'Outside the headphone', 16),
        flat(30, 96, 300),
        curve(30, 96, now - 30, (x) => hum(x) + clap(x, 214), NOISE, 3.5),
        txt(70, 196, 'At the ear', 16),
        flat(30, 262, 300),
        curve(30, 262, now - 30, (x) => hum(x) * learn(x) + 0.75 * clap(x, 214), PINK, 3.5),
        shape(`M${n(now)} 44V318`, 'none', { line: 'line', w: 1.6, more: 'stroke-dasharray="3 6"' }),
        fade(s, 3.4, 130, 330, 'hum fades', 16),
        fade(s, 6.4, 256, 330, 'clap gets in', 16, 'fill:var(--hotink)'),
      );
    },
  ],
  [
    'Foam does the rest',
    8.6,
    'High sounds are mostly stopped by thick foam and a tight fit. So electronics handle low sounds, and foam the high ones. Voices lie between: some get through.',
    (s) => {
      const x = 46;
      const y = 276;
      const anc = (t: number) => 0.72 / (1 + Math.exp((t - 0.42) * 11));
      const foam = (t: number) => 0.06 + 0.76 / (1 + Math.exp(-(t - 0.66) * 11));
      return J(
        axes(x, y, 290, 214, '', 'How much is blocked'),
        s > 5.4 &&
          during(
            s,
            5.4,
            99,
            `<rect x="${x + 124}" y="66" width="72" height="208" rx="10" fill="var(--butter)" opacity=".7"/>${txt(x + 160, 90, 'voices', 16)}`,
          ),
        plot(x, y, 290, 214, anc, grow(s, 0.3, 2.2), GREEN, 5),
        plot(x, y, 290, 214, foam, grow(s, 2.8, 4.7), '#d98a2b', 5),
        fade(s, 1, 108, 106, 'electronics', 16),
        fade(s, 4, 302, 88, 'foam', 16),
        txt(74, 302, 'low', 16),
        txt(190, 302, 'pitch of the sound', 16),
        txt(314, 302, 'high', 16),
        txt(191, 340, 'Rough shapes, not measured values', 14.5),
      );
    },
  ],
  [
    'Recap',
    9.5,
    'With less noise you can play music more quietly, which is kinder to your ears. Near traffic, switch it off: you need to hear what is coming.',
    recap([
      ['Sound', 'air pressed and spread'],
      ['Cancelling', 'adds the opposite wave'],
      ['Works best', 'low, steady hum'],
      ['Works less', 'sudden or high sounds'],
      ['High sounds', 'blocked by the foam'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Noise cancelling',
    summary: 'Silence made from sound',
    scenes: SCENES,
    more: [['#planes', 'How planes fly']],
  },
  words: {
    'noise-cancelling-adapt': [
      'Adjusting',
      'The inner microphone reports what is left at the ear. The chip uses this again and again to correct its next answer. Engineers call it feedback.',
    ],
    'noise-cancelling-opposite': [
      'Opposite wave',
      'The same wave turned upside down: where the noise presses the air, this one pulls, by the same amount. When two waves cancel like this, it is called destructive interference.',
    ],
  },
  questions: [
    [
      'If the headphone adds more sound, why is the result quieter?',
      [
        'Sound is a change in air pressure, above and below normal.',
        'The added wave is the opposite: it is low when the noise is high.',
        'The two changes add up to almost zero at the ear.',
        'In the wrong step, the same added sound would make it louder.',
      ],
    ],
    [
      'Why not quiet a whole room this way?',
      [
        'The two waves must be opposite at the place where you listen.',
        'In a room, noise comes from many sides and bounces off walls. What cancels in one spot adds up in another.',
        'In a headphone, there is only one small space to control, right at the ear.',
        'In small closed spaces it can work: some cars and aircraft cancel low engine hum with speakers.',
      ],
    ],
    [
      'Does noise cancelling block all sounds equally?',
      [
        'No. It is best for low and steady sounds, such as engines, fans and air conditioners.',
        'High waves change very quickly, so a tiny delay spoils the match.',
        'Speech and sudden sounds come through more.',
        'A good seal matters too. If it leaks, low sounds get in again.',
      ],
    ],
  ],
};
