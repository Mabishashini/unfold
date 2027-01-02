import { term } from '../../content/terms';
import { clamp, recap, tag, txt, type Point, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, J, left, node, range, wire } from '../../stories/kit';
import { during, follow, move, shape } from '../../stories/shapes';
import type { Page } from '..';

/** total = price + 2 * 5, cut into tokens: text, colour, place in the row, width. */
const TOKENS: [string, string, number, number][] = [
  ['total', 'mint', 42, 62],
  ['=', 'hot', 97, 34],
  ['price', 'mint', 152, 62],
  ['+', 'hot', 207, 34],
  ['2', 'butter', 249, 34],
  ['*', 'hot', 291, 34],
  ['5', 'butter', 333, 34],
];
/** Where each token sits in the tree. */
const TREE: Point[] = [
  [80, 178],
  [140, 106],
  [140, 250],
  [200, 178],
  [212, 322],
  [262, 250],
  [312, 322],
];
const EDGES: [number, number][] = [
  [1, 0],
  [1, 3],
  [3, 2],
  [3, 5],
  [5, 4],
  [5, 6],
];
const DOC = 'M-30 -38H16L30 -24V38H-30Z';
/** A sheet of paper, for a file. */
const file = (x: number, y: number, label: string, c = 'card', below = '', z = 15) =>
  J(
    `<g transform="translate(${x} ${y})">${shape(DOC, c, { line: 'line', w: 1.8 })}${shape('M16 -38V-24H30', 'none', { line: 'line', w: 1.8 })}</g>`,
    txt(x, y + 8, label, z),
    below && txt(x, y + 60, below, 15),
  );

