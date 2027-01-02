import { term } from '../../content/terms';
import { clamp, mix, recap, seg, txt, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, J, left, node, range, wire } from '../../stories/kit';
import { arc, cell, during, follow, move, shape } from '../../stories/shapes';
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

const TOKENS: [string, number, number][] = [
  ['total', 68, 82],
  ['=', 130, 30],
  ['price', 190, 82],
  ['+', 252, 30],
  ['tax', 306, 68],
];
/** The part of the line that each of the four instructions comes from. */
const FROM = [2, 4, 3, 0];
/** The four steps of an instruction, in colours. */
const STAGES: [string, string][] = [
  ['fetch', 'hot'],
  ['decode', 'butter'],
  ['execute', 'mint'],
  ['save', 'lav'],
];

const SCENES: Scene[] = [
  [
    'Small orders',
    8.5,
    `You write one line. A processor cannot run it directly. It becomes four small ${term('cpu-instruction', 'instructions')}, each doing one simple thing.`,
    (s) =>
      J(
        CODE.map((_, i) => {
          const a = 0.4 + i * 1.6;
          const p = move(s, a, a + 0.8, [TOKENS[FROM[i]][1], 78], [180, 134 + i * 58]);
          const k = grow(s, a + 0.7, a + 1.1);
          return s > a && k < 1 && dot(p[0], p[1], 9, '#d9578f', 1 - k);
        }),
        CODE.map((t, i) => s > 1.1 + i * 1.6 && node(180, 134 + i * 58, t, { c: 'card', w: 200, h: 46, z: 17, o: grow(s, 1.1 + i * 1.6, 1.5 + i * 1.6) })),
        TOKENS.map(([t, x, w], i) => {
          const a = 0.4 + FROM.indexOf(i) * 1.6;
          return cell(x, 52, t, { w, h: 50, z: 19, c: FROM.includes(i) && s > a && s < a + 1.6 ? 'hot' : 'mint' });
        }),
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
    'An if is a jump',
    12,
    'Delivery costs 40 below 500. The processor compares, then may put another address in the counter. That skips an instruction. Jumping backwards makes a loop.',
    (s) => {
      const second = s > 6;
      const t = second ? s - 6.2 : s - 0.4;
      const stops = second ? [0, 1, 3] : [0, 1, 2, 3];
      const n = Math.max(0, Math.min(stops.length - 1, Math.floor(t / 1.15)));
      const at = stops[n];
      const Y = (i: number) => 128 + i * 62;
      const total = second ? 600 : at >= 2 ? 276 : 236;
      const done = t > stops.length * 1.15;
      return J(
        txt(76, 30, 'Total', 16),
        cell(76, 64, total, { w: 110, h: 46, z: 22, c: !second && at === 2 ? 'hot' : 'butter' }),
        txt(250, 30, 'Now at', 16),
        cell(250, 64, at + 1, { w: 70, h: 46, z: 22, c: 'lav' }),
        ['COMPARE total, 500', 'IF 500 OR MORE, JUMP 4', 'ADD total, 40', 'STORE total'].map((c, i) =>
          J(
            txt(20, Y(i) + 6, String(i + 1), 16),
            node(158, Y(i), c, { c: !done && i === at ? 'hot' : 'card', w: 236, h: 46, z: 16, o: second && i === 2 && at === 3 ? 0.35 : 1 }),
          ),
        ),
        second && at === 3 && arc([280, Y(1)], [280, Y(3)], -52, { k: grow(t, 2.3, 2.9) }),
        second && t > 2.6 && left(312, Y(2) + 6, 'skip', 15, ALERT),
      );
    },
    'compilers',
  ],
  [
    'The clock',
    10,
    'When does each step happen? A clock sets the pace. At 3 GHz it ticks three billion times a second. On each tick, the work moves one step on.',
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
    'The pipeline',
    11,
    `Each instruction takes several steps. So while one is decoded, the next is already fetched. This ${term('cpu-pipeline', 'pipeline')} finishes the same four much sooner.`,
    (s) => {
      const t1 = clamp((s - 0.4) / 4.4) * 16;
      const t2 = clamp((s - 5.4) / 3) * 7;
      const block = (t: number, from: number, j: number, y: number) =>
        t > from + j &&
        `<rect x="${20 + (from + j) * 20 + 1}" y="${y}" width="${(18 * clamp(t - from - j)).toFixed(1)}" height="22" rx="5" fill="var(--${STAGES[j][1]})"/>`;
      const panel = (y: number, name: string, t: number, gap: number) =>
        J(
          left(20, y, name, 17),
          range(4).map((i) =>
            J(
              bar(20, y + 12 + i * 27, 320, 22, 'card', 0.55),
              range(4).map((j) => block(t, i * gap, j, y + 12 + i * 27)),
            ),
          ),
        );
      return J(
        panel(32, 'One after another', t1, 4),
        `<text x="340" y="32" text-anchor="end" style="font-size:17px;font-weight:600">${Math.floor(t1)} ticks</text>`,
        panel(186, 'Overlapped', t2, 1),
        `<text x="340" y="186" text-anchor="end" style="font-size:17px;font-weight:600">${Math.floor(t2)} ticks</text>`,
        STAGES.map(([t, c], i) => J(dot(28 + i * 84, 333, 7, `var(--${c})`), left(40 + i * 84, 338, t, 15))),
      );
    },
  ],
  [
    'A wrong guess',
    11.8,
    `At an “if”, the next address is not known yet. The processor ${term('cpu-branch', 'guesses')} and goes on. If the guess was wrong, the started work is thrown away.`,
    (s) => {
      const T = 1.35;
      const t = Math.min(7.4, Math.max(0, s - 0.5) / T);
      const X = (stage: number) => 54 + stage * 84;
      // Where an instruction that entered at tick `from` is now. It hops quickly, then rests.
      const where = (from: number) => {
        const q = t - from;
        return q < 0 ? -1 : Math.floor(q) + grow(q % 1, 0.7, 1);
      };
      const token = (name: string, from: number, y: number, c: string, dies = 99) => {
        const w = where(from);
        if (w < 0 || w > 3.85) return '';
        const k = grow(t, dies - 0.4, dies + 0.1);
        const caught = t > dies - 0.7;
        return (
          k < 1 &&
          node(X(caught ? dies - 1 - from : w), y + 44 * k, name, { c: caught ? 'alarm' : c, w: 52, h: 42, z: 17, o: (1 - k) * (1 - seg(w, 3.05, 3.4)) })
        );
      };
      const count = (list: number[]) => list.filter((from) => t >= from + 3.85).length;
      const lane = (y: number, name: string) =>
        J(
          left(16, y - 44, name, 17),
          STAGES.map(([n], i) =>
            J(`<rect x="${X(i) - 38}" y="${y - 30}" width="76" height="60" rx="14" fill="var(--card)" opacity=".75"/>`, txt(X(i), y + 50, n, 14)),
          ),
        );
      const good = [0, 1, 2, 3, 4, 5, 6, 7];
      const bad = [0, 3, 4, 5, 6, 7];
      const total = (y: number, n: number) => `<text x="344" y="${y - 44}" text-anchor="end" style="font-size:16px;font-weight:600">finished: ${n}</text>`;
      return J(
        lane(82, 'Good guess'),
        total(82, count(good)),
        good.map((from) => token(from ? String(from) : 'if', from, 82, from ? 'mint' : 'butter')),
        lane(232, 'Wrong guess'),
        total(232, count(bad)),
        token('if', 0, 232, 'butter'),
        [1, 2].map((from) => token(String(from), from, 232, 'mint', 3)),
        ['A', 'B', 'C', 'D', 'E'].map((n, i) => token(n, 3 + i, 232, 'lav')),
        during(s, 3.5, 6.4, txt(180, 336, '1 and 2 are thrown away', 16, ALERT)),
        fade(s, 7, 180, 336, 'real chips lose about 15 to 20 ticks', 16, ALERT),
      );
    },
  ],
  [
    'Cores',
    9.5,
    `Faster clocks made too much heat, so chips got more ${term('cpu-core', 'cores')}: complete processors side by side. But steps that must go in order still use only one.`,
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
    'The limit',
    11,
    `A job takes 10 minutes, and half of it must go in order. More cores only shrink the other half. This is ${term('cpu-amdahl', 'Amdahl’s law')}.`,
    (s) => {
      const rows: [string, number][] = [
        ['1 core', 1],
        ['2 cores', 2],
        ['4 cores', 4],
        ['16 cores', 16],
        ['endless', Infinity],
      ];
      return J(
        rows.map(([name, n], i) => {
          const a = 0.3 + i * 1.5;
          const y = 62 + i * 52;
          const rest = mix(i ? 5 / rows[i - 1][1] : 0, 5 / n, grow(s, a, a + 0.9));
          const end = 88 + (5 + rest) * 20;
          return (
            s > a &&
            J(
              left(14, y + 5, name, 15),
              bar(88, y - 18, 99, 36, 'hot'),
              rest > 0.02 && bar(189, y - 18, rest * 20 - 1, 36, 'lav'),
              s > a + 0.9 && left(end + 8, y + 5, `${+(5 + 5 / n).toFixed(2)} min`, 15),
            )
          );
        }),
        s > 6.6 && shape('M188 36V296', 'none', { line: '#a83a74', w: 2.5, more: 'stroke-dasharray="6 6"' }),
        dot(56, 330, 7, 'var(--hot)'),
        left(70, 335, 'must go in order', 15),
        dot(222, 330, 7, 'var(--lav)'),
        left(236, 335, 'can be split', 15),
      );
    },
    'scaling',
  ],
  [
    'Recap',
    8.5,
    'In an interview, say that one line of code can be several instructions, and another thread can run in between. That explains many bugs.',
    recap([
      ['One line', 'several instructions'],
      ['Pipeline', 'steps overlap'],
      ['Wrong guess', 'started work is lost'],
      ['GHz', 'ticks, not finished work'],
      ['More cores', 'help only split work'],
      ['Amdahl’s law', 'ordered part is the limit'],
    ]),
    'race-conditions',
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
    'cpu-pipeline': [
      'Pipeline',
      'Instructions overlap like this in every modern processor. Big cores also start several in one tick, and run ones that are ready before ones that wait.',
    ],
    'cpu-branch': [
      'Branch prediction',
      'The processor remembers which way each jump went before, and expects the same again. On ordinary code it is right far more often than wrong.',
    ],
    'cpu-amdahl': [
      'Amdahl’s law',
      'The part that cannot be split limits the gain. If it is a tenth of the work, endless cores make the job at most 10 times faster.',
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
        'Use Amdahl’s law. With half of it in order, twice the cores give 10 minutes ÷ 7.5, only 1.33 times faster.',
        'The program must be written to use several threads or processes.',
        'First check whether it is waiting for a disk or the network. Cores do not fix that.',
      ],
    ],
    [
      'A loop adds only the numbers above 128. Why can it run faster when the array is sorted first?',
      [
        'The “if” goes the same way many times in a row, so the processor guesses well.',
        'With random order it guesses wrong about half the time, and each wrong guess costs about 15 to 20 ticks.',
        'The number of steps is O(n) both times. Big O does not show this.',
        'Follow-up: compilers can sometimes remove the jump, and then the order no longer matters. So measure.',
      ],
    ],
    [
      'Why did processors stop getting much faster clocks?',
      [
        'Each tick switches millions of tiny parts, and that makes heat.',
        'A faster clock also needs a higher voltage, so heat grows much faster than speed.',
        'Around 2005, designers turned to more cores and more work in each tick.',
        'The result for us: programs must be split to gain from new chips.',
      ],
    ],
  ],
};
