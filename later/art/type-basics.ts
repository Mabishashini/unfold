import { term } from '../../content/terms';
import { mix, recap, txt, type Point, type Scene } from '../../draw';
import { dot, fade, grow, J, left, range } from '../../stories/kit';
import { arc, during, follow, shape } from '../../stories/shapes';
import type { Page } from '..';

const PINK = '#d9578f';
const INK = '#4b2340';
const n = (v: number) => v.toFixed(1);
/** Three decimals, so that a fade is smooth. */
const soft = (v: number) => v.toFixed(3);
const SERIF = 'font-family:serif';
const SANS = 'font-family:sans-serif';
const page1 = (h = 336) => `<rect x="20" y="12" width="320" height="${h}" rx="20" fill="#fffdf6"/>`;

const leaf = (x: number, y: number, turn: number, z = 1) =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${z})">${shape('M0 0Q14 -20 44 -12Q28 12 0 0Z', '#4f8f64')}${shape('M3 -1Q20 -8 38 -10', 'none', { line: '#cfe6c0', w: 1.5 })}</g>`;
/** Half a lemon, cut side to the front. */
const lemon = (x: number, y: number, r: number) =>
  J(
    dot(x, y, r, '#f2c230'),
    dot(x, y, r * 0.88, '#fff6d6'),
    range(8).map((i) => {
      const a = (i * Math.PI) / 4 + 0.2;
      const at = (q: number, t: number) => `${n(x + q * r * Math.cos(a + t))} ${n(y + q * r * Math.sin(a + t))}`;
      return shape(`M${at(0.1, 0)}L${at(0.7, -0.3)}Q${at(0.86, 0)} ${at(0.7, 0.3)}Z`, '#f8d84e', { line: '#f8d84e', w: 2 });
    }),
  );
/** A bowl of lemon rice with lemons beside it, in a frame at the top of the card. */
const dish = (y: number, h: number, steam = 0) => {
  const b = y + h;
  const grains = range(34).map((i) => {
    const a = ((i * 137) % 180) / 180;
    const q = ((i * 61) % 100) / 100;
    const x = 150 + (a - 0.5) * 118;
    const top = b - 64 - Math.sqrt(Math.max(0, 1 - ((x - 150) / 66) ** 2)) * 34;
    return shape(`M${n(x)} ${n(mix(top + 5, b - 60, q))}l${n(5 * Math.cos(i * 2.1))} ${n(3 * Math.sin(i * 2.1))}`, 'none', {
      line: i % 3 ? '#fff3b4' : '#d99a2b',
      w: 3,
    });
  });
  return J(
    `<clipPath id="type-basics-dish"><rect x="36" y="${y}" width="288" height="${h}" rx="14"/></clipPath><g clip-path="url(#type-basics-dish)">`,
    shape(`M36 ${y}H324V${b}H36Z`, '#bfe0dc'),
    shape(`M36 ${b - 26}H324V${b}H36Z`, '#8fc3bd'),
    range(2).map((i) => shape(`M${134 + i * 30} ${b - 104}q-8 -9 0 -18t0 -18`, 'none', { line: '#fff', w: 3.5, o: 0.35 + 0.3 * Math.sin(steam * 2 + i * 2) })),
    `<ellipse cx="156" cy="${b - 10}" rx="74" ry="7" fill="${INK}" opacity=".18"/>`,
    shape(`M84 ${b - 62}Q92 ${b - 99} 150 ${b - 99}T216 ${b - 62}Z`, '#f5cf45'),
    grains,
    leaf(134, b - 84, -12, 0.7),
    shape(`M76 ${b - 64}H224Q220 ${b - 14} 176 ${b - 10}H124Q80 ${b - 14} 76 ${b - 64}Z`, '#b6455f'),
    shape(`M224 ${b - 64}Q220 ${b - 14} 176 ${b - 10}H150Q198 ${b - 20} 202 ${b - 64}Z`, INK, { o: 0.16 }),
    shape(`M76.5 ${b - 54}H223Q222 ${b - 46} 219 ${b - 40}H81Q78 ${b - 46} 76.5 ${b - 54}Z`, '#fbe3c8'),
    leaf(286, b - 48, -38, 0.9),
    lemon(266, b - 32, 25),
    `</g>`,
  );
};

