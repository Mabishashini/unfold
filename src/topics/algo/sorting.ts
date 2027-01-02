import { term } from '../../content/terms';
import { mix, recap, tag, txt, type Scene } from '../../draw';
import { ALERT, bar, fade, grow, J, left, node, range } from '../../stories/kit';
import { arc, cell, during, follow, mark, move, spotX } from '../../stories/shapes';
import type { Page } from '..';

const LIST = [38, 12, 45, 7, 29, 16, 50, 21];
const SORTED = [...LIST].sort((a, b) => a - b);
const x = (i: number) => spotX(i, 8, 42);
const swapped = (list: number[], a: number, b: number) => list.map((v, i) => (i === a ? list[b] : i === b ? list[a] : v));

/** The slow way: every comparison, with the list and the smallest number found so far. */
type Look = { list: number[]; done: number; at: number; low: number };
const LOOKS: Look[] = [];
{
  let list = LIST;
  for (let i = 0; i < 7; i++) {
    let low = i;
    for (let at = i + 1; at < 8; at++) {
      if (list[at] < list[low]) low = at;
      LOOKS.push({ list, done: i, at, low });
    }
    list = swapped(list, i, low);
  }
}

/** Merge sort: the same numbers, in sorted groups of 1, 2, 4 and 8. */
const LEVELS = [1, 2, 4, 8].map((size) => range(8 / size).flatMap((k) => LIST.slice(k * size, k * size + size).sort((a, b) => a - b)));
/** Where square `i` stands when the row is cut into groups of `size`. */
const groupX = (i: number, size: number) => spotX(i, 8, 35) + (Math.floor(i / size) - (8 / size - 1) / 2) * 9;
/** A copy on its way. It passes behind the squares that stand still. */
const fly = (moving: boolean, inside: string) => (moving ? `<g class="move">${inside}</g>` : inside);
const small = { w: 33, h: 38, z: 15 };

/** Quicksort with the last number as the pivot. Every look and every swap, in order. */
type Turn = { list: number[]; at: number; edge: number; swap?: [number, number] };
const TURNS: Turn[] = [];
{
  let list = LIST;
  let edge = 0;
  for (let at = 0; at < 7; at++) {
    TURNS.push({ list, at, edge });
    if (list[at] < 21) {
      if (edge !== at) TURNS.push({ list, at, edge, swap: [edge, at] });
      list = swapped(list, edge, at);
      edge++;
    }
  }
  TURNS.push({ list, at: 7, edge, swap: [edge, 7] });
  list = swapped(list, edge, 7);
  TURNS.push({ list, at: 8, edge });
}
const turnTime = (t: Turn) => (t.swap ? 1.4 : 0.75);
/** After the first split, each round puts more pivots in their final place. */
const ROUNDS = [TURNS[TURNS.length - 1].list, [12, 7, 16, 21, 29, 38, 50, 45], SORTED];
const PLACED = [[21], [21, 16, 38], [21, 16, 38, 7, 45]];
const PIVOTS = [[16, 38], [7, 45], []];

/** A list made of two parts that are already in order. */
const PARTS = [12, 21, 38, 45, 7, 16, 29, 50];
const MARKS = [3, 1, 4, 5, 2, 4, 3, 3, 5, 1, 4, 3];
const PILE = (v: number) => 46 + v * 52;

