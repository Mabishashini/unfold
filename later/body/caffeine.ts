import { term } from '../../content/terms';
import { clamp, mix, recap, type Point, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, J, left, range } from '../../stories/kit';
import { during, move, say, shape } from '../../stories/shapes';
import type { Page } from '..';

const LINE = '#8d76c4';
const PINK = '#d9578f';
const ADE = '#7d62c9';
const CAF = '#e0a05a';
const CAF_EDGE = '#9a6128';
const n = (v: number) => v.toFixed(1);
/** Adenosine: two joined rings, and a part below that works like a key. */
const ade = (x: number, y: number, z = 1, o = 1, turn = 0) =>
  `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(turn)}) scale(${z})" opacity="${o.toFixed(2)}">${shape('M-15 -6L-5 -13L5 -9L13 -12L18 -3L12 5L3 4L-5 8L-14 4Z', ADE)}${shape('M0 2V17M-5 17H5', 'none', { line: ADE, w: 6 })}</g>`;
/** Caffeine: almost the same two rings, but without the key. */
const caf = (x: number, y: number, z = 1, o = 1, turn = 0) =>
  `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(turn)}) scale(${z})" opacity="${o.toFixed(2)}">${shape('M-15 -6L-5 -13L5 -9L13 -12L18 -3L12 5L3 4L-5 8L-14 4Z', CAF, { line: CAF_EDGE, w: 2 })}</g>`;
const MEM = 206;
/** A docking place on the cell. `on` is how strongly it sends the signal “slow down”. */
const dock = (x: number, on = 0, o = 1) =>
  `<g opacity="${o.toFixed(2)}">${J(
    on > 0 && dot(x, MEM + 8, 34, '#b7a3ec', +(0.5 * on).toFixed(2)),
    shape(
      `M${x - 27} ${MEM - 20}V${MEM + 10}Q${x - 27} ${MEM + 30} ${x} ${MEM + 30}T${x + 27} ${MEM + 10}V${MEM - 20}H${x + 19}V${MEM + 2}H${x + 9}V${MEM + 16}H${x - 9}V${MEM + 2}H${x - 19}V${MEM - 20}Z`,
      '#8fd0b2',
      { line: '#4b9a7c', w: 2 },
    ),
  )}</g>`;
const membrane = () => J(shape(`M0 ${MEM}H360V360H0Z`, '#ffe3d1'), shape(`M0 ${MEM}H360`, 'none', { line: '#e0a487', w: 9 }));
/** The pulses a brain cell sends. `speed` 1 is lively, 0 is slow. They run across the bottom. */
const pulses = (s: number, speed: (t: number) => number, y = 318) => {
  // Counts up how many pulses have passed, so that the speed can change smoothly.
  let phase = 0;
  const pts: string[] = [];
  for (let i = 0; i <= 320; i++) {
    const t = s - (320 - i) / 64;
    phase += mix(0.55, 2.5, clamp(speed(t))) / 64;
    const q = phase % 1;
    pts.push(`${28 + i * 0.95} ${n(y - 30 * Math.exp(-(((q - 0.5) / 0.07) ** 2)))}`);
  }
  return shape(`M${pts.join('L')}`, 'none', { line: PINK, w: 2.6 });
};
/** Where a free molecule floats. */
const drift = (i: number, s: number, top = 30, high = 118): Point => [
  32 + ((i * 0.7549 + 0.1) % 1) * 296 + 7 * Math.sin(s * 0.9 + i * 2),
  top + ((i * 0.5698 + 0.2) % 1) * high + 5 * Math.cos(s * 1.1 + i),
];
const XS = [66, 142, 218, 294];
const SEAT = MEM - 8;

