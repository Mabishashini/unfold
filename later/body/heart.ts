import { term } from '../../content/terms';
import { clamp, recap, type Point, type Scene } from '../../draw';
import { ALERT, dot, fade, grow, J, range } from '../../stories/kit';
import { during, plot, say, shape } from '../../stories/shapes';
import type { Page } from '..';

const RED = '#d9485c';
const BLUE = '#4f78d0';
const PALE_RED = '#f4a6ab';
const PALE_BLUE = '#a9c1f4';
const MUSCLE = '#e39aa8';
const EDGE = '#a8506b';
const n = (v: number) => v.toFixed(1);

/** A smooth line through a few points, as many short steps. */
const smooth = (p: Point[]): Point[] =>
  p.slice(1).flatMap((_, i) => {
    const [a, b, c, d] = [p[Math.max(0, i - 1)], p[i], p[i + 1], p[Math.min(p.length - 1, i + 2)]];
    return range(14).map((j) => {
      const t = j / 13;
      const f = (q: 0 | 1) =>
        0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3);
      return [f(0), f(1)] as Point;
    });
  });
/** The place at part `k` (0 to 1) of a line. */
const along = (p: Point[], k: number): Point => {
  const size = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1]));
  let rest = clamp(k) * size.reduce((a, b) => a + b, 0);
  for (let i = 0; i < size.length; i++) {
    if (rest <= size[i] && size[i]) return [p[i][0] + ((p[i + 1][0] - p[i][0]) * rest) / size[i], p[i][1] + ((p[i + 1][1] - p[i][1]) * rest) / size[i]];
    rest -= size[i];
  }
  return p[p.length - 1];
};
/** Drops of blood that follow each other along a line. The first one starts at second `a` and needs `d` seconds. */
const blood = (s: number, a: number, d: number, count: number, line: Point[], color: string, r = 5) =>
  range(count).map((i) => {
    const t = (s - a - (i * d) / count) / d;
    if (t < 0) return '';
    const [x, y] = along(line, t % 1);
    return `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${color}" stroke="#fff" stroke-width="1.2"/>`;
  });
/** A blood vessel with open ends. */
const tube = (d: string, c: string, w = 24) =>
  [
    [EDGE, w],
    [c, w - 5],
  ]
    .map(([k, v]) => `<path d="${d}" fill="none" stroke="${k}" stroke-width="${v}"/>`)
    .join('');

const RA = 'M92 150C112 138 140 144 143 168C145 190 134 205 116 205C94 205 83 190 83 172C83 162 86 154 92 150Z';
const RV = 'M126 226C146 212 178 210 192 222C196 250 204 276 216 302C186 292 150 268 132 244C126 236 122 230 126 226Z';
const LA = 'M222 150C240 138 274 138 286 152C296 166 290 190 272 196C250 202 226 196 220 180C216 168 216 156 222 150Z';
const LV = 'M216 226C232 213 264 213 274 228C280 252 262 282 242 302C228 284 216 256 216 226Z';
const WALL =
  'M76 168C74 148 90 134 112 136L146 140L214 140C240 126 284 128 300 150C310 168 306 196 309 222C307 272 282 314 246 332C206 328 150 300 122 256C112 240 112 224 108 214C88 212 78 192 76 168Z';
