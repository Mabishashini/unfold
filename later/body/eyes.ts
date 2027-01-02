import { term } from '../../content/terms';
import { clamp, mix, recap, type Point, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, J, range } from '../../stories/kit';
import { during, say, shape } from '../../stories/shapes';
import type { Page } from '..';

const LINE = '#8d76c4';
const PINK = '#d9578f';
const RETINA = '#f08fae';
const SUN = '#f5c95e';
const RED = '#e5484d';
const BLUE = '#4a86e8';
const n = (v: number) => v.toFixed(1);
const ray = (p: Point[], color: string, w = 3, o = 1) => shape(`M${p.map((q) => q.map(n).join(' ')).join('L')}`, 'none', { line: color, w, o });
/** A line that is drawn only up to part `k`. */
const part = (p: Point[], k: number): Point[] => {
  const size = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1]));
  let rest = clamp(k) * size.reduce((a, b) => a + b, 0);
  const out = [p[0]];
  for (let i = 0; i < size.length && rest > 0; i++) {
    const t = Math.min(1, rest / size[i]);
    out.push([mix(p[i][0], p[i + 1][0], t), mix(p[i][1], p[i + 1][1], t)]);
    rest -= size[i];
  }
  return out;
};
/** A dashed ray whose dashes travel from the first point to the last. */
const light = (s: number, p: Point[], color: string, w = 4) =>
  p.length > 1 &&
  shape(`M${p.map((q) => q.map(n).join(' ')).join('L')}`, 'none', { line: color, w, more: `stroke-dasharray="12 9" stroke-dashoffset="${n(-s * 30)}"` });

const NERVE = 0.68;
/** An eye cut open, seen from the side. Light enters from the left. `fat` is how round the lens is, 0 to 1. */
const eye = (x: number, y: number, r: number, fat = 0.2) => {
  const on = (a: number, q = 1): Point => [x + r * q * Math.cos(a), y + r * q * Math.sin(a)];
  const p = on(Math.PI + 0.58);
  const q = on(Math.PI - 0.58);
  const arc = (a: number, b: number, k: number) => `M${range(25).map((i) => on(a + ((b - a) * i) / 24, k).map(n).join(' ')).join('L')}`; // prettier-ignore
  return J(
    shape(`M${on(NERVE, 0.95).map(n)}L${on(NERVE, 1.3).map(n)}`, 'none', { line: '#d9a93c', w: r * 0.27 }),
    shape(`M${on(NERVE, 0.95).map(n)}L${on(NERVE, 1.3).map(n)}`, 'none', { line: '#ffe6a6', w: r * 0.2 }),
    dot(x, y, r, '#fff'),
    `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${LINE}" stroke-width="3"/>`,
    shape(`M${p.map(n)}Q${n(x - r * 1.5)} ${y} ${q.map(n)}Z`, '#dcebff'),
    shape(`M${p.map(n)}Q${n(x - r * 1.5)} ${y} ${q.map(n)}`, 'none', { line: '#5f93d8', w: 4.5 }),
    shape(arc(-1.9, NERVE - 0.13, 0.94), 'none', { line: RETINA, w: r * 0.085 }),
    shape(arc(NERVE + 0.13, 1.9, 0.94), 'none', { line: RETINA, w: r * 0.085 }),
    [-1, 1].map((m) => shape(`M${n(x - r * 0.79)} ${n(y + m * r * 0.5)}V${n(y + m * r * 0.24)}`, 'none', { line: '#7a5aa8', w: r * 0.1 })),
    `<ellipse cx="${n(x - r * 0.62)}" cy="${y}" rx="${n(r * (0.1 + 0.1 * fat))}" ry="${n(r * (0.36 - 0.05 * fat))}" fill="#bfe3ef" stroke="#4d93ad" stroke-width="2.5"/>`,
  );
};
const tree = (x: number, y: number, z: number, flip = false) =>
  `<g transform="translate(${x} ${y}) scale(${z} ${flip ? -z : z})">${J(
    shape('M-6 10H6L9 62H-9Z', '#b98560'),
    shape('M0 -64C26 -64 40 -40 34 -22C46 -4 30 16 0 16C-30 16 -46 -4 -34 -22C-40 -40 -26 -64 0 -64Z', '#7fc79a'),
    !flip && dot(0, -56, 7, RED),
    shape('M-16 62H16', 'none', { line: BLUE, w: 8 }),
  )}</g>`;
/** The letter A, drawn with lines. `blur` spreads it out. */
const letter = (x: number, y: number, blur: number, z = 1) =>
  (blur < 0.05 ? [0] : [-3, -2, -1, 0, 1, 2, 3]).map(
    (i) =>
      `<g transform="translate(${n(x + i * blur * 5)} ${n(y + (i % 2) * blur * 4)}) scale(${z})" opacity="${blur < 0.05 ? 1 : 0.24}">${shape('M-18 24L0 -24L18 24M-11 8H11', 'none', { line: '#4b2340', w: 7 })}</g>`,
  );

