import { term } from '../../content/terms';
import { clamp, mix, recap, txt, type Point, type Scene } from '../../draw';
import { dot, fade, grow, head, J, range } from '../../stories/kit';
import { during, follow, shape } from '../../stories/shapes';
import type { Page } from '..';

const INK = '#4b2340';
const PINK = '#d9578f';
const n = (v: number) => v.toFixed(1);
/** Three decimals, so that a fade is smooth. */
const soft = (v: number) => v.toFixed(3);

/** A small sailing boat. (x, y) is where the hull meets the water. `dir` is -1 when it sails left. */
const boat = (x: number, y: number, z = 1, dir = -1, o = 1) =>
  J(
    `<g transform="translate(${n(x)} ${n(y)}) scale(${n(z * dir * 10)} ${n(z * 10)}) scale(.1)" opacity="${soft(o)}">`,
    shape('M0 -12V-104', 'none', { line: '#6b3b4a', w: 3.5 }),
    shape('M-4 -100Q-46 -58 -50 -20H-4Z', '#fffaf0'),
    shape('M-4 -100Q-46 -58 -50 -20H-32Q-32 -60 -4 -100Z', '#f0d9c8'),
    shape('M4 -94Q34 -48 42 -20H4Z', '#f2b84b'),
    shape('M-50 -13H58Q48 8 32 10H-34Q-46 4 -50 -13Z', '#b93a55'),
    shape('M-50 -13H58L55 -7H-48Z', '#fffaf0'),
    `</g>`,
  );
type View = { hor: number; sun: Point; r?: number; shift?: number; calm?: number };
/** A lake in the evening: sky, sun, two rows of hills, and water. */
const lake = ({ hor, sun, r = 28, shift = 0, calm = 1 }: View) => {
  const y = (d: number) => n(hor + d);
  return J(
    shape('M0 0H360V360H0Z', '#ffd9b8'),
    shape(`M0 0H360V${y(-150)}Q270 ${y(-128)} 180 ${y(-146)}T0 ${y(-140)}Z`, '#f9c3c4'),
    shape(`M0 0H360V${y(-206)}Q260 ${y(-188)} 170 ${y(-204)}T0 ${y(-196)}Z`, '#e3aecb'),
    dot(sun[0], sun[1], r * 1.5, '#fff6df', 0.4),
    dot(sun[0], sun[1], r, '#fff6df'),
    `<g transform="translate(${n(shift)} 0)">`,
    shape(
      `M-120 ${y(0)}V${y(-34)}L-40 ${y(-74)}L20 ${y(-38)}L96 ${y(-96)}L170 ${y(-34)}L236 ${y(-62)}L320 ${y(-26)}L400 ${y(-58)}L500 ${y(-20)}V${y(0)}Z`,
      '#b79bd0',
    ),
    shape(`M96 ${y(-96)}L170 ${y(-34)}L186 ${y(-41)}L196 ${y(0)}H120L108 ${y(-52)}Z`, '#a287c2'),
    shape(`M-120 ${y(0)}V${y(-16)}Q-30 ${y(-44)} 60 ${y(-14)}T250 ${y(-12)}T500 ${y(-22)}V${y(0)}Z`, '#7f6bab'),
    `</g>`,
    shape(`M0 ${y(0)}H360V360H0Z`, '#6f9fcb'),
    shape(`M0 ${y(54)}Q90 ${y(44)} 180 ${y(54)}T360 ${y(52)}V360H0Z`, '#5b8abb'),
    // The path of light under the sun.
    range(6).map((i) => shape(`M${n(sun[0] - 17 + i * 1.5)} ${y(12 + i * 13)}h${34 - i * 3}`, 'none', { line: '#ffe6c9', w: 4, o: 0.75 * calm - i * 0.08 })),
  );
};
const words = (t: string, y: number, c = '#fff') =>
  J(`<rect x="${n(180 - t.length * 4.4 - 16)}" y="${y - 24}" width="${n(t.length * 8.8 + 32)}" height="34" rx="17" fill="${c}"/>`, txt(180, y, t, 17));
const grid = (k: number, o = 1) =>
  k > 0 &&
  `<g opacity="${soft(o)}">${J(
    [120, 240].map((v) => shape(`M${v} 0V${n(360 * k)}`, 'none', { line: '#fff', w: 2.5 })),
    [120, 240].map((v) => shape(`M0 ${v}H${n(360 * k)}`, 'none', { line: '#fff', w: 2.5 })),
  )}</g>`;
const bush = (x: number, y: number, o: number) =>
  o > 0 && `<g opacity="${soft(o)}">${dot(x - 12, y - 8, 14, '#4f7d68')}${dot(x + 10, y - 11, 17, '#5c8f74')}</g>`;
