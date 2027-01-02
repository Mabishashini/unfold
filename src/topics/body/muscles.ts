import { term } from '../../content/terms';
import { clamp, mix, recap, type Point, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, head, J, range } from '../../stories/kit';
import { axes, during, plot, say, shape } from '../../stories/shapes';
import type { Page } from '..';

const LINE = '#8d76c4';
const PINK = '#d9578f';
const EDGE = '#a8506b';
const REST = '#f3b9c4';
const WORK = '#dd5673';
const n = (v: number) => v.toFixed(1);
const blend = (a: number[], b: number[], k: number) =>
  `#${a
    .map((v, i) =>
      Math.round(mix(v, b[i], clamp(k)))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;
const tone = (k: number) => blend([243, 185, 196], [221, 86, 115], k);

/** A muscle between two points. It keeps its size: when it gets shorter, it gets fatter. */
const belly = (p: Point, q: Point, size: number, side: 1 | -1, k: number) => {
  const long = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const [ux, uy] = [(q[0] - p[0]) / long, (q[1] - p[1]) / long];
  const fat = size / long;
  const at = (t: number, off: number) => `${n(p[0] + ux * long * t - uy * off * side)} ${n(p[1] + uy * long * t + ux * off * side)}`;
  return J(
    shape(`M${at(0, 0)}L${at(1, 0)}`, 'none', { line: '#fff', w: 6 }),
    shape(`M${at(0.1, 0)}C${at(0.25, fat)} ${at(0.7, fat)} ${at(0.86, 0)}C${at(0.7, -fat * 0.45)} ${at(0.25, -fat * 0.45)} ${at(0.1, 0)}Z`, tone(k), {
      line: EDGE,
      w: 2,
    }),
    [0.15, 0.45].map((m) =>
      shape(`M${at(0.22, fat * m)}C${at(0.35, fat * m * 1.35)} ${at(0.6, fat * m * 1.35)} ${at(0.75, fat * m)}`, 'none', { line: '#fff', w: 1.6, o: 0.6 }),
    ),
  );
};
/** Muscle fibres cut across. `size` is how thick they are. */
const SPOTS: Point[] = [[0, 0], ...range(6).map((i) => [Math.cos((i * Math.PI) / 3 + 0.52), Math.sin((i * Math.PI) / 3 + 0.52)] as Point)]; // prettier-ignore
const across = (x: number, y: number, r: number, threads: number, s: number) =>
  SPOTS.map(([a, b], j) => {
    const [u, v] = [x + a * (r * 2 + 3), y + b * (r * 2 + 3)];
    return J(
      `<circle cx="${n(u)}" cy="${n(v)}" r="${n(r)}" fill="${REST}" stroke="${EDGE}" stroke-width="2.5"/>`,
      range(threads).map((i) => {
        const q = Math.sqrt((i + 0.5) / threads) * (r - 7);
        return dot(+n(u + q * Math.cos(i * 2.4 + j)), +n(v + q * Math.sin(i * 2.4 + j)), 2.7, WORK, s > 1e3 ? 0 : 1);
      }),
      [0.6, 2.6, 4.7].map((t) => dot(+n(u + (r - 2) * Math.cos(t + j)), +n(v + (r - 2) * Math.sin(t + j)), 3.6, '#5b4a9a')),
    );
  });

const SCENES: Scene[] = [
  [
    'Muscles only pull',
    11.5,
    'Ravi bends his arm, then straightens it with force. A muscle can pull, but never push. So muscles work in pairs, one for each direction.',
    (s) => {
      const k = grow(s, 0.5, 2.6) - grow(s, 5.2, 7.4);
      const a = mix(0.82, 2.35, k);
      const S: Point = [150, 52];
      const E: Point = [150, 222];
      const d: Point = [Math.sin(a), Math.cos(a)];
      const reach = 132;
      const H: Point = [E[0] + d[0] * reach, E[1] + d[1] * reach];
      const up = s > 0.5 && s < 4.6 ? grow(s, 0.5, 1.2) : 1 - grow(s, 4.6, 5.2);
      const down = grow(s, 5.2, 5.9);
      return J(
        shape(`M${S}L${E}`, 'none', { line: '#f6d3bd', w: 96 }),
        shape(`M${E}L${H.map(n)}`, 'none', { line: '#f6d3bd', w: 58 }),
        dot(+n(H[0] + d[0] * 14), +n(H[1] + d[1] * 14), 27, '#f6d3bd'),
        shape(`M${S}L${E}`, 'none', { line: '#fffaf0', w: 15 }),
        shape(`M${E}L${H.map(n)}`, 'none', { line: '#fffaf0', w: 12 }),
        belly([162, 56], [E[0] + d[0] * 34 + 6, E[1] + d[1] * 34 - 4], 3900, -1, s < 0.5 ? 0 : up),
        belly([138, 56], [E[0] - d[0] * 20 - 8, E[1] - d[1] * 20], 3600, 1, down),
        dot(...E, 13, '#fffaf0'),
        dot(...E, 6, '#e3c9a8'),
        during(s, 1, 4.8, J(say(276, 52, ['biceps', 'pulls'], 17, ALERT), shape('M246 62L192 104', 'none', { line: LINE, w: 1.6 }))),
        during(s, 5.5, 99, J(say(50, 62, ['triceps', 'pulls'], 17, ALERT), shape('M66 90L116 126', 'none', { line: LINE, w: 1.6 }))),
        during(s, 1.4, 4.8, say(180, 338, ['the triceps relaxes'], 16)),
        during(s, 6, 99, say(84, 338, ['the biceps relaxes'], 16)),
      );
    },
  ],
  [
    'Threads that slide',
    11.5,
    `A muscle fibre is packed with ${term('muscles-threads', 'thick and thin threads')}. Heads on the thick ones grab the thin ones, pull, let go, and grab again. The fibre shortens.`,
    (s) => {
      const k = s < 7.4 ? clamp((s - 1.2) / 6) : 1 - grow(s, 8, 9);
      const wall = mix(158, 112, k);
      const step = (s * 1.6) % 1;
      const on = s > 1.2 && s < 7.3;
      const swing = on ? (step < 0.6 ? mix(7, -7, step / 0.6) : mix(-7, 7, (step - 0.6) / 0.4)) : 4;
      const grab = on && step < 0.6 ? 15 : 10;
      const rows = [104, 172, 240];
      return J(
        `<rect x="${n(180 - wall)}" y="62" width="${n(2 * wall)}" height="220" fill="#fbe3e8"/>`,
        rows.map((y) =>
          J(
            [-1, 1].flatMap((m) =>
              [-20, 20].map((o) => J(shape(`M${n(180 + m * wall)} ${y + o}H${n(180 + m * (wall - 100))}`, 'none', { line: '#5f93d8', w: 6 }))),
            ),
            range(5).flatMap((i) =>
              [-1, 1].flatMap((m) =>
                [-1, 1].map((v) => {
                  const x = 180 + m * (28 + i * 12.5);
                  return J(
                    shape(`M${x} ${y + v * 5}L${n(x + m * swing)} ${y + v * grab}`, 'none', { line: '#a83a74', w: 3 }),
                    dot(+n(x + m * swing), y + v * grab, 3.3, '#a83a74'),
                  );
                }),
              ),
            ),
            shape(`M98 ${y}H262`, 'none', { line: PINK, w: 11 }),
          ),
        ),
        [-1, 1].map((m) => shape(`M${n(180 + m * wall)} 62V282`, 'none', { line: LINE, w: 7 })),
        on &&
          [-1, 1].map((m) =>
            J(shape(`M${180 + m * 168} 306H${180 + m * 128}`, 'none', { line: PINK, w: 4 }), head([180 + m * 168, 306], [180 + m * 122, 306], PINK, 13)),
          ),
        fade(s, 0.2, 104, 40, 'thin thread', 16, 'fill:#2b5db3'),
        fade(s, 0.2, 252, 40, 'thick thread', 16, ALERT),
        shape('M104 46L108 80', 'none', { line: LINE, w: 1.6 }),
        shape('M238 46L214 96', 'none', { line: LINE, w: 1.6 }),
        during(s, 1.6, 7.4, say(180, 312, ['shorter'], 17)),
        during(s, 8, 99, say(180, 312, ['let go, and it can stretch'], 16)),
      );
    },
  ],
  [
    'The pull is the signal',
    12,
    `A heavy or tiring load switches on more fibres, and pulls hard on each. The fibres sense this pull. Messages go to each ${term('muscles-nucleus', 'nucleus')}: build.`,
    (s) => {
      const heavy = grow(s, 3.6, 4.6);
      const sag = 8 * grow(s, 0.4, 1) + 12 * heavy;
      const bottom = 206 + sag;
      const w = mix(44, 92, heavy);
      return J(
        shape('M60 28H300', 'none', { line: LINE, w: 10 }),
        range(7).map((i) => {
          const x = 90 + i * 30;
          const active = i === 2 || i === 4 ? grow(s, 0.4, 1) : heavy;
          const thin = mix(23, 19, heavy);
          const q = ((s - 5.4) / 1.5 + i * 0.37) % 1;
          // A fibre is one long cell with many nuclei, which sit at its edge.
          const nuclei = [70, 114, 158].map((y, j): Point => [+n(x + ((i + j) % 2 ? 1 : -1) * (thin / 2 - 4.5)), y]);
          const goal = nuclei[i % 3];
          return J(
            `<rect x="${n(x - thin / 2)}" y="32" width="${n(thin)}" height="${n(bottom - 32)}" rx="6" fill="${tone(active)}" stroke="${EDGE}" stroke-width="1.8"/>`,
            range(8).map((j) =>
              shape(`M${n(x - thin / 2 + 4)} ${n(46 + (j * (bottom - 60)) / 7.6)}H${n(x + thin / 2 - 4)}`, 'none', { line: '#fff', w: 1.6, o: 0.6 }),
            ),
            s > 6.6 && nuclei.map(([u, v]) => dot(u, v, 12, '#ffe08a', +(0.6 * grow(s, 6.6, 7.4)).toFixed(2))),
            nuclei.map(([u, v]) => `<ellipse cx="${u}" cy="${v}" rx="4" ry="9" fill="#5b4a9a"/>`),
            s > 5.4 && s < 10.4 && q > 0 && dot(+n(mix(x, goal[0], q)), +n(mix(bottom - 12, goal[1] + 8, q)), 5, '#ffe08a'),
          );
        }),
        shape(`M60 ${n(bottom)}H300M180 ${n(bottom)}V${n(bottom + 26)}`, 'none', { line: LINE, w: 10 }),
        shape(`M${n(180 - w * 0.72)} ${n(bottom + 26)}H${n(180 + w * 0.72)}L${n(180 + w)} ${n(bottom + 26 + w * 0.62)}H${n(180 - w)}Z`, '#8f86b0'),
        during(s, 0.8, 3.4, say(180, 340, ['light: few fibres work'], 16)),
        during(s, 4.4, 6.8, say(180, 340, ['heavy: nearly all work'], 16)),
        during(s, 7.2, 99, say(180, 340, ['messages reach the nuclei'], 16, ALERT)),
      );
    },
  ],
  [
    'Build and break',
    11,
    'Muscle protein is always being built and broken down. After hard work both speed up. With food to build from, building wins for a day or two.',
    (s) => {
      const k = clamp((s - 0.4) / 7.4);
      const bump = (t: number, h: number, c: number, long: number) => (t < 0.2 ? 0 : h * (1 - Math.exp(-(t - 0.2) / c)) * Math.exp(-(t - 0.2) / long));
      const build = (t: number) => 0.3 + bump(t, 1.02, 0.07, 0.3);
      const lose = (t: number) => 0.3 + bump(t, 0.42, 0.06, 0.24);
      const [x, y, w, h] = [40, 288, 300, 232];
      const pt = (f: (t: number) => number) => (t: number) => `${n(x + t * w)} ${n(y - f(t) * h)}`;
      const ts = range(61).map((i) => (i / 60) * k);
      return J(
        k > 0 && `<path d="M${ts.map(pt(build)).join('L')}L${[...ts].reverse().map(pt(lose)).join('L')}Z" fill="#c9f0df"/>`,
        axes(x, y, w, h, '', 'speed'),
        plot(x, y, w, h, lose, k, LINE, 4),
        plot(x, y, w, h, build, k, PINK, 5),
        shape(`M100 ${y}V74`, 'none', { line: LINE, w: 2, more: 'stroke-dasharray="4 6"' }),
        say(104, 64, ['hard work'], 15),
        say(66, 312, ['before'], 15),
        say(200, 312, ['1 day later'], 15),
        say(308, 312, ['2 days'], 15),
        fade(s, 4, 238, 90, 'building', 17, ALERT),
        fade(s, 5.4, 262, 254, 'breaking down', 16, 'fill:#5b4a9a'),
        s > 7.6 && J(fade(s, 7.6, 152, 142, 'gain', 17)),
        fade(s, 8, 180, 344, 'Each gain is small, and they add up', 16),
      );
    },
    'compound-interest',
  ],
  [
    'Thicker, not more',
    9.5,
    'The new protein becomes more threads inside each fibre. In people, a muscle grows mainly because its fibres get thicker, not because there are more.',
    (s) => {
      const k = grow(s, 1.6, 6.4);
      const r = mix(33, 48, k);
      return J(
        across(180, 168, r, Math.round(mix(16, 38, k)), s),
        // New threads arrive.
        s > 1.6 &&
          s < 6.2 &&
          range(8).map((i) => {
            const q = ((s - 1.6) / 1.4 + i / 8) % 1;
            const a = (i * Math.PI) / 4;
            return dot(+n(180 + mix(172, 60, q) * Math.cos(a)), +n(168 + mix(160, 60, q) * Math.sin(a)), 4, WORK, +Math.min(1, q * 4, (1 - q) * 4).toFixed(2));
          }),
        during(s, 0.1, 2.6, say(180, 342, ['7 fibres, cut across'], 17)),
        during(s, 6.4, 99, say(180, 342, ['still 7 fibres, each thicker'], 17, ALERT)),
      );
    },
  ],
  [
    'Nerves learn first',
    12,
    'In the first weeks, strength grows faster than size. Much of this is the nerves switching on fibres better. Exactly how much is still debated.',
    (s) => {
      const late = s > 4.2;
      const count = late ? 7 : 4;
      const t = (s % 1.5) / 1.5;
      const week = s < 3.4 ? 1 : Math.min(6, 1 + Math.floor((s - 3.4) / 0.35));
      const k = clamp((s - 3.4) / 2);
      const meter = (y: number, name: string, v: number, c: string) =>
        J(say(56, y + 17, [name], 16), bar(104, y, 232, 24, 'card'), `<rect x="104" y="${y}" width="${n(232 * v)}" height="24" rx="9" fill="${c}"/>`);
      return J(
        dot(50, 120, 27, '#ffe6a6'),
        `<circle cx="50" cy="120" r="27" fill="none" stroke="#d9a93c" stroke-width="2.5"/>`,
        say(50, 125, ['nerve'], 15),
        range(8).map((i) => {
          const y = 36 + i * 24;
          const on = [0, 2, 5, 7, 1, 4, 6, 3].indexOf(i) < count;
          const fire = on ? Math.max(0, 1 - Math.abs(t - 0.62) / 0.3) : 0;
          const p: Point = [74, 120 + (i - 3.5) * 5];
          const q: Point = [170, y];
          const u = clamp(t / 0.45);
          const at: Point = [mix(p[0], q[0], u), mix(p[1], q[1], u)];
          return J(
            shape(`M${p}L170 ${y}`, 'none', { line: on ? '#d9a93c' : LINE, w: on ? 3 : 1.6, o: on ? 1 : 0.4 }),
            `<rect x="${n(174 + 9 * fire)}" y="${n(y - 9 - fire)}" width="${n(166 - 18 * fire)}" height="${n(18 + 2 * fire)}" rx="8" fill="${tone(fire)}" stroke="${EDGE}" stroke-width="1.6"/>`,
            on && u < 1 && dot(+n(at[0]), +n(at[1]), 5, '#e08a1e'),
          );
        }),
        say(56, 42, [`week ${week}`], 18, ALERT),
        meter(252, 'strength', mix(0.45, 0.72, k), PINK),
        meter(296, 'size', mix(0.45, 0.5, k), '#9d86dc'),
        fade(s, 6, 218, 346, 'a typical pattern, not exact', 14.5),
      );
    },
  ],
  [
    'Recap',
    10,
    'Being sore does not measure growth. It mostly means the work was new to the muscle. And a muscle that is not used for weeks gets smaller again.',
    recap([
      ['Muscles', 'pull, never push'],
      ['Inside', 'threads slide past'],
      ['The signal', 'a strong pull on fibres'],
      ['Growth', 'building beats breaking'],
      ['Result', 'thicker fibres, not more'],
      ['First weeks', 'nerves learn too'],
    ]),
  ],
];

export const page: Page = {
  story: { title: 'How muscles grow', summary: 'Pull, repair, adapt', scenes: SCENES, more: [['#heart', 'The heart'], ['#sleep', 'Sleep cycles']] }, // prettier-ignore
  words: {
    'muscles-nucleus': [
      'Nucleus',
      'The part of a cell that holds the DNA, the plans for making proteins. A muscle fibre is one long cell with many nuclei along its edge. They are the purple ovals in the picture.',
    ],
    'muscles-threads': [
      'Thick and thin threads',
      'Two proteins. The thick threads are myosin, and the thin ones are mainly actin. Each pull of a head uses up one molecule of ATP, the fuel of cells. One unit of these threads is called a sarcomere.',
    ],
  },
  questions: [
    [
      'Do muscles grow because tiny tears heal?',
      [
        'This is a popular story, but damage is not the main cause.',
        'Muscles can grow with little damage, and very damaging work does not give more growth.',
        'The strong pull on the fibres is thought to be the main signal. Repair happens too, when there is damage.',
      ],
    ],
    [
      'Does muscle turn into fat when it is not used?',
      [
        'No. They are different kinds of cells, and one does not become the other.',
        'Without use, fibres get thinner.',
        'Fat stored in the body can grow at the same time, so it can look like a change from one to the other.',
      ],
    ],
    [
      'Can an adult get new muscle fibres?',
      [
        'Growth in people comes mainly from thicker fibres.',
        'Whether training adds some new ones is hard to measure, and not settled.',
        'Small helper cells on the fibres can join them, adding nuclei and helping repair.',
      ],
    ],
  ],
};
