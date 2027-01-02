import { term } from '../../content/terms';
import { clamp, recap, txt, type Scene } from '../../draw';
import { bar, dot, fade, grow, J, left, node, range, wire } from '../../stories/kit';
import { cell, follow, move, shape } from '../../stories/shapes';
import type { Page } from '..';

const CODE = ['LOAD A, price', 'LOAD B, tax', 'ADD A, B', 'STORE total, A'];
const DATA: [string, number][] = [
  ['price', 200],
  ['tax', 36],
];
const rowY = (i: number) => 66 + i * 44;

/** The adder inside the processor, as it is usually drawn. */
const adder = (x: number, y: number, on: boolean, z = 1) =>
  J(
    shape(
      `M${x - 62 * z} ${y - 24 * z}H${x - 12 * z}L${x} ${y - 10 * z}L${x + 12 * z} ${y - 24 * z}H${x + 62 * z}L${x + 36 * z} ${y + 24 * z}H${x - 36 * z}Z`,
      on ? 'hot' : 'peach',
    ),
    txt(x, y + 14 * z, 'Adder', 15),
  );

/** Memory on the left: the four instructions, then the data. */
const ram = (lit: number, blank = false) =>
  J(
    txt(92, 32, 'RAM', 16),
    CODE.map((t, i) =>
      J(txt(18, rowY(i) + 5, String(i + 1), 14), node(98, rowY(i), blank && i === lit ? '' : t, { c: i === lit ? 'hot' : 'card', w: 136, h: 36, z: 14 })),
    ),
    [...DATA, ['total', '?'] as [string, string]].map(([a, b], i) =>
      J(txt(18, rowY(i + 4) + 5, String(i + 5), 14), node(98, rowY(i + 4), `${a}: ${b}`, { c: 'butter', w: 136, h: 36, z: 14 })),
    ),
  );

