import { term } from '../../content/terms';
import { clamp, ease, recap, tag, txt, type Point, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, J, node, range, wire } from '../../stories/kit';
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
    'Waiting for a warmer day',
    12.8,
    `How many days until a warmer one? Days wait on a stack. A warmer day pops every colder one and answers it: a ${term('stacks-queues-mono', 'monotonic stack')}.`,
    (s) => {
      const days: [name: string, heat: number, push: number, pop: number, wait: number][] = [
        ['Mon', 31, 0.4, 9, 4],
        ['Tue', 29, 1.6, 5.2, 2],
        ['Wed', 27, 2.8, 4.2, 1],
        ['Thu', 30, 6.2, 8, 1],
        ['Fri', 33, 10, 99, 0],
      ];
      const arrive = [0.2, 1.4, 2.6, 3.8, 7.4];
      const x = (i: number) => 32 + i * 46;
      const level = [0, 1, 2, 1, 0];
      const now = arrive.filter((a) => s > a).length - 1;
      return J(
        days.map(([name, heat, , pop, wait], i) => {
          const h = (heat - 22) * 17;
          const answered = s > pop + 0.4;
          return J(
            i <= now &&
              bar(
                x(i) - 19,
                262 - h * ease(clamp((s - arrive[i]) / 0.5)),
                38,
                h * ease(clamp((s - arrive[i]) / 0.5)),
                i === now ? 'hot' : answered ? 'mint' : 'butter',
              ),
            i <= now && s > arrive[i] + 0.5 && txt(x(i), 254 - h, `${heat}°`, 15),
            txt(x(i), 282, name, 14),
            answered && txt(x(i), 314, `${wait}`, 22, ALERT),
          );
        }),
        txt(124, 340, 'days to wait', 15),
        tray(264, 78, 84, 184),
        days.map(([name, , push, pop], i) => {
          const y = 232 - level[i] * 54;
          if (s < push || s > pop + 0.5) return '';
          const [u, w] = s < pop ? move(s, push, push + 0.7, [306, 44], [306, y]) : move(s, pop, pop + 0.5, [306, y], [306, 44]);
          return node(u, w, name, { c: i === now ? 'hot' : 'butter', w: 68, h: 46, z: 17, o: s < pop ? 1 : 1 - clamp((s - pop - 0.2) / 0.3) });
        }),
        txt(306, 288, 'Stack', 15),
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
    'A queue that never shifts',
    11.5,
    `Taking from the front of an array shifts all the rest. A ${term('stacks-queues-ring', 'ring buffer')} moves two markers instead, and uses empty places again.`,
    (s) => {
      const R = 96;
      const spin = (i: number) => (i / 8) * 2 * Math.PI - Math.PI / 2;
      const spotAt = (i: number, r = R): Point => [180 + r * Math.cos(spin(i)), 180 + r * Math.sin(spin(i))];
      // Each job: its place, when it joins and when it leaves.
      const jobs: [place: number, add: number, take: number][] = [
        [3, -1, 0.5],
        [4, -1, 3.7],
        [5, -1, 99],
        [6, -1, 99],
        [7, 2.1, 99],
        [8, 5.3, 99],
        [9, 6.9, 99],
      ];
      const front = 3 + ease(clamp((s - 0.7) / 0.7)) + ease(clamp((s - 3.9) / 0.7));
      const back = 7 + ease(clamp((s - 2.3) / 0.7)) + ease(clamp((s - 5.5) / 0.7)) + ease(clamp((s - 7.1) / 0.7));
      const hand = (i: number, label: string, c: string) => {
        const a = spin(i);
        const [x, y] = spotAt(i, 126);
        // A little further out at the corners, where the word is wider than it is high.
        const away = 155 + 16 * Math.abs(Math.sin(2 * a));
        return J(
          `<path d="M0 0l11 7v-14z" transform="translate(${x} ${y}) rotate(${(a * 180) / Math.PI})" fill="${c}"/>`,
          txt(180 + away * Math.cos(a), 185 + (away - 5) * Math.sin(a), label, 15, c === '#d9578f' ? ALERT : ''),
        );
      };
      const says: [number, string, string][] = [
        [0.4, 'Take 1', 'front moves on'],
        [2, 'Add 5', 'back moves on'],
        [3.6, 'Take 2', 'front moves on'],
        [5.2, 'Add 6', 'round to the start'],
        [6.8, 'Add 7', 'in an empty place'],
      ];
      const now = says.filter(([a]) => s > a).at(-1);
      return J(
        range(8).map((i) => ball(...spotAt(i), '', { c: 'card', r: 29 })),
        jobs.map(([place, add, take], i) => {
          if (s < add || s > take + 0.6) return '';
          const home = spotAt(place);
          const [x, y] = s > take ? move(s, take, take + 0.6, home, spotAt(place, 52)) : add > 0 ? move(s, add, add + 0.6, spotAt(place, 52), home) : home;
          return ball(x, y, i + 1, { c: 'butter', r: 25, z: 20, o: s > take ? 1 - clamp((s - take - 0.2) / 0.4) : 1 });
        }),
        hand(front, 'front', '#d9578f'),
        hand(back, 'back', '#8d76c4'),
        !!now && s < 9 && txt(180, 176, now[1], 20),
        !!now && s < 9 && txt(180, 198, now[2], 13),
        fade(s, 9, 180, 176, 'No job shifted', 16, ALERT),
        fade(s, 9, 180, 200, 'O(1) each', 16),
      );
    },
    'arrays-lists',
  ],
  [
    'A queue from two stacks',
    11.8,
    'A common interview task: build a queue from two stacks. When the “out” stack is empty, move everything across. That turns the order around.',
    (s) => {
      const y = (level: number) => 262 - level * 56;
      const block = (label: number, stops: number[], points: Point[]) => {
        const [u, w] = follow(s, stops, points);
        return s > stops[0] && node(u, w, `${label}`, { c: ['mint', 'butter', 'peach'][label - 1], w: 92, h: 48, z: 22 });
      };
      const over = (label: number, push: number, go: number, take = 0): [number, number[], Point[]] => [
        label,
        [push, push + 0.7, go, go + 0.3, go + 0.8, go + 1.1, ...(take ? [take, take + 0.8] : [])],
        [
          [90, 46],
          [90, y(label - 1)],
          [90, y(label - 1)],
          [90, 70],
          [270, 70],
          [270, y(3 - label)],
          ...((take
            ? [
                [270, y(3 - label)],
                [270, 46],
              ]
            : []) as Point[]),
        ],
      ];
      return J(
        tray(36, 108, 108, 186),
        tray(216, 108, 108, 186),
        txt(90, 320, 'In', 17),
        txt(270, 320, 'Out', 17),
        block(...over(3, 2.2, 3.6)),
        block(...over(2, 1.3, 4.9)),
        block(...over(1, 0.4, 6.2, 8)),
        s > 9 && tag(s, 9, 112, 46, '1 leaves first', 18),
      );
    },
  ],
  [
    'When work comes too fast',
    12.3,
    'Say 3 jobs arrive each second, but only 2 get done. After a minute, 60 are waiting. So set a limit, and turn extra jobs away.',
    (s) => {
      const sec = Math.floor(clamp((s - 0.4) / 6) * 60);
      const limit = s > 8;
      return J(
        txt(66, 36, '3 in', 20),
        txt(294, 36, '2 done', 20),
        s < 6.4 && range(3).map((i) => dot(20 + ((s * 90 + i * 32) % 96), 56, 7, '#d9578f')),
        s < 6.4 && range(2).map((i) => dot(250 + ((s * 90 + i * 48) % 96), 56, 7, '#4a9b7f')),
        txt(180, 46, `${sec} s`, 26),
        bar(28, 78, 304, 196, 'card', 0.6),
        range(60).map((i) => {
          const c = i < 20 ? 'mint' : i < 40 ? 'butter' : 'hot';
          const o = limit && i >= 20 ? 1 - clamp((s - 8 - (i - 20) * 0.02) / 0.5) : 1;
          return i < sec && o > 0 && bar(40 + (i % 10) * 28.5, 90 + Math.floor(i / 10) * 29, 24, 24, c, o);
        }),
        during(s, 7.4, 99, `<path d="M28 146H332" stroke="#d9578f" stroke-width="3" stroke-dasharray="7 6"/>`),
        during(s, 8.8, 99, txt(180, 186, 'Limit: 20 waiting', 18, ALERT) + txt(180, 214, 'the rest hear “try later”', 16)),
        !limit && txt(180, 312, `${sec}`, 32),
        !limit && txt(180, 338, 'waiting, and growing', 16),
        limit && txt(180, 316, 'Short waits for those inside', 17),
      );
    },
    'queue',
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
      ['Think stack', 'undo, brackets, nesting'],
      ['Think queue', 'fair order, fewest steps'],
      ['Next larger', 'monotonic stack, O(n)'],
      ['Fast queue', 'a ring: nothing shifts'],
      ['Two stacks', 'together make a queue'],
      ['Queue grows', 'set a limit, say no early'],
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
    'stacks-queues-mono': [
      'Monotonic stack',
      'A stack kept in order, here from warm to cold. Each day goes in once and comes out at most once, so the total work is O(n).',
    ],
    'stacks-queues-ring': [
      'Ring buffer',
      'An array used as a circle: after the last place comes the first. Java’s ArrayDeque works like this. When it is full, it must grow or refuse.',
    ],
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
      'Why is a monotonic stack O(n), when it has a loop inside a loop?',
      [
        'Count the work per item, not per loop.',
        'Each item is pushed once and popped at most once, so there are at most 2n stack moves in total.',
        'One step may pop many items, but then those items are gone for good.',
      ],
    ],
    [
      'How would you build a stack that also gives its smallest value in O(1)?',
      [
        'Next to each value, store the smallest value from there down.',
        'On a push, that is the smaller of the new value and the old smallest.',
        'A pop removes both, so the earlier smallest is back at once.',
        'The price is O(n) extra memory.',
      ],
    ],
  ],
};
