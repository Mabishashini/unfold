import { term } from '../../content/terms';
import { clamp, recap, tag, txt, type Scene } from '../../draw';
import { ALERT, bar, fade, J, node, range, wire } from '../../stories/kit';
import { arc, ball, during, move, shape } from '../../stories/shapes';
import type { Page } from '..';

const FOLDERS: [name: string, files: number, c: string][] = [
  ['Photos', 3, 'lav'],
  ['Trips', 2, 'sky'],
  ['Goa', 4, 'mint'],
];
const sheet = (x: number, y: number) => shape(`M${x - 9} ${y - 12}h12l6 6v18h-18z`, 'card', { line: '#8d76c4', w: 1.5 });
const mono = (x: number, y: number, t: string) => `<text x="${x}" y="${y}" xml:space="preserve" style="font:500 14px 'Geist Mono',monospace">${t}</text>`;
/** One call on the call stack. */
const frame = (y: number, i: number, sub: string, on = false, o = 1) =>
  node(180, y, `count(${FOLDERS[i][0]})`, { c: on ? 'hot' : FOLDERS[i][2], w: 250, h: 62, z: 18, sub, o });
const LEVEL = [272, 200, 128];
const tray = (c = '#8d76c4') => shape('M42 84V310H318V84', 'none', { line: c, w: 3 }) + txt(180, 340, 'Call stack', 16);