const SCENES: Scene[] = [
  [
    'Small orders',
    7.5,
    `A processor cannot run this line directly. It becomes four small ${term('cpu-instruction', 'instructions')}, each doing one simple thing.`,
    (s) =>
      J(
        CODE.map((t, i) => {
          const a = 0.4 + i * 1.4;
          const k = grow(s, a, a + 0.5);
          return k > 0 && node(180, 120 + i * 58 + 10 * k, t, { c: 'card', w: 190, h: 46, z: 17, o: k });
        }),
        node(180, 52, 'total = price + tax', { c: 'mint', w: 220, h: 54, z: 19 }),
      ),
    'compilers',
  ],
  [
    'Fetch',
    9,
    `A ${term('cpu-counter', 'counter')} says which instruction is next. The processor copies it from memory. Then the counter moves on.`,
    (s) => {
      const k = move(s, 1.6, 3, [98, rowY(2)], [268, 130]);
      return J(
        ram(s > 0.5 ? 2 : -1, s > 1.6 && s < 2.5),
        bar(184, 16, 168, 328, 'lav', 0.55),
        txt(268, 40, 'Processor', 16),
        node(268, 72, `Next: ${s > 4 ? 4 : 3}`, { c: s > 4 && s < 6 ? 'hot' : 'card', w: 130, h: 38, z: 16 }),
        `<rect x="200" y="111" width="136" height="38" rx="14" fill="none" stroke="var(--line)" stroke-width="2" stroke-dasharray="6 5"/>`,
        cell(232, 206, 200, { c: 'mint', w: 62, h: 46, z: 18 }),
        cell(304, 206, 36, { c: 'mint', w: 62, h: 46, z: 18 }),
        txt(232, 174, 'A', 15),
        txt(304, 174, 'B', 15),
        adder(268, 290, false),
        s > 1.6 && node(k[0], k[1], CODE[2], { c: 'hot', w: 136, h: 38, z: 14 }),
      );
    },
    'memory-disk',
  ],
  [
    'Decode',
    8,
    'An instruction is only bits. Some of them say what to do. Others say which values to use.',
    (s) => {
      const parts: [number, number, string, string, number][] = [
        [76, 124, '00000001', 'add', 0.8],
        [222, 44, '011', 'B', 3],
        [290, 44, '000', 'A', 5],
      ];
      return J(
        txt(180, 36, 'ADD A, B on an Intel or AMD chip', 16),
        parts.map(([x, w, b, , a], i) =>
          J(
            [...b].map((c, j) => cell(x + (j - (b.length - 1) / 2) * 16.5, 84, c, { w: 15.5, h: 40, z: 16, c: s > a ? ['hot', 'butter', 'mint'][i] : 'card' })),
            s > a &&
              w > 0 &&
              wire(
                [x, 110],
                [
                  [76, 246],
                  [222, 146],
                  [290, 146],
                ][i] as [number, number],
                true,
              ),
          ),
        ),
        [...'11'].map((c, j) => cell(158 + j * 16.5, 84, c, { w: 15.5, h: 40, z: 16, c: s > 3 ? 'lav' : 'card' })),
        cell(222, 174, 36, { c: s > 3 ? 'butter' : 'card', w: 60, h: 50, z: 19 }),
        cell(290, 174, 200, { c: s > 5 ? 'mint' : 'card', w: 60, h: 50, z: 19 }),
        txt(222, 222, 'B', 16),
        txt(290, 222, 'A', 16),
        adder(76, 272, s > 0.8),
        fade(s, 1.2, 76, 326, 'what to do', 15),
        fade(s, 5.4, 256, 256, 'which values', 15),
      );
    },
    'binary-numbers',
  ],
  [
    'Execute',
    8.5,
    `The values wait in ${term('cpu-register', 'registers')}, tiny stores inside the processor. They flow into the adder, and the answer goes back to A.`,
    (s) => {
      const a = move(s, 0.5, 2, [96, 114], [140, 174]);
      const b = move(s, 0.5, 2, [264, 114], [220, 174]);
      const out = follow(
        s,
        [2.6, 3.4, 4.6, 5.8],
        [
          [180, 260],
          [180, 300],
          [30, 300],
          [36, 76],
        ],
      );
      const back = s > 5.8;
      return J(
        shape('M92 104L144 180M268 104L216 180M180 250V300H30V76H48', 'none', { line: 'line', w: 2.5 }),
        cell(92, 76, back ? 236 : 200, { c: back ? 'hot' : 'mint', w: 84, h: 60, z: 24 }),
        cell(268, 76, 36, { c: 'mint', w: 84, h: 60, z: 24 }),
        txt(92, 34, 'Register A', 16),
        txt(268, 34, 'Register B', 16),
        adder(180, 216, s > 1.8 && s < 3.4, 1.5),
        s > 0.5 && s < 2 && J(dot(a[0], a[1], 9), dot(b[0], b[1], 9)),
        s > 2.6 && !back && dot(out[0], out[1], 9),
        fade(s, 3, 260, 306, '200 + 36 = 236', 18),
      );
    },
  ],
  [
    'The clock',
    10,
    'A clock sets the pace. At 3 GHz it ticks three billion times a second. In one tick, light travels only about 10 cm.',
    (s) => {
      const at = Math.min(4, Math.floor((s - 0.6) / 1.9 + 1));
      const t = clamp((s - 0.6) / 7.6);
      const wave = range(4)
        .map((i) => `${i ? 'V76' : 'M24 76'}H${24 + i * 78}V36H${24 + i * 78 + 39}V76H${24 + (i + 1) * 78}`)
        .join('');
      return J(
        shape(wave, 'none', { line: 'line', w: 3 }),
        dot(24 + t * 312, t < 1 && (t * 4) % 1 < 0.5 ? 36 : 76, 8, '#d9578f'),
        txt(180, 104, 'simplified: one instruction for each tick', 14),
        CODE.map((c, i) => node(112, 146 + i * 50, c, { c: i === at - 1 ? 'hot' : i < at - 1 ? 'lav' : 'card', w: 168, h: 42, z: 16 })),
        (
          [
            ['A', at >= 3 ? '236' : at >= 1 ? '200' : '', 1],
            ['B', at >= 2 ? '36' : '', 2],
            ['total', at >= 4 ? '236' : '', 4],
          ] as [string, string, number][]
        ).map(([n, v, a], i) =>
          J(
            txt(232, 164 + i * 64, n, 16),
            cell(302, 158 + i * 64, v, { c: v ? (at === a || (at === 3 && i === 0) ? 'hot' : 'mint') : 'card', w: 76, h: 50, z: 20 }),
          ),
        ),
      );
    },
  ],
  [
    'Cores',
    9.5,
    `A ${term('cpu-core', 'core')} is a complete processor. Four cores can do four jobs at once, but a job whose steps must go in order uses only one.`,
    (s) => {
      const panel = (y: number, name: string, a: number, chain: boolean) =>
        J(
          fade(s, a, 180, y, name, 17),
          s > a &&
            range(4).map((i) => {
              const k = chain ? (i === 0 ? clamp((s - a - 0.3) / 3.6) : 0) : clamp((s - a - 0.3) / 0.9);
              return J(
                left(20, y + 32 + i * 29, `Core ${i + 1}`, 14),
                `<rect x="84" y="${y + 16 + i * 29}" width="256" height="22" rx="8" fill="var(--card)"/>`,
                range(chain ? 4 : 1).map((j) => {
                  const q = chain ? clamp(k * 4 - j) : k;
                  return q > 0 && bar(84 + j * 64, y + 16 + i * 29, 62 * q, 22, ['hot', 'butter', 'mint', 'sky'][chain ? j : i]);
                }),
              );
            }),
        );
      return J(panel(34, 'Four separate jobs', 0.2, false), panel(206, 'One job, each step needs the last', 2.6, true));
    },
    'process-thread',
  ],
  [
    'Recap',
    8,
    'In an interview, say that one line of code can be several instructions. That fact explains many bugs between threads.',
    recap([
      ['Fetch', 'copy the next instruction'],
      ['Decode', 'what to do, on which values'],
      ['Execute', 'do it, keep the answer'],
      ['Registers', 'few, tiny, fastest'],
      ['More GHz', 'more ticks a second'],
      ['More cores', 'more jobs at once'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'How a processor works',
    summary: 'Fetch, decode, run',
    scenes: SCENES,
    more: [
      ['#memory-disk', 'Memory and storage'],
      ['#race-conditions', 'Race conditions'],
    ],
  },
  words: {
    'cpu-instruction': [
      'Instruction',
      'One basic order for the processor, such as copy, add, compare or jump. A compiler usually writes them for you.',
      'compilers',
    ],
    'cpu-counter': [
      'Program counter',
      'A register that holds the address of the next instruction. An “if” or a loop works by putting a different address in it.',
    ],
    'cpu-register': ['Register', 'A place for one value, inside the processor. A typical core has only a few dozen that programs can name.', 'memory-disk'],
    'cpu-core': [
      'Core',
      'One complete processor with its own registers and its own counter. Modern chips hold several, which share the main memory.',
      'process-thread',
    ],
  },
  questions: [
    [
      'What happens when a processor runs one instruction?',
      [
        'Fetch: read the instruction at the address in the program counter.',
        'Decode: work out the operation and which registers or addresses it uses.',
        'Execute: do the sum, read or write memory, or jump.',
        'Write the result back, and go on with the next address.',
      ],
    ],
    [
      'Is a 4 GHz processor always faster than a 3 GHz one?',
      [
        'No. GHz counts ticks, not finished work.',
        'Modern cores overlap instructions (a pipeline) and finish several in one tick. How many depends on the design.',
        'Much time is lost waiting for memory, so the size of the cache matters too.',
        'Compare by measuring your own program, not by GHz.',
      ],
    ],
    [
      'Your program is slow. Will a machine with twice as many cores help?',
      [
        'Only if the work can be split into parts that do not wait for each other.',
        'If half of the work must go in order, endless cores still make it only twice as fast. This is Amdahl’s law.',
        'The program must be written to use several threads or processes.',
        'First check whether it is waiting for a disk or the network. Cores do not fix that.',
      ],
    ],
  ],
};
