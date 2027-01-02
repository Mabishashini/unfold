import { term } from '../../content/terms';
import { clamp, recap, tag, txt, type Point, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, J, left, node, range, wire } from '../../stories/kit';
import { axes, during, follow, move, plot, shape } from '../../stories/shapes';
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
    `You write a line of code. A processor cannot read it: to the computer, these are only letters. Step one: cut it into words and signs, called ${term('compilers-token', 'tokens')}.`,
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
    'Does it make sense?',
    12,
    `You cannot subtract 5 from a name. Java checks the ${term('compilers-type', 'types')} in every line before anything runs. Python finds out only when it reaches that line.`,
    (s) => {
      const code = ['read order', 'save order', 'send email', 'name - 5', 'say thanks'];
      const y = (i: number) => 92 + i * 42;
      const j = clamp((s - 0.5) / 2.6) * 3;
      const p = clamp((s - 4.8) / 3) * 3;
      const col = (x: number, title: string, at: number, done: (i: number) => string) =>
        J(
          bar(x - 80, 50, 160, 232, 'card', 0.7),
          txt(x, 36, title, 18),
          code.map((t, i) => node(x, y(i), t, { c: done(i), w: 138, h: 34, z: 16 })),
          at >= 0 && `<rect x="${x - 74}" y="${y(0) - 20 + at * 42}" width="148" height="40" rx="18" fill="none" stroke="#a83a74" stroke-width="2.5"/>`,
        );
      return J(
        col(94, 'Java: checking', s > 0.5 ? j : -1, (i) => (i === 3 && s > 3.1 ? 'alarm' : j > i + 0.5 && i < 3 ? 'butter' : 'card')),
        col(266, 'Python: running', s > 4.8 ? p : -1, (i) => (i === 3 && s > 7.8 ? 'alarm' : p > i + 0.5 && i < 3 ? 'mint' : 'card')),
        s > 3.3 && during(s, 3.3, 99, J(txt(94, 310, 'stopped before', 15, ALERT), txt(94, 331, 'the run', 15, ALERT))),
        s > 8 && during(s, 8, 99, J(txt(266, 310, 'stopped halfway, the', 15, ALERT), txt(266, 331, 'email is already sent', 15, ALERT))),
      );
    },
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
    `Two ways to run a program. A compiler translates everything first, then it runs fast. An ${term('compilers-interpreter', 'interpreter')} starts at once, but works out the same line again on every loop.`,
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
    'Bytecode, step by step',
    12,
    `Java’s and Python’s bytecode work on a small ${term('compilers-stack', 'stack')} of values. Price is 50. Put 50, put 10, add them: 60 is left, and goes into total.`,
    (s) => {
      const steps = ['push price', 'push 10', 'add', 'store total'];
      const at = [0.5, 2.7, 4.9, 7.6];
      const now = at.filter((a) => s >= a).length - 1;
      const X = 266;
      const val = (x: number, y: number, t: string, c = 'butter', o = 1) => node(x, y, t, { c, w: 92, h: 44, z: 20, o });
      const a = move(s, 0.7, 1.7, [X, 40], [X, 206]);
      const b = move(s, 2.9, 3.9, [X, 40], [X, 156]);
      const join = grow(s, 5.1, 6.1);
      const out = move(s, 7.8, 9, [X, 206], [X, 306]);
      return J(
        steps.map((t, i) => node(92, 66 + i * 62, t, { c: i === now ? 'hot' : i < now ? 'lav' : 'card', w: 150, h: 46, z: 17 })),
        shape(`M${X - 56} 96V234H${X + 56}V96`, 'none', { line: 'line', w: 3 }),
        fade(s, 0.2, X, 258, 'stack', 16),
        bar(X - 56, 280, 112, 52, 'card'),
        txt(X, 352, 'total', 16),
        s > 0.7 && join < 1 && val(a[0], a[1], '50'),
        s > 2.9 && join < 1 && val(b[0], b[1] + 50 * join, '10', 'butter', 1 - join),
        join >= 1 && val(out[0], out[1], '60', 'mint'),
        fade(s, 5, 92, 322, s < 7.6 ? 'takes two, puts one' : '', 15),
      );
    },
    'stacks-queues',
  ],
  [
    'When is translating worth it?',
    11,
    'Say one call takes 10 ms interpreted, but 1 ms as machine code. Translating it costs 90 ms. After 10 calls you are even. Later, machine code wins.',
    (s) => {
      const k = clamp((s - 0.5) / 5.5);
      const [x, y, w, h] = [48, 284, 290, 224];
      const even: Point = [x + w / 2, y - h / 2];
      return J(
        axes(x, y, w, h, '', 'total time'),
        plot(x, y, w, h, (t) => t, k, '#8d76c4'),
        plot(x, y, w, h, (t) => (90 + t * 20) / 200, k),
        [0, 5, 10, 15, 20].map((n) => txt(x + (n / 20) * w, 306, `${n}`, 15)),
        txt(x + w / 2, 332, 'number of calls', 15),
        k > 0.5 &&
          during(
            s,
            3.3,
            99,
            J(
              shape(`M${even[0]} ${even[1]}V${y}`, 'none', { line: '#a83a74', w: 2, more: 'stroke-dasharray="6 6"' }),
              `<circle cx="${even[0]}" cy="${even[1]}" r="9" fill="var(--card)" stroke="#a83a74" stroke-width="3"/>`,
              txt(even[0] - 48, even[1] - 24, 'even: 100 ms', 15, ALERT),
            ),
          ),
        fade(s, 5, 246, 82, 'interpret', 16),
        fade(s, 5, 272, 190, 'translate first', 16, ALERT),
      );
    },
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
    'A fast guess can fail',
    12,
    `The JIT saw only numbers, so it wrote quick code for them, behind a check. Then text arrives. The check fails, and the slow code ${term('compilers-deopt', 'takes over')}.`,
    (s) => {
      const items: [string, number, boolean][] = [
        ['7', 0.4, true],
        ['12', 2, true],
        ['3', 3.6, true],
        ['“ten”', 5.6, false],
      ];
      const lit = items.find(([, a]) => s > a + 0.9 && s < a + 1.9);
      const bad = s > 6.5;
      return J(
        wire([180, 110], [180, 140]),
        shape('M180 196V218H92V240', 'none', { line: lit?.[2] ? '#d9578f' : 'line', w: 2.5 }),
        shape('M180 196V218H268V240', 'none', { line: bad ? '#d9578f' : 'line', w: 2.5 }),
        node(180, 168, 'is it a number?', { c: bad ? 'alarm' : lit ? 'hot' : 'butter', w: 150, h: 56, z: 17 }),
        node(92, 274, 'quick code', { c: 'mint', w: 148, h: 68, z: 17, sub: 'numbers only' }),
        node(268, 274, 'slow code', { c: bad ? 'hot' : 'lav', w: 148, h: 68, z: 17, sub: 'handles anything' }),
        txt(110, 212, 'yes', 15),
        txt(250, 212, 'no', 15),
        items.map(([t, a, ok]) => {
          const p = follow(
            s,
            [a, a + 0.9, a + 1.1, a + 1.5],
            [
              [40, 62],
              [180, 62],
              [180, 62],
              [180, 104],
            ],
          );
          return s > a && s < a + 1.5 && node(p[0], p[1], t, { c: ok ? 'card' : 'hot', w: t.length * 9 + 30, h: 40, z: 18 });
        }),
        fade(s, 7.6, 180, 340, 'right answer, only slower', 17),
      );
    },
  ],
  [
    'Recap',
    8,
    'In an interview, avoid “Python is interpreted, Java is compiled”. Both make bytecode. What differs is what happens next.',
    recap([
      ['The order', 'tokens, tree, types, code'],
      ['Type errors', 'before, or during the run'],
      ['Ahead of time', 'quick start, one machine'],
      ['Bytecode', 'one file, many machines'],
      ['JIT', 'compile only busy parts'],
      ['Its price', 'slow start, more memory'],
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
    'compilers-type': [
      'Type',
      'What kind of value it is: a number, text, a list. Python has optional type hints, and tools such as mypy check them before you run the code.',
    ],
    'compilers-stack': [
      'Stack',
      'The value you put on last comes off first. Other virtual machines, such as Lua’s, use numbered slots instead.',
      'stacks-queues',
    ],
    'compilers-deopt': [
      'Deoptimisation',
      'Leaving quick code when its guess was wrong, and going back to the interpreter. The function can be compiled again later with a better guess.',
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
    [
      'JIT or ahead of time: which one would you choose for a small cloud function?',
      [
        'Ahead of time, as in Go or Rust: it starts at full speed, and a function may live only for seconds.',
        'A JIT needs time to warm up, and memory for its compiler and its code.',
        'For a server that runs for weeks, a JIT can use what it learned from real traffic.',
        'Java can do both: GraalVM can build a native program ahead of time.',
        'Measure start time and steady speed separately.',
      ],
    ],
  ],
};
