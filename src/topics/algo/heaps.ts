import { term } from '../../content/terms';
import { mix, recap, tag, txt, type Point, type Scene } from '../../draw';
import { fade, grow, J } from '../../stories/kit';
import { arc, ball, cell, cells, during, mark, move, spotX } from '../../stories/shapes';
import type { Page } from '..';

const HEAP = [3, 8, 5, 14, 9, 12, 7];
/** Where each place of the tree sits. Place 0 is the top. */
const AT: Point[] = [
  [180, 42],
  [100, 108],
  [260, 108],
  [60, 176],
  [140, 176],
  [220, 176],
  [300, 176],
  [32, 244],
];
const up = (i: number) => Math.floor((i - 1) / 2);
const X = (i: number) => spotX(i, 8, 42);
/** A line that stops at the edge of both nodes. */
const line = (a: Point, b: Point, on = false, o = 1, r = 21) => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const [u, v] = [((b[0] - a[0]) / d) * Math.min(r, d / 2), ((b[1] - a[1]) / d) * Math.min(r, d / 2)];
  return `<path class="wire" d="M${a[0] + u} ${a[1] + v}L${b[0] - u} ${b[1] - v}" stroke="${on ? '#d9578f' : 'var(--line)'}" stroke-width="${on ? 4 : 2}" opacity="${o}"/>`;
};
const between = (p: Point, q: Point, k: number): Point => [mix(p[0], q[0], k), mix(p[1], q[1], k)];

/** Moves from p to q a little to one side, so that two swapping numbers pass each other. */
const aside = (p: Point, q: Point, k: number): Point => {
  const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
  const [u, v] = between(p, q, k);
  const w = Math.sin(k * Math.PI) * 25;
  return [u - ((q[1] - p[1]) / d) * w, v + ((q[0] - p[0]) / d) * w];
};

/** The heap as a tree, and the same numbers as an array below it. `k` is how far a swap of two places has come. */
const both = (list: number[], color: (v: number, i: number) => string, swap: [number, number] = [-1, -1], k = 0, Y = 300) => {
  const to = (i: number) => (i === swap[0] ? swap[1] : i === swap[1] ? swap[0] : i);
  return J(
    list.map((_, i) => i > 0 && line(AT[up(i)], AT[i], swap[0] >= 0 && Math.max(...swap) === i)),
    list.map((v, i) => ball(...aside(AT[i], AT[to(i)], k), v, { c: color(v, i), r: 21, z: 17 })),
    list.map((v, i) =>
      cell(mix(X(i), X(to(i)), k), Y - (i === swap[0] ? 40 : i === swap[1] ? -32 : 0) * Math.sin(k * Math.PI), v, { c: color(v, i), w: 38, h: 36 }),
    ),
    list.map((_, i) => txt(X(i), Y + 38, `${i}`, 13, `fill:var(--dim);opacity:${1 - Math.sin(k * Math.PI)}`)),
  );
};
const swapped = (list: number[], a: number, b: number) => list.map((v, i) => (i === a ? list[b] : i === b ? list[a] : v));

/** Top 3 of a stream: the heap after each number. */
const STREAM = [12, 40, 7, 25, 31, 18, 52];
const TOP = [[], [12], [12, 40], [7, 40, 12], [12, 40, 25], [25, 40, 31], [25, 40, 31], [31, 40, 52]];
const TOPAT: Point[] = [
  [180, 168],
  [110, 246],
  [250, 246],
];
const starts = (i: number) => (i < 3 ? 0.4 + i * 0.9 : 3.4 + (i - 3) * 2.2);

