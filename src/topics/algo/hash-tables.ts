import { term } from '../../content/terms';
import { clamp, recap, tag, txt, type Point, type Scene } from '../../draw';
import { ALERT, bar, fade, J, left, node, range } from '../../stories/kit';
import { arc, cell, during, follow, mark, move } from '../../stories/shapes';
import type { Page } from '..';

/** A toy hash: add up the letters, with a = 1 and z = 26. */
const hash = (word: string) => [...word].reduce((sum, ch) => sum + ch.charCodeAt(0) - 96, 0);
const PRICE: Record<string, number> = { rice: 60, tea: 20, salt: 25, dal: 90, milk: 30, sugar: 45 };
const rowY = (b: number) => 32 + b * 42;
/** The table: eight buckets, one under the other. */
const table = (lit = -1, full = true) =>
  range(8)
    .map(
      (b) =>
        txt(140, rowY(b) + 6, `${b}`, 16) +
        `<rect x="158" y="${rowY(b) - 18}" width="188" height="36" rx="11" fill="var(--${b === lit ? 'hot' : 'card'})" opacity="${full || b === lit ? 1 : 0.5}"/>`,
    )
    .join('');
const chip = (x: number, y: number, w: string, c = 'butter', o = 1) => node(x, y, `${w} ₹${PRICE[w]}`, { c, w: 88, h: 30, z: 14, o });
const spot = (w: string): Point => [206, rowY(hash(w) % 8)];