const SCENES: Scene[] = [
  [
    'Tiredness is a signal',
    12.5,
    `While you are awake, ${term('caffeine-adenosine', 'adenosine')} builds up in the brain. It fits into docking places on brain cells, called receptors, and slows many cells down.`,
    (s) => {
      const at = [1.6, 3.4, 5.2, 7];
      const filled = (t: number) => at.filter((a) => t > a + 1).length / 4;
      const hour = Math.min(22, 7 + Math.floor(clamp((s - 0.3) / 8.6) * 15));
      return J(
        membrane(),
        XS.map((x, i) => dock(x, grow(s, at[i] + 0.9, at[i] + 1.5))),
        range(11).map((i) => { const a = 0.3 + i * 0.75; const [x, y] = drift(i, s, 62, 84); return s > a && ade(x, y, 0.72, grow(s, a, a + 0.5), i * 40 + s * 8); }), // prettier-ignore
        XS.map((x, i) => { const [u, v] = move(s, at[i], at[i] + 1, [x + (i % 2 ? 30 : -24), 84], [x, SEAT]); return s > at[i] - 0.4 && ade(u, v, 1, grow(s, at[i] - 0.4, at[i])); }), // prettier-ignore
        say(180, 34, [`Up at 7 am. Now it is ${hour > 12 ? hour - 12 : hour} ${hour >= 12 ? 'pm' : 'am'}`], 16),
        pulses(s, (t) => 1 - filled(t)),
        fade(s, 0.2, 90, 268, 'inside the cell', 15),
        ade(224, 260, 0.8),
        fade(s, 0, 284, 268, 'adenosine', 15.5),
        s > 0.2 && say(180, 346, ['signals this cell sends'], 15),
      );
    },
  ],
  [
    'Same dock, no signal',
    12.5,
    'Ravi drinks coffee. Caffeine has a similar shape, so it takes many of the same docks. But it does not switch them on. It only blocks them.',
    (s) => {
      const at = [1, 2, 3, 4];
      const free = (t: number) => at.filter((a) => t > a + 0.9).length / 4;
      return J(
        membrane(),
        XS.map((x, i) => dock(x, 1 - grow(s, at[i], at[i] + 0.7))),
        XS.map((x, i) => {
          // Adenosine lets go by itself, and caffeine takes the free place.
          const a = ade(...move(s, at[i], at[i] + 0.9, [x, SEAT], [[44, 128, 206, 284][i], [112, 82, 114, 76][i]]));
          const c = s > at[i] - 0.6 && caf(...move(s, at[i] + 0.3, at[i] + 1.1, [x + (i % 2 ? 22 : 30), 62], [x, SEAT]), 1, grow(s, at[i] - 0.6, at[i]));
          return J(a, c);
        }),
        // One more adenosine tries, and finds the place taken.
        s > 5.6 && ade(...(s < 7 ? move(s, 6, 7, [326, 110], [294, 158]) : move(s, 7, 8, [294, 158], [332, 122])), 1, grow(s, 5.6, 6)),
        J(caf(62, 26, 0.9), left(86, 32, 'caffeine', 16), ade(204, 24, 0.9), left(228, 32, 'adenosine', 16)),
        pulses(s, free),
        fade(s, 5.4, 80, 268, 'docks blocked', 16, ALERT),
        during(s, 7, 99, say(284, 268, ['no room'], 16)),
        say(180, 346, [s > 5 ? 'quick again' : 'slow signals'], 15),
      );
    },
  ],
  [
    'The need is still there',
    12.5,
    'Caffeine does not remove adenosine. While the docks are blocked, more keeps building up. As caffeine slowly leaves, adenosine docks again, and the tiredness returns.',
    (s) => {
      const gone = [4.6, 5.6, 6.6, 7.6];
      const open = (t: number) => 1 - gone.filter((a) => t > a + 1).length / 4;
      return J(
        membrane(),
        XS.map((x, i) => dock(x, grow(s, gone[i] + 1, gone[i] + 1.5))),
        range(18).map((i) => { const a = i < 5 ? -1 : 0.3 + (i - 5) * 0.34; const [x, y] = drift(i, s, 26, 112); return s > a && ade(x, y, 0.8, grow(s, a, a + 0.4), i * 40 + s * 8); }), // prettier-ignore
        XS.map((x, i) => {
          const a = gone[i];
          return J(
            s < a + 1.2 && caf(...move(s, a, a + 1.1, [x, SEAT], [x + (i < 2 ? -60 : 60), -20]), 1, 1 - grow(s, a + 0.7, a + 1.2)),
            s > a && ade(...move(s, a + 0.2, a + 1, [x + (i % 2 ? 22 : -22), 110], [x, SEAT]), 1, grow(s, a, a + 0.3)),
          );
        }),
        pulses(s, open),
        during(s, 1, 4.6, say(180, 268, ['adenosine keeps building up'], 16)),
        during(s, 8.4, 99, say(180, 268, ['the tiredness is back'], 16, ALERT)),
        say(180, 346, [s > 8.6 ? 'slow signals' : s > 5.8 ? 'slowing down' : 'still quick'], 15),
      );
    },
    'sleep',
  ],
  [
    'It leaves slowly',
    11,
    `The body removes half of the caffeine in about 5 hours. This ${term('caffeine-half', 'half-life')} differs a lot between people. So coffee at 4 pm is still there at night.`,
    (s) => {
      const cups: [number, string, string, number, number][] = [
        [66, '4 pm', 'all of it', 16, 0.2],
        [180, '9 pm', 'half', 8, 2.6],
        [294, '2 am', 'a quarter', 4, 5],
      ];
      return J(
        cups.map(([x, time, name, dots, a], i) => {
          const before = i ? dots * 2 : dots;
          const k = i ? grow(s, a + 0.9, a + 2) : grow(s, a, a + 0.6);
          const levelNow = i ? mix(before, dots, k) / 16 : 1;
          const h = 148 * levelNow;
          return during(
            s,
            a,
            999,
            J(
              shape(`M${x - 44} 84H${x + 44}V244Q${x + 44} 254 ${x + 34} 254H${x - 34}Q${x - 44} 254 ${x - 44} 244Z`, 'card', { line: LINE, w: 2.5 }),
              `<rect x="${x - 40}" y="${n(250 - h)}" width="80" height="${n(h)}" rx="6" fill="#f3d3ac"/>`,
              range(before).map((j) => {
                const row = Math.floor(j / 4);
                const out = j >= dots ? k : 0;
                return out < 1 && caf(x - 27 + (j % 4) * 18, 234 - row * 36 - 26 * out + 2 * Math.sin(s * 2 + j), 0.5, 1 - out, j * 50);
              }),
              say(x, 60, [time], 19),
              say(x, 284, [name], 16, i ? ALERT : ''),
            ),
          );
        }),
        [0, 1].map((i) => during(s, 2.2 + i * 2.4, 99, say(123 + i * 114, 30, ['5 hours'], 15))),
        fade(s, 7.6, 180, 330, 'The usual range is about 2 to 10 hours', 15.5),
      );
    },
    'exponential',
  ],
  [
    'Asleep, but lighter',
    11,
    'Ravi may still fall asleep after evening coffee. But in studies, sleep then has less of the deep, slow waves, even when people do not notice it.',
    (s) => {
      const wave = (y: number, high: number, a: number, color: string, rough: number) =>
        s > a &&
        shape(
          `M${range(161)
            .map((i) => {
              const t = (i / 160) * grow(s, a, a + 1.6) * 3.2 + s * 0.4;
              const v = high * Math.sin(t * 5.2) + rough * (Math.sin(t * 23) + 0.7 * Math.sin(t * 37 + 1));
              return `${n(32 + 296 * (i / 160) * grow(s, a, a + 1.6))} ${n(y - v)}`;
            })
            .join('L')}`,
          'none',
          { line: color, w: 3 },
        );
      const moon = (x: number, y: number) => J(dot(x, y, 15, '#f5d98a'), dot(x + 7, y - 5, 13, '#f3ebff'));
      return J(
        moon(30, 30),
        left(54, 36, 'night without caffeine', 16),
        bar(16, 54, 328, 118, 'card'),
        wave(113, 44, 0.2, '#4a5590', 1.5),
        s > 3 && J(caf(32, 208, 0.85), left(54, 213, 'night after evening coffee', 16)),
        s > 3 && bar(16, 230, 328, 92, 'card'),
        wave(276, 24, 3.2, CAF_EDGE, 5),
        fade(s, 5.6, 180, 348, 'lower waves, lighter sleep', 16, ALERT),
      );
    },
    'sleep',
  ],
  [
    'The brain adapts',
    12,
    'With caffeine every day, the same cup does less. In animal studies, the brain grows more docks. In people, the exact cause is less certain.',
    (s) => {
      const all = [44, 89.5, 135, 180, 225, 271, 316];
      const old = [0, 2, 4, 6];
      const k = (i: number) => (old.includes(i) ? 1 : grow(s, 3 + i * 0.3, 4 + i * 0.3));
      const small = (x: number, inside: string, o: number) =>
        `<g transform="translate(${x} ${MEM}) scale(.72) translate(${-x} ${-MEM})" opacity="${o.toFixed(2)}">${inside}</g>`;
      const awake = (t: number) => (t < 5.2 ? 1 : 0.5);
      return J(
        membrane(),
        all.map((x, i) => small(x, dock(x, old.includes(i) ? 0 : grow(s, 6.6 + i * 0.2, 7.1 + i * 0.2)), k(i))),
        old.map((i) => small(all[i], caf(...move(s, 0.3 + i * 0.25, 1.1 + i * 0.25, [all[i] + 12, 60], [all[i], SEAT])), 1)),
        [1, 3, 5].map((i) => s > 5 && small(all[i], ade(...move(s, 5.6 + i * 0.2, 6.6 + i * 0.2, [all[i] - 18, 40], [all[i], SEAT])), grow(s, 5, 5.6))),
        range(7).map((i) => { const [x, y] = drift(i, s, 66, 76); return ade(x, y, 0.68, 0.55, i * 40 + s * 8); }), // prettier-ignore
        during(s, 0.4, 2.8, say(180, 36, ['4 docks, all blocked'], 17)),
        during(s, 3.3, 5.4, say(180, 36, ['new docks appear'], 17)),
        during(s, 7.4, 99, say(180, 36, ['same coffee, 3 docks not blocked'], 17, ALERT)),
        pulses(s, awake),
        say(180, 346, [s > 7.4 ? 'less effect' : 'signals this cell sends'], 15),
      );
    },
  ],
  [
    'Recap',
    10,
    'Caffeine is not only in coffee. It is also in tea, cola, energy drinks, dark chocolate and some headache tablets.',
    recap([
      ['Adenosine', 'builds up while awake'],
      ['Its message', 'slow down, sleep'],
      ['Caffeine', 'blocks the docks'],
      ['The need', 'stays, and grows'],
      ['Half-life', 'about 5 hours, it varies'],
      ['Every day', 'the effect gets weaker'],
    ]),
  ],
];

