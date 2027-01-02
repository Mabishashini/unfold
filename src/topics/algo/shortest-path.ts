import { term } from '../../content/terms';
import { mix, recap, tag, txt, type Point, type Scene } from '../../draw';
import { ALERT, dot, fade, grow, J, left, range } from '../../stories/kit';
import { arc, ball, cell, during, follow, move } from '../../stories/shapes';
import type { Page } from '..';

/** Six places. The number is the minutes each road takes, in both directions. */
const ROADS: Record<string, number> = { AB: 4, AC: 2, BC: 1, BD: 5, CD: 8, CE: 10, DE: 2, DF: 6, EF: 3 };
const PLACES = 'ABCDEF';
const AT: Record<string, Point> = { A: [36, 158], B: [124, 78], C: [124, 238], D: [236, 78], E: [236, 238], F: [324, 158] };
const same = (e: string, a: string, b: string) => e === a + b || e === b + a;
const minutes = (a: string, b: string) => ROADS[a + b] ?? ROADS[b + a];
/** A line that stops at the edge of both nodes. */
const line = (a: Point, b: Point, on: unknown = false, o = 1, r = 21, color = '#d9578f') => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const [u, v] = [((b[0] - a[0]) / d) * Math.min(r, d / 2), ((b[1] - a[1]) / d) * Math.min(r, d / 2)];
  return `<path class="wire" d="M${a[0] + u} ${a[1] + v}L${b[0] - u} ${b[1] - v}" stroke="${on ? color : 'var(--line)'}" stroke-width="${on ? 5 : 2}" opacity="${o}"/>`;
};
/** Something on its way passes behind the places. */
const fly = (inside: string, moving = true) => (moving ? `<g class="move">${inside}</g>` : inside);

type Look = { c?: (k: string) => string; on?: (e: string) => unknown; time?: (k: string) => string; fresh?: string; o?: (k: string) => number };
const map = ({ c = () => 'lav', on = () => false, time = () => '', fresh = '', o = () => 1 }: Look = {}) =>
  J(
    Object.keys(ROADS).map((e) => line(AT[e[0]], AT[e[1]], on(e), Math.min(o(e[0]), o(e[1])))),
    Object.entries(ROADS).map(([e, n]) => {
      const k = e === 'CD' ? 0.42 : 0.5;
      return cell(mix(AT[e[0]][0], AT[e[1]][0], k), mix(AT[e[0]][1], AT[e[1]][1], k), n, { w: 27, h: 24, z: 15, c: 'card', o: Math.min(o(e[0]), o(e[1])) });
    }),
    [...PLACES].map((k) => ball(...AT[k], k, { c: c(k), r: 21, z: 18, o: o(k) })),
    [...PLACES].map(
      (k) => time(k) !== '' && txt(AT[k][0], AT[k][1] + (k === 'C' || k === 'E' ? 44 : -31), time(k), time(k) === '∞' ? 25 : 19, k === fresh ? ALERT : ''),
    ),
  );

