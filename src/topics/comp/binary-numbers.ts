import { term } from '../../content/terms';
import { clamp, mix, recap, seg, txt, type Scene } from '../../draw';
import { bar, fade, grow, J, left, node, range } from '../../stories/kit';
import { cell, during, shape, spotX } from '../../stories/shapes';
import type { Page } from '..';

const PLACES = [128, 64, 32, 16, 8, 4, 2, 1];
const bits = (n: number, size = 8) => n.toString(2).padStart(size, '0');
const col = (i: number) => spotX(i, 8, 41);

/** A switch. `k` goes from 0 (off, knob down) to 1 (on, knob up). */
const toggle = (x: number, y: number, k: number) =>
  J(
    `<rect x="${x - 15}" y="${y - 32}" width="30" height="64" rx="15" fill="var(--${k > 0.5 ? 'hot' : 'card'})" stroke="var(--line)" stroke-width="1.5"/>`,
    `<circle cx="${x}" cy="${y + mix(17, -17, k)}" r="11" fill="${k > 0.5 ? '#fff' : 'var(--line)'}"/>`,
  );

const SIGNAL = bits(65);
/** The voltage at place `t` (0 to 8 bits along), with some noise on top. */
const volts = (t: number) => {
  const i = Math.min(7, Math.floor(t));
  const level = (n: number) => (SIGNAL[n] === '1' ? 92 : 212);
  const y = i > 0 ? mix(level(i - 1), level(i), clamp((t - i) / 0.22)) : level(0);
  return y + Math.sin(t * 23) * 7 + Math.sin(t * 41 + 1) * 6;
};

