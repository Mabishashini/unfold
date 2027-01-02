import { term } from '../../content/terms';
import { clamp, mix, recap, type Point, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, J, range } from '../../stories/kit';
import { arc, axes, during, move, plot, say, shape } from '../../stories/shapes';
import type { Page } from '..';

const LINE = '#8d76c4';
const GERM = '#f0a35e';
const GERM_EDGE = '#b5652a';
const SPIKE = '#c8453a';
const BODY = '#4b9a7c';
const n = (v: number) => v.toFixed(1);
/** One spike of the germ, standing on (x, y) and pointing in direction `a`. Its tip is a triangle. */
const spike = (x: number, y: number, a: number, z = 1, o = 1) =>
  `<g transform="translate(${n(x)} ${n(y)}) rotate(${n((a * 180) / Math.PI + 90)}) scale(${n(z * 10)}) scale(.1)" opacity="${n(o)}">${shape('M0 2V-9', 'none', { line: SPIKE, w: 4 })}${shape('M-8 -9H8L0 -21Z', SPIKE)}</g>`;
const germ = (x: number, y: number, r = 20, o = 1, spikes = 8, turn = 0) =>
  `<g opacity="${o.toFixed(2)}">${J(
    range(spikes).map((i) => {
      const a = (i / spikes) * Math.PI * 2 + turn;
      return spike(x + r * Math.cos(a), y + r * Math.sin(a), a, r / 26);
    }),
    `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${GERM}" stroke="${GERM_EDGE}" stroke-width="2"/>`,
    dot(x - r * 0.3, y - r * 0.25, r * 0.2, '#fff', 0.45),
  )}</g>`;
/** An antibody: a Y. Its two arms end at (x, y), and it points in direction `a`. */
const anti = (x: number, y: number, a: number, z = 1, o = 1) =>
  `<g transform="translate(${n(x)} ${n(y)}) rotate(${n((a * 180) / Math.PI + 90)}) scale(${z})" opacity="${o.toFixed(2)}">${shape('M0 34V16L-10 2M0 16L10 2', 'none', { line: BODY, w: 5.5 })}</g>`;
type Tip = 'round' | 'square' | 'point' | 'flat' | 'wave';
const CUP: Record<Tip, string> = {
  round: 'M-11 0V-12A11 11 0 0 0 11 -12V0Z',
  square: 'M-11 0V-14H-6V-5H6V-14H11V0Z',
  point: 'M-11 0V-17L0 -3L11 -17V0Z',
  flat: 'M-11 0V-9H11V0Z',
  wave: 'M-11 0V-8L-5 -15L0 -7L5 -15L11 -8V0Z',
};
/** An immune cell (B cell). The shape of its receptor decides what it can hold. */
const cellB = (x: number, y: number, tip: Tip, r = 24, lit = 0, o = 1) =>
  `<g opacity="${o.toFixed(2)}">${J(
    lit > 0 && dot(x, y, r + 9, '#f5c95e', +(0.55 * lit).toFixed(2)),
    `<g transform="translate(${n(x)} ${n(y - r + 2)}) scale(${n((r / 24) * 10)}) scale(.1)">${shape(CUP[tip], BODY)}</g>`,
    `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="#c9f0df" stroke="${BODY}" stroke-width="2.5"/>`,
    dot(x, y + 2, r * 0.45, '#8fd0b2'),
  )}</g>`;

const FIELD: Point[] = range(24).map((i) => [52 + (i % 6) * 51 + (Math.floor(i / 6) % 2 ? 12 : -8), 92 + Math.floor(i / 6) * 62 + ((i * 7) % 5) * 3]);
const TURN = range(24).map((i) => (i * 11) % 24);

/** Who gets ill when one person brings the germ in. `safe` says who is protected. */
const W = 8;
const H = 12;
const spread = (safe: (i: number) => boolean) => {
  const day: number[] = Array(W * H).fill(99);
  const start = 6 * W + 3;
  day[start] = 0;
  const list = [start];
  for (const at of list) {
    const [x, y] = [at % W, Math.floor(at / W)];
    for (const [a, b] of [
      [x + 1, y],
      [x - 1, y],
      [x, y + 1],
      [x, y - 1],
    ]) {
      const to = b * W + a;
      if (a < 0 || b < 0 || a >= W || b >= H || safe(to) || day[to] < 99) continue;
      day[to] = day[at] + 1;
      list.push(to);
    }
  }
  return day;
};
const hash = (i: number) => (Math.sin(i * 127.1 + 311.7) * 43758.5453) % 1;
const luck = range(W * H).map((i) => Math.abs(hash(i)));
const order = range(W * H).filter((i) => i !== 6 * W + 3).sort((a, b) => luck[a] - luck[b]); // prettier-ignore
const FEW = new Set(order.slice(0, 19));
const MANY = new Set(order.slice(0, 86));
const DAYS = [spread((i) => FEW.has(i)), spread((i) => MANY.has(i))];

const SCENES: Scene[] = [
  [
    'Too slow, the first time',
    13,
    `A new germ gets into Meena’s body and multiplies. She has no ${term('vaccines-antibody', 'antibodies')} that fit it. Making enough takes a week or two. Meanwhile, she is ill.`,
    (s) => {
      const d = Math.min(14, Math.max(0, (s - 0.4) / 0.72));
      const count = Math.min(24, 1.6 ** Math.min(d, 7));
      const gone = clamp((d - 9.2) / 4.4) * 26;
      return J(
        say(180, 36, [`Day ${Math.floor(d)}`], 22),
        FIELD.map(([x, y], i) => {
          const rank = TURN[i];
          const k = clamp(count - rank);
          const out = clamp(gone - rank);
          const caught = grow(d, 7.6 + rank * 0.07, 8.6 + rank * 0.07);
          const wob = Math.sin(s * 2 + i) * 2;
          return (
            k > 0 &&
            out < 1 &&
            J(
              germ(x + wob, y, 15 * k, 1 - out, 8, i),
              caught > 0 &&
                [0.6, 2.7, 4.8].map((a) =>
                  anti(x + wob + mix(54, 23, caught) * Math.cos(a), y + mix(54, 23, caught) * Math.sin(a), a + Math.PI, 0.5, caught * (1 - out)),
                ),
            )
          );
        }),
        d > 8.6 &&
          range(9).map((i) =>
            anti(
              46 + (i % 3) * 126 + ((i * 17) % 23),
              96 + Math.floor(i / 3) * 84 + 5 * Math.sin(s * 1.3 + i),
              i * 1.9,
              0.95,
              0.75 * grow(d, 8.6 + i * 0.3, 10 + i * 0.3),
            ),
          ),
        d < 7.2
          ? fade(s, 2.4, 180, 342, 'The germ multiplies', 17, 'fill:#8a4316')
          : d < 13
            ? fade(s, 5.7, 180, 342, 'Now antibodies arrive', 17, 'fill:#22634c')
            : fade(s, 9.8, 180, 342, 'Cleared, after many ill days', 17, 'fill:#22634c'),
      );
    },
  ],
  [
    'Show it safely',
    12,
    `A vaccine shows the body the germ’s shape before the germ comes. There are ${term('vaccines-ways', 'several ways')}. All are made to teach the body without the full illness.`,
    (s) => {
      const ys = [64, 172, 280];
      const a = [0.3, 2.5, 4.7];
      return J(
        ys.map((y, i) =>
          during(s, a[i], 99, J(bar(12, y - 46, 208, 92, 'card'), arc([224, y], [272, mix(y, 172, 0.55)], 0, { k: clamp((s - a[i] - 0.8) / 0.7), w: 3 }))),
        ),
        s > a[0] &&
          J(
            germ(56, 64, 21, 0.55),
            shape('M34 86L78 42', 'none', { line: '#4b2340', w: 4 }),
            fade(s, a[0], 150, 60, 'weakened or', 15.5),
            fade(s, a[0], 150, 80, 'killed germ', 15.5),
          ),
        s > a[1] &&
          J(
            spike(38, 186, -Math.PI / 2, 1.5),
            spike(72, 186, -Math.PI / 2, 1.5),
            fade(s, a[1], 150, 168, 'just a piece', 15.5),
            fade(s, a[1], 150, 188, 'of it', 15.5),
          ),
        s > a[2] &&
          J(
            shape('M24 284Q36 264 48 284T72 284T92 284', 'none', { line: '#4a78e8', w: 4 }),
            range(6).map((i) => shape(`M${30 + i * 11.5} ${i % 2 ? 288 : 276}v9`, 'none', { line: '#8fb0f0', w: 3 })),
            fade(s, a[2], 154, 276, 'instructions to', 15),
            fade(s, a[2], 154, 296, 'make it (mRNA)', 15),
          ),
        cellB(312, 190, 'point', 31, s > 6.6 ? 0.5 + 0.5 * Math.sin((s - 6.6) * 2.4) : 0),
        s > 6.2 && spike(312, mix(96, 149, grow(s, 6.2, 7.4)), Math.PI / 2, 1.1, grow(s, 6.2, 6.6)),
        s > 1.4 && fade(s, 7, 300, 252, 'the body', 15.5, ALERT),
        s > 1.4 && fade(s, 7, 300, 271, 'sees the shape', 15.5, ALERT),
      );
    },
  ],
  [
    'Find the one that fits',
    12.5,
    `The body holds a huge number of ${term('vaccines-bcell', 'B cells')}, each with a different receptor. The few that fit the piece multiply, and many start making antibodies.`,
    (s) => {
      const tips: Tip[] = ['round', 'square', 'flat', 'point', 'wave'];
      const xs = range(5).map((i) => 44 + i * 68);
      const stops = [0.3, 1, 1.5, 2.2, 2.7, 3.4, 3.9, 4.6];
      // The piece tries each cell in turn.
      const seq: Point[] = [[xs[0], 46], [xs[0], 52], [xs[1], 46], [xs[1], 52], [xs[2], 46], [xs[2], 52], [xs[3], 46], [xs[3], 60]]; // prettier-ignore
      let at = seq[0];
      for (let i = 1; i < seq.length; i++) if (s >= stops[i - 1]) at = move(s, stops[i - 1], stops[i], seq[i - 1], seq[i]);
      const hit = grow(s, 4.6, 5);
      const kids: Point[] = range(8).map((i) => [66 + (i % 4) * 76, 208 + Math.floor(i / 4) * 66]);
      // One, two, four, eight: every cell splits each time.
      const births = [5.2, 6.1, 7, 7, 7.9, 7.9, 7.9, 7.9];
      const parent = [-1, 0, 0, 1, 0, 1, 2, 3];
      return J(
        tips.map((t, i) => cellB(xs[i], 112, t, 23, i === 3 ? hit : 0, i === 3 ? 1 : 1 - 0.55 * hit)),
        spike(at[0], at[1], Math.PI / 2, 1.05),
        range(4).map((i) => { const u = [1, 2.2, 3.4][i]; return i < 3 && s > u && s < u + 0.9 && say(xs[i], 156, ['no'], 15); }), // prettier-ignore
        s > 4.7 && say(xs[3], 156, ['fits'], 17, ALERT),
        kids.map((q, i) => {
          const from: Point = i ? kids[parent[i]] : [xs[3], 112];
          const k = grow(s, births[i], births[i] + 0.8);
          return k > 0 && cellB(mix(from[0], q[0], k), mix(from[1], q[1], k), 'point', mix(14, 20, k));
        }),
        s > 8.7 &&
          range(12).map((i) => {
            const q = clamp((s - 8.7 - (i % 4) * 0.25) / 1.8);
            const x = 34 + i * 26.5;
            const [u, v] = kids[4 + (i % 4)];
            return q > 0 && anti(mix(u, x, q), mix(v, 308 + (i % 2) * 6, q), -Math.PI / 2, 0.62, Math.min(1, q * 3));
          }),
        fade(s, 9.2, 180, 352, 'antibodies that fit the same piece', 15.5, 'fill:#22634c'),
      );
    },
    'exponential',
  ],
  [
    'Cells that remember',
    11.3,
    `Antibodies slowly fade, but some ${term('vaccines-memory', 'memory cells')} stay. When the real germ comes, they answer faster and more strongly.`,
    (s) => {
      const k = clamp((s - 0.4) / 8);
      const hump = (t: number, a: number, up: number, down: number, h: number) =>
        t < a ? 0 : h * (1 - Math.exp(-(((t - a) / up) ** 2))) * Math.exp(-(t - a) / down);
      const f = (t: number) => 0.03 + hump(t, 0.1, 0.13, 0.28, 0.62) + hump(t, 0.68, 0.05, 0.7, 0.86);
      const [x, y, w, h] = [36, 272, 308, 218];
      return J(
        axes(x, y, w, h, '', 'antibodies'),
        plot(x, y, w, h, f, k, BODY, 5),
        shape(`M${x + w * 0.1} ${y}V${y - 8}M${x + w * 0.68} ${y}V${y - 8}`, 'none', { line: LINE, w: 3 }),
        fade(s, 0.4, x + w * 0.1, 296, 'vaccine', 15.5),
        k > 0.66 && fade(s, 5.8, x + w * 0.7, 296, 'real germ', 15.5, 'fill:#8a4316'),
        s > 5.8 && germ(x + w * 0.7, mix(340, 326, grow(s, 5.8, 6.4)), 14),
        s > 0.4 &&
          `<g transform="translate(${x + w * 0.1} 328) rotate(-35)">${J(shape('M-36 0H-20M-36 -7V7M20 0H38', 'none', { line: LINE, w: 2.5 }), shape('M-20 -8H16L20 0L16 8H-20Z', '#fff', { line: LINE, w: 2 }), shape('M-6 -7H15L19 0L15 7H-6Z', '#f7a8c8'))}</g>`,
        fade(s, 2.4, 116, 172, 'slow, smaller', 15.5),
        fade(s, 7, 208, 76, 'fast, bigger', 15.5, ALERT),
        s > 3.6 && J([0, 1].map((i) => cellB(154 + i * 34, 334, 'point', 12, 0, grow(s, 3.6, 4.2)))),
        fade(s, 3.6, 170, 314, 'memory cells', 13.5),
      );
    },
  ],
  [
    'The real germ comes',
    11.5,
    'Now antibodies cover its spikes, so it cannot hold on to Meena’s cells. Some germs may still get in. But severe illness is much less likely.',
    (s) => {
      const list: [number, number, number][] = [[58, 0.2, 0], [140, 1, 1], [222, 0.6, 2], [306, 1.6, 3]]; // prettier-ignore
      return J(
        shape('M0 288Q45 262 90 288T180 288T270 288T360 288V360H0Z', 'peach'),
        range(4).map((i) => dot(45 + i * 90, 326, 15, '#f2b48f')),
        range(8).map((i) => shape(`M${24 + i * 45} ${n(282 - (i % 2 ? -4 : 8))}v-13m-7 -7v7h14v-7`, 'none', { line: '#c98a63', w: 4 })),
        list.map(([x, a, i]) => {
          const slips = i === 3;
          const fall = grow(s, a, a + 3);
          const bounce = slips ? 0 : grow(s, a + 3.4, a + 5.6);
          const y = mix(-10, slips ? 236 : 154, fall) - 16 * bounce + (slips ? 84 * grow(s, 5, 6.6) : 0);
          const on = slips ? 0 : grow(s, a + 1.4, a + 3);
          const xx = x + 3 * Math.sin(s * 1.5 + i);
          return J(
            germ(xx, y, slips ? mix(20, 15, grow(s, 5, 6.6)) : 19, 1, 8, 0.39),
            on > 0 && range(6).map((j) => { const b = (j / 6) * Math.PI * 2 + 0.39; const r = mix(80, 30, on); return anti(xx + r * Math.cos(b), y + r * Math.sin(b), b + Math.PI, 0.45, on); }), // prettier-ignore
          );
        }),
        fade(s, 4.6, 140, 226, 'blocked', 18, 'fill:#22634c'),
        fade(s, 7, 300, 206, 'one gets in', 16, 'fill:#8a4316'),
      );
    },
  ],
  [
    'Fewer places to go',
    12.5,
    `When most people are protected, a germ that spreads from person to person finds few to infect. This ${term('vaccines-herd', 'herd immunity')} also shields babies too young for the vaccine.`,
    (s) => {
      const t = (s - 1) / 0.75;
      const panel = (x0: number, safe: Set<number>, day: number[]) =>
        range(W * H).map((i) => {
          const [x, y] = [x0 + (i % W) * 20, 70 + Math.floor(i / W) * 20];
          const ill = day[i] < 99 ? clamp(t - day[i]) : 0;
          const c = safe.has(i) ? '#7cc7a5' : '#fff';
          return J(
            `<circle cx="${x}" cy="${y}" r="7.5" fill="${c}" stroke="${safe.has(i) ? BODY : LINE}" stroke-width="1.5"/>`,
            ill > 0 && dot(x, y, +(8 * ill).toFixed(1), SPIKE),
          );
        });
      const ill = (day: number[]) => day.filter((d) => t > d + 0.1).length;
      return J(
        panel(22, FEW, DAYS[0]),
        panel(198, MANY, DAYS[1]),
        say(92, 42, ['20% protected'], 16),
        say(268, 42, ['90% protected'], 16),
        s > 1 && say(92, 326, [`${ill(DAYS[0])} ill`], 20, 'fill:#a32f26'),
        s > 1 && say(268, 326, [`${ill(DAYS[1])} ill`], 20, 'fill:#a32f26'),
        fade(s, 0.2, 180, 351, 'green: protected (a simple model)', 14),
      );
    },
    'graphs',
  ],
  [
    'Recap',
    10,
    'A sore arm or a day of fever is common, and is usually the immune system at work. Serious side effects do happen, but they are rare.',
    recap([
      ['A vaccine', 'shows the germ’s shape'],
      ['B cells', 'the fitting ones multiply'],
      ['Antibodies', 'stick to the germ'],
      ['Memory cells', 'answer fast next time'],
      ['Not perfect', 'but usually milder'],
      ['Boosters', 'when protection fades'],
    ]),
  ],
];

export const page: Page = {
  story: { title: 'Vaccines', summary: 'A rehearsal for the immune system', scenes: SCENES, more: [['#exponential', 'Exponential growth']] },
  words: {
    'vaccines-antibody': ['Antibody', 'A small protein shaped like a Y. Its two arms fit one particular shape, such as one part of a germ, and stick to it.'],
    'vaccines-ways': [
      'Kinds of vaccine',
      'Some contain a weakened or killed germ. Some contain only a piece of it. An mRNA vaccine contains instructions: some of the body’s own cells read them and make the piece for a short time. Then the mRNA breaks down. It does not change the DNA.',
    ],
    'vaccines-bcell': [
      'B cell',
      'A white blood cell that can become a factory for antibodies. Another group, T cells, helps B cells and can destroy cells that are already infected.',
    ],
    'vaccines-memory': [
      'Memory cells',
      'B cells and T cells that stay in the body after the fight, for months, years, or sometimes for life. How long depends on the vaccine and the germ.',
    ],
    'vaccines-herd': [
      'Herd immunity',
      'Protection for people who are not immune, because the germ cannot find a way to them. It works only for germs that pass between people, and only if the vaccine makes passing them on less likely. Tetanus, for example, comes from soil.',
    ],
  },
  questions: [
    [
      'Can a vaccine give you the disease?',
      [
        'Vaccines made from a killed germ, a piece, or mRNA cannot: nothing in them can multiply as the germ does.',
        'Some vaccines use a live, weakened germ. They can cause mild signs, and very rarely more.',
        'This is why live vaccines are usually not given to people whose immune system is very weak.',
      ],
    ],
    [
      'A vaccinated person got ill. Does that mean it does not work?',
      [
        'No. Vaccines lower the chance, they do not make it zero.',
        'Compare groups: how many get ill, or badly ill, per 1,000 people in each.',
        'If nearly everyone is vaccinated, many of the ill will be vaccinated too, just because there are so many of them.',
      ],
    ],
    [
      'Why is there a new flu vaccine so often, but not a new measles one?',
      [
        'Flu viruses change the shapes on their surface quickly, so old antibodies fit less well.',
        'The parts of the measles virus that antibodies hold on to change very little.',
        'Protection against flu also fades within months.',
      ],
    ],
    [
      'Do vaccines cause autism?',
      [
        'Large studies in several countries found no link. One in Denmark followed more than 650,000 children.',
        'The paper that started the fear in 1998 covered 12 children. It was later withdrawn, and serious misconduct was found.',
        'Signs of autism often become clear at about the age when children get vaccines. Same time does not mean cause.',
      ],
    ],
  ],
};