const SCENES: Scene[] = [
  [
    'A slow price list',
    8.8,
    'A shop app stores prices as a plain list. What does milk cost? It must check the names one by one.',
    (s) => {
      const at = Math.min(4, Math.floor((s - 0.5) / 1.1));
      return J(
        Object.keys(PRICE).map((w, i) => {
          const y = 36 + i * 48;
          return J(
            bar(50, y - 20, 200, 40, i === at ? (i === 4 ? 'mint' : 'hot') : i < at ? 'lav' : 'card'),
            left(72, y + 6, w, 17),
            txt(216, y + 6, `₹${PRICE[w]}`, 17),
          );
        }),
        at >= 0 && `<path d="M256 ${36 + at * 48}l12 -7v14z" fill="#d9578f"/>`,
        at >= 0 && txt(305, 41 + at * 48, `check ${at + 1}`, 15, ALERT),
        fade(s, 5.8, 180, 336, 'A million items: up to a million checks', 16),
      );
    },
  ],
  [
    'Turn the name into a number',
    9.5,
    `To jump straight to milk, we need a number, not a word. A ${term('hash-tables-fn', 'hash function')} turns any key into a number. This toy one adds up the letters: a is 1, z is 26.`,
    (s) =>
      J(
        [...'milk'].map((ch, i) => {
          const cx = 66 + i * 76;
          const a = 0.5 + i * 0.9;
          return J(
            cell(cx, 76, ch, { w: 58, h: 58, z: 26, c: 'butter' }),
            s > a && arc([cx, 110], [cx, 156], 0, { k: clamp((s - a) / 0.5) }),
            fade(s, a + 0.4, cx, 188, `${hash(ch)}`, 24),
            i < 3 && fade(s, a + 1.3, cx + 38, 187, '+', 20),
          );
        }),
        arc([180, 204], [180, 244], 0, { k: clamp((s - 5) / 0.5) }),
        s > 5.4 && tag(s, 5.4, 180, 278, '45', 34),
        fade(s, 6.6, 180, 338, 'Same word, same number, every time', 16),
      ),
  ],
  [
    'Pick a bucket',
    9.2,
    `The table is an array with 8 places, called ${term('hash-tables-bucket', 'buckets')}. Divide 45 by 8 and keep what is left over: 5. Milk goes there.`,
    (s) => {
      const [u, w] = follow(s, [0.3, 1, 5, 5.8, 6.6], [[62, 60], [62, 100], [62, 100], [62, rowY(5)], spot('milk')]);
      return J(
        table(s > 4.4 ? 5 : -1),
        chip(u, w, 'milk'),
        fade(s, 1.2, 62, 54, 'hash: 45', 17),
        fade(s, 2.4, 62, 156, '45 = 5 × 8', 17),
        fade(s, 3.4, 62, 182, '+ 5 left', 17, ALERT),
      );
    },
    'arrays-lists',
  ],
  [
    'Find it in one jump',
    8.2,
    'To look up milk, do the same sum again. It points straight at bucket 5. No other bucket is touched. On average this is O(1).',
    (s) => {
      const on = s > 3.6;
      return J(
        table(on ? 5 : -1, !on),
        ['tea', 'rice', 'milk', 'dal', 'salt'].map((w) => chip(...spot(w), w, w === 'milk' && on ? 'mint' : 'butter', w === 'milk' || !on ? 1 : 0.35)),
        node(60, 60, 'milk?', { c: 'lav', w: 84, h: 42, z: 18 }),
        arc([60, 86], [60, 124], 0, { k: clamp((s - 0.5) / 0.5) }),
        fade(s, 1, 60, 148, '45', 24),
        arc([60, 160], [60, 190], 0, { k: clamp((s - 1.9) / 0.5) }),
        fade(s, 2.4, 60, 216, '5', 26, ALERT),
        arc([72, 224], [126, rowY(5) - 2], 8, { k: clamp((s - 3.1) / 0.5) }),
        s > 5 && tag(s, 5, 62, 314, '₹30', 24),
      );
    },
    'big-o',
  ],
  [
    'Two keys, one bucket',
    7.8,
    `Now add sugar. Its hash is 66, which leaves 2. But tea already sits in bucket 2. This is a ${term('hash-tables-hit', 'collision')}.`,
    (s) => {
      const [u, w] = follow(
        s,
        [0.3, 1.1, 2.9, 3.5, 3.9],
        [
          [62, 300],
          [62, rowY(2)],
          [62, rowY(2)],
          [85, rowY(2)],
          [62, rowY(2)],
        ],
      );
      const hit = s > 3.4;
      return J(
        table(hit ? 2 : -1),
        ['rice', 'milk', 'dal', 'salt'].map((x) => chip(...spot(x), x, 'butter', hit ? 0.5 : 1)),
        chip(206 + (hit && s < 4.1 ? Math.sin(s * 40) * 3 : 0), rowY(2), 'tea'),
        chip(u, w, 'sugar', 'lav'),
        fade(s, 1.3, 62, 84, '66 leaves 2', 17),
        fade(s, 4.4, 62, 164, 'Taken', 20, ALERT),
      );
    },
  ],
  [
    'Fix one: a short chain',
    10.3,
    'Let a bucket hold more than one pair, joined as a small list. A lookup compares the real names, so sugar never gets the price of tea.',
    (s) => {
      const [u, w] = move(s, 0.4, 1.5, [62, rowY(4)], [298, rowY(2)]);
      const look = s > 3.4;
      return J(
        table(look ? 2 : -1, !look),
        ['rice', 'milk', 'dal', 'salt'].map((x) => chip(...spot(x), x, 'butter', look ? 0.3 : 1)),
        chip(...spot('tea'), 'tea', s > 4.2 && s < 6.2 ? 'card' : 'butter'),
        chip(u, w, 'sugar', s > 6.2 ? 'mint' : 'lav'),
        fade(s, 2.6, 62, 62, 'Find sugar', 18),
        fade(s, 4.2, 62, rowY(2) + 6, '1. tea? no', 16, ALERT),
        fade(s, 6.2, 62, rowY(2) + 34, '2. sugar? yes', 16, ALERT),
        fade(s, 7.6, 62, 240, '2 checks,', 17),
        fade(s, 7.6, 62, 264, 'not all 6', 17),
      );
    },
  ],
  [
    'Fix two: the next free place',
    10.8,
    `Or keep one pair in each place. If it is taken, step to the next until one is free. This is ${term('hash-tables-open', 'open addressing')}.`,
    (s) => {
      // Sugar tries places 2, 3, 4, 5 and 6. It waits a moment at each.
      const tries = range(5).map((i) => ({ at: 1.3 + i * 1.2, y: rowY(i + 2) }));
      const [u, w] = follow(
        s,
        [0.5, ...tries.flatMap(({ at }) => [at, at + 0.7]), 7.6],
        [
          [62, 32],
          ...tries.flatMap(({ y }): Point[] => [
            [62, y],
            [62, y],
          ]),
          [206, rowY(6)],
        ],
      );
      const now = tries.filter(({ at }) => s > at).length - 1;
      return J(
        table(now < 0 ? -1 : now + 2),
        ['tea', 'rice', 'milk', 'dal', 'salt'].map((x) => chip(...spot(x), x)),
        chip(u, w, 'sugar', s > 7.6 ? 'mint' : 'lav'),
        tries.map(({ at, y }, i) => fade(s, at, 300, y + 5, i < 4 ? 'taken' : 'free', 15)),
        fade(s, 8, 62, 150, 'Lookup takes', 15),
        fade(s, 8, 62, 172, 'the same steps', 15),
      );
    },
  ],
  [
    'Deleting leaves a hole',
    12.5,
    `Delete salt by emptying its place, and the search for sugar stops at that gap. So leave a “deleted” mark, called a ${term('hash-tables-tomb', 'tombstone')}.`,
    (s) => {
      const first = Math.min(2, Math.floor((s - 1.6) / 0.8));
      const second = Math.min(4, Math.floor((s - 7) / 0.8));
      const row = s > 6.6 ? (second < 0 ? -1 : second + 2) : first < 0 ? -1 : first + 2;
      const found = second === 4;
      const gone = clamp((s - 0.4) / 0.8);
      return J(
        table(row),
        ['tea', 'rice', 'milk', 'dal'].map((x) => chip(...spot(x), x)),
        chip(206, rowY(6), 'sugar', found ? 'mint' : 'lav'),
        gone < 1 && chip(206 + gone * 90, rowY(4), 'salt', 'butter', 1 - gone),
        during(s, 5.6, 99, node(206, rowY(4), 'deleted', { c: 'alarm', w: 88, h: 30, z: 14 })),
        row > 0 && `<path d="M126 ${rowY(row)}l-13 -8v16z" fill="#d9578f"/>`,
        fade(s, 1.3, 58, 62, 'Find sugar', 18),
        during(s, 3.4, 5.4, txt(58, 196, 'empty: stop', 16, ALERT) + txt(58, 218, '“not here”', 16, ALERT)),
        during(s, 6.8, 99, txt(58, 196, 'a mark:', 16) + txt(58, 218, 'go on', 16)),
        s > 10.2 && tag(s, 10.2, 58, 284, 'found', 19),
      );
    },
  ],
  [
    'Too full, so grow',
    12,
    `More keys, more collisions. At about three quarters full, many tables double. Every key is placed again, because we now divide by 16.`,
    (s) => {
      const keys = ['dal', 'tea', 'sugar', 'rice', 'salt', 'milk'];
      const y = (i: number) => 17 + i * 20;
      return J(
        range(8).map((i) => txt(22, y(i + 4) + 5, `${i}`, 13) + bar(34, y(i + 4) - 9, 112, 18, 'card')),
        during(
          s,
          1.6,
          99,
          range(16)
            .map((i) => txt(214, y(i) + 5, `${i}`, 13) + bar(228, y(i) - 9, 112, 18, 'card'))
            .join(''),
        ),
        keys.map((w, i) => {
          const a = 3 + i * 1.1;
          const h = hash(w);
          const [u, v] = move(s, a, a + 0.9, [w === 'sugar' ? 118 : 62, y((h % 8) + 4)], [256, y(h % 16)]);
          return node(u, v, w, { c: s > a && s < a + 0.9 ? 'hot' : w === 'tea' || w === 'sugar' ? 'lav' : 'butter', w: 52, h: 18, z: 13 });
        }),
        fade(s, 0.2, 90, 62, '6 keys', 17),
        txt(90, 282, '8 buckets', 16),
        fade(s, 1.6, 284, 347, '16 buckets', 16),
      );
    },
  ],
  [
    'One slow add, many quick ones',
    11,
    'Growing makes that one add slow. But it happens rarely. Spread over all the adds, each still costs only a few steps.',
    (s) => {
      // Starts with 8 buckets and doubles when the next key would pass three quarters.
      const cost = (n: number) => ([7, 13, 25].includes(n) ? n : 1);
      const k = (s - 0.4) / 0.25;
      return J(
        `<path d="M24 290H340" stroke="var(--line)" stroke-width="2"/>`,
        range(26).map((i) => {
          const h = cost(i + 1) * 9 * clamp(k - i);
          return h > 0 && `<rect x="${26 + i * 12}" y="${288 - h}" width="9" height="${h}" rx="3" fill="var(--${cost(i + 1) > 1 ? 'hot' : 'line'})"/>`;
        }),
        txt(180, 314, 'adds, one after another', 15),
        left(24, 36, 'steps', 15),
        fade(s, 2.2, 102, 214, 'grow', 15, ALERT),
        fade(s, 3.7, 174, 160, 'grow', 15, ALERT),
        fade(s, 6.7, 318, 52, 'grow', 15, ALERT),
        s > 7.6 && tag(s, 7.6, 150, 96, 'Average: under 3', 18),
      );
    },
  ],
  [
    'A bad hash ruins it',
    11.5,
    'What if the hash used only the first letter? Every “s” word lands in one bucket. Lookup is a slow walk again: O(n).',
    (s) => {
      const words = ['salt', 'sugar', 'soap', 'spice'];
      const x = (i: number) => 84 + i * 73;
      const at = Math.min(3, Math.floor((s - 5.4) / 0.9));
      return J(
        range(8).map(
          (b) =>
            txt(24, rowY(b) + 6, `${b}`, 16) +
            `<rect x="42" y="${rowY(b) - 18}" width="304" height="36" rx="11" fill="var(--card)" opacity="${b === 3 ? 1 : 0.55}"/>`,
        ),
        words.map((w, i) => {
          const a = 0.4 + i * 1.1;
          const [u, v] = move(s, a, a + 0.8, [x(i), 32], [x(i), rowY(3)]);
          return s > a - 0.3 && node(u, v, w, { c: at === i ? (i === 3 ? 'mint' : 'hot') : 'butter', w: 66, h: 30, z: 15 });
        }),
        at >= 0 && mark(x(at), rowY(3) + 22, `check ${at + 1}`),
        s > 8.6 && tag(s, 8.6, 194, rowY(6) + 21, 'Seven empty, one crowded', 17),
      );
    },
  ],
  [
    'Put it to work',
    12.3,
    'Which two items cost ₹75 together? For each price, ask the table for the missing part. Then store the price. One walk is enough.',
    (s) => {
      const names = ['rice', 'tea', 'salt', 'milk', 'sugar'];
      const y = (i: number) => 72 + i * 54;
      const k = Math.min(4, Math.floor((s - 0.3) / 1.9));
      const part = s - 0.3 - k * 1.9;
      const done = s > 9;
      return J(
        txt(74, 34, 'Walk', 16),
        bar(226, 46, 120, 272, 'lav', 0.5),
        txt(286, 34, 'Table: seen', 16),
        names.map((w, i) => {
          const now = i === k && k < 5;
          const pair = done && i > 2;
          return J(
            node(74, y(i), `${w} ₹${PRICE[w]}`, { c: pair ? 'mint' : now ? 'hot' : i < k ? 'card' : 'butter', w: 116, h: 42, z: 16 }),
            i < 4 &&
              s > 0.3 + i * 1.9 + 1.2 &&
              node(...move(s, 1.5 + i * 1.9, 2.1 + i * 1.9, [140, y(i)], [286, y(i)]), `₹${PRICE[w]}`, {
                c: done && i === 3 ? 'mint' : 'butter',
                w: 84,
                h: 38,
                z: 17,
              }),
          );
        }),
        k >= 0 && k < 5 && part > 0.25 && (part < 1.2 || k === 4) && txt(178, y(k) - 6, `needs ${75 - PRICE[names[k]]}`, 14, ALERT),
        k >= 0 && k < 4 && part > 0.7 && part < 1.2 && txt(178, y(k) + 14, 'no', 15),
        s > 8.8 && arc([178, y(4) - 22], [240, y(3) + 4], -12, { k: clamp((s - 8.8) / 0.6) }),
        s > 9.8 && tag(s, 9.8, 180, 338, 'milk + sugar = ₹75', 18),
      );
    },
    'two-pointers',
  ],
  [
    'Recap',
    9.5,
    'In an interview, ask “have I seen this before?” If that helps, use a hash table. Say “O(1) on average”, then mention collisions.',
    recap([
      ['Use it for', 'counting, seen, pairs'],
      ['Find, add, drop', 'O(1) on average'],
      ['Worst case', 'O(n), all in one bucket'],
      ['Collisions', 'a chain, or the next place'],
      ['Growing', 'double, place keys again'],
      ['Cannot do', 'sorted order, ranges'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Hash tables',
    summary: 'Jump straight to the right place',
    scenes: SCENES,
    more: [
      ['#two-pointers', 'Two pointers'],
      ['#hash', 'Consistent hashing'],
    ],
  },
  words: {
    'hash-tables-fn': ['Hash function', 'Turns a key into a number. The same key always gives the same number. A good one spreads keys evenly and is quick.'],
    'hash-tables-bucket': ['Bucket', 'One place in the table’s array. The hash of the key decides which one.'],
    'hash-tables-hit': ['Collision', 'Two different keys that land in the same bucket. It is normal, so every hash table needs a plan for it.'],
    'hash-tables-tomb': [
      'Tombstone',
      'A mark that says “something was here”. A search steps over it, and a new key may use the place. Too many of them make searches slow, until the table is rebuilt.',
    ],
    'hash-tables-open': [
      'Open addressing',
      'All pairs live in the array itself. Python’s dict works this way, with a cleverer order of steps. Java’s HashMap uses chains.',
    ],
  },
  questions: [
    [
      'Find two numbers in an unsorted list that add up to a target.',
      [
        'Walk once. For each number, ask the table: have I seen target minus this number?',
        'If yes, you have the pair. If not, store this number and its position.',
        'O(n) time and O(n) memory, instead of O(n²) for all pairs.',
        'Look first, then store. Otherwise a number could pair with itself.',
      ],
    ],
    [
      'What goes wrong if a key changes while it is in the table?',
      [
        'Its place was chosen with the old hash. A lookup with the new value goes to another bucket and finds nothing.',
        'The old pair is still there, but it cannot be reached in the normal way.',
        'So use keys that cannot change. Python refuses a list as a key, but takes a tuple of numbers.',
        'In Java, two equal objects must also return the same hashCode.',
      ],
    ],
    [
      'Chains or open addressing: what is the trade-off?',
      [
        'Chains are simple to delete from, and go on working when the table is very full.',
        'Each chain item is a separate piece of memory, so following it can be slow.',
        'Open addressing keeps pairs side by side, which is kind to the processor’s cache.',
        'But it slows down badly when nearly full, and deleting needs tombstones.',
      ],
    ],
    [
      'Could an attacker slow down your hash table?',
      [
        'Yes. If they can predict the hash, they can send many keys that share one bucket.',
        'Each lookup then becomes O(n), and the server gets very busy.',
        'Python adds a secret random value to the hash of text, so the buckets cannot be predicted.',
        'Java’s HashMap also turns a long chain into a balanced tree, which makes the worst case much better.',
      ],
    ],
    [
      'When would you choose a balanced search tree instead?',
      [
        'When you need keys in sorted order, the next larger key, or all keys in a range.',
        'The tree takes O(log n) for a lookup or the next key.',
        'A hash table is usually quicker for exact lookups, but it does not keep keys sorted.',
      ],
    ],
  ],
};
