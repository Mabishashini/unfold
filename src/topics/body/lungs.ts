import { term } from '../../content/terms';
import { clamp, mix, recap, tag, type Point, type Scene } from '../../draw';
import { ALERT, dot, fade, grow, head, J, range } from '../../stories/kit';
import { axes, during, plot, say, shape } from '../../stories/shapes';
import type { Page } from '..';

const LINE = '#8d76c4';
const PINK = '#d9578f';
const LUNG = '#f9c3cf';
const EDGE = '#a8506b';
const OXY = '#d9485c';
const CO2 = '#6f5bb0';
const AIR = '#6fa3ea';
const n = (v: number) => v.toFixed(1);

/** Chest, windpipe, lungs and the breathing muscle, from the front. `k` is how full the lungs are, 0 to 1. */
const chest = (k: number, lit = false) => {
  const d = 10 * k;
  const low = 256 + 12 * k;
  const mid = 218 + 46 * k;
  const inner = 224 + 38 * k;
  const ribs = range(4).map((i) => {
    const y = 126 + i * 36 - 5 * k;
    const x = 64 - i * 5 - d;
    return [-1, 1].map((m) =>
      shape(`M${180 + m * 26} ${y - 14}Q${n(180 + m * (150 - x))} ${y - 30} ${n(180 + m * (176 - x))} ${y + 18}`, 'none', { line: '#fff', w: 7, o: 0.75 }),
    );
  });
  return J(
    shape(`M146 8V44C122 64 ${n(50 - d)} 58 ${n(30 - d)} 116L22 352H338L${n(330 + d)} 116C${n(310 + d)} 58 238 64 214 44V8Z`, '#ffe6d6'),
    shape('M180 14V104M180 102L142 138M180 102L218 138', 'none', { line: '#8fb5ea', w: 18 }),
    range(6).map((i) => shape(`M173 ${28 + i * 13}H187`, 'none', { line: '#fff', w: 3, o: 0.8 })),
    shape(
      `M152 104C120 84 ${n(78 - d)} 130 ${n(66 - d)} 200C${n(62 - d)} 226 ${n(58 - d)} ${n(low - 6)} ${n(66 - d)} ${n(low)}Q112 ${n(mid)} 156 ${n(inner)}C163 196 160 150 152 104Z`,
      LUNG,
      { line: EDGE, w: 2.5 },
    ),
    shape(
      `M208 104C240 84 ${n(282 + d)} 130 ${n(294 + d)} 200C${n(298 + d)} 226 ${n(302 + d)} ${n(low - 6)} ${n(294 + d)} ${n(low)}Q258 ${n(mid + 2)} 222 ${n(inner + 4)}C232 210 226 190 204 180C198 150 200 130 208 104Z`,
      LUNG,
      { line: EDGE, w: 2.5 },
    ),
    shape('M150 134L116 160M138 142L134 190M116 160L96 196M116 160L120 206M210 134L244 160M222 142L232 180M244 160L264 196M244 160L246 206', 'none', {
      line: '#8fb5ea',
      w: 5,
    }),
    ribs.flat(),
    shape(`M42 ${n(276)}Q180 ${n(190 + 78 * k)} 318 276`, 'none', { line: lit ? PINK : '#c4788e', w: lit ? 11 : 8 }),
  );
};
/** Small dots of air that go in as `k` grows, and out again as it falls. */
const air = (k: number) =>
  range(18).map((i) => {
    const left = i % 2 ? 1 : -1;
    const end: Point = [180 + left * (62 + ((i * 29) % 44)), 142 + ((i * 47) % 88)];
    const q = clamp(k * 1.9 - (i / 18) * 0.9);
    const p: Point = q < 0.5 ? [180 + left * 3, mix(-20, 104, q * 2)] : [mix(180, end[0], q * 2 - 1), mix(104, end[1], q * 2 - 1)];
    return q > 0 && p[1] > 12 && dot(+n(p[0]), +n(p[1]), 4.5, AIR);
  });