const SCENES: Scene[] = [
  [
    'Folders in folders',
    7.3,
    'How many files are in Photos, counting every folder inside it? We do not know how deep the folders go.',
    (s) =>
      J(
        FOLDERS.map(([name, files, c], i) => {
          const a = 0.2 + i * 1.8;
          const x = 24 + i * 24;
          const y = 50 + i * 92;
          return during(
            s,
            i === 0 ? -1 : a,
            99,
            J(
              shape(`M${x + 14} ${y - 16}h54l10 16h-70z`, c),
              bar(x, y - 4, 312 - i * 48, [290, 186, 82][i], c),
              `<text x="${x + 18}" y="${y + 36}" style="font-size:18px;font-weight:500">${name}</text>`,
              range(files).map((n) => s > a + 0.3 + n * 0.25 && sheet(x + 102 + n * 30, y + 32)),
            ),
          );
        }),
      ),
  ],
  [
    'Ask the same question',
    9.8,
    `Count the files here. Then ask the same function about the folder inside. A function that calls itself is ${term('recursion-def', 'recursive')}.`,
    (s) => {
      const rows = ['count(folder):', '  total = files here', '  for each folder inside:', '    total += count(that one)', '  return total'];
      const k = s < 0.5 ? 0 : s < 2.2 ? 1 : s < 3.8 ? 2 : s < 6 ? 3 : 0;
      return J(
        bar(14, 84, 332, 186, 'card'),
        bar(22, 98 + k * 32, 262, 28, 'hot', 0.55),
        rows.map((t, i) => mono(32, 117 + i * 32, t)),
        arc([290, 208], [290, 112], 70, { k: clamp((s - 4.8) / 1) }),
        fade(s, 4.4, 180, 56, 'It calls itself', 20, ALERT),
        fade(s, 7, 180, 312, 'Each call gets a smaller folder', 17),
      );
    },
  ],
  [
    'Calls pile up',
    9.8,
    `Photos must wait for Trips, and Trips must wait for Goa. The computer keeps each waiting call on the ${term('recursion-stack', 'call stack')}.`,
    (s) =>
      J(
        tray(),
        range(3).map((i) => {
          const a = 0.4 + i * 2.4;
          const [, y] = move(s, a, a + 0.9, [180, 46], [180, LEVEL[i]]);
          const top = i === 2 || s < a + 2.4;
          return s > a && frame(y, i, i === 2 ? '4 files here, no folders' : `${FOLDERS[i][1]} files here + ${top ? '?' : 'waiting'}`, top);
        }),
        fade(s, 7, 180, 62, 'Three calls open at once', 17),
      ),
    'stacks-queues',
  ],
  [
    'Answers come back',
    10.8,
    'Goa has no folders inside, so it can answer at once: 4. Each answer goes down to the call that waited for it.',
    (s) => {
      const out = [99, 4.9, 1.5];
      const note = [s > 6.4 ? '3 + 6 = 9' : '3 files here + waiting', s > 3 ? '2 + 4 = 6' : '2 files here + waiting', '4 files here, no folders'];
      const pass = (a: number, y: number, v: string) =>
        s > a && s < a + 1.3 && ball(...move(s, a, a + 1.1, [286, y], [286, y + 72]), v, { c: 'butter', r: 20, z: 19 });
      return J(
        tray(),
        range(3).map((i) => {
          const o = 1 - clamp((s - out[i] - 0.7) / 0.6);
          return o > 0 && frame(LEVEL[i], i, note[i], i === 2 || (i === 1 && s > 3) || (i === 0 && s > 6.4), o);
        }),
        pass(1.6, LEVEL[2], '4'),
        pass(5, LEVEL[1], '6'),
        s > 8 && tag(s, 8, 180, 160, '9 files', 30),
      );
    },
  ],
  [
    'It must stop somewhere',
    9.8,
    `The case that answers without another call is the ${term('recursion-base', 'base case')}. Without one, calls pile up until the memory for them runs out: stack overflow.`,
    (s) => {
      const n = Math.min(14, Math.floor((s - 0.3) / 0.38) + 1);
      const over = n >= 14;
      return J(
        shape('M62 60V322H298V60', 'none', { line: over ? 'alarm' : '#8d76c4', w: 3 }),
        range(Math.max(0, n)).map((i) =>
          node(180 + (over && s < 6.4 ? Math.sin(s * 40 + i) * 2 : 0), 310 - i * 19, 'count( )', {
            c: over ? 'alarm' : i % 2 ? 'sky' : 'lav',
            w: 210,
            h: 17,
            z: 13,
          }),
        ),
        fade(s, 5.6, 180, 38, 'Stack overflow', 24, ALERT),
        fade(s, 7, 180, 346, 'Python stops near 1,000 calls by default', 15),
      );
    },
  ],
  [
    'The same work again',
    10.6,
    'Each Fibonacci number is the sum of the two before it. So fib(4) works out fib(2) twice, and fib(40) makes over 300 million calls.',
    (s) => {
      const T: [n: number, x: number, y: number, parent: number][] = [
        [4, 190, 50, -1],
        [3, 110, 130, 0],
        [2, 280, 130, 0],
        [2, 66, 210, 1],
        [1, 156, 210, 1],
        [1, 244, 210, 2],
        [0, 318, 210, 2],
        [1, 34, 290, 3],
        [0, 100, 290, 3],
      ];
      // The order in which the calls really happen.
      const order = [0, 1, 3, 7, 8, 4, 2, 5, 6];
      const on = (i: number) => s > 0.3 + order.indexOf(i) * 0.65;
      return J(
        T.map(([, x, y, p], i) => p >= 0 && on(i) && wire([T[p][1], T[p][2]], [x, y])),
        T.map(([n, x, y], i) => on(i) && ball(x, y, `fib(${n})`, { r: 26, z: 15, c: n === 2 && s > 6.4 ? 'hot' : n < 2 ? 'mint' : 'lav' })),
        fade(s, 6.6, 246, 290, 'fib(2), twice', 18, ALERT),
        fade(s, 7.8, 246, 318, 'So save its answer', 16),
      );
    },
    'dynamic-programming',
  ],
  [
    'Recap',
    9,
    'In an interview, say the base case first. Then trust the smaller call to be right, and only combine its answer.',
    recap([
      ['Use it for', 'trees, folders, nesting'],
      ['Base case', 'answers without a call'],
      ['Each call', 'gets a smaller problem'],
      ['Time', 'calls × work in each'],
      ['Memory', 'O(longest chain of calls)'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Recursion',
    summary: 'A function that calls itself',
    scenes: SCENES,
    more: [
      ['#backtracking', 'Backtracking'],
      ['#trees', 'Binary search trees'],
    ],
  },
  words: {
    'recursion-def': ['Recursive', 'A function is recursive when it calls itself, each time with a smaller problem.'],
    'recursion-stack': [
      'Call stack',
      'Memory where a program keeps every function that has started but not finished. The newest call is on top.',
      'stacks-queues',
    ],
    'recursion-base': ['Base case', 'The smallest problem, which can be answered directly. It is what ends the recursion.'],
  },
  questions: [
    [
      'What is the memory cost of a recursive walk over a binary tree?',
      [
        'O(h), where h is the height of the tree, because only one path is open at a time.',
        'For a balanced tree that is O(log n).',
        'For a tree that is one long chain it is O(n).',
      ],
    ],
    [
      'Can every recursive function be written with a loop?',
      [
        'Yes. Keep your own stack of the work that is waiting.',
        'This avoids a stack overflow when the data is very deep.',
        'Recursion is often shorter and clearer for trees. A loop is safer for long chains.',
      ],
    ],
    [
      'Your recursion never ends, even though it has a base case. Why?',
      [
        'The problem may not get smaller on every call.',
        'Or it may jump past the base case, such as from 1 to -1 when you only check for 0.',
        'In a graph with a loop, you can come back to the same node. Keep a set of visited nodes.',
      ],
    ],
  ],
};