const SCENES: Scene[] = [
  [
    'Who is next?',
    10,
    'A program has jobs waiting. The smallest number must run first, every time. Looking through the whole list for each one is slow.',
    (s) => {
      const list = [9, 12, 5, 14, 3, 8, 7];
      const Q = (i: number) => spotX(i, 7, 46);
      const first = Math.floor((s - 0.4) / 0.38);
      const second = Math.floor((s - 5.2) / 0.38);
      const one = first >= 7;
      const two = second >= 7;
      const at = s < 5.2 ? first : second;
      return J(
        list.map((v, i) => {
          const next = v === 3 ? 3.3 : 8.1;
          const [u, w] = v === 3 || v === 5 ? move(s, next, next + 0.8, [Q(i), 130], [v === 3 ? 150 : 210, 240]) : [Q(i), 130];
          return cell(u, w, v, {
            w: 42,
            h: 48,
            z: 19,
            c: (v === 3 && one) || (v === 5 && two) ? 'mint' : i === at ? 'hot' : i < at && at < 7 ? 'butter' : 'lav',
          });
        }),
        at >= 0 && at < 7 && !(s > 5.2 && at === 4) && mark(Q(at), 162, 'look'),
        txt(60, 246, 'run', 17),
        txt(180, 318, `${Math.max(0, Math.min(7, first + 1)) + Math.max(0, Math.min(6, s > 5.2 ? second + 1 - (second >= 4 ? 1 : 0) : 0))} looks`, 20),
      );
    },
  ],
  [
    'One simple rule',
    12,
    `A ${term('heaps-heap', 'min heap')} is a tree with one rule: a parent is never bigger than its children. So the smallest is always on top.`,
    (s) => {
      const p = (i: number): Point => [AT[i][0], AT[i][1] + 30 + (i > 2 ? 30 : i > 0 ? 15 : 0)];
      const pair = Math.floor((s - 3) / 1.05) + 1;
      return J(
        HEAP.map((_, i) => i > 0 && s > 0.6 + i * 0.3 && line(p(up(i)), p(i), i === pair)),
        HEAP.map(
          (v, i) =>
            s > 0.2 + i * 0.3 &&
            ball(...p(i), v, { r: 25, z: 19, c: i === 0 && pair > 6 ? 'mint' : pair <= 6 && (i === pair || i === up(pair)) ? 'hot' : 'lav' }),
        ),
        pair >= 1 && pair <= 6 && txt(180, 312, `${HEAP[up(pair)]} is smaller than ${HEAP[pair]}`, 20),
        s > 9.3 && tag(s, 9.3, 180, 308, 'The rest is not sorted', 20),
      );
    },
    'trees',
  ],
  [
    'A tree inside an array',
    11,
    'No links are needed. Read the tree row by row into an array. The children of place i are always at 2i + 1 and 2i + 2.',
    (s) =>
      J(
        HEAP.map((_, i) => i > 0 && line(AT[up(i)], AT[i], s > 6 && up(i) === 1)),
        HEAP.map((v, i) => ball(...AT[i], v, { r: 21, z: 17, c: s > 6 && i === 1 ? 'hot' : s > 6 && up(i) === 1 ? 'butter' : 'lav' })),
        HEAP.map((v, i) => {
          const t = 0.5 + i * 0.6;
          if (s < t) return '';
          const moving = s < t + 0.7;
          const g = cell(...move(s, t, t + 0.7, AT[i], [spotX(i, 7, 46), 262]), v, {
            w: 42,
            h: 38,
            c: s > 6 && i === 1 ? 'hot' : s > 6 && up(i) === 1 ? 'butter' : 'lav',
          });
          return moving ? `<g class="move">${g}</g>` : g;
        }),
        HEAP.map((_, i) => s > 1.4 + i * 0.6 && txt(spotX(i, 7, 46), 228, `${i}`, 13, 'fill:var(--dim)')),
        s > 6.4 && arc([88, 284], [180, 286], 30, { k: grow(s, 6.4, 7.2) }),
        s > 7.2 && arc([88, 284], [226, 286], 62, { k: grow(s, 7.2, 8.1) }),
        fade(s, 8.1, 180, 346, 'place 1: children at 3 and 4', 17),
      ),
  ],
  [
    'Add a number',
    10,
    `Add 4 at the end. While it is smaller than its parent, swap them. That is at most one swap per row: ${term('heaps-logn', 'O(log n)')}.`,
    (s) => {
      const a = [...HEAP, 4];
      const b = swapped(a, 7, 3);
      const c = swapped(b, 3, 1);
      const list = s < 4.2 ? a : s < 7.2 ? b : c;
      const swap: [number, number] = s > 2.6 && s < 4.2 ? [7, 3] : s > 5.6 && s < 7.2 ? [3, 1] : [-1, -1];
      const k = s < 4.2 ? grow(s, 3, 4.1) : grow(s, 6, 7.1);
      return J(
        both(s < 0.6 ? HEAP : list, (v) => (v === 4 ? 'hot' : 'lav'), swap, swap[0] < 0 ? 0 : k),
        during(s, 1.2, 2.6, txt(190, 246, '4 is smaller than 14', 17)),
        during(s, 4.4, 5.6, txt(190, 246, '4 is smaller than 8', 17)),
        during(s, 7.4, 99, txt(200, 246, '4 is bigger than 3: stop', 17)),
      );
    },
  ],
  [
    'Take the smallest',
    13,
    'Take 3 from the top. Move the last number, 14, into the gap. Then swap it down, always with its smaller child.',
    (s) => {
      const full = [3, 4, 5, 8, 9, 12, 7, 14];
      const a = [14, 4, 5, 8, 9, 12, 7];
      const b = swapped(a, 0, 1);
      const c = swapped(b, 1, 3);
      const color = (v: number) => (v === 14 ? 'hot' : 'lav');
      if (s < 3.6) {
        const out = grow(s, 0.6, 1.5);
        const rise = grow(s, 2, 3.5);
        return J(
          full.map((_, i) => i > 0 && (i < 7 || s < 2) && line(AT[up(i)], AT[i])),
          full.map((v, i) => i > 0 && i < 7 && ball(...AT[i], v, { c: 'lav', r: 21, z: 17 })),
          full.map((v, i) => i > 0 && i < 7 && cell(X(i), 300, v, { c: 'lav', w: 38, h: 36 })),
          ball(...between(AT[7], AT[0], rise), 14, { c: s > 1.7 ? 'hot' : 'lav', r: 21, z: 17 }),
          cell(mix(X(7), X(0), rise), 300 - Math.sin(rise * Math.PI) * 36, 14, { c: s > 1.7 ? 'hot' : 'lav', w: 38, h: 36 }),
          ball(...between(AT[0], [318, 42], out), 3, { c: 'mint', r: 21, z: 17 }),
          s < 0.6 && cell(X(0), 300, 3, { c: 'mint', w: 38, h: 36 }),
          full.map((_, i) => (i < 7 || s < 3) && txt(X(i), 338, `${i}`, 13, 'fill:var(--dim)')),
        );
      }
      const list = s < 6.7 ? a : s < 9.7 ? b : c;
      const swap: [number, number] = s > 5 && s < 6.7 ? [0, 1] : s > 8 && s < 9.7 ? [1, 3] : [-1, -1];
      return J(
        both(list, color, swap, swap[0] < 0 ? 0 : s < 6.7 ? grow(s, 5.4, 6.6) : grow(s, 8.4, 9.6)),
        ball(318, 42, 3, { c: 'mint', r: 21, z: 17 }),
        during(s, 3.7, 5.1, txt(190, 246, '4 and 5: take 4', 17)),
        during(s, 6.9, 8.1, txt(190, 246, '8 and 9: take 8', 17)),
        during(s, 9.9, 99, txt(190, 246, 'the smallest is on top again', 17)),
      );
    },
  ],
  [
    'The biggest 3',
    15,
    'Find the 3 biggest numbers in a long stream. Keep only 3, in a min heap. A new number must beat the smallest of them.',
    (s) => {
      const i = STREAM.filter((_, j) => s >= starts(j)).length - 1;
      const t = starts(i);
      const act = i < 3 ? 0.1 : 1.1;
      const k = i < 0 ? 0 : grow(s, t + act, t + act + 0.6);
      const [old, now] = [TOP[Math.max(0, i)], TOP[i + 1]];
      const v = STREAM[i];
      const takes = i >= 0 && now.includes(v);
      const waits: Point = [180, 112];
      const seen = i < 0 ? 0 : i < 3 ? 1 : grow(s, t, t + 0.6);
      const from: Point = i < 3 ? [spotX(i, 7, 46), 46] : between([spotX(i, 7, 46), 46], waits, seen);
      return J(
        cells(46, STREAM, (j) => ({ w: 42, o: j <= i ? 0.35 : 1, c: 'card' }), 46),
        line(TOPAT[0], TOPAT[1]),
        line(TOPAT[0], TOPAT[2]),
        TOPAT.map((p) => ball(...p, '', { c: 'card', r: 25, o: 0.6 })),
        old.map((w, j) => {
          const to = now.indexOf(w);
          const gone = i >= 3 && takes && to < 0;
          const p = between(TOPAT[j], gone ? [330, 168] : TOPAT[to < 0 ? j : to], k);
          return (!gone || k < 1) && ball(...p, w, { c: gone && k > 0 ? 'card' : p[1] < 190 ? 'hot' : 'lav', r: 25, z: 19, o: gone ? 1 - k * 0.9 : 1 });
        }),
        i >= 0 &&
          (takes
            ? ball(...between(from, TOPAT[now.indexOf(v)], k), v, { c: now[0] === v && k > 0.9 ? 'hot' : 'lav', r: 25, z: 19 })
            : ball(...between(from, [330, 112], k), v, { c: 'card', r: 25, z: 19, o: 1 - k * 0.9 })),
        i >= 3 && txt(180, 318, takes ? `${v} beats ${old[0]}` : `${v} does not beat ${old[0]}`, 19),
        s > 12.4 && fade(s, 12.4, 180, 346, 'O(n log k) time, room for only k', 15),
      );
    },
  ],
  [
    'Recap',
    10,
    'In an interview, think of a heap when you hear “k largest”, “k closest” or “always the next smallest”.',
    recap([
      ['See smallest', 'O(1), it is on top'],
      ['Push and pop', 'O(log n), one path'],
      ['Stored as', 'a plain array, O(n)'],
      ['Top k', 'heap of k, O(n log k)'],
      ['k largest', 'use a min heap, not max'],
      ['Weak at', 'finding any other value'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Heaps',
    summary: 'The smallest item is always on top',
    scenes: SCENES,
    more: [
      ['#shortest-path', 'Shortest path'],
      ['#sorting', 'Sorting'],
    ],
  },
  words: {
    'heaps-heap': [
      'Min heap',
      'A tree filled row by row, from the left, where no child is smaller than its parent. A max heap is the same with the biggest on top. Both are used as priority queues.',
    ],
    'heaps-logn': ['O(log n)', 'Each new row has room for twice as many numbers as the last, so a heap of a million numbers has only 20 rows.', 'big-o'],
  },
  questions: [
    [
      'Why does a min heap, not a max heap, find the k largest numbers?',
      [
        'You keep the best k so far, and must know which one to drop.',
        'The one to drop is the smallest of the k. In a min heap it is on top.',
        'Each new number costs at most O(log k).',
        'A max heap of all n also works, but needs O(n) memory.',
      ],
    ],
    [
      'How do you build a heap from n numbers, and what does it cost?',
      [
        'Pushing one by one costs O(n log n) at worst.',
        'Better: put them all in the array, then sink each parent, starting from the last one.',
        'That is O(n), because most nodes are near the bottom and sink only a little.',
      ],
    ],
    [
      'How do you find the median of numbers that keep arriving?',
      [
        'Keep a max heap for the smaller half and a min heap for the bigger half.',
        'Keep their sizes equal, or different by one.',
        'The median is on top of one heap, or between the two tops.',
        'Adding is O(log n). Reading the median is O(1).',
      ],
    ],
  ],
};