const SCENES: Scene[] = [
  [
    'Just letters',
    9.5,
    `A processor cannot read this line. To a computer, it starts as plain letters. Step one: cut it into words and signs, called ${term('compilers-token', 'tokens')}.`,
    (s) =>
      J(
        bar(14, 54, 332, 70, 'card'),
        txt(180, 97, 'total = price + 2 * 5', 24),
        TOKENS.map(([t, c, x, w], i) => {
          const a = 0.6 + i * 0.75;
          const k = grow(s, a, a + 0.6);
          return k > 0 && node(x, 118 + 104 * k, t, { c, w: w - 4, h: 52, z: 20, o: k });
        }),
        fade(s, 6.2, 97, 284, 'sign', 15),
        fade(s, 6.2, 42, 284, 'name', 15),
        fade(s, 6.2, 249, 284, 'number', 15),
      ),
    'cpu',
  ],
  [
    'A tree',
    10,
    `Next, the ${term('compilers-parser', 'parser')} builds a tree that shows what belongs together. The multiplication sits lower, so it happens before the plus.`,
    (s) => {
      const order = [1, 0, 3, 2, 5, 4, 6];
      const at = (i: number) => 0.5 + order.indexOf(i) * 0.8;
      return J(
        EDGES.map(([a, b]) => s > Math.max(at(a), at(b)) + 0.8 && wire(TREE[a], TREE[b])),
        TOKENS.map(([t, c, x, w], i) => {
          const a = at(i);
          const p = move(s, a, a + 0.8, [x, 36], TREE[i]);
          return node(p[0], p[1], t, { c, w: w < 40 ? 44 : 66, h: 42, z: 18 })
            .replace(/width="44"/, w < 40 && s < a ? 'width="34"' : 'width="44"')
            .replace(w < 40 && s < a ? `x="${p[0] - 22}"` : '~', `x="${p[0] - 17}"`);
        }),
        s > 7.2 && `<rect x="180" y="221" width="164" height="130" rx="22" fill="none" stroke="#a83a74" stroke-width="2.5" stroke-dasharray="7 7"/>`,
        fade(s, 7.2, 306, 212, 'first', 17, ALERT),
      );
    },
    'trees',
  ],
  [
    'Improve, then write',
    11,
    'A compiler walks the tree and writes instructions. It also looks for savings: 2 * 5 is always 10, so it does that sum now.',
    (s) => {
      const fold = grow(s, 1.2, 2.4);
      const N: [string, string, Point][] = [
        ['=', 'hot', [88, 60]],
        ['total', 'mint', [48, 142]],
        ['+', 'hot', [128, 142]],
        ['price', 'mint', [88, 224]],
      ];
      const code: [string, string][] = [
        ['LOAD A, price', 'take the price'],
        ['ADD A, 10', 'add 10'],
        ['STORE total, A', 'keep the answer'],
      ];
      return `<g transform="translate(0 22)">${J(
        wire([88, 60], [48, 142]),
        wire([88, 60], [128, 142]),
        wire([128, 142], [88, 224]),
        wire([128, 142], [164, 224]),
        fold < 1 && J(wire([164, 224], [134 + 30 * fold, 306 - 82 * fold]), wire([164, 224], [194 - 30 * fold, 306 - 82 * fold])),
        fold < 1 &&
          J(
            node(134 + 30 * fold, 306 - 82 * fold, fold > 0.3 ? '' : '2', { c: 'butter', w: 42, h: 40, z: 17 }),
            node(194 - 30 * fold, 306 - 82 * fold, fold > 0.3 ? '' : '5', { c: 'butter', w: 42, h: 40, z: 17 }),
          ),
        N.map(([t, c, [x, y]]) => node(x, y, t, { c, w: t.length > 1 ? 62 : 44, h: 42, z: 17 })),
        node(164, 224, fold >= 1 ? '10' : '*', { c: fold >= 1 ? 'butter' : 'hot', w: 44, h: 42, z: 17 }),
        code.map(([t], i) => {
          const a = 3.6 + i * 1.7;
          return s > a && during(s, a, 99, node(276, 70 + i * 66, t, { c: 'lav', w: 146, h: 50, z: 16 }));
        }),
        fade(s, 8.2, 276, 262, 'machine code,', 15),
        fade(s, 8.2, 276, 283, 'shown as words', 15),
      )}</g>`;
    },
    'binary-numbers',
  ],
  [
    'Once, or every time',
    10.5,
    `A compiler translates everything first, then the program runs fast. An ${term('compilers-interpreter', 'interpreter')} starts at once, but works out the same line again on every loop.`,
    (s) => {
      const t = clamp((s - 0.4) / 7.6) * 100;
      const px = (v: number) => 24 + v * 3.12;
      const blocks = (y: number, parts: [number, number, string][]) => parts.map(([a, b, c]) => t > a && bar(px(a), y, px(Math.min(t, b)) - px(a) - 2, 44, c));
      const runs = (from: number, each: number, n: number, split: number): [number, number, string][] =>
        range(n).flatMap((i): [number, number, string][] => [
          ...(split ? ([[from + i * each, from + i * each + split, 'butter']] as [number, number, string][]) : []),
          [from + i * each + split, from + (i + 1) * each, 'mint'],
        ]);
      return J(
        left(24, 48, 'Compiler', 18),
        bar(20, 60, 322, 52, 'card', 0.7),
        blocks(64, [[0, 32, 'butter'], ...runs(32, 5, 6, 0)]),
        t > 62 && fade(s, 0.4 + 7.6 * 0.62, 282, 92, 'finished', 16),
        left(24, 170, 'Interpreter', 18),
        bar(20, 182, 322, 52, 'card', 0.7),
        blocks(186, runs(0, 16.6, 6, 11.6)),
        dot(t < 100 ? px(t) : px(100), 256, 6, '#d9578f'),
        dot(88, 300, 8, 'var(--butter)'),
        left(102, 305, 'work it out', 15),
        dot(206, 300, 8, 'var(--mint)'),
        left(220, 305, 'run', 15),
        txt(180, 338, 'the same loop, six times', 15),
      );
    },
  ],
  [
    'The middle way',
    9.5,
    `Machine code fits one kind of machine. Java compiles to ${term('compilers-bytecode', 'bytecode')} instead: simple steps that a program on each machine can run.`,
    (s) => {
      const b = grow(s, 0.6, 1.8);
      const MACH = ['Windows PC', 'Linux server', 'Mac'];
      return J(
        file(64, 76, 'Shop', 'mint', '.java'),
        wire([100, 76], [100 + 160 * b, 76], b > 0.3),
        fade(s, 1, 180, 58, 'compile once', 15),
        s > 1.8 && during(s, 1.8, 99, file(296, 76, 'Shop', 'butter', '.class')),
        s > 2.6 && shape('M64 196H296V150', 'none', { line: '#d9578f', w: 2.5, o: grow(s, 2.6, 3.2) }),
        range(3).map((i) => {
          const a = 3.4 + i * 1.3;
          const x = 64 + i * 116;
          const p = follow(
            s,
            [a, a + 0.25, a + 0.8, a + 1],
            [
              [296, 168],
              [296, 196],
              [x, 196],
              [x, 216],
            ],
          );
          const here = s > a + 1;
          return J(
            bar(x - 52, 238, 104, 84, here ? 'lav' : 'card'),
            txt(x, 346, MACH[i], 14),
            node(x, 262, 'Java VM', { c: here ? 'hot' : 'lav', w: 88, h: 34, z: 14 }),
            txt(x, 306, here ? 'running' : '', 14),
            s > a && s < a + 1 && `<g class="move" transform="translate(${p[0]} ${p[1]}) scale(0.45)">${shape(DOC, 'butter', { line: 'line', w: 4 })}</g>`,
            here && shape(`M${x} 196V232`, 'none', { line: '#d9578f', w: 2.5 }),
          );
        }),
      );
    },
    'docker',
  ],
  [
    'Getting faster while running',
    10.5,
    `The Java VM counts what runs often. Busy functions are then turned into real machine code. This is ${term('compilers-jit', 'JIT')}, used by Java and by JavaScript in browsers.`,
    (s) => {
      const n = Math.floor(clamp((s - 0.3) / 5.6) * 18);
      return J(
        left(24, 34, 'time for each call', 15),
        range(18).map((i) => {
          const h = i < 7 ? 190 : i === 7 ? 232 : 46;
          return (
            i < n &&
            `<rect x="${24 + i * 17.6}" y="${288 - h}" width="13.6" height="${h}" rx="5" fill="var(--${i < 7 ? 'butter' : i === 7 ? 'hot' : 'mint'})"/>`
          );
        }),
        shape('M20 290H342', 'none', { line: 'line', w: 2 }),
        txt(84, 314, 'interpreted', 15),
        s > 3.2 && during(s, 3.2, 99, J(left(168, 74, 'translating', 15), txt(252, 314, 'machine code', 15))),
        s > 7 && tag(s, 7, 256, 184, 'hot function', 17),
        fade(s, 7.6, 180, 346, 'So such programs start slow, then speed up', 15),
      );
    },
    'garbage-collection',
  ],
  [
    'Recap',
    8,
    'In an interview, avoid “Python is interpreted, Java is compiled”. Both make bytecode. What differs is what happens next.',
    recap([
      ['Tokens', 'letters become words'],
      ['Tree', 'what belongs together'],
      ['Compiler', 'translate all, then run'],
      ['Interpreter', 'work it out as it runs'],
      ['Bytecode', 'one file, many machines'],
      ['JIT', 'compile the busy parts'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Compilers and interpreters',
    summary: 'From your code to the machine',
    scenes: SCENES,
    more: [
      ['#cpu', 'How a processor works'],
      ['#garbage-collection', 'Garbage collection'],
    ],
  },
  words: {
    'compilers-token': ['Token', 'The smallest piece with a meaning: a name, a number or a sign. AI models also use the word, but for pieces of text.'],
    'compilers-parser': ['Parser', 'The part that checks the grammar and builds the tree, called a syntax tree. A missing bracket is found here.', 'trees'],
    'compilers-interpreter': ['Interpreter', 'A program that runs your code directly, without making a separate machine code file first.'],
    'compilers-bytecode': [
      'Bytecode',
      'Instructions for an imaginary machine. A real program, the virtual machine, carries them out. Python makes bytecode too, and keeps it in .pyc files for imported code.',
    ],
    'compilers-jit': [
      'JIT',
      'Just in time: compiling during the run. It knows what really happens, such as which types are used, so it can choose quick code.',
    ],
  },
  questions: [
    [
      'What does a compiler do, step by step?',
      [
        'Cut the text into tokens.',
        'Parse the tokens into a syntax tree, and report grammar mistakes.',
        'Check meaning: do the names exist, do the types fit?',
        'Improve the code, such as doing fixed sums early or removing unused parts.',
        'Write machine code or bytecode. For C, a linker then joins it with libraries.',
      ],
    ],
    [
      'Is Python compiled or interpreted?',
      [
        'Both words fit a part of it. The usual Python, CPython, compiles your file to bytecode.',
        'Its virtual machine then interprets that bytecode.',
        'PyPy, another Python, adds a JIT and is often faster for long loops.',
        'So the label belongs to the implementation, not to the language.',
      ],
    ],
    [
      'Why can a Java service be slow just after a restart?',
      [
        'At first, the code is interpreted, and classes are still being loaded.',
        'After many calls, the JIT compiles the busy parts to machine code.',
        'Caches and connection pools are also empty.',
        'Fix: warm it up with test requests before sending real users, or compile ahead of time.',
      ],
    ],
  ],
};
