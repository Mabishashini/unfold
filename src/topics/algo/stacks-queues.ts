import { term } from '../../content/terms';
import { clamp, recap, tag, txt, type Point, type Scene } from '../../draw';
import { ALERT, bar, fade, J, node, range, wire } from '../../stories/kit';
import { ball, cell, cells, during, follow, mark, move, shape, spotX } from '../../stories/shapes';
import type { Page } from '..';

const ACTIONS = ['write “Hello”', 'make it big', 'colour it pink'];
const slot = (i: number): Point => [268, 262 - i * 56];
/** The open box that holds a stack. */
const tray = (x: number, y: number, w: number, h: number) => shape(`M${x} ${y}V${y + h}H${x + w}V${y}`, 'none', { line: '#8d76c4', w: 3 });
const paper = (done: number) =>
  J(
    bar(18, 92, 150, 200, 'card'),
    done > 0 && txt(93, 190, 'Hello', done > 1 ? 42 : 22, done > 2 ? 'fill:#d9578f' : ''),
    `<path d="M38 240H148M38 262H118" stroke="var(--line)" stroke-width="2" opacity=".4"/>`,
    txt(93, 76, 'The document', 15),
  );

const SPOTS: Record<string, Point> = { A: [180, 38], B: [100, 108], C: [260, 108], D: [52, 184], E: [148, 184], F: [260, 184] };
const EDGES = ['AB', 'AC', 'BD', 'BE', 'CF'];
type Turn = [taken: string, waiting: string];
/** Explores the graph. Each turn takes one node and shows who waits after it. */
const explore = (s: number, turns: Turn[], stack: boolean) => {
  const k = Math.min(turns.length - 1, Math.floor((s - 0.5) / 1.6));
  const order = turns.map(([t]) => t);
  const waiting = k < 0 ? 'A' : turns[k][1];
  return J(
    EDGES.map((e) => wire(SPOTS[e[0]], SPOTS[e[1]])),
    Object.entries(SPOTS).map(([id, [x, y]]) => {
      const n = order.indexOf(id);
      return J(
        ball(x, y, id, { r: 23, z: 18, c: n === k ? 'hot' : n < k ? 'mint' : waiting.includes(id) ? 'butter' : 'card' }),
        n <= k && txt(x + 34, y - 10, `${n + 1}`, 16, ALERT),
      );
    }),
    txt(180, 244, stack ? 'Stack' : 'Queue', 16),
    bar(90, 254, 180, 52, 'lav', 0.5),
    [...waiting].map((id, i) => cell(124 + i * 56, 280, id, { c: 'butter', w: 46, h: 40 })),
    !waiting && txt(180, 286, 'empty', 15),
    waiting && mark(124 + (stack ? waiting.length - 1 : 0) * 56, 311, 'next out'),
  );
};