/** The heart cut open, seen from the front. Its right side is on the left of the picture. `dim` makes one side pale. */
const heart = (dim: '' | 'left' | 'right' = '', inside: string | (string | false)[] = '') => {
  const cold = dim === 'right' ? '#dbe4fa' : PALE_BLUE;
  const warm = dim === 'left' ? '#fbdcde' : PALE_RED;
  return J(
    tube('M250 90V352', warm),
    tube('M206 112C190 98 120 102 36 104', cold, 20),
    tube('M204 112C226 98 290 100 336 104', cold, 20),
    tube('M100 12V160', cold),
    tube('M98 352V180', cold),
    tube('M346 152H276M346 182H276', warm, 17),
    shape(WALL, MUSCLE, { line: EDGE, w: 2.5 }),
    tube('M225 228C214 200 196 172 182 140C168 104 168 48 208 44C242 42 250 66 250 92', warm),
    tube('M168 228C172 196 184 160 206 108', cold),
    shape('M122 190L142 232', 'none', { line: cold, w: 26 }),
    shape('M253 184L247 232', 'none', { line: warm, w: 30 }),
    shape(RA, cold),
    shape(RV, cold),
    shape(LA, warm),
    shape(LV, warm),
    shape('M100 140V160M98 200V180', 'none', { line: cold, w: 18 }),
    ...(Array.isArray(inside) ? inside : [inside]),
  );
};
const TO_LUNGS = smooth([[100, 14], [100, 90], [104, 165], [130, 205], [152, 244], [172, 218], [184, 166], [206, 112], [250, 101], [334, 104]]); // prettier-ignore
const TO_LUNGS_2 = smooth([[98, 350], [98, 260], [104, 186], [130, 208], [156, 250], [172, 218], [184, 166], [204, 112], [150, 100], [38, 104]]); // prettier-ignore
const TO_BODY = smooth([[344, 152], [290, 154], [258, 172], [250, 210], [246, 262], [226, 226], [200, 176], [176, 120], [176, 66], [208, 44], [244, 62], [250, 98]]); // prettier-ignore
const TO_BODY_2 = smooth([[344, 182], [290, 180], [258, 176], [250, 210], [246, 262], [226, 226], [200, 176], [176, 120], [176, 66], [208, 44], [244, 62], [250, 98]]); // prettier-ignore

const lungs = (x: number, y: number, z = 1) =>
  `<g transform="translate(${x} ${y}) scale(${z})">${J(
    shape('M0 -44V-20M0 -20L-22 -2M0 -20L22 -2', 'none', { line: '#8d76c4', w: 6 }),
    shape('M-14 -34C-44 -36 -70 10 -66 40C-50 30 -30 32 -12 36C-6 10 -8 -20 -14 -34Z', '#f9c3cf', { line: EDGE, w: 2 }),
    shape('M14 -34C44 -36 70 10 66 40C50 30 36 32 20 36C22 24 18 16 9 12C8 -4 8 -20 14 -34Z', '#f9c3cf', { line: EDGE, w: 2 }),
  )}</g>`;
const UP = smooth([[168, 186], [118, 168], [84, 110], [112, 62], [180, 62]]); // prettier-ignore
const DOWN = smooth([[180, 62], [248, 62], [276, 110], [242, 168], [192, 186]]); // prettier-ignore
const OUT = smooth([[192, 198], [272, 198], [306, 246], [270, 304], [180, 306]]); // prettier-ignore
const BACK = smooth([[180, 306], [90, 304], [54, 246], [88, 198], [168, 198]]); // prettier-ignore
const pipe = (p: Point[], c: string) => shape(`M${p.map((q) => q.map(n).join(' ')).join('L')}`, 'none', { line: c, w: 15 });

/** One side of the heart, drawn large. `v` is how hard the lower room squeezes, `door` and `gate` say how far each valve is open. */
const side = (v: number, door: number, gate: number) => {
  const q = 26 * v;
  // Both valves are two flaps. They hang down when open, and meet in the middle when shut.
  const flaps = (x: number, y: number, half: number, k: number, up: 1 | -1) =>
    [-1, 1].map((d) =>
      shape(
        `M${x + d * half} ${y}Q${n(x + d * half * (0.7 + 0.25 * k))} ${n(y + up * (8 + 10 * k))} ${n(x + d * (half * 0.86 * k))} ${n(y + up * (12 + 26 * k))}`,
        'none',
        {
          line: '#7a2449',
          w: 5.5,
        },
      ),
    );
  return J(
    shape(
      'M60 192C62 262 118 338 196 340C274 338 318 262 306 190C300 150 312 110 298 70C284 40 222 36 204 62L196 120L160 118L148 20H74L84 126C66 140 58 160 60 192Z',
      MUSCLE,
      { line: EDGE, w: 2.5 },
    ),
    shape('M91 20L102 150H136L132 20Z', PALE_RED),
    shape('M220 74C236 56 276 58 284 82C292 110 284 134 276 158H212C206 130 208 96 220 74Z', PALE_RED),
    shape(
      `M${n(96 + q)} ${n(150 + q * 0.3)}Q${n(92 + q)} 150 102 144H278Q${n(274 - q * 0.4)} 152 ${n(274 - q)} ${n(186 + q * 0.2)}C${n(272 - q)} 246 ${n(232 - q * 0.6)} ${n(306 - q)} 196 ${n(308 - q)}C${n(150 + q * 0.6)} ${n(306 - q)} ${n(96 + q)} 240 ${n(96 + q)} ${n(150 + q * 0.3)}Z`,
      PALE_RED,
    ),
    shape('M138 118L140 152Q176 166 208 152L208 118Z', MUSCLE),
    flaps(242, 150, 34, door, 1),
    flaps(119, 128, 17, gate, -1),
  );
};