const breath = (t: number) => (t < 0.42 ? grow(t, 0, 0.42) : t < 0.5 ? 1 : 1 - grow(t, 0.5, 0.95));
const arrow = (a: Point, b: Point, color = PINK, w = 5) =>
  shape(`M${a.map(n)}L${b.map(n)}`, 'none', { line: color, w }) + head(a, [b[0] + Math.sign(b[0] - a[0]) * 6, b[1] + Math.sign(b[1] - a[1]) * 6], color, 14);

/** Every branch of the airway splits in two. */
type Twig = { from: Point; to: Point; level: number };
const TREE: Twig[] = [];
const split = (from: Point, turn: number, long: number, level: number) => {
  const to: Point = [from[0] + Math.sin(turn) * long * 0.69, from[1] + Math.cos(turn) * long];
  TREE.push({ from, to, level });
  if (level < 8)
    [-1, 1].forEach((m) => split(to, turn * 0.96 + m * (level === 0 ? 0.95 : 0.5 - level * 0.012), long * (level === 0 ? 0.92 : 0.795), level + 1));
};
split([180, 12], 0, 72, 0);

const SCENES: Scene[] = [
  [
    'Who pulls the air in?',
    12,
    'At rest, an adult breathes about 12 to 20 times a minute, mostly without noticing. But lungs have no muscle that can fill them. So what does?',
    (s) => {
      const t = s / 4;
      const k = breath(t % 1);
      return J(
        chest(k),
        air(k),
        fade(s, 1, 84, 32, '15 a minute', 16),
        fade(s, 3.4, 274, 32, 'over 20,000 a day', 16, ALERT),
        fade(s, 6, 180, 324, 'Lungs only stretch', 17),
      );
    },
  ],
  [
    'The muscle below',
    12,
    `Under the lungs lies the ${term('lungs-diaphragm', 'diaphragm')}. It pulls down and the ribs lift. The chest gets bigger, the pressure inside drops, and air flows in.`,
    (s) => {
      const k = s < 9.2 ? grow(s, 1.4, 4.6) : 1 - grow(s, 9.2, 11);
      return J(
        chest(k, true),
        air(s < 9.2 ? grow(s, 3, 6) : k),
        during(s, 1.2, 8.9, J(arrow([180, 286], [180, 308]), arrow([30, 196], [30, 168]), arrow([330, 196], [330, 168]))),
        during(s, 3.2, 8.9, arrow([180, 20], [180, 64], '#3f6fc0', 6)),
        fade(s, 0.3, 278, 304, 'diaphragm', 16, ALERT),
        during(s, 1.6, 8.8, say(74, 304, ['more space'], 16)),
        during(s, 3.2, 8.8, say(272, 32, ['air flows in'], 16)),
        during(s, 9.3, 99, say(180, 336, ['It relaxes, and air goes out'], 16)),
      );
    },
  ],
  [
    'Split after split',
    10,
    `The windpipe splits in two, and each branch splits again, about 23 times. At the ends sit hundreds of millions of tiny ${term('lungs-alveoli', 'air sacs')}.`,
    (s) =>
      J(
        TREE.map(({ from, to, level }) => {
          const k = grow(s, 0.2 + level * 0.72, 0.9 + level * 0.72);
          return (
            k > 0 &&
            shape(`M${from.map(n)}L${n(mix(from[0], to[0], k))} ${n(mix(from[1], to[1], k))}`, 'none', {
              line: level < 3 ? '#8fb5ea' : level < 6 ? '#b3a0e6' : '#e58aa8',
              w: [20, 14, 10, 7, 5, 3.6, 2.6, 2, 1.6][level],
            })
          );
        }),
        s > 6.4 && TREE.filter((t) => t.level === 8).map(({ to }) => dot(+n(to[0]), +n(to[1]), +(3.6 * grow(s, 6.4, 7.2)).toFixed(2), '#e5708f')),
        fade(s, 0.3, 252, 40, 'windpipe', 16),
        fade(s, 7, 180, 342, 'Huge surface, packed into the chest', 16, ALERT),
      ),
  ],
  [
    'Air meets blood',
    12,
    'The wall between air and blood is far thinner than a hair. Oxygen drifts through into the blood. Carbon dioxide drifts out, into the air.',
    (s) => {
      // The sac is the big round on top. The blood vessel runs under it, from left to right.
      const c: Point = [180, 150];
      const at = (a: number, r: number): Point => [c[0] + r * Math.sin(a), c[1] + r * Math.cos(a)];
      const edge = (r: number, a: number, b: number) => range(31).map((i) => at(a + ((b - a) * i) / 30, r).map(n).join(' ')).join('L'); // prettier-ignore
      const cellAt = (i: number) => ((s * 0.085 + i / 6) % 1) * 3.3 - 1.65;
      return J(
        shape(`M${edge(170, -1.75, 1.75)}L${edge(126, 1.75, -1.75)}Z`, '#f7c9d4', { line: EDGE, w: 2.5 }),
        dot(c[0], c[1], 117, '#e1eeff'),
        `<circle cx="${c[0]}" cy="${c[1]}" r="117" fill="none" stroke="${LINE}" stroke-width="3.5"/>`,
        shape('M150 10V40M210 10V40', 'none', { line: LINE, w: 3.5 }),
        shape('M152 8H208V60H152Z', '#e1eeff'),
        range(6).map((i) => {
          const a = cellAt(i);
          const [x, y] = at(a, 148);
          const red = clamp((a + 0.5) / 0.8);
          const color = `rgb(${[122, 62, 112].map((v, j) => Math.round(mix(v, [224, 60, 78][j], red))).join(',')})`;
          return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n((-a * 180) / Math.PI)})"><ellipse rx="18" ry="13" fill="${color}"/><ellipse rx="8" ry="5" fill="#fff" opacity=".25"/></g>`;
        }),
        // Oxygen goes down into the blood.
        range(9).map((i) => {
          const q = (s * 0.3 + i / 9) % 1;
          const a = -0.55 + ((i * 5) % 9) * 0.13;
          return s > 0.4 && dot(...(at(a + q * 0.14, mix(44, 146, q)).map((v) => +n(v)) as Point), 6, OXY, q > 0.9 ? (1 - q) * 10 : Math.min(1, q * 8));
        }),
        // Carbon dioxide goes up into the air.
        range(7).map((i) => {
          const q = (s * 0.26 + i / 7) % 1;
          const a = -0.95 + ((i * 3) % 7) * 0.13;
          return (
            s > 4.4 &&
            dot(...(at(a + q * 0.1, mix(146, 46, q)).map((v) => +n(v)) as Point), 6, CO2, (q > 0.9 ? (1 - q) * 10 : Math.min(1, q * 8)) * grow(s, 4.4, 5.2))
          );
        }),
        fade(s, 0, 180, 76, 'Air sac', 17),
        fade(s, 0, 180, 346, 'Blood', 17),
        fade(s, 1, 232, 132, 'oxygen in', 16, `fill:${'#a8283c'}`),
        fade(s, 5, 126, 132, 'CO₂ out', 16, 'fill:#4d3a8c'),
      );
    },
    'heart',
  ],
  [
    'What we breathe out',
    10,
    'Many think we breathe out only carbon dioxide. In fact, most of the oxygen comes back out too. We use only about a quarter of it.',
    (s) => {
      const grid = (x0: number, a: number, oxygen: number, co2: number) =>
        range(100).map((i) => {
          const o = grow(s, a + i * 0.012, a + 0.3 + i * 0.012);
          const c = i < oxygen ? OXY : i < oxygen + co2 ? CO2 : '#c9d9f3';
          return o > 0 && dot(x0 + (i % 10) * 15, 84 + Math.floor(i / 10) * 15, 5.8, c, +o.toFixed(2));
        });
      return J(
        fade(s, 0, 94, 50, 'Air in', 18),
        fade(s, 2.6, 266, 50, 'Air out', 18),
        grid(26, 0.2, 21, 0),
        grid(198, 2.8, 16, 4),
        s > 1.6 && J(dot(38, 256, 7, OXY), fade(s, 1.6, 102, 261, 'oxygen: 21', 16)),
        s > 4.4 && J(dot(208, 256, 7, OXY), fade(s, 4.4, 272, 261, 'oxygen: 16', 16)),
        s > 5.6 && J(dot(208, 284, 7, CO2), fade(s, 5.6, 260, 289, 'CO₂: 4', 16)),
        s > 1.6 && J(dot(38, 284, 7, '#c9d9f3'), fade(s, 1.6, 113, 289, 'mostly nitrogen', 15)),
        fade(s, 7, 180, 332, 'Out of 100 gas molecules, roughly', 16),
      );
    },
    'percentages',
  ],
  [
    'The urge to breathe',
    10.5,
    'Hold your breath, and the need for air grows. The signal comes mainly from carbon dioxide building up, not from oxygen running low.',
    (s) => {
      const k = clamp((s - 0.4) / 5.6);
      const after = clamp((s - 6.4) / 1.6);
      const level = (t: number) => (t < 0.68 ? 0.26 + 0.5 * (t / 0.68) ** 0.85 : 0.76 - 0.5 * grow(t, 0.68, 0.95));
      const now = after > 0 ? 0.68 + 0.32 * after : 0.68 * k;
      const [x, y] = [46 + 290 * now, 290 - 236 * level(now)];
      return J(
        axes(46, 290, 294, 232, 'time', 'CO₂ in the blood'),
        shape(`M46 ${290 - 236 * 0.68}H336`, 'none', { line: PINK, w: 2.5, more: 'stroke-dasharray="6 7"' }),
        shape(`M46 290V${290 - 236 * 0.26}H${n(46 + 290 * Math.min(now, 0.68))}V290Z`, 'lav', { o: 0.35 }),
        plot(46, 290, 294, 236, level, now, CO2, 5),
        dot(+n(x), +n(y), 9 + (k > 0.84 && after === 0 ? 3 * Math.abs(Math.sin(s * 6)) : 0), CO2),
        fade(s, 0.4, 118, 117, 'strong urge', 16, ALERT),
        fade(s, 1, 140, 264, 'holding your breath', 15.5),
        s > 6.2 && tag(s, 6.2, 262, 76, 'breathe', 19),
        fade(s, 7.6, 248, 214, 'CO₂ falls', 15.5),
      );
    },
  ],
  [
    'Recap',
    10,
    'Fast, deep breaths before a dive wash out carbon dioxide, so the warning comes too late. Swimmers have fainted under water and drowned this way.',
    recap([
      ['Diaphragm', 'pulls down, air flows in'],
      ['Airways', 'split about 23 times'],
      ['Air sacs', 'where gases cross over'],
      ['Oxygen', 'air to blood'],
      ['CO₂', 'blood to air'],
      ['Urge to breathe', 'mainly rising CO₂'],
    ]),
  ],
];