const SCENES: Scene[] = [
  [
    'Every change, on top',
    8.3,
    `How does undo know what to take back? The editor puts each change on a ${term('stacks-queues-stack', 'stack')}. The newest is always on top.`,
    (s) =>
      J(
        paper(range(3).filter((i) => s > 1.3 + i * 2.2).length),
        tray(192, 100, 152, 198),
        ACTIONS.map(
          (t, i) =>
            s > 0.4 + i * 2.2 && node(...move(s, 0.4 + i * 2.2, 1.4 + i * 2.2, [268, 40], slot(i)), t, { c: ['mint', 'sky', 'hot'][i], w: 138, h: 48, z: 15 }),
        ),
        txt(268, 326, 'Stack of changes', 15),
      ),
  ],
  [
    'Undo takes the top',
    9.5,
    `Press undo. The top change comes off first, and is reversed. Last in, first out. Adding is a push and removing is a pop: both O(1).`,
    (s) =>
      J(
        paper(3 - range(2).filter((i) => s > 1.6 + i * 3).length),
        tray(192, 100, 152, 198),
        ACTIONS.map((t, i) => {
          const a = 0.6 + (2 - i) * 3;
          const [x, y] = i === 0 ? slot(0) : move(s, a, a + 1, slot(i), [268, 40]);
          const o = i === 0 ? 1 : 1 - clamp((s - a - 1.1) / 0.5);
          return o > 0 && node(x, y, t, { c: ['mint', 'sky', 'hot'][i], w: 138, h: 48, z: 15, o });
        }),
        during(s, 0.4, 2.6, txt(93, 326, 'undo', 20, ALERT)),
        during(s, 3.4, 5.6, txt(93, 326, 'undo again', 20, ALERT)),
        txt(268, 326, 'Stack of changes', 15),
        s > 6.6 && tag(s, 6.6, 104, 34, 'Last in, first out', 16),
      ),
  ],
  [
    'Matching brackets',
    12,
    'Are these brackets closed in the right order? Push each opening one. A closing one must match the top.',
    (s) => {
      const k = Math.min(6, Math.floor((s - 0.4) / 1.4));
      // What the stack holds after each step.
      const held = ['{', '{[', '{', '{(', '{', '', ''];
      const now = k < 0 ? '' : held[k];
      return J(
        cells(64, [...'{[]()}'], (i) => ({ w: 46, h: 50, z: 24, c: i === k ? 'hot' : i < k ? 'mint' : 'card' }), 52),
        k >= 0 && k < 6 && mark(spotX(k, 6, 52), 94, [2, 4, 5].includes(k) ? 'pop' : 'push'),
        tray(130, 156, 100, 138),
        [...now].map((c, i) => node(180, 262 - i * 56, c, { c: 'butter', w: 80, h: 48, z: 24 })),
        k < 6 && txt(180, 322, 'Stack', 15),
        s > 9 && tag(s, 9, 180, 328, 'Empty at the end: correct', 18),
      );
    },
  ],
  [
    'A fair line',
    9.3,
    `Print jobs need the opposite order. The first to arrive is printed first. New ones join at the back. That is a ${term('stacks-queues-queue', 'queue')}.`,
    (s) => {
      const at = (p: number): Point => [150 + p * 80, 224];
      const JOBS: [name: string, c: string, stops: number[], points: Point[]][] = [
        ['Bill', 'hot', [0.5, 1.4], [at(0), [72, 140]]],
        ['Map', 'mint', [1.3, 2, 4.6, 5.5], [at(1), at(0), at(0), [72, 140]]],
        ['Letter', 'butter', [1.3, 2, 5.4, 6.1], [at(2), at(1), at(1), at(0)]],
        ['Photo', 'peach', [2.6, 3.5, 5.4, 6.1], [[310, 326], at(2), at(2), at(1)]],
      ];
      return J(
        bar(36, 24, 72, 40, 'card'),
        bar(20, 58, 104, 66, 'sky'),
        `<path d="M36 108H108" stroke="#8d76c4" stroke-width="4" stroke-linecap="round"/>`,
        txt(72, 90, 'Printer', 15),
        `<path d="M104 262H350M104 186H350" stroke="var(--line)" stroke-width="2"/>`,
        txt(150, 288, 'front', 15),
        fade(s, 4, 310, 288, 'back', 15),
        JOBS.map(([name, c, stops, points], i) => {
          const o = i < 2 ? 1 - clamp((s - stops.at(-1)! - 0.4) / 0.5) : i === 3 ? clamp((s - 2.5) / 0.3) : 1;
          return o > 0 && node(...follow(s, stops, points), name, { c, w: 70, h: 52, z: 15, o });
        }),
        s > 6.6 && tag(s, 6.6, 240, 104, 'First in, first out', 17),
      );
    },
  ],
  [
    'Explore level by level',
    11,
    `${term('stacks-queues-bfs', 'BFS')} explores a graph, points joined by lines. Take the front one from the queue, then add its neighbours at the back. Near points come before far ones.`,
    (s) =>
      explore(
        s,
        [
          ['A', 'BC'],
          ['B', 'CDE'],
          ['C', 'DEF'],
          ['D', 'EF'],
          ['E', 'F'],
          ['F', ''],
        ],
        false,
      ),
    'graphs',
  ],
  [
    'Swap in a stack',
    11,
    'Same graph, same steps, but with a stack. Now the newest point goes first, so it runs deep before it goes wide. That is depth-first search (DFS).',
    (s) =>
      explore(
        s,
        [
          ['A', 'CB'],
          ['B', 'CED'],
          ['D', 'CE'],
          ['E', 'C'],
          ['C', 'F'],
          ['F', ''],
        ],
        true,
      ),
    'recursion',
  ],
  [
    'Recap',
    9,
    'In Python, a list is a fine stack. For a queue use deque: removing from the front of a list moves every other item.',
    recap([
      ['Stack', 'last in, first out'],
      ['Queue', 'first in, first out'],
      ['Think stack', 'undo, brackets, nesting'],
      ['Think queue', 'fair order, fewest steps'],
      ['Add or remove', 'O(1) for both'],
      ['Memory', 'O(n) for n waiting'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Stacks and queues',
    summary: 'Last in first out, or first in first out',
    scenes: SCENES,
    more: [
      ['#graphs', 'BFS and DFS'],
      ['#queue', 'Message queues'],
    ],
  },
  words: {
    'stacks-queues-stack': ['Stack', 'A collection where you add and remove only at the top. Last in, first out, or LIFO.'],
    'stacks-queues-queue': ['Queue', 'A collection where you add at the back and remove at the front. First in, first out, or FIFO.'],
    'stacks-queues-bfs': ['BFS', 'Breadth-first search. It visits everything one step away, then two steps away, and so on.', 'graphs'],
  },
  questions: [
    [
      'How do you build a queue from two stacks?',
      [
        'Push new items on the “in” stack.',
        'To remove, pop from the “out” stack. If it is empty, first move everything from “in” to “out”, which reverses the order.',
        'Each item is moved at most once, so the cost is O(1) on average for each operation.',
      ],
    ],
    [
      'Your bracket check passes “([)]”. What is wrong?',
      [
        'Counting is not enough: every bracket here has a partner, but the order is wrong.',
        'When “)” arrives, the top of the stack is “[”, so the answer is no.',
        'Also check two edge cases: a closing bracket with an empty stack, and brackets left at the end.',
      ],
    ],
    [
      'For each day, find how many days until a warmer one.',
      [
        'Keep a stack of days that still wait for a warmer day.',
        'When a warmer day comes, pop every colder day and write its answer.',
        'Each day is pushed once and popped at most once, so it is O(n).',
        'This is called a monotonic stack. Look for it when you hear “next larger” or “next smaller”.',
      ],
    ],
  ],
};