const SCENES: Scene[] = [
  [
    'High or low',
    9,
    `A wire in a chip carries a high or a low voltage. Call them 1 and 0. Each one is a ${term('binary-numbers-bit', 'bit')}.`,
    (s) => {
      const t = seg(s, 0.3, 6.5) * 8;
      return J(
        bar(14, 54, 332, 76, 'hot', 0.4),
        bar(14, 174, 332, 76, 'sky', 0.9),
        left(24, 97, 'High', 15),
        left(24, 217, 'Low', 15),
        t > 0.02 &&
          shape(
            `M${range(Math.ceil(t * 24) + 1)
              .map((i) => Math.min(t, i / 24))
              .map((q) => `${(74 + q * 33).toFixed(1)} ${volts(q).toFixed(1)}`)
              .join('L')}`,
            'none',
            { line: '#8d76c4', w: 3 },
          ),
        range(8).map((i) => t >= i + 0.9 && cell(74 + i * 33 + 17, 296, SIGNAL[i], { w: 30, h: 38, c: SIGNAL[i] === '1' ? 'hot' : 'card' })),
      );
    },
    'cpu',
  ],
  [
    'Places that double',
    9,
    'Each place is worth twice the one on its right. To read the number, add the places that are 1.',
    (s) => {
      const on = (i: number) => (i === 1 ? grow(s, 3.6, 4) : i === 7 ? grow(s, 5, 5.4) : 0);
      return J(
        PLACES.map((v, i) => {
          const a = 0.3 + (7 - i) * 0.35;
          return J(fade(s, a, col(i), 96, String(v), 16), during(s, a, 99, toggle(col(i), 148, on(i))), fade(s, a, col(i), 212, on(i) > 0.5 ? '1' : '0', 19));
        }),
        s > 3.6 && node(106, 278, '64', { c: 'hot', w: 76, h: 54, z: 22 }),
        s > 5 && J(txt(164, 285, '+', 22), node(214, 278, '1', { c: 'hot', w: 56, h: 54, z: 22 })),
        s > 6.4 && J(txt(258, 285, '=', 22), fade(s, 6.4, 304, 288, '65', 32)),
      );
    },
  ],
  [
    'Counting',
    10.5,
    'Add 1. If a place already holds 1, it goes back to 0 and carries 1 to the left.',
    (s) => {
      const n = Math.min(8, Math.floor((s + 0.5) / 1.1));
      const now = bits(n, 4);
      const was = bits(Math.max(0, n - 1), 4);
      return J(
        txt(56, 64, String(n), 40),
        range(4).map((i) => {
          const x = 134 + i * 60;
          const v = 8 >> i;
          return J(
            cell(x, 50, now[i], { w: 50, h: 56, z: 26, c: now[i] === '1' ? 'hot' : 'card', ring: n > 0 && now[i] !== was[i] }),
            txt(x, 104, String(v), 15),
            range(v).map(
              (j) =>
                `<rect x="${x - 20}" y="${322 - j * 26}" width="40" height="21" rx="6" fill="var(--${now[i] === '1' ? 'butter' : 'card'})" opacity="${now[i] === '1' ? 1 : 0.35}"/>`,
            ),
          );
        }),
        txt(56, 236, 'Blocks', 15),
        txt(56, 256, 'in use', 15),
      );
    },
  ],
  [
    'How much fits',
    10,
    `Every extra bit doubles the number of patterns. Eight bits make one ${term('binary-numbers-byte', 'byte')}: 256 patterns, enough for 0 to 255.`,
    (s) => {
      const k = Math.min(8, 1 + Math.floor(Math.max(0, s - 0.5) / 0.95));
      const across = 2 ** Math.ceil(k / 2);
      const down = 2 ** Math.floor(k / 2);
      const size = Math.min(54, 264 / across);
      return J(
        range(across * down).map((i) => {
          const fresh = i >= (across * down) / 2;
          const w = size * 0.84;
          return `<rect x="${(180 + ((i % across) - across / 2) * size + size * 0.08).toFixed(1)}" y="${(152 + (Math.floor(i / across) - down / 2) * size + size * 0.08).toFixed(1)}" width="${w.toFixed(1)}" height="${w.toFixed(1)}" rx="${(w / 5).toFixed(1)}" fill="var(--${fresh ? 'hot' : 'lav'})"/>`;
        }),
        txt(180, 326, `${k} ${k === 1 ? 'bit' : 'bits'}: ${2 ** k} patterns`, 22),
      );
    },
    'exponential',
  ],
  [
    'Letters',
    10.5,
    `A letter is stored as an agreed number. In ${term('binary-numbers-utf8', 'UTF-8')}, the most common text format, a capital A is 65.`,
    (s) =>
      J(
        [...'Asha'].map((ch, i) => {
          const y = 62 + i * 78;
          const a = 0.3 + i * 1.9;
          const code = ch.charCodeAt(0);
          return J(
            during(s, a, 99, node(44, y, ch, { c: 'mint', w: 56, h: 56, z: 26 })),
            s > a + 0.4 && shape(`M78 ${y}H${78 + 22 * grow(s, a + 0.4, a + 0.8)}`, 'none', { line: '#d9578f' }),
            fade(s, a + 0.8, 124, y + 7, String(code), 20),
            range(8).map(
              (j) => s > a + 1.1 + j * 0.08 && cell(170 + j * 23.5, y, bits(code)[j], { w: 21, h: 36, z: 15, c: bits(code)[j] === '1' ? 'hot' : 'card' }),
            ),
          );
        }),
      ),
  ],
  [
    'Colours',
    9.5,
    'A dot on a screen is often three bytes: how much red, green and blue light. That gives about 16.7 million colours.',
    (s) => {
      const stops = [
        [0, 0, 0],
        [247, 168, 200],
        [70, 160, 220],
      ];
      const [a, b] = s < 3.8 ? [0, 1] : [1, 2];
      const k = s < 3.8 ? grow(s, 0.3, 2) : grow(s, 3.8, 5.6);
      const rgb = range(3).map((i) => Math.round(mix(stops[a][i], stops[b][i], k)));
      return J(
        `<rect x="20" y="60" width="130" height="240" rx="26" fill="rgb(${rgb})"/>`,
        rgb.map((v, i) => {
          const y = 84 + i * 82;
          const c = ['#e5484d', '#4caf72', '#4a86e8'][i];
          return J(
            left(176, y, ['Red', 'Green', 'Blue'][i], 17),
            `<text x="342" y="${y}" text-anchor="end" style="font-size:19px;font-weight:600">${v}</text>`,
            `<rect x="176" y="${y + 12}" width="166" height="24" rx="12" fill="var(--card)"/>`,
            `<rect x="176" y="${y + 12}" width="${Math.max(24, (166 * v) / 255).toFixed(1)}" height="24" rx="12" fill="${c}" opacity="${v ? 1 : 0.3}"/>`,
          );
        }),
        fade(s, 6.2, 180, 340, 'Only the three numbers changed', 16),
      );
    },
  ],
  [
    'Recap',
    8,
    'The bits do not say what they mean. The program decides whether 01000001 is 65, the letter A or part of a colour.',
    recap([
      ['Bit', '0 or 1'],
      ['Byte', '8 bits, 0 to 255'],
      ['Next place', 'worth twice as much'],
      ['One more bit', 'twice the patterns'],
      ['n bits', '2ⁿ patterns'],
      ['Letter or colour', 'an agreed number'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Binary',
    summary: 'Everything as 0 and 1',
    scenes: SCENES,
    more: [
      ['#cpu', 'How a processor works'],
      ['#compilers', 'Compilers and interpreters'],
    ],
  },
  words: {
    'binary-numbers-bit': [
      'Bit',
      'The smallest piece of data: one 0 or one 1. Chips use two levels because they stay easy to tell apart, even with some electrical noise.',
      'cpu',
    ],
    'binary-numbers-byte': ['Byte', 'Eight bits together. Most computers give every byte in memory its own address.', 'memory-disk'],
    'binary-numbers-utf8': ['UTF-8', 'A way to store any writing system. English letters take 1 byte, Tamil and Hindi letters take 3, and most emoji take 4.'],
  },
  questions: [
    [
      'One byte holds 255. You add 1. What happens?',
      [
        '255 is 11111111. Adding 1 carries out of the last place.',
        'The ninth bit does not fit, so the byte becomes 0. This is called overflow.',
        'Some languages wrap around silently, some raise an error, and Python integers simply grow.',
        'Follow-up: a signed 32-bit number has the same problem above 2,147,483,647.',
      ],
    ],
    [
      'How does a computer store negative numbers?',
      [
        'Almost always as two’s complement: the highest place counts as negative.',
        'In one byte that place is -128, so the range is -128 to 127.',
        'To change the sign, flip every bit and add 1.',
        'The gain: the same adding circuit works for positive and negative numbers.',
      ],
    ],
    [
      'Why does 0.1 + 0.2 not give exactly 0.3 in many languages?',
      [
        'Places after the point are halves, quarters, eighths and so on.',
        'One tenth cannot be made from a limited number of those, just as 1/3 never ends in decimal.',
        'So the computer stores the nearest value, and tiny errors add up.',
        'For money, store whole paise, or use a decimal type.',
      ],
    ],
  ],
};