/** Dijkstra’s algorithm, written down as it runs: each place we take, and each better time we find. */
type Event = { take: string } | { from: string; to: string; old: number; now: number };
const EVENTS: Event[] = [];
const FOUND: Record<string, string> = {};
{
  const time: Record<string, number> = { A: 0 };
  const done: string[] = [];
  while (done.length < 6) {
    const k = [...PLACES].filter((p) => !done.includes(p) && p in time).sort((a, b) => time[a] - time[b])[0];
    done.push(k);
    EVENTS.push({ take: k });
    for (const n of PLACES) {
      const m = minutes(k, n);
      if (!m || done.includes(n)) continue;
      const now = time[k] + m;
      const old = time[n] ?? Infinity;
      if (now < old) {
        EVENTS.push({ from: k, to: n, old, now });
        time[n] = now;
        FOUND[n] = k;
      }
    }
  }
}
const length = (e: Event) => ('take' in e ? 1.6 : 2);
/** Plays the events from `first` up to `last`, starting at second `start`. Everything before them has already happened. */
const play = (s: number, first: number, last: number, start = 0.4) => {
  let t = start;
  const time: Record<string, number> = {};
  const done: string[] = [];
  let note = '';
  let fresh = '';
  let now = '';
  let road = '';
  let dotAt: Point | null = null;
  EVENTS.slice(0, last).forEach((e, i) => {
    const a = i < first ? -99 : t;
    if (i >= first) t += length(e);
    if (s < a) return;
    if ('take' in e) {
      done.push(e.take);
      time[e.take] ??= 0;
      now = e.take;
      road = fresh = '';
      note = `closest not finished: ${e.take}, at ${time[e.take]}`;
      return;
    }
    road = e.from + e.to;
    fresh = '';
    dotAt = i >= first && s < a + 0.8 ? move(s, a, a + 0.8, AT[e.from], AT[e.to]) : null;
    if (s >= a + 0.8) {
      time[e.to] = e.now;
      fresh = e.to;
    }
    const sum = `${time[e.from]} + ${minutes(e.from, e.to)} = ${e.now}`;
    note = e.old === Infinity ? `${sum}, the first way to ${e.to}` : `${sum}, better than ${e.old}`;
  });
  const end = s > t;
  return {
    end: t,
    picture: J(
      map({
        c: (k) => (k === now && !end ? 'hot' : done.includes(k) ? 'mint' : k in time ? 'butter' : 'card'),
        on: (e) => !end && road !== '' && same(e, road[0], road[1]),
        time: (k) => (k in time ? `${time[k]}` : '∞'),
        fresh,
      }),
      dotAt ? fly(dot(dotAt[0], dotAt[1], 9, '#d9578f')) : '',
    ),
    note: end || s < start ? '' : note,
  };
};
const strip = (note: string) => note !== '' && txt(180, 326, note, 18);
const at = (match: (e: Event) => boolean) => EVENTS.findIndex(match);
const takes = (k: string) => at((e) => 'take' in e && e.take === k);

/** The min heap after each take. Every entry is a time and a place. */
type Entry = { id: number; t: number; p: string };
const HEAPS: { heap: Entry[]; out: Entry | null }[] = [];
{
  let heap: Entry[] = [];
  let id = 0;
  const swap = (a: number, b: number) => ([heap[a], heap[b]] = [heap[b], heap[a]]);
  const push = (t: number, p: string) => {
    heap.push({ id: id++, t, p });
    for (let i = heap.length - 1; i > 0;) {
      const up = (i - 1) >> 1;
      if (heap[up].t <= heap[i].t) break;
      swap(i, up);
      i = up;
    }
  };
  const pop = () => {
    const top = heap[0];
    const last = heap.pop()!;
    if (heap.length) heap[0] = last;
    for (let i = 0; ;) {
      const low = [2 * i + 1, 2 * i + 2].filter((c) => c < heap.length && heap[c].t < heap[i].t).sort((a, b) => heap[a].t - heap[b].t)[0];
      if (low === undefined) break;
      swap(i, low);
      i = low;
    }
    return top;
  };
  push(0, 'A');
  HEAPS.push({ heap: [...heap], out: null });
  const done = new Set<string>();
  while (HEAPS.length < 5) {
    const out = pop();
    if (!done.has(out.p)) {
      done.add(out.p);
      for (const e of EVENTS) if (!('take' in e) && e.from === out.p) push(e.now, e.to);
    }
    HEAPS.push({ heap: [...heap], out });
  }
}
const HEAPAT: Point[] = [
  [180, 82],
  [100, 160],
  [260, 160],
  [56, 240],
  [144, 240],
];
const NOTES = ['start with A at 0', 'take A, add B and C', 'take C, add B, D and E', 'take B, add D', 'an old entry for B: skip it'];

