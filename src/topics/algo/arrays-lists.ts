import { term } from '../../content/terms';
import { clamp, ease, recap, tag, txt, type Point, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, J, left, node, range } from '../../stories/kit';
import { arc, cell, cells, during, follow, mark, move, spotX } from '../../stories/shapes';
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
    `Where do you keep ten numbers? Side by side. This is an ${term('arrays-lists-array', 'array')}. Each number here takes 4 bytes, so item 4, counting from 0, is one small sum away.`,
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
    'Full, so it moves',
    11.3,
    'An array that can grow keeps spare room at its end, so most adds are one step. When it is full, everything is copied to a bigger one.',
    (s) => {
      const at = (i: number) => spotX(i, 8, 42);
      const old = 1 - 0.7 * clamp((s - 8.2) / 0.6);
      const look = { w: 39, h: 46, z: 19 };
      const [u, w] = follow(
        s,
        [1.8, 2.6, 7.1, 7.9],
        [
          [320, 110],
          [at(4), 110],
          [at(4), 110],
          [at(4), 258],
        ],
      );
      return J(
        left(14, 66, 'Room for 4', 17),
        `<g opacity="${old}">${J(
          range(4).map((i) => cell(at(i), 110, '', look)),
          LIST.slice(0, 3).map((v, i) => cell(at(i), 110, v, { ...look, c: 'sky' })),
          s > 0.3 && cell(...move(s, 0.3, 1.1, [320, 110], [at(3), 110]), 4, { ...look, c: 'sky' }),
        )}</g>`,
        s > 1.8 && during(s, 2.5, 3.4, txt(at(4), 78, 'no room', 16, ALERT)),
        during(
          s,
          3,
          99,
          J(
            left(262, 218, 'Room for 8', 17),
            range(8)
              .map((i) => cell(at(i), 258, '', look))
              .join(''),
          ),
        ),
        LIST.slice(0, 4).map((v, i) => {
          const a = 3.8 + i * 0.8;
          return s > a && cell(...move(s, a, a + 0.7, [at(i), 160], [at(i), 258]), v, { ...look, c: 'mint' });
        }),
        s > 1.8 && cell(u, w, 8, { ...look, c: 'butter' }),
        fade(s, 8.2, 262, 116, 'old one is freed', 15, 'fill:var(--dim)'),
        s > 8.6 && tag(s, 8.6, 180, 328, '4 copies, then 1 add', 19),
      );
    },
  ],
  [
    'Why double?',
    12,
    `Add 16 numbers, starting with room for 1. Doubling makes 15 copies in all. Growing by one place makes 120. So an add is ${term('arrays-lists-amortised', 'O(1) on average')}.`,
    (s) => {
      const n = Math.min(16, Math.floor((s - 0.4) / 0.5) + 1);
      // Adds that find the array full when the room doubles: number 2, 3, 5 and 9.
      const dbl = (i: number) => ([2, 3, 5, 9].includes(i) ? i - 1 : 0);
      const sum = (f: (i: number) => number) => range(Math.max(0, n)).reduce((t, i) => t + f(i + 1), 0);
      const stack = (f: (i: number) => number, base: number, c: string) =>
        range(Math.max(0, n)).flatMap((i) => range(f(i + 1)).map((j) => bar(22 + i * 20, base - 11 - j * 11.5, 17, 10, c)));
      const ground = (y: number) => `<path d="M18 ${y + 2}H344" stroke="var(--line)" stroke-width="2"/>`;
      return J(
        stack(dbl, 120, 'mint'),
        ground(120),
        left(210, 42, 'Double the room', 16),
        left(210, 72, `${sum(dbl)} copies`, 22),
        stack((i) => i - 1, 322, 'hot'),
        ground(322),
        left(20, 172, 'One more place', 16),
        left(20, 202, `${sum((i) => i - 1)} copies`, 22, ALERT),
        txt(180, 346, '16 adds, from left to right', 15),
      );
    },
  ],
  [
    'Joined by links',
    9,
    `What if moving is too much work? A ${term('arrays-lists-list', 'linked list')} lets items sit anywhere. Each one also stores the address of the next. That stored address is a ${term('arrays-lists-pointer', 'pointer')}.`,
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
    'Turn a list around',
    12,
    'To reverse a list, turn each link to point back. But save the next item first. Turn without saving, and the rest of the list is lost.',
    (s) => {
      const at = (i: number) => 92 + i * 74;
      const t = (s - 0.4) / 2.3;
      const i = Math.min(3, Math.max(0, Math.floor(t)));
      const part = t < 0 ? 0 : t - i;
      const turned = (j: number) => j < i || (j === i && part > 0.62);
      const over = s > 9.6;
      return J(
        txt(24, 172, 'none', 15, 'fill:var(--dim)'),
        range(4).map((j) => {
          const from = at(j);
          const back = turned(j);
          // While a link turns, it swings from the next item to the one before.
          const k = j === i ? ease(clamp((part - 0.38) / 0.28)) : back ? 1 : 0;
          if (j === 3 && k === 0) return '';
          if (k === 0) return arc([from + 23, 166], [from + 51, 166], 0, { color: '#8d76c4' });
          if (k === 1) return arc([from - 23, 166], [from - (j ? 49 : 47), 166], 0);
          const a = Math.PI * k;
          return arc([from + 23 * Math.cos(a), 166 - 30 * Math.sin(a)], [from + 50 * Math.cos(a), 166 - 62 * Math.sin(a)], 0);
        }),
        LIST.slice(0, 4).map((v, j) => cell(at(j), 166, v, { w: 44, h: 50, z: 21, c: turned(j) ? 'mint' : j === i ? 'hot' : 'lav' })),
        !over && mark(at(i), 198, 'now'),
        !over && i < 3 && part > 0.06 && mark(at(i + 1), 198, 'saved'),
        !over && i > 0 && mark(at(i - 1), 198, 'before'),
        !over &&
          txt(180, 60, part < 0.38 ? (i < 3 ? '1. Save the next one' : '1. Nothing left to save') : part < 0.8 ? '2. Turn the link' : '3. Move on', 20, ALERT),
        s > 9.6 && tag(s, 9.6, 180, 60, '4 is the new first item', 19),
        s > 9.6 && fade(s, 9.6, 180, 290, 'One walk, no second list', 17),
      );
    },
  ],
  [
    'Links both ways',
    10.5,
    `With links both ways, an item knows both neighbours and can leave at once. An ${term('arrays-lists-lru', 'LRU cache')} moves each used item to the front like this.`,
    (s) => {
      const at = (i: number) => 38 + i * 71;
      const Y = 196;
      const [u, w] = follow(
        s,
        [1.6, 2.6, 4.4, 5.4, 6.2],
        [
          [at(3), Y],
          [at(3), 92],
          [at(3), 92],
          [at(0), 92],
          [at(0), Y],
        ],
      );
      const two = (a: number, b: number, k = 1) =>
        k > 0 && arc([a + 22, Y - 10], [b - 23, Y - 10], 0, { color: '#8d76c4', k }) + arc([b - 22, Y + 10], [a + 23, Y + 10], 0, { color: '#d9578f', k });
      const box = (x: number, y: number, v: number, c: string) => cell(x, y, v, { w: 42, h: 56, z: 22, c });
      const front = s < 6.4 ? 1 : 0;
      return J(
        two(at(1), at(2)),
        s < 1.6 && two(at(2), at(3)),
        s < 1.6 && two(at(3), at(4)),
        two(at(2), at(4), clamp((s - 2.8) / 0.9)),
        two(at(0), at(1), clamp((s - 6.4) / 0.7)),
        box(at(1), Y, 7, 'lav'),
        box(at(2), Y, 3, 'lav'),
        box(at(4), Y, 4, 'lav'),
        box(u, w, 9, s > 0.4 ? 'hot' : 'lav'),
        during(s, 0.4, 1.5, txt(at(3), 146, '9 is used', 17, ALERT)),
        mark(at(front), 234, 'newest'),
        mark(at(4), 234, 'oldest'),
        fade(s, 3, at(3), 168, 'joined', 15, ALERT),
        s > 7.6 && tag(s, 7.6, 180, 322, 'No search: O(1)', 20),
      );
    },
    'caching-deep',
  ],
  [
    'Recap',
    9,
    'In an interview, start with an array. Choose links when you already hold the spot and change the list there often.',
    recap([
      ['Read item i', 'array O(1), list O(n)'],
      ['Add at front', 'array O(n), list O(1)'],
      ['Add at end', 'array O(1) on average'],
      ['Walk over all', 'array wins: memory blocks'],
      ['List trap', 'save next before you turn'],
      ['List in real life', 'LRU cache + hash table'],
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
    'arrays-lists-amortised': [
      'O(1) on average',
      'Also called amortised O(1). A rare slow add is paid for by the many quick adds before it. Any single add can still be slow.',
      'big-o',
    ],
    'arrays-lists-lru': [
      'LRU cache',
      'It keeps the items used last, and throws out the one unused for the longest time. A hash table finds the item, a two-way list keeps the order.',
      'caching-deep',
    ],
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
      'Design an LRU cache where get and put are both O(1).',
      [
        'A hash table takes you from the key to its item in the list.',
        'A list with links both ways keeps the order of use. On each get, unlink the item and put it at the front.',
        'When it is full, remove the last item, and its key from the table too.',
        'With links in one direction you would have to search for the item before it: O(n).',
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