const E3: [number, number, number] = [214, 136, 96];
const SCENES: Scene[] = [
  [
    'Light comes to you',
    9.5,
    'Meena looks at a mango. Nothing leaves her eye. Sunlight hits the mango, bounces off in all directions, and some of it enters her eye.',
    (s) => {
      const from: Point = [92, 92];
      const hit: Point = [84, 218];
      const k = grow(s, 0.2, 1.6);
      const out = (a: number, long: number): Point[] => [
        [88 + 50 * Math.cos(a), 250 + 46 * Math.sin(a)],
        [88 + long * Math.cos(a), 250 + long * Math.sin(a)],
      ];
      return J(
        dot(84, 50, 38, SUN, 0.3),
        dot(84, 50, 28, SUN),
        light(s, part([from, hit], k), '#e0a92e', 5),
        [-2.5, -1.15, 1.2, 2.3].map((a) => light(s, part(out(a, a > 0 ? 74 : 88), grow(s, 1.9, 2.8)), '#f08c3a', 3.5)),
        shape('M52 236C60 204 110 200 128 232C142 262 116 298 84 292C56 288 42 264 52 236Z', '#f6b73c', { line: '#c98416', w: 2.5 }),
        shape('M92 210C96 196 112 190 126 194C122 206 108 214 92 210Z', '#7fc79a'),
        eye(268, 240, 62, 0.4),
        [-10, 0, 10].map((d) => light(s, part([[140, 252 + d * 0.3], [196, 243 + d * 1.2], [230, 240 + d * 0.9], [325, 231]], grow(s, 2.2, 4.2)), '#f08c3a', 3.5)), // prettier-ignore
        s > 4.2 && dot(325, 231, 5 + 2 * Math.abs(Math.sin(s * 3)), '#f08c3a'),
        fade(s, 0, 168, 55, 'sunlight', 16),
        fade(s, 0, 88, 344, 'mango', 16),
        fade(s, 0, 268, 344, 'eye, cut open', 16),
        fade(s, 4.4, 268, 152, 'light lands here', 15.5, ALERT),
      );
    },
  ],
  [
    'Upside down',
    9.5,
    `The clear front, the ${term('eyes-cornea', 'cornea')}, and the lens bend the light. It meets on the ${term('eyes-retina', 'retina')} at the back. The picture there is small and upside down.`,
    (s) => {
      const top = grow(s, 0.3, 2.4);
      const low = grow(s, 3, 5.1);
      const a: Point = [310, 211];
      const b: Point = [310, 141];
      const beam = (p: Point, end: Point, k: number, c: string) =>
        [-15, 0, 15].map((d) => k > 0 && ray(part([p, [112, 176 + d + (p[1] - 176) * 0.22], [167, 176 + d * 0.8 + (p[1] - 176) * 0.03], end], k), c, 2.8)); // prettier-ignore
      return J(
        tree(46, 180, 1.1),
        eye(226, 176, 98, 0.3),
        beam([46, 118], a, top, RED),
        beam([46, 250], b, low, BLUE),
        s > 5.4 && `<g opacity="${n(grow(s, 5.4, 6.4))}">${tree(296, 177, 0.6, true)}</g>`,
        s > 2.3 && dot(...a, 6, RED),
        s > 5 && dot(...b, 6, BLUE),
        fade(s, 0.4, 96, 86, 'cornea', 16),
        shape('M100 94L112 150', 'none', { line: LINE, w: 1.6 }),
        fade(s, 0.4, 158, 48, 'lens', 16),
        shape('M158 56L164 136', 'none', { line: LINE, w: 1.6 }),
        fade(s, 0.4, 312, 58, 'retina', 16),
        shape('M308 66L288 100', 'none', { line: LINE, w: 1.6 }),
        fade(s, 2.4, 92, 318, 'top lands low', 16, 'fill:#b02a35'),
        fade(s, 5.2, 262, 318, 'bottom lands high', 16, 'fill:#2b5db3'),
      );
    },
  ],
  [
    'Near and far',
    11.5,
    'For something near, a tiny ring of muscle lets the lens grow rounder, so it bends light more. With age the lens stiffens, and near print blurs.',
    (s) => {
      const [x, y, r] = E3;
      const near = grow(s, 3.2, 4.4);
      const fat = grow(s, 6.4, 8);
      const miss = near * (1 - fat);
      const lens = x - r * 0.62;
      const wall = x + r * 0.92;
      const at = mix(8, 40, near);
      const focus = wall + 72 * miss;
      const end = (m: number): Point => [wall, y + m * 25 * (1 - (wall - lens) / (focus - lens))];
      return J(
        eye(x, y, r, fat),
        [-1, 1].map((m) => light(s, [[at, y + m * mix(25, 2, near)], [x - r * 1.2, y + m * mix(25, 19, near)], [lens, y + m * 24], end(m)], '#e0a92e', 3.5)), // prettier-ignore
        light(s, [[at, y], [wall, y]], '#e0a92e', 3.5), // prettier-ignore
        miss > 0.05 && shape(`M${wall} ${n(end(1)[1])}V${n(end(-1)[1])}`, 'none', { line: '#e0a92e', w: 9 }),
        miss <= 0.05 && dot(wall, y, 6, '#e0a92e'),
        s > 3.4 && `<g opacity="${n(near)}">${letter(28, y, 0, 0.8)}</g>`,
        during(s, 0.2, 3, say(60, 92, ['light from far'], 15)),
        during(s, 3.8, 99, say(38, 92, ['near'], 15)),
        during(s, 0.6, 3, say(154, 262, ['thin lens'], 16)),
        during(s, 4, 6.2, say(154, 262, ['still thin'], 16)),
        during(s, 6.8, 99, say(154, 262, ['rounder lens'], 16, ALERT)),
        shape(`M${n(lens)} 246V182`, 'none', { line: LINE, w: 1.6 }),
        bar(238, 250, 96, 92, 'card'),
        letter(286, 296, miss, 1.15),
        say(188, 306, ['what', 'you see'], 15),
      );
    },
  ],
  [
    'Three kinds of cone',
    12,
    `Colour starts with three kinds of ${term('eyes-cones', 'cone cells')}. Each reacts most to a different part of the light. The brain compares the three.`,
    (s) => {
      const list = [
        ['red light', '#e5484d', 0.5, 0.1, 0],
        ['yellow light', '#f2c230', 0.95, 0.68, 0],
        ['green light', '#46b36b', 0.85, 0.98, 0.04],
        ['blue light', '#4a78e8', 0.08, 0.1, 0.95],
      ] as const;
      const i = Math.min(3, Math.floor(s / 2.8));
      const t = s - i * 2.8;
      const [name, color, ...now] = list[i];
      const old = i ? list[i - 1].slice(2) : [0, 0, 0];
      return J(
        bar(20, 14, 320, 44, 'card'),
        `<rect x="26" y="20" width="308" height="32" rx="10" fill="${color}"/>`,
        ['L', 'M', 'S'].map((c, j) => {
          const x = 72 + j * 108;
          const level = mix(old[j] as number, now[j], grow(t, 0.5, 1.2));
          const top = 128;
          const h = 128;
          const id = `eyes-cone-${c}`;
          const d = `M${x - 9} ${top}Q${x} ${top - 12} ${x + 9} ${top}L${x + 31} ${top + h - 14}Q${x + 31} ${top + h} ${x + 16} ${top + h}H${x - 16}Q${x - 31} ${top + h} ${x - 31} ${top + h - 14}Z`;
          return J(
            range(2).map((q) => light(s, [[x - 12 + q * 24, 64], [x - 12 + q * 24, 104]], color, 4)), // prettier-ignore
            `<clipPath id="${id}"><path d="${d}"/></clipPath>`,
            shape(d, 'card', { line: LINE, w: 2.5 }),
            `<rect x="${x - 40}" y="${n(top + h - (h + 8) * level)}" width="80" height="${n((h + 8) * level)}" fill="${['#f3a06b', '#8fd0a5', '#8fb0f0'][j]}" clip-path="url(#${id})"/>`,
            shape(d, 'none', { line: LINE, w: 2.5 }),
            shape(`M${x} ${top + h}V${top + h + 24}`, 'none', { line: LINE, w: 4 }),
            say(x, top + h - 14, [c], 19),
          );
        }),
        shape('M72 280H288M180 280V300', 'none', { line: LINE, w: 4 }),
        range(3).map((j) => now[j] > 0.3 && t > 1.2 && t < 2.1 && dot(mix(72 + j * 108, 180, clamp((t - 1.2) / 0.8)), 280, 6, PINK)),
        s > i * 2.8 + 0.1 && say(180, 326, [name], 20),
        say(180, 350, ['simplified'], 13),
      );
    },
  ],
  [
    'A hole in the picture',
    11,
    'All the nerve fibres leave the eye at one spot. No light cells fit there, so each eye has a hole in what it sees.',
    (s) => {
      const [x, y, r] = [176, 136, 100];
      const k = clamp((s - 0.6) / 7.4);
      const a = mix(-0.75, 1.25, k);
      const on = (b: number): Point => [x + r * 0.93 * Math.cos(b), y + r * 0.93 * Math.sin(b)];
      const lens: Point = [x - r * 0.62, y];
      const end = on(a);
      const slope = (end[1] - lens[1]) / (end[0] - lens[0]);
      const hole = (b: number) => Math.abs(b - NERVE) < 0.15;
      const wave = (q: number) => (hole(mix(-0.75, 1.25, q)) ? 0 : Math.sin(q * 130) * 15);
      return J(
        eye(x, y, r, 0.3),
        light(s, [[20, lens[1] - slope * (lens[0] - 20)], lens, end], '#e0a92e', 4.5), // prettier-ignore
        dot(+n(end[0]), +n(end[1]), 8, hole(a) ? '#b9a9c9' : '#f08c3a'),
        fade(s, 0.2, 284, 256, 'nerve to the brain', 15),
        bar(20, 268, 320, 62, 'card'),
        shape(`M${range(161).map((i) => `${n(30 + 300 * (i / 160) * k)} ${n(299 - wave((i / 160) * k))}`).join('L')}`, 'none', { line: PINK, w: 2.5 }), // prettier-ignore
        say(70, 258, ['signal sent'], 15),
        s > 6.4 && say(244, 349, ['nothing here'], 15, ALERT),
      );
    },
  ],
  [
    'Find your blind spot',
    14,
    'Try it. Close your left eye and look only at the cross. Slowly move the phone nearer or farther. At one distance, the dot disappears.',
    (s) => {
      const d = 0.5 - 0.5 * Math.cos(s * 0.9);
      const x = mix(150, 262, d);
      return J(
        shape('M22 104H50M36 90V118', 'none', { line: '#4b2340', w: 6 }),
        dot(324, 104, 14, PINK),
        fade(s, 0.2, 46, 146, 'look here', 15),
        fade(s, 0.3, 180, 208, 'Right eye open', 16),
        // The same thing from the side: an eye, and the phone moving.
        eye(72, 286, 30, 0.3).replace(/^/, '<g transform="translate(144 0) scale(-1 1)">') + '</g>',
        shape(`M${n(x - 7)} 246h14a5 5 0 0 1 5 5v70a5 5 0 0 1 -5 5h-14a5 5 0 0 1 -5 -5v-70a5 5 0 0 1 5 -5Z`, 'mint', { line: LINE, w: 2.5 }),
        shape(`M116 286H${n(x - 18)}`, 'none', { line: LINE, w: 2, more: 'stroke-dasharray="4 6"' }),
        fade(s, 1, 230, 350, 'often near 20 cm', 15.5),
      );
    },
  ],
  [
    'Recap',
    10,
    'A screen has only red, green and blue light. Its yellow is red and green together: they wake the cones much as real yellow light does.',
    recap([
      ['Cornea', 'does most of the bending'],
      ['Lens', 'fine focus, near and far'],
      ['Retina', 'picture is upside down'],
      ['Cones', 'three kinds, for colour'],
      ['Blind spot', 'where the nerve leaves'],
      ['Brain', 'builds what you see'],
    ]),
    'colour-wheel',
  ],
];