/** Three places with one-way links, where one link is below zero. */
const TRI: Record<string, Point> = { A: [64, 84], B: [296, 84], C: [180, 244] };
const LINKS: [string, string, string][] = [
  ['C', 'B', '−3'],
  ['A', 'B', '2'],
  ['A', 'C', '4'],
];
const tri = (c: (k: string) => string, time: (k: string) => string, on: (a: string, b: string) => boolean, fresh = '') =>
  J(
    LINKS.map(([a, b]) => {
      const [p, q] = [TRI[a], TRI[b]];
      const d = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const [u, v] = [((q[0] - p[0]) / d) * 30, ((q[1] - p[1]) / d) * 30];
      return arc([p[0] + u, p[1] + v], [q[0] - u, q[1] - v], 0, on(a, b) ? { w: 5 } : { color: 'var(--line)' });
    }),
    LINKS.map(([a, b, n]) => cell((TRI[a][0] + TRI[b][0]) / 2, (TRI[a][1] + TRI[b][1]) / 2, n, { w: 42, h: 28, z: 17, c: n === '−3' ? 'alarm' : 'card' })),
    Object.keys(TRI).map((k) => ball(...TRI[k], k, { r: 25, z: 20, c: c(k) })),
    Object.keys(TRI).map((k) =>
      txt(TRI[k][0] + (k === 'C' ? 48 : 0), TRI[k][1] + (k === 'C' ? 8 : -38), time(k), time(k) === '∞' ? 28 : 22, k === fresh ? ALERT : ''),
    ),
  );

/** A street grid for two searches. Both take the best square from a list. Only what “best” means is different. */
const GW = 12;
const GH = 5;
const START = 2 * GW + 4;
const GOAL = 2 * GW + 10;
const WALL = [1, 2, 3].map((r) => r * GW + 7);
const spread = (guess: boolean) => {
  const far = (i: number) => (guess ? Math.abs((i % GW) - (GOAL % GW)) + Math.abs(Math.floor(i / GW) - Math.floor(GOAL / GW)) : 0);
  const cost: Record<number, number> = { [START]: 0 };
  const from: Record<number, number> = {};
  const open = [START];
  const done: number[] = [];
  while (open.length) {
    // The smallest total first. When two are equal, the one with the smaller guess.
    open.sort((a, b) => cost[a] + far(a) - cost[b] - far(b) || far(a) - far(b));
    const i = open.shift()!;
    done.push(i);
    if (i === GOAL) break;
    const [r, c] = [Math.floor(i / GW), i % GW];
    for (const [y, x] of [
      [r, c + 1],
      [r - 1, c],
      [r + 1, c],
      [r, c - 1],
    ]) {
      const n = y * GW + x;
      if (y < 0 || y >= GH || x < 0 || x >= GW || WALL.includes(n) || done.includes(n) || cost[i] + 1 >= (cost[n] ?? Infinity)) continue;
      cost[n] = cost[i] + 1;
      from[n] = i;
      if (!open.includes(n)) open.push(n);
    }
  }
  const route = [GOAL];
  while (route[0] !== START) route.unshift(from[route[0]]);
  return { done, route };
};
const PLAIN = spread(false);
const AIMED = spread(true);

/** A loop that costs less than zero. Times of B and C after each round of Bellman-Ford. */
const RING: [string, string, number][] = [
  ['C', 'B', -3],
  ['B', 'C', 1],
  ['A', 'C', 4],
];
const ROUNDS: Record<string, number>[] = [{ A: 0, B: Infinity, C: Infinity }];
for (let i = 0; i < 4; i++) {
  const t = { ...ROUNDS[i] };
  for (const [a, b, n] of RING) t[b] = Math.min(t[b], t[a] + n);
  ROUNDS.push(t);
}
const minus = (n: number) => (n === Infinity ? '∞' : `${n}`.replace('-', '−'));

