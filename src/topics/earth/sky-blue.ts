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
    8,
    'Sunlight looks white. But it is all the colours of the rainbow, travelling together.',
    (s) =>
      J(
        sun(50, 180, 30),
        shape('M84 180H168', 'none', { line: '#fff', w: 12 }),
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
        s > 2 && wave(100, 225, 230, 38, RAINBOW[4], s, clamp((s - 2) / 1.5)),
      ),
  ],
  [
    'The air gets in the way',
    11,
    'The gases in the air are tiny. They hardly touch long red waves, but they bounce short blue ones in every direction.',
    (s) => {
      const k = (a: number) => seg(s % 4.5, a, a + 1.6);
      return J(
        range(9).map((i) => dot(140 + (i % 3) * 46, 84 + Math.floor(i / 3) * 84 + (i % 2) * 14, 9, '#b9a0f0')),
        txt(40, 50, 'Sunlight', 16, 'text-anchor:start'),
        shape(`M20 90H${20 + 320 * k(0)}`, 'none', { line: RAINBOW[0], w: 5 }),
        shape(`M20 196H${20 + 116 * clamp(k(0) * 2)}`, 'none', { line: RAINBOW[4], w: 5 }),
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
    9,
    'Look anywhere in the sky, and some of that bounced blue light reaches your eyes.',
    (s) =>
      J(
        shape('M0 0H360V250H0Z', '#b9d6ff', { o: clamp(s / 2) }),
        shape('M0 250H360V360H0Z', 'mint'),
        sun(300, 56, 24),
        person(180, 200, '', 'peach', 0.9),
        [60, 130, 220, 290].map(
          (x, i) =>
            s > 1.5 + i * 0.6 &&
            shape(`M${x} ${110 + (i % 2) * 24}L${180 + (x - 180) * 0.22} 196`, 'none', { line: RAINBOW[4], w: 3, more: 'stroke-dasharray="7 7"' }),
        ),
        s > 4.5 && tag(s, 4.5, 180, 320, 'Blue from every side', 18),
      ),
  ],
  [
    'Then why a red sunset?',
    10,
    'In the evening, sunlight crosses much more air. Most of the blue is bounced away before it reaches you. Red is left.',
    (s) => {
      const noon = clamp((s - 0.5) / 2);
      const evening = clamp((s - 3) / 3);
      const ray = (x: number, y: number, k: number) => shape(`M${x} ${y}L${x + (180 - x) * k} ${y + (288 - y) * k}`, 'none', { line: '#f0c330', w: 5 });
      return J(
        shape('M0 360V182Q180 120 360 182V360Z', '#b9d6ff'),
        shape('M0 360V346Q180 284 360 346V360Z', 'mint'),
        ray(180, 44, noon),
        ray(26, 222, evening),
        // The last part of the evening ray has lost its blue.
        evening > 0.5 && shape(`M103 255L${26 + 154 * evening} ${222 + 66 * evening}`, 'none', { line: RAINBOW[0], w: 5 }),
        sun(180, 40, 18),
        sun(20, 220, 16),
        person(180, 284, '', 'peach', 0.42),
        fade(s, 2.2, 262, 62, 'Noon: a short way', 15),
        fade(s, 6, 262, 232, 'Evening: a long way', 15),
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
      ['Red waves', 'long, pass through'],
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