const bird = (x: number, y: number, o: number) =>
  o > 0 && shape(`M${x - 11} ${y - 4}Q${x - 5} ${y - 9} ${x} ${y}Q${x + 5} ${y - 9} ${x + 11} ${y - 4}`, 'none', { line: INK, w: 2.5, o });
const buoy = (x: number, y: number, o: number) =>
  o > 0 && `<g opacity="${soft(o)}">${shape(`M${x - 9} ${y}L${x - 4} ${y - 24}h8L${x + 9} ${y}Z`, '#e2663f')}</g>`;

/** Everything that competes with the boat. */
const extras = (o: number) =>
  J(bush(28, 184, o), bush(330, 184, o), bird(66, 70, o), bird(262, 52, o), bird(140, 96, o), buoy(92, 252, o), buoy(292, 290, o), buoy(226, 232, o));
const START: View = { hor: 180, sun: [300, 104], r: 20 };
const THIRDS: View = { hor: 240, sun: [104, 112], r: 30 };
const between = (a: View, b: View, k: number): View => ({
  hor: mix(a.hor, b.hor, k),
  sun: [mix(a.sun[0], b.sun[0], k), mix(a.sun[1], b.sun[1], k)],
  r: mix(a.r ?? 28, b.r ?? 28, k),
  shift: mix(a.shift ?? 0, b.shift ?? 0, k),
});

/** The jetty runs from the lower left towards the boat. */
const jetty = (k: number): Point => {
  const t = 1 - (1 - k) ** 1.6;
  return [(1 - t) ** 2 * 20 + 2 * t * (1 - t) * 60 + t * t * 196, (1 - t) ** 2 * 352 + 2 * t * (1 - t) * 276 + t * t * 258];
};

