import { term } from '../../content/terms';
import { clamp, mix, recap, seg, txt, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, J, left, node, range } from '../../stories/kit';
import { arc, ball, cell, during, move, shape, spotX } from '../../stories/shapes';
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

/** Eight places with room on the left, where a ninth would be. */
const spot = (i: number) => 74 + i * 36;
/** The steps from 0 to -5: first the minus place, then every other place that holds a 1. */
const HOPS = [0, -128, -64, -32, -16, -8, -6, -5];
/** One tenth, built from the places after the point. */
const TENTH = [0, 0, 0, 1, 1, 0, 0, 1];

const SCENES: Scene[] = [
  [
    'High or low',
    9,
    `How can a machine hold a number? A wire has a high or a low voltage: 1 or 0. That is one ${term('binary-numbers-bit', 'bit')}. With only two levels, small noise changes nothing.`,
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
  ],
  [
    'Overflow',
    10.5,
    `This byte holds 255. Add 1, and the carry runs left through every place. There is no ninth place, so it is lost. This is ${term('binary-numbers-overflow', 'overflow')}.`,
    (s) => {
      const k = Math.max(0, (s - 1.6) / 0.5);
      const done = Math.floor(k);
      const fall = grow(s, 5.8, 7);
      return J(
        fade(s, 0.1, spot(7), 56, 'add 1', 16),
        `<rect x="18" y="125" width="32" height="50" rx="10" fill="none" stroke="var(--line)" stroke-width="2" stroke-dasharray="5 5"/>`,
        range(8).map((i) => cell(spot(i), 150, 7 - i < done ? 0 : 1, { w: 32, h: 50, z: 20, c: 7 - i < done ? 'card' : 'hot', ring: k > 0 && 7 - i === done })),
        fall < 1 && ball(k >= 8 ? 34 : spot(7) - k * 36.5, 94 + fall * 150, '1', { c: 'butter', r: 15, o: 1 - fall * 0.8 }),
        txt(200, 262, done >= 8 ? '0' : '255', 54),
        fade(s, 7, 200, 312, '255 + 1 = 0 in one byte', 17, ALERT),
      );
    },
  ],
  [
    'Below zero',
    11.5,
    `How do we write −5? For numbers that can be negative, the first place counts as minus 128, and the others add to it. This is ${term('binary-numbers-twos', 'two’s complement')}.`,
    (s) => {
      const on = [0, 1, 2, 3, 4, 6, 7];
      const k = Math.max(0, (s - 0.5) / 1.1);
      const n = Math.min(7, Math.floor(k));
      const q = n < 7 ? clamp((k - n) / 0.7) : 1;
      const X = (v: number) => 180 + v * 1.25;
      const now = n < 7 && q > 0 ? n : -1;
      const a = X(HOPS[n]);
      const b = X(HOPS[Math.min(7, n + 1)]);
      const at = q >= 1 ? HOPS[Math.min(7, n + 1)] : HOPS[n];
      return J(
        PLACES.map((v, i) =>
          J(
            txt(col(i), 46, i ? String(v) : '−128', 15, i ? '' : ALERT),
            cell(col(i), 86, i === 5 ? 0 : 1, {
              w: 34,
              h: 48,
              z: 19,
              c: i === 5 ? 'card' : i ? (on.indexOf(i) <= n ? 'hot' : 'peach') : 'alarm',
              ring: now >= 0 && on[now] === i,
            }),
          ),
        ),
        shape(`M${X(-128)} 222H${X(127)}`, 'none', { line: 'line', w: 3 }),
        [-128, -64, 0, 64, 127].map((v) =>
          J(shape(`M${X(v)} 215V229`, 'none', { line: 'line', w: 2 }), txt(v === -128 ? 30 : X(v), 254, String(v).replace('-', '−'), 14)),
        ),
        now >= 0 && Math.abs(a - b) > 6 && arc([a, 214], [b, 214], n ? -Math.min(44, Math.abs(a - b) * 0.55) : 70, { k: q }),
        dot(mix(a, b, n < 7 ? grow(q, 0, 1) : 1), 222, 9, '#d9578f'),
        txt(180, 320, String(at).replace('-', '−'), 42),
      );
    },
  ],
  [
    'Why this trick',
    11,
    'Add 5 and −5 like plain numbers. Every place becomes 0, and the last carry drops off. So one adder handles both signs.',
    (s) => {
      const k = Math.max(0, (s - 1) / 0.8);
      const done = Math.min(8, Math.floor(k));
      const rows = ['00000101', '11111011'];
      const fall = grow(s, 7.5, 8.5);
      const step = Math.min(8, done + grow(k - done, 0.55, 1));
      return J(
        left(14, 99, '5', 20),
        left(14, 161, '−5', 20),
        txt(28, 128, '+', 20),
        rows.flatMap((r, j) =>
          [...r].map((b, i) => cell(spot(i) + 4, 92 + j * 62, b, { w: 32, h: 48, z: 19, c: b === '1' ? 'hot' : 'card', ring: k > 0 && 7 - i === done })),
        ),
        shape('M60 194H350', 'none', { line: 'line', w: 3 }),
        range(8).map((i) => 7 - i < done && cell(spot(i) + 4, 236, 0, { w: 32, h: 48, z: 19, c: 'mint' })),
        k > 0.5 && fall < 1 && ball(Math.max(36, spot(7) + 4 - step * 36.5), 44 + fall * 60, '1', { c: 'butter', r: 14, o: 1 - fall }),
        k > 0.5 && s < 7.5 && left(14, 24, 'carry', 15),
        fade(s, 7.9, 204, 312, '5 + (−5) = 0', 24),
      );
    },
    'cpu',
  ],
  [
    'After the point',
    12,
    `Places after the point are halves, quarters, eighths. They can come close to 0.1, but never reach it. So 0.1 + 0.2 is ${term('binary-numbers-float', 'slightly off')}.`,
    (s) => {
      const n = Math.min(8, Math.floor((s - 0.4) / 0.85) + 1);
      const sum = TENTH.reduce((t, b, i) => t + (i < n && b ? 2 ** -(i + 1) : 0), 0);
      const X = (v: number) => 24 + v * 2500;
      const last = TENTH.reduce((t, b, i) => t + (i < n - 1 && b ? 2 ** -(i + 1) : 0), 0);
      const w = mix(last, sum, n < 1 ? 0 : clamp((s - 0.4 - (n - 1) * 0.85) / 0.5));
      return J(
        TENTH.map((b, i) =>
          J(
            txt(col(i), 42, `1/${2 ** (i + 1)}`, 13.5),
            cell(col(i), 80, i < n ? b : '', { w: 35, h: 46, z: 19, c: i < n && b ? 'hot' : 'card', ring: i === n - 1 && s < 7.2 }),
          ),
        ),
        bar(24, 170, 312, 44, 'card'),
        bar(24, 170, w * 2500, 44, 'hot'),
        shape(`M${X(0.1)} 156V228`, 'none', { line: '#a83a74', w: 3 }),
        txt(X(0.1), 146, '0.1', 18),
        txt(180, 262, `so far ${sum}`, 20),
        fade(s, 8, 180, 306, '0.1 + 0.2 gives', 16),
        fade(s, 8, 180, 334, '0.30000000000000004', 20, ALERT),
      );
    },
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
    'Bits as switches',
    11.5,
    `Linux keeps read, write and run as three bits, so 5 means 101. To test one of them, ${term('binary-numbers-and', 'AND')} keeps a 1 only where both rows have 1.`,
    (s) => {
      const file = [1, 0, 1];
      const second = s > 5.6;
      const a = second ? 5.6 : 0.8;
      const ask = second ? [0, 1, 0] : [1, 0, 0];
      const X = (i: number) => 140 + i * 82;
      const y = move(s, a, a + 0.9, [0, 330], [0, 186])[1];
      const scan = Math.floor((s - a - 1.2) / 0.5);
      const over = s > a + 2.9;
      return J(
        ['read', 'write', 'run'].map((t, i) => J(txt(X(i), 30, t, 16), toggle(X(i), 76, file[i]), txt(X(i), 134, String(file[i]), 20))),
        left(14, 82, 'File: 5', 17),
        left(14, 192, second ? 'Write?' : 'Read?', 17),
        s > a && ask.map((b, i) => cell(X(i), y, b, { w: 58, h: 46, z: 20, c: b ? 'butter' : 'card', ring: scan === i })),
        shape('M104 222H344', 'none', { line: 'line', w: 3 }),
        left(14, 262, 'AND', 17),
        range(3).map((i) => scan >= i && cell(X(i), 256, file[i] & ask[i], { w: 58, h: 46, z: 20, c: file[i] & ask[i] ? 'mint' : 'card' })),
        over && fade(s, a + 2.9, 222, 324, second ? 'all 0: not allowed' : 'not 0: allowed', 20),
      );
    },
  ],
  [
    'Recap',
    8.5,
    'In an interview, ask how big the numbers can get. A signed 32-bit number stops at 2,147,483,647. Above that, use 64 bits.',
    recap([
      ['n bits', '2ⁿ patterns'],
      ['Overflow', 'no place for the carry'],
      ['Negative', 'first place is minus'],
      ['0.1', 'only the nearest value'],
      ['Money', 'count whole paise'],
      ['x AND 1', 'tells odd from even'],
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
    'binary-numbers-overflow': [
      'Overflow',
      'A result that needs more places than there are. Many older systems count seconds since 1970 in 32 bits. That count overflows in January 2038.',
    ],
    'binary-numbers-twos': [
      'Two’s complement',
      'The usual way to store whole numbers with a sign. To change the sign, flip every bit and add 1. One byte then covers −128 to 127.',
    ],
    'binary-numbers-float': [
      'Floating point',
      'The common format for numbers with a fraction. It keeps a fixed number of bits, so it stores the nearest value it can. For money, count whole paise or use a decimal type.',
    ],
    'binary-numbers-and': [
      'AND, OR, XOR',
      'They work on two numbers, place by place. AND gives 1 if both are 1. OR gives 1 if at least one is. XOR gives 1 if they differ.',
    ],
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
      'In binary search, why can (low + high) / 2 fail on a very large array?',
      [
        'With signed 32-bit numbers, low + high can pass 2,147,483,647.',
        'The sum overflows, often to a negative number, and the index is wrong.',
        'Write low + (high - low) / 2 instead. It gives the same middle and never leaves the range.',
        'Java’s own library had this bug for years.',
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
    [
      'How do you check, without a loop, that a positive number is a power of two?',
      [
        'A power of two has exactly one 1, such as 1000.',
        'Subtracting 1 turns it into 0111, so the two share no 1.',
        'So n AND (n - 1) is 0 only for a power of two.',
        'In general, n AND (n - 1) removes the lowest 1. Repeat it to count the 1s.',
      ],
    ],
    [
      'Every number in a list appears twice, except one. Find it with almost no extra memory.',
      [
        'XOR all the numbers together.',
        'A number XOR itself is 0, so each pair cancels, in any order.',
        'What is left is the single number. One pass, one variable.',
        'A hash set also works, but needs O(n) memory.',
      ],
    ],
  ],
};
