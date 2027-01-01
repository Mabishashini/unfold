import { term } from '../../content/terms';
import { clamp, recap, seg, tag, txt, type Scene } from '../../draw';
import { dot, fade, J, range } from '../../stories/kit';
import { person, shape } from '../../stories/shapes';
import type { Page } from '..';

const RAINBOW = ['#e5484d', '#f08c3a', '#f0c330', '#4caf72', '#4a86e8', '#8a63d2'];
/** A ray as a wave. `long` is the distance from one wave to the next. */
const wave = (x: number, y: number, w: number, long: number, color: string, s: number, k = 1) =>
  `<path d="M${range(81)
    .map((i) => [x + (i / 80) * w * k, y + Math.sin((((i / 80) * w * k) / long) * 6.28 - s * 4) * 9])
    .map((p) => p.map((n) => n.toFixed(1)).join(' '))
    .join('L')}" fill="none" stroke="${color}" stroke-width="3.5" stroke-linecap="round"/>`;
const sun = (x: number, y: number, r = 26) => dot(x, y, r, '#f5c95e') + dot(x, y, r + 8, '#f5c95e', 0.3);

const SCENES: Scene[] = [
  [
    'White light',
    6.2,
    'Sunlight looks white. But it is all the colours of the rainbow, travelling together.',
    (s) =>
      J(
        sun(50, 180, 30),
        shape(`M84 180H${84 + 84 * seg(s, 0, 0.8)}`, 'none', { line: '#fff', w: 12 }),
        shape('M190 130L236 224H144Z', 'sky'),
        RAINBOW.map((c, i) =>
          shape(`M214 ${172 + i * 5}L${214 + 130 * clamp(seg(s, 0.8, 2.4))} ${172 + i * 5 + (i * 15 - 42) * clamp(seg(s, 0.8, 2.4))}`, 'none', {
            line: c,
            w: 8,
          }),
        ),
        fade(s, 2.8, 180, 300, 'A glass prism spreads them out', 17),
      ),
  ],
  [
    'Short waves, long waves',
    9,
    `Light travels as a wave. Red waves are long. Blue waves are ${term('sky-short', 'short')}.`,
    (s) =>
      J(
        txt(56, 125, 'Red', 18),
        wave(100, 119, 230, 62, RAINBOW[0], s, clamp(s / 1.5)),
        s > 2 && txt(56, 231, 'Blue', 18),
        s > 2 && wave(100, 225, 230, 43, RAINBOW[4], s, clamp((s - 2) / 1.5)),
      ),
  ],
  [
    'The air gets in the way',
    9.3,
    'Gas molecules in the air are tiny. They let most long red waves pass, but bounce short blue ones far more, in every direction.',
    (s) => {
      // Plays twice, then rests.
      const t = s < 4.5 ? s : s - 4.5;
      const k = (a: number) => seg(t, a, a + 1.6);
      return J(
        range(9).map((i) => dot(140 + (i % 3) * 46, 84 + Math.floor(i / 3) * 84 + (i % 2) * 14, 9, '#b9a0f0')),
        txt(40, 50, 'Sunlight', 16, 'text-anchor:start'),
        shape(`M20 90H${20 + 320 * k(0)}`, 'none', { line: RAINBOW[0], w: 5 }),
        shape(`M20 182H${20 + 106 * clamp(k(0) * 2)}`, 'none', { line: RAINBOW[4], w: 5 }),
        range(8).map((i) => {
          const t = (i * Math.PI) / 4 + 0.3;
          const r = 84 * k(1);
          return (
            r > 2 &&
            shape(`M${140 + 14 * Math.cos(t)} ${182 + 14 * Math.sin(t)}L${140 + (14 + r) * Math.cos(t)} ${182 + (14 + r) * Math.sin(t)}`, 'none', {
              line: RAINBOW[4],
              w: 4,
            })
          );
        }),
        fade(s, 3.2, 180, 332, 'Blue light ends up everywhere', 17),
      );
    },
  ],
  [
    'So we see blue',
    7,
    'Look anywhere in the sky, and some of that bounced blue light reaches your eyes.',
    (s) =>
      J(
        shape('M0 0H360V250H0Z', '#b9d6ff', { o: clamp(s / 2) }),
        shape('M0 250H360V360H0Z', 'mint'),
        sun(300, 56, 24),
        person(180, 200, '', 'peach', 0.9),
        [60, 130, 220, 290].map((x, i) => {
          const k = seg(s, 0.5 + i * 0.8, 1.6 + i * 0.8);
          const y = 110 + (i % 2) * 24;
          return (
            k > 0 && shape(`M${x} ${y}L${x + (180 - x) * 0.78 * k} ${y + (196 - y) * k}`, 'none', { line: RAINBOW[4], w: 3, more: 'stroke-dasharray="7 7"' })
          );
        }),
        s > 4.5 && tag(s, 4.5, 180, 320, 'Blue from every side', 18),
      ),
  ],
  [
    'Then why a red sunset?',
    8.2,
    'In the evening, sunlight crosses much more air. Most of the blue is bounced away before it reaches you. Red is left.',
    (s) => {
      const noon = clamp((s - 0.4) / 1.6);
      const end = 26 + 146 * clamp((s - 2.8) / 2.8);
      // The evening ray loses its blue step by step on its long way through the air.
      const part = (from: number, to: number, c: string) => end > from && shape(`M${from} 216H${Math.min(end, to)}`, 'none', { line: c, w: 5 });
      return J(
        shape('M0 360V281.8A210 210 0 0 1 360 281.8V360Z', '#b9d6ff'),
        shape('M33 360A150 150 0 0 1 327 360Z', 'mint'),
        txt(180, 316, 'Earth', 16),
        txt(322, 282, 'Air', 16),
        shape(`M180 50V${50 + 156 * noon}`, 'none', { line: '#f0c330', w: 5 }),
        [84, 106, 128, 150].map((x, i) => {
          const r = 20 * clamp((end - x) / 20);
          const up = i % 2 ? 1 : -1;
          return r > 1 && shape(`M${x} ${216 + up * 6}l${r * 0.4} ${up * r}`, 'none', { line: RAINBOW[4], w: 3 });
        }),
        part(26, 84, '#f0c330'),
        part(84, 128, RAINBOW[1]),
        part(128, 172, RAINBOW[0]),
        sun(180, 46, 20),
        sun(28, 216, 16),
        person(180, 209, '', 'peach', 0.42),
        fade(s, 1.8, 262, 112, 'Noon: little air', 16),
        fade(s, 5.2, 84, 166, 'Evening: far more air', 15),
      );
    },
  ],
  [
    'Recap',
    8,
    'Blue sky and red sunset have the same cause: air bounces blue light more than red.',
    recap([
      ['Sunlight', 'every colour together'],
      ['Blue waves', 'short, bounce a lot'],
      ['Red waves', 'long, mostly pass through'],
      ['Sunset', 'more air, less blue'],
    ]),
  ],
];

export const page: Page = {
  story: { title: 'Why the sky is blue', summary: 'And why sunsets are red', scenes: SCENES, more: [] },
  words: {
    'sky-short': ['Short waves', 'The distance from one wave to the next is called the wavelength. Blue is about 450 nanometres, and red is about 650.'],
  },
  questions: [
    [
      'Violet waves are even shorter than blue. Why is the sky not violet?',
      ['The Sun sends out less violet light than blue.', 'Our eyes are less sensitive to violet.', 'Together, the mix looks blue to us.'],
    ],
    [
      'Why are clouds white?',
      ['Water drops in a cloud are much bigger than gas molecules.', 'Big drops bounce every colour about equally.', 'All the colours together look white.'],
    ],
  ],
};
