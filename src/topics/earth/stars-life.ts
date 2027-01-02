import { term } from '../../content/terms';
import { clamp, mix, recap, seg, type Point, type Scene } from '../../draw';
import { dot, fade, grow, head, J, range } from '../../stories/kit';
import { during, shape } from '../../stories/shapes';
import type { Page } from '..';

const PINK = '#d9578f';
const PALE = 'fill:#fff3f7';
const NIGHT = '#2f1630';
const GOLD = '#f5c95e';
const n = (v: number) => v.toFixed(1);
const arrow = (a: Point, b: Point, color = PINK, w = 4) => shape(`M${a.map(n)}L${b.map(n)}`, 'none', { line: color, w }) + head(a, b, color, 12);
const blend = (a: number[], b: number[], k: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * clamp(k))).join(',')})`;
const round = (q: number, a: number, y = 170): Point => [180 + q * Math.cos(a), y + q * Math.sin(a)];
const night = () => shape('M0 0H360V360H0Z', NIGHT);
/** A spot that looks random but is always the same for the same `i`. */
const chance = (i: number) => {
  const v = Math.sin(i * 127.1 + 11.7) * 43758.5;
  return v - Math.floor(v);
};
const proton = (x: number, y: number) => dot(x, y, 15, '#ec7fae');
const neutron = (x: number, y: number) => dot(x, y, 15, '#a78be0');
const ray = (x: number, y: number, a: number, from: number, to: number) => {
  const long = Math.max(0, to - from);
  const points = range(41).map((i) => {
    const q = from + (i / 40) * long;
    const w = Math.sin(q / 3.6) * 6;
    return `${n(x + q * Math.cos(a) - w * Math.sin(a))} ${n(y + q * Math.sin(a) + w * Math.cos(a))}`;
  });
  return long > 2 ? shape(`M${points.join('L')}`, 'none', { line: '#e0a92e', w: 3 }) : '';
};

const SCENES: Scene[] = [
  [
    'A cold cloud',
    11,
    'A star begins as a huge, cold cloud of gas, mostly hydrogen. Gravity slowly pulls the gas together into a ball.',
    (s) => {
      const k = grow(s, 0.3, 8);
      return J(
        night(),
        `<g opacity="${n(1 - k * 0.9)}">${shape('M40 190Q20 120 90 110Q110 40 190 70Q270 40 290 120Q350 150 318 220Q310 300 220 290Q150 340 100 280Q40 270 40 190Z', '#8d76c4', { o: 0.35 })}${shape('M90 190Q80 140 140 140Q180 90 230 130Q290 150 270 210Q240 260 180 246Q110 260 90 190Z', '#d9578f', { o: 0.25 })}</g>`,
        dot(180, 180, 66 * k, '#f08c3a', 0.25 * k),
        dot(180, 180, 46 * k, '#f5b45e'),
        range(90).map((i) => {
          const a = chance(i) * Math.PI * 2 + k * 1.6;
          const far = 30 + 132 * Math.sqrt(chance(i + 200));
          const q = mix(far, 44 * Math.sqrt(chance(i + 400)), k);
          return dot(180 + q * Math.cos(a), 180 + q * Math.sin(a) * mix(0.85, 1, k), 2.6, '#fff3f7', 0.85);
        }),
        fade(s, 7.4, 180, 330, 'Smaller, denser, hotter', 17, PALE),
      );
    },
  ],
  [
    'It lights up',
    11,
    `At about 10 million degrees, hydrogen in the centre starts to join into helium. This is ${term('stars-life-fusion', 'fusion')}. It gives out energy, so the star shines.`,
    (s) => {
      const k = grow(s, 0.8, 3.6) ** 2;
      const done = s > 3.6;
      const corner: Point[] = [
        [60, 66],
        [300, 66],
        [60, 274],
        [300, 274],
      ];
      const end: Point[] = [
        [168, 158],
        [192, 158],
        [168, 182],
        [192, 182],
      ];
      return J(
        done &&
          range(12).map((i) => {
            // Light leaves again and again, in two turns.
            const t = s - 3.6 - (i > 5 ? 1.2 : 0);
            const u = (t % 2.4) / 2.4;
            return t > 0 && `<g opacity="${n(1 - u ** 3)}">${ray(180, 170, (i * Math.PI) / 3 + 0.52, 40 + 66 * u, 70 + 66 * u)}</g>`;
          }),
        done && dot(180, 170, 44, GOLD, 0.45),
        corner.map((p, i) => {
          const x = mix(p[0], end[i][0], k);
          const y = mix(p[1], end[i][1], k);
          return done && i % 3 === 0 ? neutron(x, y) : proton(x, y);
        }),
        !done && during(s, 0, 3, fade(s, 0, 180, 326, 'Four hydrogen cores', 17)),
        done && fade(s, 4, 180, 326, 'One helium core, and energy', 17),
        done && fade(s, 6.2, 180, 350, 'In many small steps', 14),
      );
    },
  ],
  [
    'A long balance',
    11,
    'Gravity pulls in. Hot gas pushes out. While both are equal, the star stays the same size. For our Sun, this lasts about 10 billion years.',
    (s) => {
      const r = 86 + 4 * Math.sin(s * 1.5);
      return J(
        dot(180, 160, r + 14, GOLD, 0.3),
        dot(180, 160, r, GOLD),
        dot(180, 160, 30, '#fff3c9'),
        range(4).map((i) => s > 0.5 && arrow(round(150, (i * Math.PI) / 2 + 0.785, 160), round(106 + 4 * Math.sin(s * 3), (i * Math.PI) / 2 + 0.785, 160))),
        range(4).map((i) => s > 2.4 && arrow(round(38, (i * Math.PI) / 2, 160), round(78 + 4 * Math.sin(s * 3), (i * Math.PI) / 2, 160), '#fff', 5)),
        shape('M26 318H334', 'none', { line: 'card', w: 14 }),
        s > 4.4 && shape(`M26 318H${n(26 + 308 * 0.46 * grow(s, 4.4, 6.4))}`, 'none', { line: 'hot', w: 14 }),
        fade(s, 6.2, 168, 348, 'Today', 15),
        fade(s, 4.4, 300, 348, '10 billion years', 14),
      );
    },
  ],
  [
    'The Sun will swell',
    12,
    'In about 5 billion years, the Sun’s centre runs out of hydrogen. It swells into a red giant, and swallows Mercury, Venus and maybe Earth.',
    (s) => {
      const k = grow(s, 2.2, 7.5);
      const r = mix(13, 120, k);
      const planet = (far: number, size: number, color: string, speed: number, start: number) => {
        const a = start - s * speed;
        return J(
          `<circle cx="180" cy="162" r="${far}" fill="none" stroke="var(--line)" stroke-width="1.5" stroke-dasharray="3 6"/>`,
          r < far && dot(180 + far * Math.cos(a), 162 + far * Math.sin(a), size, color),
        );
      };
      return J(
        planet(50, 5, '#8a7a90', 1.5, 0),
        planet(92, 8, '#e0a060', 0.95, 2.2),
        planet(136, 9, '#6fa3ea', 0.7, 3.6),
        dot(180, 162, r + 8, '#e5684a', 0.25),
        dot(180, 162, r, blend([245, 201, 94], [229, 104, 74], k)),
        fade(s, 0, 58, 24, 'Not to scale', 14),
        s < 2.2 ? fade(s, 0, 180, 342, 'Mercury, Venus, Earth', 17) : s > 6 && fade(s, 6, 180, 342, 'Red giant', 19, 'fill:var(--hotink)'),
      );
    },
  ],
  [
    'A small, heavy end',
    10.8,
    `The outer gas drifts away. The hot core stays: a ${term('stars-life-dwarf', 'white dwarf')}. It has about half the Sun’s mass in a ball the size of Earth.`,
    (s) => {
      const k = seg(s, 0.3, 4.6);
      const zoom = grow(s, 5, 6.6);
      return J(
        s < 5.6 &&
          `<g opacity="${n(1 - zoom)}">${range(4)
            .map(
              (i) =>
                `<circle cx="180" cy="160" r="${n(30 + k * (118 - i * 24))}" fill="none" stroke="${['#e5684a', '#f08c3a', '#ec7fae', '#a78be0'][i]}" stroke-width="${n(26 - 12 * k)}" opacity="${n(0.75 - 0.5 * k)}"/>`,
            )
            .join('')}</g>`,
        dot(mix(180, 102, zoom), 160, mix(9, 58, zoom) + 8, '#bcd8ff', 0.5),
        dot(mix(180, 102, zoom), 160, mix(9, 58, zoom), '#fff'),
        zoom > 0.5 &&
          J(
            dot(258, 160, 58, '#9cc3f5', seg(s, 5.9, 6.6)),
            `<g opacity="${n(seg(s, 5.9, 6.6))}" transform="translate(258 160) scale(.58)">${shape('M-62 -58Q-30 -86 4 -74Q18 -52 -8 -40Q-16 -18 -38 -16Q-66 -28 -62 -58ZM22 -12Q54 -30 74 -8Q70 30 46 52Q26 40 28 18Q14 6 22 -12Z', '#a9dcc2')}</g>`,
          ),
        fade(s, 6.6, 102, 250, 'White dwarf', 17),
        fade(s, 6.6, 258, 250, 'Earth', 17),
        fade(s, 8, 180, 308, 'One spoonful weighs tonnes', 17, 'fill:var(--hotink)'),
      );
    },
  ],
  [
    'Heavy stars explode',
    12,
    `Stars above about 8 Suns end in a ${term('stars-life-nova', 'supernova')}. The core falls in, the rest is blown out. It leaves a neutron star or a black hole.`,
    (s) => {
      const fall = grow(s, 1.6, 2.6);
      const out = seg(s, 2.6, 6.2);
      const split = grow(s, 6.4, 7.8);
      const spin = s * 1.4;
      return J(
        night(),
        out === 0 && dot(180, 150, 112, '#e5684a') + dot(180, 150, 78, '#f08c3a') + dot(180, 150, 44 - 34 * fall, '#fff3c9'),
        out > 0 && out < 1 && dot(180, 150, 112 - 60 * out, '#ffe6a6', (1 - out) ** 3),
        out > 0 &&
          split < 1 &&
          range(70).map((i) => {
            const a = i * 2.4 + chance(i);
            const q = 60 * chance(i + 60) + out * (40 + 70 * chance(i + 60));
            return dot(...round(q, a, 150), 3 + 6 * chance(i + 90), ['#f5c95e', '#f08c3a', '#ec7fae', '#a78be0'][i % 4], (1 - split) * 0.85);
          }),
        split > 0 &&
          J(
            shape(
              [0, Math.PI]
                .map(
                  (d) =>
                    `M94 150L${n(94 + 74 * Math.cos(spin + d - 0.14))} ${n(150 + 74 * Math.sin(spin + d - 0.14))}L${n(94 + 74 * Math.cos(spin + d + 0.14))} ${n(150 + 74 * Math.sin(spin + d + 0.14))}Z`,
                )
                .join(''),
              '#cde2ff',
              { o: 0.45 * split },
            ),
            dot(94, 150, 15, '#fff', split),
            dot(266, 150, 42, '#f08c3a', 0.35 * split),
            dot(266, 150, 27, '#0d0410', split),
            fade(s, 7.4, 94, 262, 'Neutron star', 17, PALE),
            fade(s, 7.4, 94, 288, 'about 20 km wide', 14.5, PALE),
            fade(s, 8.6, 266, 262, 'Black hole', 17, PALE),
            fade(s, 8.6, 266, 288, 'the heaviest cores', 14.5, PALE),
          ),
        out > 0.1 && s < 6.2 && fade(s, 3, 180, 340, 'Supernova', 19, PALE),
      );
    },
    'black-holes',
  ],
  [
    'Recap',
    9,
    'Most of the oxygen you breathe and much of the iron in your blood were made in stars that died before the Sun was born.',
    recap([
      ['Birth', 'gas pulled together'],
      ['Shining', 'hydrogen joins to helium'],
      ['Like the Sun', 'red giant, white dwarf'],
      ['Very heavy', 'supernova'],
      ['Left behind', 'neutron star, black hole'],
      ['Heavier stars', 'live much shorter'],
    ]),
  ],
];

export const page: Page = {
  story: { title: 'The life of a star', summary: 'From cold gas to a tiny, heavy core', scenes: SCENES, more: [['#black-holes', 'Black holes']] },
  words: {
    'stars-life-fusion': [
      'Fusion',
      'Small atomic cores join into a bigger one. The new core weighs a little less than the parts. The missing mass has become energy.',
    ],
    'stars-life-dwarf': [
      'White dwarf',
      'A dead star with no fusion left, mostly carbon and oxygen. It is still very hot at first, and cools down over billions of years.',
    ],
    'stars-life-nova': [
      'Supernova',
      'The explosion of a star. Here, a heavy star’s core collapses. For some weeks it can shine as brightly as a whole galaxy.',
    ],
  },
  questions: [
    [
      'A heavy star has more fuel than the Sun. Why does it live for a shorter time?',
      [
        'Its greater weight makes the centre hotter and denser.',
        'Fusion then runs very much faster.',
        'A star of 20 Suns lasts only about 10 million years. The Sun lasts about 10 billion.',
      ],
    ],
    [
      'Is the Sun burning, like a fire?',
      [
        'No. Fire is chemistry: atoms swap partners, and it needs oxygen.',
        'The Sun runs on fusion: cores of atoms join and become a new element.',
        'Fusion gives millions of times more energy from the same mass.',
      ],
    ],
    [
      'What decides how a star ends?',
      [
        'Mostly its mass at birth.',
        'Up to about 8 Suns: a red giant, then a white dwarf.',
        'Above that: a supernova that leaves a neutron star.',
        'The heaviest cores become black holes.',
      ],
    ],
  ],
};