const SCENES: Scene[] = [
  [
    'Nowhere to look',
    9.5,
    'A boat on a lake, drawn with care. But everything is small, equal and spread out, so the eye never rests. What is this picture about?',
    (s) => {
      const stops: Point[] = [
        [262, 52],
        [66, 70],
        [92, 240],
        [292, 276],
        [300, 104],
        [140, 96],
        [226, 222],
        [330, 176],
        [28, 176],
      ];
      const times = stops.map((_, i) => 0.6 + i * 0.85);
      const at = follow(s, times, stops);
      const seen = stops.filter((_, i) => s >= times[i]);
      return J(
        lake(START),
        extras(1),
        boat(180, 206, 0.42),
        s > 0.6 && shape(`M${[...seen, at].map((p) => p.map(n).join(' ')).join('L')}`, 'none', { line: PINK, w: 2.5, o: 0.75, more: 'stroke-dasharray="3 7"' }),
        s > 0.3 && `<circle cx="${n(at[0])}" cy="${n(at[1])}" r="17" fill="none" stroke="${PINK}" stroke-width="4"/>`,
        s < 7.6 && s > 0.3 && during(s, 0.3, 7.2, words('The eye wanders', 340)),
        fade(s, 7.6, 180, 340, 'No clear subject', 18, 'fill:#fff'),
      );
    },
  ],
  [
    'Thirds',
    11.5,
    `Remove what does not help. Then split the frame into ${term('composition-thirds', 'thirds')}. Put the boat where two lines cross, and the water’s edge along a line.`,
    (s) => {
      const k = grow(s, 4.6, 6.8);
      const gone = 1 - grow(s, 0.4, 1.8);
      return J(
        lake(between(START, THIRDS, k)),
        extras(gone),
        boat(mix(180, 240, k), mix(206, 264, k), mix(0.42, 1.25, k)),
        grid(grow(s, 2.4, 3.8), 1 - 0.55 * grow(s, 7.6, 8.4)),
        s > 7 &&
          `<circle cx="240" cy="240" r="${n(10 + 6 * Math.sin(Math.min(s, 9) * 4))}" fill="none" stroke="#fff" stroke-width="3" opacity="${soft(1 - grow(s, 8.6, 9.2))}"/>`,
        during(s, 7.4, 99, words('Now it is about the boat', 334)),
      );
    },
  ],
  [
    'Room ahead',
    10.5,
    'This boat sails left. Pushed against the left edge, it seems to leave the picture. Give it open space in front, and it has somewhere to go.',
    (s) => {
      const k = grow(s, 3.6, 5.8);
      const x = mix(52, 246, k);
      return J(
        lake(THIRDS),
        boat(x, 266, 1.2),
        during(s, 1, 3.4, J(shape('M8 130V300', 'none', { line: PINK, w: 7 }), words('No room', 58))),
        s > 6 &&
          J(
            shape(`M${n(x - 74)} 306H${n(mix(x - 74, 34, grow(s, 6, 7)))}`, 'none', { line: '#fff', w: 3.5, more: 'stroke-dasharray="9 8"' }),
            grow(s, 6, 7) === 1 && head([60, 306], [24, 306], '#fff', 15),
          ),
        fade(s, 7, 104, 336, 'space to sail into', 17, 'fill:#fff'),
      );
    },
  ],
  [
    'Lines that lead',
    11,
    `The eye likes to follow lines. A jetty, a path or a row of lamps can carry it to the subject. These are ${term('composition-leading', 'leading lines')}.`,
    (s) => {
      const k = grow(s, 0.4, 2.8);
      const run = s < 3.2 ? -1 : clamp(((s - 3.2) % 3) / 2.1);
      const quiet = s > 9.3;
      const edge = (side: number, i: number): Point => {
        const t = (i / 24) * k;
        const [x, y] = jetty(t);
        const w = mix(44, 7, 1 - (1 - t) ** 1.5);
        return [x + side * w * 0.72, y + side * w * 0.5];
      };
      const sides = [range(25).map((i) => edge(-1, i)), range(25).map((i) => edge(1, i))];
      return J(
        lake(THIRDS),
        boat(246, 262, 1.15),
        k > 0 &&
          J(
            shape(`M${[...sides[0], ...sides[1].slice().reverse()].map((p) => `${n(p[0])} ${n(p[1] + 9)}`).join('L')}Z`, '#5b3a4a', { o: 0.5 }),
            shape(`M${[...sides[0], ...sides[1].slice().reverse()].map((p) => p.map(n).join(' ')).join('L')}Z`, '#c98f6b'),
            range(23).map((i) => shape(`M${sides[0][i + 1].map(n)}L${sides[1][i + 1].map(n)}`, 'none', { line: '#8b5a4a', w: mix(3, 1, i / 23) })),
            [2, 8, 14, 20].map((i) => {
              const h = mix(40, 9, i / 20);
              return i / 24 <= k && shape(`M${sides[1][i].map(n)}v${n(-h)}`, 'none', { line: '#6b3b4a', w: mix(8, 2.5, i / 20) });
            }),
          ),
        run >= 0 &&
          !quiet &&
          J(
            range(5).map((i) => {
              const q = run - 0.05 * (5 - i);
              return q > 0 && dot(...jetty(q), 4 + i, '#fff', 0.15 + i * 0.1);
            }),
            dot(...jetty(run), 10, '#fff'),
          ),
        s > 5.3 &&
          `<circle cx="250" cy="218" r="66" fill="none" stroke="#fff" stroke-width="3" opacity="${soft(0.9 * grow(s, 5.3, 5.9))}" stroke-dasharray="6 8"/>`,
        fade(s, 5.6, 250, 128, 'the eye lands here', 17),
      );
    },
    'perspective',
  ],
  [
    'The golden ratio',
    11.5,
    `The famous ${term('composition-golden', 'golden ratio')} cuts a width at about 62%. Thirds cut it at 67%. The difference is small, and studies have not shown magic in either.`,
    (s) => {
      const G = 360 * 0.618;
      const T = 240;
      const x = follow(
        s,
        [5.6, 6.6, 7.6, 8.6],
        [
          [T, 0],
          [G, 0],
          [G, 0],
          [T, 0],
        ],
      )[0];
      return J(
        lake(THIRDS),
        boat(x, 264, 1.15),
        s > 0.3 && shape(`M${T} 0V${n(290 * grow(s, 0.3, 1.2))}`, 'none', { line: '#fff', w: 3 }),
        s > 2.2 && shape(`M${n(G)} 0V${n(290 * grow(s, 2.2, 3.1))}`, 'none', { line: '#ffcf4a', w: 3.5 }),
        fade(s, 1, 284, 36, 'thirds', 16),
        fade(s, 1, 284, 56, '67%', 16),
        fade(s, 3, 178, 36, 'golden', 16),
        fade(s, 3, 178, 56, '62%', 16),
        // The whole width as a bar: the long part to the whole is the same as the short part to the long part.
        s > 3.8 &&
          `<g opacity="${soft(grow(s, 3.8, 4.4))}">${J(
            shape(`M0 298H${n(G - 1.5)}V326H0Z`, '#ffcf4a'),
            shape(`M${n(G + 1.5)} 298H360V326H${n(G + 1.5)}Z`, '#fff6df'),
            txt(G / 2, 318, '1.618', 16),
            txt((G + 360) / 2, 318, '1', 16),
          )}</g>`,
        fade(s, 8.8, 180, 349, 'Both are guides, not laws', 16, 'fill:#fff'),
      );
    },
  ],
  [
    'The centre can win',
    11.5,
    'Still water, a clear mirror image, equal sides: here the centre feels calm and strong. Know why you break a guide, then break it.',
    (s) => {
      const k = grow(s, 0.5, 3);
      const m = grow(s, 3.2, 4.8);
      const hor = mix(240, 190, k);
      const hills = (y: (d: number) => string) =>
        J(
          shape(`M0 ${y(0)}V${y(-96)}L64 ${y(-58)}L112 ${y(-30)}L180 ${y(-16)}L248 ${y(-30)}L296 ${y(-58)}L360 ${y(-96)}V${y(0)}Z`, '#8f7bbd'),
          shape(`M0 ${y(0)}V${y(-44)}Q70 ${y(-30)} 130 ${y(0)}ZM360 ${y(0)}V${y(-44)}Q290 ${y(-30)} 230 ${y(0)}Z`, '#6b5899'),
        );
      const x = mix(240, 180, k);
      return J(
        `<g opacity="${soft(1 - m)}">${J(lake({ hor, sun: [mix(104, 180, k), mix(112, 84, k)], r: 30 }))}</g>`,
        m > 0 &&
          `<g opacity="${soft(m)}">${J(
            shape('M0 0H360V190H0Z', '#ffd9b8'),
            shape('M0 0H360V40Q270 62 180 62T0 40Z', '#f9c3c4'),
            dot(180, 84, 45, '#fff6df', 0.4),
            dot(180, 84, 30, '#fff6df'),
            hills((d) => n(190 + d)),
            shape('M0 190H360V360H0Z', '#f0c3ba'),
            shape('M0 360H360V340Q270 318 180 318T0 340Z', '#dda6bd'),
            dot(180, 296, 30, '#fff1de', 0.8),
            `<g opacity=".75">${hills((d) => n(190 - d))}</g>`,
            shape('M0 190H360V360H0Z', '#5b8abb', { o: 0.28 }),
            shape('M0 190H360', 'none', { line: '#fff6df', w: 1.5, o: 0.6 }),
          )}</g>`,
        m > 0 && `<g transform="translate(0 ${n(2 * hor + 47)}) scale(1 -1)" opacity="${soft(0.5 * m)}">${boat(x, hor + 14, mix(1.15, 0.95, k))}</g>`,
        boat(x, hor + 14, mix(1.15, 0.95, k)),
        during(s, 5.2, 8.6, shape(`M180 8V${n(mix(8, 352, grow(s, 5.2, 6.4)))}`, 'none', { line: '#fff', w: 2.5, more: 'stroke-dasharray="7 7"' })),
        fade(s, 6.6, 72, 344, 'same', 17, 'fill:#fff'),
        fade(s, 6.6, 288, 344, 'same', 17, 'fill:#fff'),
      );
    },
    'grouping',
  ],
  [
    'Recap',
    9,
    'Next time you take a photo, take three: subject in the centre, on a third, and with a line leading in. Then keep the best.',
    recap([
      ['First', 'choose one subject'],
      ['Then', 'remove what does not help'],
      ['Thirds', 'a good first try'],
      ['Movement', 'leave room ahead'],
      ['Lines', 'lead to the subject'],
      ['Centre', 'for calm and symmetry'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Composition',
    summary: 'Where to put the important thing',
    scenes: SCENES,
    more: [
      ['#value-contrast', 'Light and dark'],
      ['#perspective', 'Perspective'],
    ],
  },
  words: {
    'composition-thirds': [
      'Rule of thirds',
      'Two lines down and two lines across cut the frame into nine equal parts. Many cameras can show this grid. It is a habit that often helps, not a law.',
    ],
    'composition-leading': [
      'Leading lines',
      'Real or suggested lines that guide the eye: roads, fences, shadows, or the direction in which someone looks. They can also lead out of the picture by mistake.',
    ],
    'composition-golden': [
      'Golden ratio',
      'About 1.618. Cut a line so that the whole is to the long part as the long part is to the short part. The mathematics is real. Many stories about it in famous buildings and faces are not well supported.',
    ],
  },
  questions: [
    [
      'Is a picture wrong if its subject is in the centre?',
      [
        'No. The centre suits symmetry, portraits and quiet scenes.',
        'It becomes dull when nothing in the picture explains why the subject is there.',
        'The rule of thirds is a quick way to avoid placing things without thinking.',
        'Ask what the picture should say, then choose the place.',
      ],
    ],
    [
      'A photo of a friend looks messy. What would you change first?',
      [
        'Decide on one subject: the friend.',
        'Step closer, or move so that the background is plain.',
        'Check the edges of the frame for half objects.',
        'Look for a pole or branch that seems to grow out of the head.',
      ],
    ],
    [
      'How can a small object balance a much larger one?',
      [
        'Strong contrast, a bright colour or a face gives a small thing more pull.',
        'Empty space around it makes it stand out.',
        'Placed far from the centre, it can balance a larger shape near the centre.',
        'This is a judgement by eye, not an exact sum.',
      ],
    ],
  ],
};
