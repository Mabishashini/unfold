import { term } from '../../content/terms';
import { clamp, recap, tag, txt, type Point, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, J, left, node, range } from '../../stories/kit';
import { arc, cell, cells, during, follow, move, spotX } from '../../stories/shapes';
import type { Page } from '..';

const LIST = [7, 3, 9, 4, 8, 5];
const x = (i: number) => spotX(i, 6, 55);
/** Linked list items: value, address, address of the next one, and where we draw it. */
const ITEMS: [value: number, at: string, next: string, x: number, y: number][] = [
  [7, '1000', '2080', 82, 66],
  [3, '2080', '1440', 274, 118],
  [9, '1440', '3020', 82, 206],
  [4, '3020', 'none', 274, 276],
];
const LINKS: [Point, Point, number][] = [
  [[140, 62], [272, 82], -26],
  [[216, 126], [96, 170], 18],
  [[140, 212], [262, 240], -22],
];

const SCENES: Scene[] = [
  [
    'Side by side',
    10.8,
    `An ${term('arrays-lists-array', 'array')} keeps items side by side in memory. Each number here takes 4 bytes. Counting from 0, item 4 is one small sum away.`,
    (s) => {
      const k = clamp((s - 5) / 1);
      return J(
        LIST.map((v, i) => {
          const a = 0.3 + i * 0.5;
          const [u, w] = move(s, a, a + 0.5, [x(i), 110], [x(i), 170]);
          return (
            s > a &&
            J(
              cell(u, w, v, { w: 51, h: 51, z: 21, c: i === 4 && k >= 1 ? 'hot' : 'sky', o: clamp((s - a) / 0.3) }),
              fade(s, a + 0.4, x(i), 216, `${1000 + i * 4}`, 14),
            )
          );
        }),
        fade(s, 3.6, 180, 240, 'address in memory', 14, 'fill:var(--dim)'),
        arc([x(0), 138], [x(4), 138], -110, { k }),
        fade(s, 6, 180, 64, 'straight to item 4', 16, ALERT),
        fade(s, 6.6, 180, 292, '1000 + 4 × 4 = 1016', 24),
        fade(s, 8, 180, 322, 'start + position × size', 15),
      );
    },
  ],
  [
    'No gaps allowed',
    10.3,
    'Now put 2 at the front. There is no gap there, so every item must move one place. With a million items, that is a million moves.',
    (s) => {
      const at = (i: number) => spotX(i, 7, 48);
      const moved = Math.max(0, Math.min(6, Math.floor((s - 0.2) / 0.9)));
      return J(
        range(7).map((i) => cell(at(i), 190, '', { w: 44, h: 50, o: 0.45 })),
        LIST.map((v, i) => {
          const a = 0.5 + (5 - i) * 0.9;
          const [u, w] = move(s, a, a + 0.6, [at(i), 190], [at(i + 1), 190]);
          return cell(u, w - Math.sin(Math.PI * clamp((s - a) / 0.6)) * 22, v, { w: 44, h: 50, z: 20, c: s > a && s < a + 0.6 ? 'hot' : 'sky' });
        }),
        cell(...move(s, 6.2, 7, [at(0), 80], [at(0), 190]), 2, { w: 44, h: 50, z: 20, c: 'butter' }),
        txt(180, 276, `${moved}`, 34),
        txt(180, 304, 'items moved', 16),
        fade(s, 7.4, 180, 340, 'O(n)', 22, ALERT),
      );
    },
    'big-o',
  ],
  [
    'Joined by links',
    9,
    `A ${term('arrays-lists-list', 'linked list')} lets items sit anywhere. Each one also stores the address of the next. That stored address is called a ${term('arrays-lists-pointer', 'pointer')}.`,
    (s) =>
      J(
        ITEMS.map(([v, at, next, u, w], i) => {
          const a = 0.2 + i * 2;
          return (
            (i === 0 || s > a) &&
            J(
              node(u, w, `${v}`, { c: i === 0 ? 'mint' : 'lav', w: 112, h: 62, z: 21, sub: `next: ${next}` }),
              txt(u, w + 52, `at ${at}`, 14, 'fill:var(--dim)'),
            )
          );
        }),
        LINKS.map(([p, q, bend], i) => arc(p, q, bend, { k: clamp((s - 0.5 - i * 2) / 1.2) })),
      ),
  ],
  [
    'Insert by changing links',
    9.7,
    'To add 6 after 7, no item moves. Link 6 to 3, then link 7 to 6. Two changes, at any list size: O(1).',
    (s) => {
      const cut = clamp((s - 4.6) / 0.5);
      const [u, w] = move(s, 0.4, 1.4, [180, 330], [180, 234]);
      return J(
        cut < 1 && `<g opacity="${1 - cut}">${arc([112, 110], [248, 110], 0, { color: '#8d76c4' })}</g>`,
        node(66, 110, '7', { c: 'mint', w: 84, h: 62, z: 22 }),
        node(294, 110, '3', { c: 'lav', w: 84, h: 62, z: 22 }),
        node(u, w, '6', { c: 'butter', w: 84, h: 62, z: 22 }),
        arc([226, 228], [292, 146], 24, { k: clamp((s - 2) / 1) }),
        arc([68, 146], [134, 228], 24, { k: clamp((s - 4.6) / 1) }),
        fade(s, 2.4, 290, 214, '1', 20, ALERT),
        fade(s, 5, 70, 214, '2', 20, ALERT),
        s > 7 && tag(s, 7, 180, 318, '2 links changed', 20),
      );
    },
  ],
  [
    'The price of links',
    10,
    'A list has no sum to jump with. To reach item 4, start at the first item and follow every link: O(n).',
    (s) => {
      const Y = 262;
      const at = (i: number) => spotX(i, 5, 62);
      const k = Math.max(0, Math.min(4, Math.floor((s - 3) / 1.1)));
      const p = follow(
        s,
        range(5).map((i) => 3 + i * 1.1),
        range(5).map((i): Point => [at(i), Y - 38]),
      );
      return J(
        left(24, 32, 'Array: 1 jump', 17),
        cells(112, LIST.slice(0, 5), (i) => ({ w: 54, h: 50, z: 20, c: i === 4 && s > 1.6 ? 'mint' : 'sky' }), 58),
        arc([spotX(0, 5, 58), 82], [spotX(4, 5, 58), 82], -64, { k: clamp((s - 0.5) / 1) }),
        left(24, 192, 'Linked list: 4 hops', 17),
        LIST.slice(0, 5).map((v, i) => cell(at(i), Y, v, { w: 42, h: 46, z: 20, c: i === 4 && k === 4 ? 'mint' : i <= k && s > 3 ? 'hot' : 'lav' })),
        range(4).map((i) => arc([at(i) + 22, Y], [at(i + 1) - 22, Y], 0, { color: '#8d76c4' })),
        s > 2.4 && dot(p[0], p[1], 8, '#d9578f'),
        s > 2.4 && txt(180, 328, `${k} ${k === 1 ? 'hop' : 'hops'}`, 24),
      );
    },
  ],
  [
    'Why arrays often win',
    11,
    `A processor loads memory in blocks, often 64 bytes: 16 small numbers in one go. List items are scattered, so each may need its own slow load.`,
    (s) => {
      const LIST_AT = [3, 27, 58, 76];
      const loads = s < 4.2 ? 0 : Math.min(4, Math.floor((s - 4.2) / 1.2) + 1);
      const rows = (i: number) => 74 + i * 36;
      const lit = loads ? [0, 1, 3, 4][loads - 1] : s > 0.5 ? 2 : -1;
      return J(
        txt(180, 32, 'Memory: each row is one block', 16),
        lit >= 0 && s < 10 && `<rect x="14" y="${rows(lit) - 15}" width="332" height="30" rx="9" fill="none" stroke="#d9578f" stroke-width="3"/>`,
        range(80).map((i) => {
          const r = Math.floor(i / 16);
          const n = LIST_AT.indexOf(i);
          const c = r === 2 ? (s > 1 ? 'mint' : 'sky') : n >= 0 ? (n < loads ? 'hot' : 'lav') : 'card';
          return `<rect x="${20 + (i % 16) * 20}" y="${rows(r) - 9}" width="18" height="18" rx="4" fill="var(--${c})"${c === 'card' ? ' opacity=".7"' : ''}/>`;
        }),
        during(s, 1.4, 99, J(bar(24, 258, 312, 40, 'mint'), txt(180, 284, 'Array: 16 items, 1 load', 17))),
        during(s, 7.9, 99, J(bar(24, 306, 312, 40, 'hot'), txt(180, 332, 'List: 4 items, 4 loads', 17))),
      );
    },
    'memory-disk',
  ],
  [
    'Recap',
    9,
    'In an interview, start with an array. Choose links when you already hold the spot and change the list there often.',
    recap([
      ['Read item i', 'array O(1), list O(n)'],
      ['Add at front', 'array O(n), list O(1)'],
      ['Add at end', 'array O(1) on average'],
      ['Find a value', 'both O(n) if not sorted'],
      ['List trap', 'save next before you cut'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Arrays and linked lists',
    summary: 'Side by side, or joined by links',
    scenes: SCENES,
    more: [
      ['#stacks-queues', 'Stacks and queues'],
      ['#hash-tables', 'Hash tables'],
    ],
  },
  words: {
    'arrays-lists-array': ['Array', 'Items of the same size, stored next to each other. Python’s list and Java’s ArrayList are arrays that can grow.'],
    'arrays-lists-list': ['Linked list', 'A chain of separate items. Each item holds a value and the address of the next item.'],
    'arrays-lists-pointer': ['Pointer', 'A stored memory address. Following it takes you to the thing it points at.'],
  },
  questions: [
    [
      'How do you reverse a linked list?',
      [
        'Keep three markers: previous, current and next.',
        'Save next first. Then point current back to previous.',
        'Move all three one step, until current is empty.',
        'O(n) time, O(1) extra memory. The new first item is previous.',
      ],
    ],
    [
      'How can adding to the end of an array that is sometimes full still be O(1) on average?',
      [
        'When it is full, a larger array is made, often 1.5 or 2 times the size, and everything is copied.',
        'That one add is O(n), but it makes room for many cheap ones.',
        'Spread over all the adds, each costs a fixed amount. This is called amortised O(1).',
      ],
    ],
    [
      'Is inserting into the middle of a linked list O(1)?',
      [
        'Changing the links is O(1), if you already hold the item before that place.',
        'Finding that place is O(n), because you must walk there.',
        'So “insert at position i” is O(n) in both structures.',
      ],
    ],
  ],
};