export const page: Page = {
  story: { title: 'How you see', summary: 'Light, upside down, in colour', scenes: SCENES, more: [['#sky-blue', 'Why the sky is blue'], ['#colour-wheel', 'Colour that works']] }, // prettier-ignore
  words: {
    'eyes-cornea': [
      'Cornea',
      'The clear window at the front of the eye. It does about two thirds of the bending. The lens behind it does the rest, and can change its shape.',
    ],
    'eyes-retina': ['Retina', 'A thin layer at the back of the eye. Its cells turn light into nerve signals.'],
    'eyes-cones': [
      'Cone cells',
      'Cells for colour and sharp detail. They need fairly bright light. The names L, M and S mean long, medium and short light waves. The signals also depend on how bright the light is, so one cone alone cannot tell colour.',
    ],
  },
  questions: [
    [
      'The picture on the retina is upside down. Who turns it round?',
      [
        'Nobody has to. The brain does not look at the retina like a screen.',
        'It only gets signals. Its wiring links each part of the retina to a place in the world.',
        'People who wore glasses that turn the view upside down learned to move and act well after some days.',
      ],
    ],
    [
      'Why do colours fade in the dark?',
      [
        'Cones need enough light. In the dark, another kind of cell takes over: rods.',
        'Rods are very sensitive, but there is only one kind of rod, so there is nothing to compare.',
        'So you can see shapes at night, but little colour.',
      ],
    ],
    [
      'Why do we not notice the blind spot?',
      ['What one eye misses, the other eye usually sees.', 'The eyes move all the time.', 'With one eye, the brain fills the hole with whatever is around it.'],
    ],
    [
      'Is colour blindness seeing only black and white?',
      [
        'Very rarely. Most often one kind of cone is missing or reacts differently.',
        'Then some colours, often red and green, are hard to tell apart.',
        'It is more common in men: about 1 in 12 in populations of northern European origin, and less in many others.',
      ],
    ],
  ],
};