const SCENES: Scene[] = [
  [
    'Two jobs',
    10,
    'Blood must collect oxygen in the lungs, then carry it all over the body. So the heart is two pumps, side by side.',
    (s) =>
      J(
        [pipe(UP, PALE_BLUE), pipe(BACK, PALE_BLUE), pipe(DOWN, PALE_RED), pipe(OUT, PALE_RED)],
        lungs(180, 62, 0.95),
        shape('M180 172C164 148 128 158 130 188C132 210 160 226 180 242Z', PALE_BLUE, { line: EDGE, w: 2.5 }),
        shape('M180 172C196 148 232 158 230 188C228 210 200 226 180 242Z', PALE_RED, { line: EDGE, w: 2.5 }),
        `<g transform="translate(180 268) scale(.95)">${J(dot(0, 15, 15, '#ffd9bf'), shape('M-40 78C-40 44 -24 36 0 36S40 44 40 78Z', '#ffd9bf'))}</g>`,
        blood(s, 0.2, 3.2, 5, UP, BLUE),
        blood(s, 0.2, 3.2, 5, DOWN, RED),
        blood(s, 0.2, 3.2, 5, OUT, RED),
        blood(s, 0.2, 3.2, 5, BACK, BLUE),
        fade(s, 0, 306, 52, 'Lungs', 16),
        fade(s, 0, 180, 335, 'Body', 16),
        fade(s, 2, 316, 168, 'full of', 14.5),
        fade(s, 2, 316, 186, 'oxygen', 14.5),
        fade(s, 3.4, 42, 168, 'low on', 14.5),
        fade(s, 3.4, 42, 186, 'oxygen', 14.5),
      ),
    'lungs',
  ],
  [
    'The right side',
    12,
    `This heart faces you, so its right side is on your left. Blood low on oxygen enters the ${term('heart-atrium', 'atrium')}, then the ${term('heart-ventricle', 'ventricle')} pushes it to the lungs.`,
    (s) =>
      J(
        heart('left', [...blood(s, 0.2, 7, 8, TO_LUNGS, BLUE), ...blood(s, 0.5, 7, 8, TO_LUNGS_2, BLUE)]),
        say(44, 40, ['from', 'the body'], 14.5),
        say(40, 166, ['right', 'atrium'], 15),
        shape('M66 166H94', 'none', { line: EDGE, w: 1.6 }),
        say(150, 324, ['right', 'ventricle'], 15),
        shape('M152 308L160 272', 'none', { line: EDGE, w: 1.6 }),
        fade(s, 4.5, 306, 82, 'to the lungs', 14.5, ALERT),
        fade(s, 0, 44, 290, 'Right', 17, ALERT),
        fade(s, 0, 322, 290, 'Left', 17),
      ),
  ],
  [
    'The left side',
    12,
    'Blood full of oxygen comes back from the lungs. The left ventricle must push it to the whole body, so its wall is the thickest.',
    (s) => {
      const k = 0.5 + 0.5 * Math.sin(s * 3);
      return J(
        heart('right', [...blood(s, 0.2, 7, 7, TO_BODY, RED), ...blood(s, 0.7, 7, 7, TO_BODY_2, RED)]),
        say(330, 212, ['from', 'lungs'], 14.5),
        say(318, 62, ['left', 'atrium'], 15),
        shape('M304 88L274 146', 'none', { line: EDGE, w: 1.6 }),
        say(150, 324, ['left', 'ventricle'], 15),
        shape('M180 326L236 288', 'none', { line: EDGE, w: 1.6 }),
        fade(s, 4.6, 300, 30, 'to the body', 14.5, ALERT),
        s > 6 && shape('M281 244H306', 'none', { line: '#7a2449', w: 4 + 2 * k }),
        s > 6 && shape('M308 250L322 268', 'none', { line: '#7a2449', w: 1.8 }),
        s > 6 && say(326, 286, ['thick', 'wall'], 15, ALERT),
        fade(s, 0, 44, 290, 'Right', 17),
      );
    },
  ],
  [
    'One-way doors',
    11.5,
    `Each pump has two ${term('heart-valve', 'valves')}, doors that open one way only. The sound of a heartbeat, lub-dub, comes mostly from these doors closing.`,
    (s) => {
      // One slow beat: fill, squeeze, relax.
      const t = (s % 3.6) / 3.6;
      const squeeze = t < 0.45 ? 0 : t < 0.55 ? (t - 0.45) * 10 : t < 0.8 ? 1 : Math.max(0, 1 - (t - 0.8) * 8);
      const door = t < 0.42 ? 1 : t < 0.48 ? 1 - (t - 0.42) / 0.06 : t < 0.88 ? 0 : (t - 0.88) / 0.12;
      const gate = t < 0.5 ? 0 : t < 0.56 ? (t - 0.5) / 0.06 : t < 0.78 ? 1 : Math.max(0, 1 - (t - 0.78) / 0.06);
      const fall = smooth([[250, 78], [246, 130], [240, 200], [206, 262]]); // prettier-ignore
      const rise = smooth([[200, 262], [140, 210], [118, 130], [112, 24]]); // prettier-ignore
      return J(
        side(squeeze, door, gate),
        t < 0.5 && range(6).map((i) => dot(...(along(fall, clamp(t / 0.42 - i * 0.07)).map((v, j) => v + (j ? 0 : ((i % 3) - 1) * 11)) as Point), 6, RED)),
        t >= 0.5 && t < 0.86 && range(6).map((i) => dot(...along(rise, clamp((t - 0.5) / 0.3 - i * 0.05)), 6, RED)),
        say(330, 66, ['upper', 'room'], 14.5),
        say(326, 306, ['lower', 'room'], 14.5),
        say(38, 66, ['out to', 'the body'], 14),
        t > 0.45 && t < 0.72 && `<g>${say(334, 178, ['lub'], 23, ALERT)}</g>`,
        (t > 0.81 || (t < 0.06 && s > 3)) && `<g>${say(34, 138, ['dub'], 23, ALERT)}</g>`,
      );
    },
  ],
  [
    'What starts a beat',
    10.4,
    `The ${term('heart-pacemaker', 'pacemaker')}, a small patch in the right atrium, sends an electric signal. Atria squeeze first. After a short wait, the ventricles follow.`,
    (s) => {
      const t = (s - 0.4) % 3.4;
      const on = s > 0.4;
      const atria = on ? grow(t, 0, 0.7) : 0;
      const down = on ? grow(t, 1.3, 2.1) : 0;
      const off = on ? 1 - grow(t, 2.5, 3.1) : 0;
      const GOLD = '#f4b62c';
      const line = (pts: Point[], k: number) => k > 0 && shape(`M${range(21).map((i) => along(pts, (i / 20) * k).map(n).join(' ')).join('L')}`, 'none', { line: GOLD, w: 6, o: off }); // prettier-ignore
      // One beat of an ECG: small bump, wait, tall spike, wide bump.
      const ecg = (x: number) => {
        const g = (c: number, w: number, h: number) => h * Math.exp(-(((x - c) / w) ** 2));
        return 0.3 + g(0.12, 0.035, 0.12) - g(0.47, 0.012, 0.12) + g(0.51, 0.016, 0.66) - g(0.55, 0.013, 0.2) + g(0.78, 0.055, 0.18);
      };
      return J(
        `<g transform="translate(46 -18) scale(.76)">${heart('', [
          shape(RA, '#ffe08a', { o: 0.8 * atria * off }),
          shape(LA, '#ffe08a', { o: 0.8 * grow(t, 0.3, 0.9) * off * (on ? 1 : 0) }),
          shape(RV, '#ffe08a', { o: 0.8 * grow(t, 1.7, 2.2) * off * (on ? 1 : 0) }),
          shape(LV, '#ffe08a', { o: 0.8 * grow(t, 1.7, 2.2) * off * (on ? 1 : 0) }),
          line([[106, 150], [150, 150], [192, 205]], atria), // prettier-ignore
          line([[106, 150], [180, 142], [280, 150]], atria), // prettier-ignore
          line([[192, 205], [206, 240], [226, 306], [284, 284], [296, 230]], down), // prettier-ignore
          line([[192, 205], [204, 240], [224, 312], [160, 282], [122, 240]], down), // prettier-ignore
          dot(192, 205, t > 0.7 && t < 1.3 && on ? 11 : 7, GOLD),
          dot(106, 150, on && t < 0.5 ? 13 : 9, GOLD),
        ])}</g>`,
        say(52, 106, ['pacemaker'], 14.5, ALERT),
        shape('M90 100L118 97', 'none', { line: EDGE, w: 1.6 }),
        shape('M20 252H340V340H20Z', 'card', { o: 0.8 }),
        on && plot(28, 338, 304, 82, ecg, clamp(t / 2.9), '#d9578f', 3),
        on && during(t, 0.5, 3, say(66, 276, ['atria'], 14)),
        on && during(t, 0.9, 3, say(128, 330, ['wait'], 14)),
        on && during(t, 1.4, 3, say(238, 276, ['ventricles'], 14)),
      );
    },
  ],
  [
    'When an artery blocks',
    11,
    'Heart muscle is fed by its own small arteries. If one gets blocked, the muscle beyond it gets no oxygen and starts to die: a heart attack.',
    (s) => {
      const k = grow(s, 2.6, 4);
      const dead = grow(s, 4.6, 7.2);
      const open = s < 4;
      const branch = (d: string, w: number, c = RED) => shape(d, 'none', { line: c, w });
      const main = smooth([[196, 92], [214, 124], [216, 170], [212, 220], [222, 272], [232, 306]]); // prettier-ignore
      const other = smooth([[160, 96], [126, 128], [98, 170], [106, 220], [146, 268], [184, 292]]); // prettier-ignore
      const round = smooth([[204, 106], [250, 122], [284, 160], [290, 212]]); // prettier-ignore
      const d = (p: Point[]) => `M${p.map((q) => q.map(n).join(' ')).join('L')}`;
      const after = d(main.filter((q) => q[1] > 186));
      const pale = `rgb(${[217, 72, 92].map((v, i) => Math.round(v + ([168, 150, 176][i] - v) * dead)).join(',')})`;
      const tint = (p: string, w: number) => `<path d="${p}" fill="none" stroke="${pale}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
      return J(
        tube('M180 130V66C182 24 236 22 244 56', PALE_RED, 40),
        shape('M178 92C132 74 72 104 72 166C72 232 150 292 236 332C292 292 318 230 310 166C302 106 240 74 178 92Z', MUSCLE, { line: EDGE, w: 2.5 }),
        shape('M206 196C232 184 276 206 284 244C282 282 258 314 236 326C208 314 186 298 172 284C168 246 186 212 206 196Z', '#8f8299', { o: 0.75 * dead }),
        branch(d(other), 8),
        branch('M100 196Q130 206 140 236M116 236Q104 250 128 262', 4.5),
        branch(d(round), 7),
        branch('M262 130Q262 160 250 176M286 184Q270 196 268 216', 4.5),
        branch(d(main), 9),
        branch('M215 150Q184 156 172 182', 4.5),
        tint(after, 9),
        tint('M213 214Q244 226 254 262M216 246Q194 254 190 276', 4.5),
        open && blood(s, 0.2, 2.2, 5, main, '#fff', 3),
        !open && blood(s, 2.2, 1, 2, main.filter((q) => q[1] < 168), '#fff', 3), // prettier-ignore
        blood(s, 0.2, 2.6, 5, other, '#fff', 3),
        blood(s, 0.3, 2.2, 4, round, '#fff', 3),
        k > 0 && dot(216, 180, 12 * k, '#5a1f33'),
        s > 3 && shape('M228 180H316V70', 'none', { line: '#5a1f33', w: 1.8 }),
        fade(s, 3, 314, 60, 'blocked', 16, ALERT),
        s > 6 && shape('M262 290L296 314', 'none', { line: '#5a1f33', w: 1.8 }),
        fade(s, 6, 316, 332, 'starving', 16, ALERT),
      );
    },
  ],
  [
    'Recap',
    9.5,
    `A heart attack is a blocked artery. A ${term('heart-arrest', 'cardiac arrest')} is a heart that stops pumping. They are not the same, and both are emergencies.`,
    recap([
      ['Right side', 'pumps to the lungs'],
      ['Left side', 'pumps to the body'],
      ['Atria', 'collect the blood'],
      ['Ventricles', 'push it out'],
      ['Valves', 'keep it going one way'],
      ['Order', 'body, right, lungs, left'],
    ]),
  ],
];

export const page: Page = {
  story: { title: 'The heart', summary: 'Two pumps side by side', scenes: SCENES, more: [['#lungs', 'Breathing']] },
  words: {
    'heart-atrium': ['Atrium', 'An upper room of the heart. It collects blood that is arriving. Two of them are called atria.'],
    'heart-ventricle': ['Ventricle', 'A lower room of the heart. Its strong wall squeezes the blood out into an artery.'],
    'heart-valve': [
      'Valve',
      'Thin flaps that are pushed open by blood going forward, and pushed shut when blood starts to come back. The heart has four: one below each atrium, and one at the exit of each ventricle.',
    ],
    'heart-pacemaker': [
      'Pacemaker',
      'Here it means the heart’s own patch of cells, the sinoatrial node. Nerves can make it faster or slower, but it starts beats by itself. A medical pacemaker is a device that helps when this system fails.',
    ],
    'heart-arrest': [
      'Cardiac arrest',
      'The heart suddenly stops pumping, usually from an electrical fault. The person collapses and does not breathe normally. A heart attack can cause it, but so can other things.',
    ],
  },
  questions: [
    [
      'Follow one drop of blood from the leg, all the way round and back.',
      [
        'Veins carry it to the right atrium, then to the right ventricle.',
        'The pulmonary artery takes it to the lungs, where it picks up oxygen.',
        'Pulmonary veins bring it to the left atrium, then to the left ventricle.',
        'The aorta and smaller arteries take it back to the leg.',
      ],
    ],
    [
      'Is blood without oxygen blue?',
      [
        'No. It is dark red. With more oxygen it is bright red.',
        'Drawings use blue only to tell the two apart.',
        'Even then it is not empty: at rest, blood coming back still carries most of its oxygen.',
      ],
    ],
    [
      'Do arteries always carry blood that is full of oxygen?',
      [
        'No. An artery is a vessel that leads away from the heart.',
        'The pulmonary artery leads to the lungs, and its blood is low on oxygen.',
        'The pulmonary veins lead to the heart, and their blood is full of oxygen.',
      ],
    ],
    [
      'Do both sides pump the same amount?',
      [
        'Yes, over time. Otherwise blood would pile up in the lungs or in the body.',
        'But the left side works against a much higher pressure, because the way round the body is longer and resists more.',
        'That is why its wall is thicker.',
      ],
    ],
  ],
};