export const page: Page = {
  story: { title: 'Caffeine', summary: 'It hides the tiredness, not the need', scenes: SCENES, more: [['#sleep', 'Sleep cycles']] },
  words: {
    'caffeine-adenosine': [
      'Adenosine',
      'A small molecule that is left when cells use energy. In the brain it also works as a signal. Its level rises while you are awake and falls while you sleep.',
    ],
    'caffeine-half': [
      'Half-life',
      'The time until half is gone. After one half-life, 50% is left. After two, 25%. After three, 12.5%. For caffeine it is usually longer in pregnancy and with some medicines, and shorter in people who smoke.',
      'exponential',
    ],
  },
  questions: [
    [
      'Does caffeine give you energy?',
      [
        'No. Plain coffee has almost no fuel in it.',
        'It blocks the signal that tells the brain to slow down.',
        'So you feel more awake, but the need for sleep is still there.',
      ],
    ],
    [
      'Why can stopping suddenly cause a headache?',
      [
        'Adenosine also widens blood vessels in the brain, and caffeine holds this back.',
        'A brain used to caffeine reacts more strongly to adenosine when it is gone. Wider vessels are thought to cause the headache.',
        'It usually starts within a day or so and passes in some days.',
      ],
    ],
    [
      '“I can drink coffee and sleep well.” Could this be true?',
      [
        'Partly. People remove caffeine at very different speeds, and some are less sensitive, in part because of their genes.',
        'But falling asleep is not the whole test. Deep sleep can still be lighter.',
        'People often do not notice this change themselves.',
      ],
    ],
  ],
};