const STEM = '#4b2340';
const PLAIN = [
  'Lemon rice',
  '2 cups cooked rice, 1 lemon,',
  'mustard seeds, peanuts, oil.',
  'Heat the oil. Add the seeds.',
  'Wait until they pop.',
  'Fry the peanuts until brown.',
  'Mix in the rice and salt.',
  'Turn off the heat. Add lemon.',
  'Serves 3. Takes 20 minutes.',
];

/** Lines of grey words, as the eye sees text from far away. */
const textBlock = (x: number, y: number, w: number, gap: number, rows: number, o = 1) =>
  `<g opacity="${soft(o)}">${range(rows)
    .map((r) => {
      let at = 0;
      let out = '';
      for (let i = 0; at < w - 14; i++) {
        const long = Math.min(w - at, 16 + ((r * 7 + i * 13) % 5) * 9);
        out += `<rect x="${n(x + at)}" y="${n(y + r * gap - 5)}" width="${n(long)}" height="10" rx="5" fill="#a68ba0"/>`;
        at += long + 7;
      }
      return out;
    })
    .join('')}</g>`;
const reader = (p: Point, c = PINK) => dot(p[0], p[1], 15, c, 0.28) + dot(p[0], p[1], 8, c);

const SCENES: Scene[] = [
  [
    'Find the time',
    10.5,
    'A recipe card. Every word is correct, but all of them look the same. To find the cooking time, your eye has to search line by line.',
    (s) => {
      const at = (i: number) => 62 + i * 31;
      const order = range(PLAIN.length);
      const times = order.map((_, i) => 0.5 + i * 0.75);
      const y = follow(
        s,
        times,
        order.map((i): Point => [0, at(i) - 5]),
      )[1];
      const found = s > 7;
      return J(
        page1(),
        `<rect x="34" y="${n(y - 15)}" width="292" height="30" rx="10" fill="${found ? '#c9f0df' : '#fbd3e2'}"/>`,
        PLAIN.map((t, i) => left(46, at(i), t, 17, `font-weight:400;fill:${found && i === PLAIN.length - 1 ? INK : '#7d6475'}`)),
      );
    },
  ],
  [
    'With feet, or without',
    11.5,
    `The small feet on some letters are called ${term('type-basics-serif', 'serifs')}. Letters without them are sans serif. Both can read well. Tests have found no clear winner.`,
    (s) => {
      const k = grow(s, 2, 3.8);
      const foot = (x: number) =>
        k > 0 && shape(`M${n(x - 30 * k)} 196v-9Q${x - 12} 184 ${x - 11} ${n(187 - 20 * k)}H${x + 11}Q${x + 12} 184 ${n(x + 30 * k)} 187v9Z`, PINK);
      return J(
        shape('M26 196H334', 'none', { line: '#8d76c4', w: 1.5, more: 'stroke-dasharray="4 6"' }),
        // The letter n, drawn as a stem, an arch and a second stem.
        shape('M108 196V60', 'none', { line: STEM, w: 22, more: 'style="stroke-linecap:butt"' }),
        shape('M108 116Q122 68 166 68Q212 68 212 122V196', 'none', {
          line: STEM,
          w: 22,
          more: `style="stroke-linecap:butt" stroke-dasharray="${n(260 * grow(s, 0.1, 1.2))} 300"`,
        }),
        foot(108),
        s > 1.1 && foot(212),
        k > 0 && shape(`M119 56L${n(119 - 40 * k)} 64L${n(119 - 38 * k)} 72L97 78H119Z`, PINK),
        s > 3.8 && arc([302, 150], [244, 186], 16, { k: grow(s, 3.8, 4.4), color: PINK }),
        fade(s, 3.8, 302, 138, 'serif', 17, 'fill:var(--hotink)'),
        s > 5.2 &&
          `<g opacity="${soft(grow(s, 5.2, 5.7))}"><rect x="20" y="222" width="156" height="118" rx="18" fill="#fffdf6"/>${txt(98, 278, 'Rain', 42, SERIF)}${txt(98, 320, 'serif', 16)}</g>`,
        s > 6.6 &&
          `<g opacity="${soft(grow(s, 6.6, 7.1))}"><rect x="184" y="222" width="156" height="118" rx="18" fill="#fffdf6"/>${txt(262, 278, 'Rain', 42, SANS)}${txt(262, 320, 'sans serif', 16)}</g>`,
      );
    },
  ],
  [
    'Three look-alikes',
    11,
    'Capital i, small L and the number one: in some fonts they are almost the same stick. For codes and passwords, pick a font that tells them apart.',
    (s) => {
      const line = (d: string, k: number) => k > 0 && shape(d, 'none', { line: PINK, w: 17, more: `pathLength="1" stroke-dasharray="${k.toFixed(3)} 2"` });
      const a = grow(s, 3.4, 4.6);
      const b = grow(s, 5, 6.2);
      const c = grow(s, 6.6, 7.8);
      return J(
        [70, 180, 290].map(
          (x, i) => `<rect x="${x - 50}" y="40" width="100" height="196" rx="18" fill="#fffdf6" opacity="${soft(grow(s, 0.1 + i * 0.4, 0.6 + i * 0.4))}"/>`,
        ),
        // Stems first. They really are the same.
        [70, 180, 290].map(
          (x, i) => s > 0.3 + i * 0.4 && shape(`M${x} 206V${n(206 - 132 * grow(s, 0.3 + i * 0.4, 1 + i * 0.4))}`, 'none', { line: STEM, w: 17 }),
        ),
        a > 0 &&
          J(
            shape(`M${n(70 - 24 * a)} 74H${n(70 + 24 * a)}M${n(70 - 24 * a)} 206H${n(70 + 24 * a)}`, 'none', { line: PINK, w: 17 }),
            shape('M70 74V206', 'none', { line: STEM, w: 17 }),
          ),
        b > 0 && J(line('M180 184Q180 206 212 204', b), shape('M180 74V186', 'none', { line: STEM, w: 17 })),
        c > 0 &&
          J(
            line('M290 74L262 98', c),
            shape(`M${n(290 - 26 * c)} 206H${n(290 + 26 * c)}`, 'none', { line: PINK, w: 17 }),
            shape('M290 74V206', 'none', { line: STEM, w: 17 }),
          ),
        during(s, 1.9, 3.3, txt(180, 290, 'Which is which?', 20)),
        fade(s, 4.6, 70, 270, 'capital i', 16),
        fade(s, 6.2, 180, 270, 'small L', 16),
        fade(s, 7.8, 290, 270, 'one', 16),
        fade(s, 8.4, 180, 326, 'Small details do the work', 18, 'fill:var(--hotink)'),
      );
    },
    'passwords',
  ],
  [
    'Help the eye come back',
    13,
    `At the end of a line, the eye jumps back to the next. Long, tight lines make it miss. Try 45 to 75 letters, and open ${term('type-basics-leading', 'line spacing')}.`,
    (s) => {
      const bad = 1 - grow(s, 5.6, 6.2);
      const good = grow(s, 6, 6.6);
      const y = (r: number) => 70 + r * 15;
      const g = (r: number) => 74 + r * 32;
      const p = follow(
        s,
        [0.3, 1.8, 2.5, 4.1],
        [
          [20, y(2)],
          [338, y(2)],
          [22, y(4)],
          [180, y(4)],
        ],
      );
      const q = follow(
        s,
        [6.6, 7.8, 8.4, 9.6, 10.2, 11.2],
        [
          [66, g(1)],
          [292, g(1)],
          [66, g(2)],
          [292, g(2)],
          [66, g(3)],
          [292, g(3)],
        ],
      );
      return J(
        `<rect x="${n(mix(10, 44, good))}" y="36" width="${n(mix(340, 272, good))}" height="246" rx="20" fill="#fffdf6"/>`,
        bad > 0 && textBlock(20, y(0), 320, 15, 14, bad),
        good > 0 && textBlock(66, g(0), 228, 32, 6, good),
        bad > 0.5 && reader(p),
        during(
          s,
          2.7,
          5.5,
          J(shape(`M12 ${y(3) - 7}H348V${y(3) + 7}H12Z`, '#f58fb4', { o: 0.5 }), txt(180, 322, 'One line was missed', 19, 'fill:var(--hotink)')),
        ),
        good > 0.5 && reader(q, '#2f8f6a'),
        fade(s, 8.4, 180, 322, 'Each jump lands on the next line', 18),
      );
    },
  ],
  [
    'Size shows the order',
    10,
    `Now give each part a job. The title is largest, the time is bold, the steps are quiet. This is ${term('type-basics-hierarchy', 'hierarchy')}. The eye finds the answer at once.`,
    (s) => {
      const k = (i: number) => grow(s, 0.5 + i * 1.1, 1.5 + i * 1.1);
      const [a, b, c] = [k(0), k(1), k(2)];
      const at = (i: number) => 62 + i * 31;
      const quiet = 1 - grow(s, 0.4, 1.2);
      const jump = grow(s, 6.4, 7.2);
      return J(
        page1(),
        left(44, mix(at(0), 74, a), 'Lemon rice', mix(17, 38, a), `font-weight:${Math.round(mix(400, 600, a) / 100) * 100}`),
        // The crowded lines leave, and the sorted ones arrive.
        quiet > 0 &&
          `<g opacity="${soft(quiet)}">${PLAIN.slice(1)
            .map((t, i) => left(46, at(i + 1), t, 17, 'font-weight:400;fill:#7d6475'))
            .join('')}</g>`,
        b > 0 &&
          `<g opacity="${soft(b)}">${J(
            jump > 0 && `<rect x="36" y="92" width="${n(132 * jump)}" height="36" rx="12" fill="#c9f0df"/>`,
            left(46, 117, '20 minutes', 20, 'font-weight:600;fill:#a83a74'),
            left(186, 117, 'Serves 3', 17, 'font-weight:400'),
            shape('M44 142H316', 'none', { line: '#e3cfdc', w: 2 }),
          )}</g>`,
        c > 0 &&
          `<g opacity="${soft(c)}">${J(
            left(46, 172, 'You need', 16.5, 'font-weight:600'),
            left(46, 197, 'Cooked rice, 1 lemon, peanuts,', 15.5, 'font-weight:400'),
            left(46, 219, 'mustard seeds, oil, salt', 15.5, 'font-weight:400'),
            left(46, 256, 'Steps', 16.5, 'font-weight:600'),
            left(46, 281, '1. Heat oil, pop the seeds.', 15.5, 'font-weight:400'),
            left(46, 303, '2. Fry the peanuts until brown.', 15.5, 'font-weight:400'),
            left(46, 325, '3. Mix in rice, salt, then lemon.', 15.5, 'font-weight:400'),
          )}</g>`,
        s > 5 &&
          jump < 1 &&
          reader(
            follow(
              s,
              [5.2, 6, 6.6, 7.2],
              [
                [316, 34],
                [284, 64],
                [284, 64],
                [168, 108],
              ],
            ),
          ),
      );
    },
    'grouping',
  ],
  [
    'A good pair',
    13,
    'Two fonts work best when they are clearly different, such as a serif title over sans text. Two that are almost alike look like a mistake.',
    (s) => {
      const first = 1 - grow(s, 4.2, 4.8);
      const second = grow(s, 4.6, 5.2) * (1 - grow(s, 8.4, 9));
      const third = grow(s, 8.8, 9.4);
      const body = (style: string, z = 16) =>
        J(
          left(40, 250, 'Sour, warm and ready in', z, `font-weight:400;${style}`),
          left(40, 274, '20 minutes. Good on day two.', z, `font-weight:400;${style}`),
        );
      return J(
        page1(286),
        dish(28, 142, s),
        first > 0 && `<g opacity="${soft(first)}">${left(40, 214, 'Lemon rice', 23, `font-weight:500;${SANS}`)}${body('', 18)}</g>`,
        second > 0 && `<g opacity="${soft(second)}">${left(40, 217, 'Lemon rice', 35, `font-weight:700;${SERIF}`)}${body(SANS)}</g>`,
        third > 0 && `<g opacity="${soft(third)}">${left(40, 217, 'Lemon rice', 35, `font-weight:700;${SANS}`)}${body(SANS)}</g>`,
        during(s, 0.5, 4.3, txt(180, 332, 'Two sans fonts: too alike', 18, 'fill:var(--hotink)')),
        during(s, 4.8, 8.5, txt(180, 332, 'Serif title, sans text: clear', 18)),
        during(s, 9, 99, txt(180, 332, 'One font, two weights: safe', 18)),
      );
    },
  ],
  [
    'Recap',
    9,
    'Making a CV or a slide? Start with one font in two sizes and two weights. Add a second font only if it has a clear job.',
    recap([
      ['Serif or sans', 'both can read well'],
      ['Codes', 'I, l and 1 must differ'],
      ['Line length', 'about 45 to 75 letters'],
      ['Line spacing', 'about 1.5 times the size'],
      ['Order', 'size and weight show it'],
      ['Pairs', 'clearly different, or one'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Choosing and pairing fonts',
    summary: 'Letters that are easy to read',
    scenes: SCENES,
    more: [
      ['#value-contrast', 'Light and dark'],
      ['#grouping', 'Grouping and space'],
    ],
  },
  words: {
    'type-basics-serif': [
      'Serif',
      'A small stroke at the end of a larger stroke in a letter. “Sans” is French for “without”. A monospace font is a third kind: every letter takes the same width, which suits code.',
    ],
    'type-basics-leading': [
      'Line spacing',
      'The distance from one line of text to the next, also called leading. About 1.4 to 1.6 times the text size is a common start for longer text. Longer lines need more. On a phone, lines are often shorter than 45 letters, and that is fine.',
    ],
    'type-basics-hierarchy': ['Hierarchy', 'A visible order of importance. Size, weight, colour and space all show what to read first, second and last.'],
  },
  questions: [
    [
      'Is a serif font always better for books, and sans serif always better for screens?',
      [
        'No. Studies give mixed results, and the differences are usually small.',
        'Early screens had few dots, so thin serifs looked rough. Modern screens show them well.',
        'Size, contrast, spacing and line length often matter more.',
        'People also read best what they are used to.',
      ],
    ],
    [
      'A page uses five fonts and looks messy. How would you fix it?',
      [
        'List the jobs: title, heading, text, small notes.',
        'Use one font for the text, and at most one other for titles.',
        'Show the remaining differences with size, weight and space.',
        'Check that the chosen fonts have every letter you need, such as Tamil or the ₹ sign.',
      ],
    ],
    [
      'Why is a long paragraph in capital letters tiring?',
      [
        'Most of what we read is in small letters, so we are quicker with them.',
        'Capitals take more width, so a line holds fewer words.',
        'They are fine for a short label with a little extra space between letters.',
      ],
    ],
  ],
};