const SCENES: Scene[] = [
  [
    'The slow way',
    10,
    'Put these numbers in order. The simple way finds the smallest, moves it to the front, then searches the rest again.',
    (s) => {
      const n = Math.floor((s - 0.5) / 0.25);
      const now = LOOKS[Math.max(0, Math.min(27, n))];
      const end = n >= 28;
      return J(
        (end ? SORTED : now.list).map((v, i) => {
          const h = 30 + v * 3.6;
          const c = end || i < now.done ? 'mint' : n >= 0 && i === now.low ? 'hot' : n >= 0 && i === now.at ? 'butter' : 'lav';
          return cell(x(i), 256 - h / 2, '', { c, w: 37, h }) + cell(x(i), 242, v, { c: 'none', w: 30, h: 20, z: 16 });
        }),
        !end && n >= 0 && mark(x(now.at), 262, 'look'),
        txt(180, 334, `${Math.max(0, Math.min(28, n + 1))} comparisons`, 20),
      );
    },
  ],
  [
    'Two sorted halves',
    12,
    'If two halves are already sorted, joining them is easy. Compare the two front numbers and take the smaller one.',
    (s) => {
      const list = LEVELS[2];
      const taken = Math.floor((s - 0.5) / 1.15);
      const waiting = (half: number[]) => half.find((v) => SORTED.indexOf(v) >= taken);
      const fronts = [waiting(list.slice(0, 4)), waiting(list.slice(4))];
      return J(
        txt(92, 72, 'sorted', 16),
        txt(268, 72, 'sorted', 16),
        range(8).map((i) => cell(x(i), 245, '', { w: 38, o: 0.4 })),
        list.map((v, i) => {
          const k = SORTED.indexOf(v);
          const t = 0.9 + k * 1.15;
          const [u, w] = move(s, t, t + 0.65, [i < 4 ? 32 + i * 40 : 208 + (i - 4) * 40, 112], [x(k), 245]);
          return cell(u, w, v, { w: 38, c: s > t + 0.6 ? 'mint' : fronts.includes(v) ? 'hot' : 'lav' });
        }),
        txt(180, 300, 'joined', 16),
      );
    },
  ],
  [
    'Cut until it is easy',
    8,
    'So how do we get sorted halves? Cut the list in half, again and again. A single number is always sorted.',
    (s) =>
      J(
        [8, 4, 2, 1]
          .map((size, r) =>
            LIST.map((v, i) => {
              const t = 0.5 + (r - 1) * 1.9;
              if (r && s < t) return '';
              const [u, w] = r ? move(s, t, t + 0.9, [groupX(i, size * 2), 55 + (r - 1) * 82], [groupX(i, size), 55 + r * 82]) : [groupX(i, 8), 55];
              return fly(r > 0 && s < t + 0.9, cell(u, w, v, { ...small, c: ['card', 'sky', 'lav', 'butter'][r] }));
            }),
          )
          .flat(),
      ),
  ],
  [
    'Join back up',
    12,
    `Now join: ones into twos, twos into fours, fours into eight. This is ${term('sorting-merge', 'merge sort')}.`,
    (s) =>
      J(
        LEVELS.map((list, r) =>
          list.map((v, i) => {
            const size = 1 << r;
            if (!r) return cell(groupX(i, 1), 301, v, { ...small, c: 'butter' });
            const t = 0.5 + (r - 1) * 3.1 + (i % size) * (2.2 / size);
            if (s < t) return '';
            const [u, w] = move(s, t, t + 0.6, [groupX(LEVELS[r - 1].indexOf(v), size / 2), 301 - (r - 1) * 82], [groupX(i, size), 301 - r * 82]);
            return fly(s < t + 0.6, cell(u, w, v, { ...small, c: ['butter', 'lav', 'sky', 'mint'][r] }));
          }),
        ).flat(),
      ),
  ],
  [
    'What it costs',
    10,
    `Eight numbers need 3 rounds of joining, and each round moves all 8. In general, that is ${term('sorting-nlogn', 'O(n log n)')} work.`,
    (s) =>
      J(
        range(3).map((r) => {
          const y = 50 + r * 56;
          const k = Math.floor((s - 0.4 - r * 1.3) / 0.14);
          return J(
            left(14, y + 5, `Round ${r + 1}`, 15),
            range(8).map((i) => cell(98 + i * 27, y, '', { w: 23, h: 36, c: i < k ? 'lav' : 'card' })),
            k >= 8 && txt(326, y + 6, '8', 18),
          );
        }),
        fade(s, 4.6, 180, 228, 'For 1,000,000 numbers', 17),
        during(s, 5.2, 99, node(94, 288, 'about 20 million', { c: 'mint', w: 162, h: 66, sub: 'steps, merge sort', z: 17 })),
        during(s, 6.8, 99, node(266, 288, 'about 500 billion', { c: 'hot', w: 162, h: 66, sub: 'steps, the slow way', z: 17 })),
      ),
    'big-o',
  ],
  [
    'Quicksort',
    15,
    `Quicksort picks one number, the ${term('sorting-pivot', 'pivot')}. Here it is 21. Numbers smaller than 21 are swapped to the front.`,
    (s) => {
      let t = 1;
      let now = TURNS[0];
      let k = 0;
      for (const turn of TURNS) {
        if (s < t) break;
        now = turn;
        k = turn.swap ? grow(s, t + 0.15, t + 1.1) : 0;
        t += turnTime(turn);
      }
      const end = now.at === 8;
      const [a, b] = now.swap ?? [-1, -1];
      return J(
        now.list.map((v, i) => {
          const to = i === a ? b : i === b ? a : i;
          const lift = i === a ? 1 : i === b ? -1 : 0;
          const c = v === 21 ? 'hot' : i < now.edge ? 'sky' : end || (i <= now.at && s > 1) ? 'butter' : 'card';
          return cell(mix(x(i), x(to), k), 165 + lift * Math.sin(k * Math.PI) * 55, v, { w: 38, h: 44, c });
        }),
        !end && !now.swap && s > 1 && mark(x(now.at), 195, now.list[now.at] < 21 ? 'smaller' : 'bigger'),
        !!now.swap && txt(180, 290, now.at === 7 ? 'pivot goes between' : `swap ${now.list[a]} and ${now.list[b]}`, 19),
        end && J(txt(x(1), 222, 'smaller', 16), txt(x(3), 124, 'pivot', 16), txt(x(5.5), 222, 'bigger', 16)),
        end && tag(s, t - 0.75, 180, 284, '21 is in its final place', 18),
      );
    },
  ],
  [
    'Then each side',
    11,
    'The pivot never moves again. Do the same on its left and on its right, until every number is in place.',
    (s) =>
      J(
        ROUNDS.map((list, r) => {
          const t = r * 3.8 - 0.8;
          return list.map((v, i) => {
            if (r && s < t) return '';
            const [u, w] = r ? move(s, t, t + 1.3, [x(ROUNDS[r - 1].indexOf(v)), 75 + (r - 1) * 95], [x(i), 75 + r * 95]) : [x(i), 75];
            const done = PLACED[r].includes(v) || (r === 2 && s > t + 1.8);
            return fly(r > 0 && s < t + 1.3, cell(u, w, v, { w: 38, c: done ? 'mint' : PIVOTS[r].includes(v) && s > t + 1.6 ? 'hot' : 'card' }));
          });
        }).flat(),
        fade(s, 0.8, 180, 38, 'next pivots: 16 and 38', 16),
        fade(s, 4.6, 180, 133, 'next pivots: 7 and 45', 16),
        fade(s, 8.6, 180, 322, 'sorted', 19),
      ),
  ],
  [
    'A bad day',
    10,
    'Say we always pick the last number. In a sorted list, that is the biggest, so each round removes only one. The slow way again: O(n²). Real versions pick better.',
    (s) =>
      J(
        range(7).map((r) => {
          const t = 0.4 + r * 0.9;
          const n = 8 - r;
          if (s < t) return '';
          return J(
            SORTED.slice(0, n).map((v, i) => cell(26 + i * 34, 34 + r * 38, v, { w: 31, h: 32, z: 15, c: i === n - 1 ? 'hot' : 'card' })),
            s > t + 0.4 && txt(318, 39 + r * 38, `${n - 1} look${n > 2 ? 's' : ''}`, 15),
          );
        }),
        s > 7.6 && tag(s, 7.6, 180, 325, 'Pick a random pivot', 20),
      ),
  ],
  [
    'Equal numbers',
    8,
    `Ravi’s ₹200 order came before Meena’s. A ${term('sorting-stable', 'stable')} sort keeps that order. Merge sort does. Quicksort may not.`,
    (s) => {
      const order = (X: number, name: string, end: number[], t: number) =>
        J(
          txt(X, 58, name, 18),
          ['Ravi ₹200', 'Asha ₹100', 'Meena ₹200'].map((r, i) => {
            const [u, w] = follow(
              s,
              [t, t + 1.1],
              [
                [X + (end[i] > i ? 12 : end[i] < i ? -12 : 0) * (s > t && s < t + 1.1 ? Math.sin((s - t) * 2.85) : 0), 112 + i * 64],
                [X, 112 + end[i] * 64],
              ],
            );
            return fly(s > t && s < t + 1.1 && i !== 1, node(u, w, r, { c: ['hot', 'card', 'butter'][i], w: 130, h: 52, z: 16 }));
          }),
        );
      return J(
        order(94, 'Merge sort', [1, 0, 2], 1.2),
        order(266, 'Quicksort', [2, 0, 1], 4),
        fade(s, 2.5, 94, 310, 'Ravi still first', 16),
        fade(s, 5.3, 266, 310, 'Meena went ahead', 16, 'fill:var(--hotink)'),
      );
    },
  ],
  [
    'Use the order you have',
    13,
    `Real data is often partly in order. So ${term('sorting-tim', 'Timsort')}, known from Python, first looks for parts that are already sorted. Then it only joins them.`,
    (s) => {
      const at = Math.floor((s - 0.4) / 0.6);
      const split = grow(s, 5, 5.7);
      const home = (i: number) => x(i) * (1 - split) + (i < 4 ? 32 + i * 40 : 208 + (i - 4) * 40) * split;
      return J(
        range(8).map((i) => s > 5.8 && cell(x(i), 240, '', { w: 38, o: 0.4 })),
        PARTS.map((v, i) => {
          const t = 6.3 + SORTED.indexOf(v) * 0.5;
          const [u, w] = move(s, t, t + 0.5, [home(i), 110], [x(SORTED.indexOf(v)), 240]);
          const seen = i <= at || s > 5;
          return cell(u, w, v, { w: 38, c: s > t + 0.45 ? 'mint' : !seen ? 'card' : i < 4 ? 'sky' : 'butter' });
        }),
        at >= 1 && at < 8 && arc([x(at - 1), 84], [x(at), 84], -24, { tip: false }),
        at >= 1 && at < 8 && txt(180, 180, at === 4 ? '7 after 45: a new part' : `${PARTS[at - 1]}, ${PARTS[at]}: in order`, 18, at === 4 ? ALERT : ''),
        during(s, 5.2, 99, J(txt(92, 74, 'part 1', 16), txt(268, 74, 'part 2', 16))),
        s > 10.8 && tag(s, 10.8, 180, 306, '1 round of joining, not 3', 19),
      );
    },
  ],
  [
    'Sorting without comparing',
    13.5,
    `Marks from 1 to 5 can skip comparing. Put each in its own pile, then read the piles out. ${term('sorting-count', 'Counting sort')} is O(n), but only for small ranges.`,
    (s) =>
      J(
        txt(40, 232, 'marks', 15),
        range(5).map((i) => J(txt(PILE(i + 1), 232, `${i + 1}`, 16), bar(PILE(i + 1) - 17, 212, 34, 3, 'lav'))),
        MARKS.map((v, i) => {
          const before = MARKS.slice(0, i).filter((w) => w === v).length;
          const place = MARKS.filter((w) => w < v).length + before;
          const a = 0.4 + i * 0.45;
          const b = 6.8 + place * 0.36;
          const [u, w] = follow(
            s,
            [a, a + 0.5, b, b + 0.5],
            [
              [spotX(i, 12, 28), 34],
              [PILE(v), 198 - before * 27],
              [PILE(v), 198 - before * 27],
              [spotX(place, 12, 28), 284],
            ],
          );
          const g = cell(u, w, v, { w: 26, h: 26, z: 15, c: ['', 'sky', 'mint', 'butter', 'peach', 'lav'][v] });
          return fly((s > a && s < a + 0.5) || (s > b && s < b + 0.5), g);
        }),
        fade(s, 11.4, 180, 332, '12 marks, 0 comparisons', 19),
      ),
  ],
  [
    'Which one to use',
    8,
    'Merge sort: steady speed, equal items stay in order. Quicksort: little extra memory, and usually very fast on plain numbers in an array.',
    (s) =>
      J(
        txt(190, 42, 'Merge', 17),
        txt(296, 42, 'Quick', 17),
        (
          [
            ['Usual', 'n log n', 'n log n', 'mint', 'mint'],
            ['Worst', 'n log n', 'n²', 'mint', 'hot'],
            ['Memory', 'n', 'log n', 'hot', 'mint'],
            ['Stable', 'yes', 'no', 'mint', 'hot'],
          ] as const
        ).map(([a, b, c, p, q], i) => {
          const y = 86 + i * 66;
          const t = 0.3 + i * 1.5;
          return J(
            during(s, t, 99, left(18, y + 6, a, 17)),
            during(s, t + 0.3, 99, node(190, y, b, { c: p, w: 98, h: 50, z: 17 })),
            during(s, t + 0.7, 99, node(296, y, c, { c: q, w: 98, h: 50, z: 17 })),
          );
        }),
      ),
  ],
  [
    'Recap',
    10,
    'In an interview, ask: would this be easier if the data were sorted? Then say that the sort costs O(n log n).',
    recap([
      ['Merge sort', 'always O(n log n), stable'],
      ['Its price', 'O(n) extra memory'],
      ['Quicksort', 'in place, O(n²) if unlucky'],
      ['Avoid bad luck', 'pick a random pivot'],
      ['Small range', 'counting sort, O(n + range)'],
      ['Compare limit', 'O(n log n) is the best'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Sorting',
    summary: 'Merge sort and quicksort',
    scenes: SCENES,
    more: [
      ['#binary-search', 'Binary search'],
      ['#heaps', 'Heaps'],
    ],
  },
  words: {
    'sorting-merge': ['Merge sort', 'Cut the list in half, sort each half the same way, then join the two sorted halves.', 'recursion'],
    'sorting-nlogn': [
      'O(n log n)',
      'Said “n log n”. The number of items, times the number of halvings. For a million items, that is about 20 million steps.',
      'big-o',
    ],
    'sorting-pivot': ['Pivot', 'The number that all the others are compared with. A random one, or the middle one of three, avoids most bad cases.'],
    'sorting-tim': [
      'Timsort',
      'A stable merge sort that starts with the parts already in order. Java uses it for lists of objects too. Data that is already sorted takes only O(n).',
    ],
    'sorting-count': [
      'Counting sort',
      'Count how often each value appears, then write each value that many times. It needs one counter for every possible value.',
    ],
    'sorting-stable': [
      'Stable sort',
      'Two items that count as equal stay in the order they had before. It matters when you sort by one thing, then by another.',
    ],
  },
  questions: [
    [
      'Why is quicksort often faster in practice, if both are O(n log n)?',
      [
        'It works inside the same array, so there is no second array to fill.',
        'It reads memory in order, which the processor’s cache likes.',
        'Its inner loop is very simple.',
        'With a random pivot, the O(n²) case becomes extremely unlikely.',
      ],
    ],
    [
      'How would you sort a file that is too big for memory?',
      [
        'Read a piece that fits, sort it, and write it back to disk.',
        'Repeat until there are many sorted pieces.',
        'Merge them, reading only the front of each piece.',
        'A min heap finds the smallest of the fronts quickly.',
        'This is called external merge sort.',
      ],
    ],
    [
      'How do you find the k-th largest number without sorting everything?',
      [
        'Quickselect: split around a pivot, then continue only on the side that holds the answer.',
        'It is O(n) on average, and O(n²) at worst.',
        'Or keep a min heap of k numbers: O(n log k).',
        'Use the heap when the numbers arrive one by one.',
      ],
    ],
    [
      'Can any sort be faster than O(n log n)?',
      [
        'Not if it only compares items. That limit is proven.',
        'Why: n items have n! possible orders, and each yes or no answer rules out at most half of them. That takes about n log n answers.',
        'Counting sort does not compare. It counts how often each value appears.',
        'It takes O(n + range), so it suits small ranges, such as ages or marks.',
      ],
    ],
  ],
};