export const page: Page = {
  story: { title: 'Breathing', summary: 'From air to blood', scenes: SCENES, more: [['#heart', 'The heart']] },
  words: {
    'lungs-diaphragm': [
      'Diaphragm',
      'A thin, dome-shaped muscle that separates the chest from the belly. When it tightens, the dome becomes flatter. Quiet breathing out needs no effort: the stretched lungs spring back.',
    ],
    'lungs-alveoli': [
      'Air sacs (alveoli)',
      'Tiny bubbles at the ends of the airways, each about a fifth of a millimetre wide and wrapped in very fine blood vessels. Estimates are around 300 to 500 million in an adult.',
    ],
  },
  questions: [
    [
      'Do the lungs suck air in by themselves?',
      [
        'No. They have no muscle that can make them bigger.',
        'The diaphragm and the muscles between the ribs make the chest bigger.',
        'The pressure inside falls a little below the pressure outside, and air flows in.',
        'If air leaks in around a lung, it can collapse, even when those muscles still work.',
      ],
    ],
    [
      'Why so many tiny sacs, and not two big balloons?',
      [
        'Gases cross only at a surface.',
        'The same volume split into many small bubbles has far more surface.',
        'In emphysema, walls between sacs break down. Surface is lost, and breathing gets hard.',
      ],
    ],
    [
      'Why can we help someone by blowing our used air into them?',
      [
        'Used air still has about 16% oxygen, compared with 21% in fresh air.',
        'That is enough to put some oxygen into their blood.',
        'The push of air also fills their lungs when their own muscles do not.',
      ],
    ],
  ],
};
