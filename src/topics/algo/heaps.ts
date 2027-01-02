import { term } from '../../content/terms';
import { mix, recap, tag, txt, type Point, type Scene } from '../../draw';
import { ALERT, fade, grow, J, range } from '../../stories/kit';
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
const both = (list: number[], color: (v: number, i: number) => string, swap: [number, number] = [-1, -1], k = 0, Y = 300, n = 8) => {
  const X = (i: number) => spotX(i, n, 42);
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

/** Sinks the top of a min heap to its place, like `heapq` does after a swap at the top. */
const sink = (list: number[]) => {
  const h = [...list];
  for (let i = 0; ;) {
    const [l, r] = [2 * i + 1, 2 * i + 2];
    let m = i;
    if (l < h.length && h[l] < h[m]) m = l;
    if (r < h.length && h[r] < h[m]) m = r;
    if (m === i) return h;
    [h[i], h[m]] = [h[m], h[i]];
    i = m;
  }
};
/** Three sorted logs, the heap of their fronts before each step, and the joined result. */
const LOGS = [
  [2, 9, 15],
  [4, 7, 20],
  [5, 6, 11],
];
const FRONTS: number[][] = [LOGS.map((l) => l[0])];
const OUT: number[] = [];
while (FRONTS[FRONTS.length - 1].length) {
  const h = FRONTS[FRONTS.length - 1];
  const log = LOGS.find((l) => l.includes(h[0]))!;
  const next = log[log.indexOf(h[0]) + 1];
  OUT.push(h[0]);
  FRONTS.push(sink(next ? [next, ...h.slice(1)] : h.length > 1 ? [h[h.length - 1], ...h.slice(1, -1)] : []));
}

/** The median of a stream: both heaps after each change. `low` has its biggest on top, `high` its smallest. */
const ARRIVE = [5, 12, 3, 8, 10];
const FLOW: { t: number; add: boolean; low: number[]; high: number[]; mid: string; note: string }[] = [
  { t: 0.3, add: true, low: [5], high: [], mid: '5', note: 'only one number' },
  { t: 2.8, add: true, low: [5], high: [12], mid: '8.5', note: 'between 5 and 12' },
  { t: 5.3, add: true, low: [5, 3], high: [12], mid: '5', note: 'the top of the larger half' },
  { t: 7.8, add: true, low: [5, 3], high: [8, 12], mid: '6.5', note: 'between 5 and 8' },
  { t: 10.3, add: true, low: [5, 3], high: [8, 12, 10], mid: '', note: '' },
  { t: 12.6, add: false, low: [8, 3, 5], high: [10, 12], mid: '8', note: 'the top of the larger half' },
];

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
    `We need only the smallest, not full order. A ${term('heaps-heap', 'min heap')} is a tree with one rule: a parent is never bigger than its children. So the smallest is on top.`,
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
    'Build it in one go',
    14,
    'Turn a whole list into a heap. From the last parent back to the top, sink each one. Half never sink, and most others barely move: O(n).',
    (s) => {
      const a = [9, 12, 5, 14, 3, 8, 7];
      const b = swapped(a, 1, 4);
      const c = swapped(b, 0, 1);
      const list = s < 6.3 ? a : s < 9.7 ? b : c;
      const swap: [number, number] = s > 5 && s < 6.3 ? [1, 4] : s > 8.4 && s < 9.7 ? [0, 1] : [-1, -1];
      const k = s < 6.3 ? grow(s, 5.1, 6.2) : grow(s, 8.5, 9.6);
      const now = s < 1.8 ? 0 : s < 4 ? 5 : s < 7 ? 12 : s < 11.6 ? 9 : 0;
      return J(
        both(list, (v, i) => (v === now ? 'hot' : s > 11.6 ? 'mint' : i > 2 && s > 0.4 ? 'butter' : 'lav'), swap, swap[0] < 0 ? 0 : k, 300, 7),
        during(s, 0.4, 1.5, txt(180, 246, 'nothing below these four', 17)),
        during(s, 1.9, 3.7, txt(180, 246, '5 is smaller than 8 and 7: fine', 17)),
        during(s, 4.1, 6.7, txt(180, 246, '12 is bigger than 3: swap', 17)),
        during(s, 7.1, 9.5, txt(204, 246, '9 is bigger than 3: swap', 17)),
        during(s, 9.9, 11.3, txt(180, 246, '9 is smaller than 14 and 12: stop', 17)),
        during(s, 11.7, 99, txt(180, 246, 'a heap, after only 2 swaps', 18)),
      );
    },
  ],
  [
    'What it is bad at',
    11.5,
    `Now find 12. Bigger numbers can be on either side, so neither side can be dropped. To look up values, use a ${term('heaps-other', 'search tree or hash table')}.`,
    (s) => {
      const k = Math.min(5, Math.floor((s - 0.5) / 1.35));
      const p = (i: number): Point => [AT[i][0], AT[i][1] + 26 + (i > 2 ? 30 : i > 0 ? 15 : 0)];
      const say = ['could be on both sides', 'could be under 8', 'could be under 5 too', 'not here', 'not here', 'found it'];
      return J(
        HEAP.map((_, i) => i > 0 && line(p(up(i)), p(i), i <= k)),
        HEAP.map((v, i) => ball(...p(i), v, { r: 25, z: 19, c: i === k ? (k === 5 ? 'mint' : 'hot') : i < k ? 'butter' : 'lav' })),
        k >= 0 && txt(180, 292, say[k], 19, k === 5 ? '' : ALERT),
        k >= 0 && txt(180, 324, `${k + 1} look${k ? 's' : ''} for 7 numbers`, 18),
        s > 9 && txt(180, 350, 'O(n), like a plain list', 16),
      );
    },
    'trees',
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
    'Join many sorted lists',
    15.5,
    'Three servers, three sorted logs, one result. The heap holds only the front of each log. The smallest goes out, and the next from its log comes in.',
    (s) => {
      const k = Math.min(9, Math.floor(Math.max(0, s - 1.6) / 1.35));
      const t = 1.6 + k * 1.35;
      const q = k < 9 ? grow(s, t, t + 0.9) : 1;
      const [old, now] = [FRONTS[k], FRONTS[Math.min(9, k + 1)]];
      const color = (v: number) => ['sky', 'butter', 'lav'][LOGS.findIndex((l) => l.includes(v))];
      const used = new Set([...OUT.slice(0, k), ...old, ...(k < 9 ? now : [])]);
      const source = (v: number): Point => {
        const r = LOGS.findIndex((l) => l.includes(v));
        return [34 + LOGS[r].indexOf(v) * 42, 76 + r * 56];
      };
      const H = (i: number): Point =>
        (
          [
            [256, 76],
            [212, 164],
            [300, 164],
          ] as Point[]
        )[i];
      const O = (i: number): Point => [26 + i * 38.5, 288];
      const begin = grow(s, 0.3, 1.2);
      const fresh = (v: number) => !old.includes(v);
      return J(
        txt(76, 38, 'logs', 16),
        txt(256, 38, 'heap', 16),
        line(H(0), H(1), false, 1, 24),
        line(H(0), H(2), false, 1, 24),
        range(3).map((i) => i >= (k < 9 ? now.length : 0) && ball(...H(i), '', { c: 'card', r: 24, o: 0.6 })),
        LOGS.flat().map((v) => (!used.has(v) ? cell(...source(v), v, { w: 38, c: color(v) }) : cell(...source(v), '', { w: 38, o: 0.4 }))),
        txt(180, 334, k < 9 ? 'sorted result' : 'O(n log k) for k lists', 17),
        range(9).map((i) => cell(...O(i), '', { w: 35, o: 0.5 })),
        OUT.slice(0, k).map((v, i) => cell(...O(i), v, { w: 35, c: color(v) })),
        k === 0 && begin < 1
          ? old.map((v, i) => ball(...between(source(v), H(i), begin), v, { c: color(v), r: 22, z: 18 }))
          : J(
              old.map((v, i) => {
                const to = now.indexOf(v);
                if (k === 9) return '';
                return ball(...(to < 0 ? between(H(i), O(k), q) : aside(H(i), H(to), q)), v, {
                  c: color(v),
                  r: to < 0 ? 22 - 4 * q : 22,
                  z: 18,
                  ring: i === 0,
                });
              }),
              k < 9 && now.map((v, i) => fresh(v) && `<g class="move">${ball(...between(source(v), H(i), q), v, { c: color(v), r: 22, z: 18 })}</g>`),
            ),
      );
    },
  ],
  [
    'The middle of a stream',
    16,
    `Keep the smaller half in a max heap and the bigger half in a min heap. The ${term('heaps-median', 'median')} is always at the tops. Uneven? Move one top across.`,
    (s) => {
      const i = FLOW.filter((f) => s >= f.t).length - 1;
      const now = FLOW[Math.max(0, i)];
      const was = i > 0 ? FLOW[i - 1] : { low: [] as number[], high: [] as number[] };
      const q = i < 0 ? 0 : grow(s, now.t, now.t + 0.8);
      const P = (side: number, n: number): Point => [(side ? 262 : 98) + (n ? (n === 1 ? -42 : 42) : 0), n ? 226 : 146];
      const where = (f: { low: number[]; high: number[] }, v: number): Point | false =>
        f.low.includes(v) ? P(0, f.low.indexOf(v)) : f.high.includes(v) && P(1, f.high.indexOf(v));
      const X = (n: number) => 130 + n * 48;
      const count = i < 0 ? 0 : FLOW.slice(0, i + 1).filter((f) => f.add).length;
      return J(
        txt(56, 42, 'arriving', 16),
        ARRIVE.map((v, n) => cell(X(n), 36, n < count ? '' : v, { w: 42, h: 42, o: n < count ? 0.4 : 1 })),
        txt(98, 104, 'smaller half', 16),
        txt(262, 104, 'bigger half', 16),
        [0, 1].flatMap((side) => [1, 2].map((n) => line(P(side, 0), P(side, n), false, 1, 24))),
        [0, 1].flatMap((side) =>
          range(3).map((n) => n >= (i < 0 ? 0 : [now.low, now.high][side].length) && ball(...P(side, n), '', { c: 'card', r: 24, o: 0.5 })),
        ),
        i >= 0 &&
          [...now.low, ...now.high].map((v) => {
            const to = where(now, v) as Point;
            const from = where(was, v) || ([X(ARRIVE.indexOf(v)), 36] as Point);
            const top = now.mid && (v === now.low[0] || (v === now.high[0] && now.low.length === now.high.length));
            const g = ball(...between(from, to, q), v, { c: top && q === 1 ? 'hot' : now.low.includes(v) ? 'sky' : 'butter', r: 23, z: 19 });
            return q < 1 && (from[0] !== to[0] || from[1] !== to[1]) ? `<g class="move">${g}</g>` : g;
          }),
        i >= 0 && q === 1 && txt(180, 296, now.mid ? `median ${now.mid}` : 'uneven: 8 moves across', now.mid ? 24 : 20),
        i >= 0 && q === 1 && txt(180, 328, now.note, 17),
      );
    },
  ],
  [
    'Recap',
    10,
    'In an interview, think of a heap when you hear “k largest”, “k closest” or “always the next smallest”. Then say what k is.',
    recap([
      ['See smallest', 'O(1), it is on top'],
      ['Push and pop', 'O(log n), one path'],
      ['Build from a list', 'O(n), sink from the end'],
      ['k largest', 'min heap of k, O(n log k)'],
      ['Running median', 'two heaps, top to top'],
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
    'heaps-other': [
      'Search tree or hash table',
      'A search tree knows which side to take: O(log n). A hash table jumps to one exact key: O(1) on average.',
      'hash-tables',
    ],
    'heaps-median': ['Median', 'The middle number when all are in order. With an even count, it is halfway between the two middle ones.'],
    'heaps-heap': [
      'Min heap',
      'A tree filled row by row, from the left, where no child is smaller than its parent. A max heap is the same with the biggest on top. Python’s heapq and Java’s PriorityQueue are min heaps.',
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
      'A job’s priority changes while it waits in the heap. What do you do?',
      [
        'Finding it is O(n), so keep a hash table from each job to its place in the array.',
        'Then move it up or down from there: O(log n). Update the table on every swap.',
        'Simpler: push the job again with the new priority, and skip the old copy when it comes out.',
        'That second way is common in Dijkstra’s algorithm.',
      ],
    ],
    [
      'Why is building a heap O(n), when one push is O(log n)?',
      [
        'Sinking costs the distance to the bottom, and most numbers are near the bottom.',
        'About half sink 0 rows, a quarter at most 1, an eighth at most 2.',
        'Added up, that stays below n swaps.',
        'Pushing one by one lifts instead, and then the big last row may travel all the way: O(n log n).',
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