const SCENES: Scene[] = [
  [
    'Fewest stops is not fastest',
    11,
    'The numbers are minutes. From A to F, the route with fewer roads takes 15 minutes. The one with more roads takes 13.',
    (s) => {
      const two: [string, number, number, string][] = [
        ['ABDF', 0.5, 0.9, '#8d76c4'],
        ['ACBDEF', 4.6, 0.8, '#d9578f'],
      ];
      return J(
        two.map(([path, t, d, color]) => {
          if (s < t) return '';
          const n = path.length - 1;
          const i = Math.min(n, Math.floor((s - t) / d));
          const sum = range(i).reduce((m, j) => m + minutes(path[j], path[j + 1]), 0);
          const first = color === '#8d76c4';
          if (first && s > 4.4) return txt(96, 330, '3 roads: 15', 19);
          return J(
            range(i).map((j) => line(AT[path[j]], AT[path[j + 1]], true, 1, 21, color)),
            i < n &&
              fly(
                dot(
                  ...follow(
                    s,
                    range(n + 1).map((j) => t + j * d),
                    [...path].map((k) => AT[k]),
                  ),
                  9,
                  color,
                ),
              ),
            txt(first ? 96 : 264, 330, i === n ? `${n} roads: ${sum}` : `${sum}`, 19),
          );
        }),
        map({ c: (k) => (k === 'A' || k === 'F' ? 'hot' : 'lav') }),
      );
    },
    'graphs',
  ],
  [
    'Write the best time so far',
    10,
    `A starts at 0. All others start at ∞: no way known yet. From A, we can reach B in 4 minutes and C in 2.`,
    (s) => {
      const { picture, note } = play(s, 0, 3, 1.4);
      return J(picture, strip(s < 1.4 ? 'best time known, from A' : s < 3 ? 'start at A' : note));
    },
  ],
  [
    'Finish the closest one',
    9,
    `C is the closest, at 2, so we finish it. Any other way to C would start by going to B, and that already costs 4.`,
    (s) =>
      J(
        map({
          c: (k) => (k === 'A' ? 'mint' : k === 'C' ? (s > 6.4 ? 'mint' : 'hot') : k === 'B' ? 'butter' : 'card'),
          time: (k) => ({ A: '0', B: '4', C: '2' })[k] ?? '∞',
          on: (e) => (s < 2.8 ? e === 'AC' : e === 'AB' || (s > 4.2 && e === 'BC')),
        }),
        s > 2.8 && s < 5.4 && fly(dot(...follow(s, [3, 4.2, 5.4], [AT.A, AT.B, AT.C]), 9, '#d9578f')),
        during(s, 0.5, 2.6, txt(180, 326, 'closest not finished: C, at 2', 18)),
        during(s, 2.9, 6, txt(180, 326, 'by B: 4 already, and more to come', 18)),
        s > 6.4 && tag(s, 6.4, 180, 322, '2 is final for C', 20),
      ),
  ],
  [
    'Look for shortcuts',
    10,
    `Now try every road out of C. To B: 2 + 1 = 3. That beats 4, so we write 3. This step is called ${term('shortest-path-relax', 'relaxing')}.`,
    (s) => {
      const { picture, note } = play(s, takes('C') + 1, takes('B'), 0.8);
      return J(picture, strip(note), s > 7.2 && fade(s, 7.2, 180, 326, 'B, D and E have new times', 18));
    },
  ],
  [
    'Repeat',
    13,
    'Again, finish the closest place and try its roads. First B, at 3. Then D, at 8. Times only get better.',
    (s) => {
      const { picture, note } = play(s, takes('B'), takes('E'));
      return J(picture, strip(note), fade(s, 10.2, 180, 326, 'E: 12 became 10', 18));
    },
  ],
  [
    'Arrive, then look back',
    12,
    `F is finished at 13. Each place remembers where its best time came from, so read the route backwards. This is ${term('shortest-path-dijkstra', 'Dijkstra’s algorithm')}.`,
    (s) => {
      const { picture, note, end } = play(s, takes('E'), EVENTS.length, 0.3);
      if (s < end) return J(picture, strip(note));
      const back = 'FEDBCA';
      const n = Math.floor((s - end - 0.3) / 0.65);
      return J(
        map({
          c: (k) => (back.indexOf(k) <= n ? 'hot' : 'mint'),
          on: (e) => range(5).some((i) => i < n && same(e, back[i], back[i + 1])),
          time: (k) => ({ A: '0', B: '3', C: '2', D: '8', E: '10', F: '13' })[k]!,
        }),
        s > end + 3.9 && tag(s, end + 3.9, 180, 324, 'A, C, B, D, E, F: 13', 20),
      );
    },
  ],
  [
    'A heap finds the closest',
    13,
    `A ${term('shortest-path-heap', 'min heap')} hands us the closest place fast. B is in it twice: the better 3 comes out first, and the old 4 is skipped.`,
    (s) => {
      const T = 2.3;
      const i = Math.max(0, Math.min(4, Math.floor((s - 0.2) / T)));
      const t = 0.2 + i * T;
      const [old, now] = [HEAPS[Math.max(0, i - 1)], HEAPS[i]];
      const out = i ? grow(s, t, t + 0.6) : 0;
      const k = i ? grow(s, t + 0.6, t + 1.3) : 1;
      const where = (h: Entry[], id: number) => h.findIndex((e) => e.id === id);
      const size = (h: Entry[], j: number) => j < h.length;
      const show = i && k <= 0 ? old.heap : now.heap;
      const skip = i === 4;
      return J(
        HEAPAT.map((p, j) => j > 0 && size(show, j) && line(HEAPAT[(j - 1) >> 1], p, false, 1, 29)),
        (i && k <= 0 ? old.heap.filter((e) => e.id !== now.out!.id) : now.heap).map((e) => {
          const [a, b] = [where(old.heap, e.id), where(now.heap, e.id)];
          const q = HEAPAT[b < 0 ? a : b];
          const p = a < 0 ? ([q[0], q[1] + 40] as Point) : HEAPAT[a];
          return ball(mix(p[0], q[0], k), mix(p[1], q[1], k), `${e.p} ${e.t}`, { r: 29, z: 18, c: b === 0 && k >= 1 ? 'hot' : 'lav', o: a < 0 ? k : 1 });
        }),
        !!now.out && ball(mix(180, 318, out), mix(82, 46, out), `${now.out.p} ${now.out.t}`, { r: 29, z: 18, c: skip ? 'card' : 'mint' }),
        !!now.out && out >= 1 && txt(318, 98, skip ? 'skip' : 'finish', 16),
        txt(180, 318, NOTES[i], 18),
      );
    },
    'heaps',
  ],
  [
    'Aim at the goal',
    10,
    `Dijkstra spreads in all directions. ${term('shortest-path-astar', 'A*')} adds a guess of the distance left, so it heads for the goal. The guess must never be too high.`,
    (s) => {
      const grid = (top: number, run: typeof PLAIN, t: number, name: string) => {
        const n = Math.max(0, Math.min(run.done.length, Math.floor((s - t) / 0.09)));
        const end = n === run.done.length;
        return J(
          left(24, top - 24, name, 17),
          s > t &&
            `<text x="336" y="${top - 24}" text-anchor="end" style="font-size:17px;font-weight:500${end ? ';fill:var(--hotink)' : ''}">${n} squares checked</text>`,
          range(GW * GH).map((i) => {
            const c = WALL.includes(i)
              ? '#8d76c4'
              : i === START || i === GOAL
                ? 'hot'
                : end && run.route.includes(i)
                  ? 'butter'
                  : run.done.indexOf(i) >= 0 && run.done.indexOf(i) < n
                    ? 'mint'
                    : 'card';
            return cell(37 + (i % GW) * 26, top + Math.floor(i / GW) * 26, i === START ? 'S' : i === GOAL ? 'G' : '', { w: 24, h: 24, z: 15, c });
          }),
        );
      };
      return J(grid(48, PLAIN, 0.5, 'Dijkstra'), grid(228, AIMED, 6, 'A*'));
    },
  ],
  [
    'Below zero breaks it',
    11,
    'Say a link can be negative, such as a fee that is paid back to you. Now B is finished too early: going by C costs only 1.',
    (s) => {
      const late = s > 6.6;
      return J(
        tri(
          (k) =>
            k === 'A' ? 'mint' : k === 'B' ? (late ? 'alarm' : s > 3 ? 'mint' : s > 1.4 ? 'butter' : 'card') : s > 5 ? 'hot' : s > 1.4 ? 'butter' : 'card',
          (k) => (k === 'A' ? '0' : s < 1.4 ? '∞' : k === 'B' ? '2' : '4'),
          (a, b) => (s > 0.5 && s < 2.8 && a === 'A') || (s > 5.3 && a === 'C' && b === 'B'),
        ),
        during(s, 3, 4.8, txt(180, 318, 'closest is B: finished at 2', 18)),
        during(s, 5, 6.6, txt(180, 318, 'then C, at 4', 18)),
        fade(s, 6.8, 180, 312, '4 − 3 = 1, but B is closed', 19, ALERT),
        fade(s, 8.2, 180, 340, 'Dijkstra assumes links never go below 0', 15),
      );
    },
  ],
  [
    'The fix: check every link',
    13,
    `${term('shortest-path-bf', 'Bellman-Ford')} finishes nothing early. It tries every link, V − 1 times over. That is slower, but it handles negative links.`,
    (s) => {
      // Each try: link, B and C before it, and what we say.
      const tries: [number, string, string, string][] = [
        [0, '∞', '∞', 'C is not reached yet'],
        [1, '2', '∞', 'B = 2'],
        [2, '2', '4', 'C = 4'],
        [0, '1', '4', '4 − 3 = 1, so B = 1'],
        [1, '1', '4', 'no change'],
        [2, '1', '4', 'no change'],
      ];
      const T = 1.7;
      const i = Math.max(0, Math.min(5, Math.floor((s - 0.5) / T)));
      const t = 0.5 + i * T;
      const [link, b, c, note] = tries[i];
      const ready = s > t + 0.5;
      const [B, C] = ready ? [b, c] : i ? [tries[i - 1][1], tries[i - 1][2]] : ['∞', '∞'];
      const end = s > 0.5 + 6 * T;
      return J(
        tri(
          (k) => (end ? 'mint' : k === 'A' ? 'lav' : 'butter'),
          (k) => (k === 'A' ? '0' : k === 'B' ? B : C),
          (a, z) => !end && s > 0.5 && LINKS[link][0] === a && LINKS[link][1] === z,
          i === 3 && ready ? 'B' : '',
        ),
        txt(66, 236, `Round ${i < 3 ? 1 : 2}`, 20),
        !end && ready && txt(180, 320, note, 18),
        end && tag(s, 0.5 + 6 * T, 180, 316, 'B = 1, the right answer', 20),
      );
    },
  ],
  [
    'A loop with no end',
    11,
    'A lap from C to B and back costs −3 + 1 = −2. Each lap is cheaper, so no shortest route exists. The sign: round V still improves.',
    (s) => {
      const T = 2.2;
      const i = Math.max(0, Math.min(4, Math.floor((s - 0.6) / T) + 1));
      const t = 0.6 + (i - 1) * T;
      const now = ROUNDS[s > t + 1 || i === 0 ? i : i - 1];
      const P: Record<string, Point> = { A: [56, 78], C: [56, 244], B: [286, 244] };
      const lap = i === 0 ? null : i === 1 ? move(s, t, t + 1, P.A, [P.C[0], P.C[1] - 18]) : follow(s, [t, t + 0.5, t + 1], [P.C, P.B, P.C]);
      return J(
        arc([56, 108], [56, 212], 0, { color: i === 1 ? '#d9578f' : 'var(--line)', w: i === 1 ? 4 : 2.5 }),
        arc([82, 226], [260, 226], -46, { w: i > 1 ? 4 : 2.5, color: '#d9578f' }),
        arc([260, 262], [82, 262], -46, { w: i > 1 ? 4 : 2.5, color: '#d9578f' }),
        cell(56, 158, 4, { w: 42, h: 28, z: 17 }),
        cell(171, 203, '−3', { w: 42, h: 28, z: 17, c: 'alarm' }),
        cell(171, 285, 1, { w: 42, h: 28, z: 17 }),
        i > 0 && s < t + 1 && !!lap && fly(dot(lap[0], lap[1] + (i === 1 ? 0 : s < t + 0.5 ? -18 : 18), 9, '#d9578f')),
        ball(...P.A, 'A', { r: 27, z: 20, c: 'lav' }),
        ball(...P.C, 'C', { r: 27, z: 20, c: i > 2 ? 'alarm' : 'butter' }),
        ball(...P.B, 'B', { r: 27, z: 20, c: i > 2 ? 'alarm' : 'butter' }),
        txt(56, 302, minus(now.C), 24, ALERT),
        txt(286, 302, minus(now.B), 24, ALERT),
        txt(212, 62, i === 0 ? '3 places: 2 rounds' : `Round ${i}`, 22),
        txt(212, 92, i === 0 ? 'should be enough' : i < 3 ? 'within V − 1 rounds' : 'still getting cheaper', 17, i > 2 ? ALERT : ''),
      );
    },
  ],
  [
    'Recap',
    10,
    'In an interview, first ask about the links: all equal, never below zero, or sometimes negative? Then say why Dijkstra may finish a place early.',
    recap([
      ['All links equal', 'BFS, O(V + E)'],
      ['Zero or more', 'Dijkstra, O(E log V)'],
      ['Some negative', 'Bellman-Ford, O(V × E)'],
      ['Why it is right', 'other ways cost more'],
      ['In the heap', 'skip old entries'],
      ['One goal', 'stop there, or use A*'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Shortest path',
    summary: 'Dijkstra, step by step',
    scenes: SCENES,
    more: [
      ['#graphs', 'BFS and DFS'],
      ['#heaps', 'Heaps'],
    ],
  },
  words: {
    'shortest-path-astar': [
      'A*',
      'Said “A star”. It picks the place with the smallest time so far plus guess. A straight line is a safe guess for roads. With a guess of 0, it is Dijkstra again.',
    ],

    'shortest-path-dijkstra': [
      'Dijkstra’s algorithm',
      'Finish the closest place, try its links, repeat. Published by Edsger Dijkstra in 1959. It needs links that are never below zero.',
    ],
    'shortest-path-relax': ['Relaxing', 'Checking whether a link gives a better time to a place than the one written down. If it does, write the new time.'],
    'shortest-path-heap': ['Min heap', 'A tree that keeps the smallest item on top. Taking it out or adding an item costs O(log n).', 'heaps'],
    'shortest-path-bf': [
      'Bellman-Ford',
      'V is the number of places. A shortest route has at most V − 1 links, so V − 1 rounds are enough. If a further round still improves something, there is a loop that costs less than zero.',
    ],
  },
  questions: [
    [
      'You only need the route to one place. When may you stop?',
      [
        'Stop when that place comes out of the heap, not when you first see it.',
        'When first seen, a better way may still be found.',
        'In our map, F was first seen at 14, but finished at 13.',
      ],
    ],

    [
      'Why does Dijkstra’s algorithm never need to go back to a finished place?',
      [
        'We always finish the place with the smallest time.',
        'Any other way to it passes through a place that is at least as far.',
        'Links are never negative, so that way cannot become shorter.',
        'With a negative link, this argument breaks.',
      ],
    ],
    [
      'Can you add a big number to every link, so that none is negative?',
      [
        'No. A route with five links gets that number five times, and a route with two links only twice.',
        'So the order of the routes can change.',
        'Use Bellman-Ford instead.',
      ],
    ],
    [
      'Find the cheapest flight with at most k stops. What changes?',
      [
        'Plain Dijkstra may throw away a route that costs more but uses fewer stops.',
        'Keep the number of stops as part of the state: place and stops used.',
        'Or run Bellman-Ford for k + 1 rounds, using only the prices of the last round.',
      ],
    ],
    [
      'How does a map app answer so fast on millions of roads?',
      [
        'It does not run plain Dijkstra over the whole country.',
        'A* adds a guess of the distance left, so the search heads towards the goal.',
        'Shortcuts between main roads can be computed in advance.',
        'Live traffic changes the numbers on the links.',
      ],
    ],
  ],
};
