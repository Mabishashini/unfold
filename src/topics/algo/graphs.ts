import { term } from '../../content/terms';
import { mix, recap, tag, txt, type Point, type Scene } from '../../draw';
import { ALERT, dot, fade, grow, J, left, node, range } from '../../stories/kit';
import { ball, cell, during, follow, move } from '../../stories/shapes';
import type { Page } from '..';

/** Eight metro stops, and the stops next to each one. */
const NEXT: Record<string, string> = { A: 'BC', B: 'ADE', C: 'AF', D: 'B', E: 'BG', F: 'CH', G: 'EH', H: 'FG' };
const STOPS = Object.keys(NEXT);
const EDGES = STOPS.flatMap((a) => [...NEXT[a]].filter((b) => a < b).map((b) => a + b));
const AT: Record<string, Point> = {
  A: [180, 38],
  B: [92, 102],
  C: [268, 102],
  D: [42, 176],
  E: [142, 176],
  F: [314, 176],
  G: [142, 254],
  H: [262, 254],
};
/** A line that stops at the edge of both nodes. */
const line = (a: Point, b: Point, on: unknown = false, o = 1, r = 21, color = '#d9578f') => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const [u, v] = [((b[0] - a[0]) / d) * Math.min(r, d / 2), ((b[1] - a[1]) / d) * Math.min(r, d / 2)];
  return `<path class="wire" d="M${a[0] + u} ${a[1] + v}L${b[0] - u} ${b[1] - v}" stroke="${on ? color : 'var(--line)'}" stroke-width="${on ? 5 : 2}" opacity="${o}"/>`;
};
/** Something on its way passes behind the stops. */
const fly = (inside: string, moving = true) => (moving ? `<g class="move">${inside}</g>` : inside);
type Look = {
  at?: Record<string, Point>;
  c?: (k: string) => string;
  on?: (e: string) => unknown;
  o?: (k: string) => number;
  r?: number;
  ring?: (k: string) => unknown;
};
const metro = ({ at = AT, c = () => 'lav', on = () => false, o = () => 1, r = 21, ring = () => false }: Look = {}) =>
  J(
    EDGES.map((e) => line(at[e[0]], at[e[1]], on(e), Math.min(o(e[0]), o(e[1])), r)),
    STOPS.map((k) => ball(...at[k], k, { c: c(k), o: o(k), r, z: r > 18 ? 18 : 16, ring: ring(k) })),
  );
const same = (e: string, a: string, b: string) => e === a + b || e === b + a;

/** Breadth first search from A: the queue before each take, how far each stop is, and who found it. */
const LEVEL: Record<string, number> = { A: 0 };
const FOUND: Record<string, string> = {};
const QUEUES: string[] = ['A'];
const TAKEN: string[] = [];
{
  let queue = 'A';
  while (queue) {
    const k = queue[0];
    queue = queue.slice(1);
    for (const n of NEXT[k])
      if (!(n in LEVEL)) {
        LEVEL[n] = LEVEL[k] + 1;
        FOUND[n] = k;
        queue += n;
      }
    TAKEN.push(k);
    QUEUES.push(queue);
  }
}
/** The same, when nobody remembers which stops were seen. */
const FORGET: string[] = ['A'];
for (let i = 0; i < 12; i++) {
  const q = FORGET[i];
  FORGET.push(q.slice(1) + NEXT[q[0]]);
}
/** Depth first search from A: the path we stand on, after each step. */
const PATHS: string[] = [];
const ORDER: string[] = [];
const dive = (k: string, path: string) => {
  ORDER.push(k);
  PATHS.push(path + k);
  for (const n of NEXT[k])
    if (!ORDER.includes(n)) {
      dive(n, path + k);
      PATHS.push(path + k);
    }
};
dive('A', '');
/** Only the steps until every stop has been seen. */
const DIVE = PATHS.slice(0, PATHS.findIndex((p) => p.endsWith('C')) + 1);
const WAVE = ['mint', 'sky', 'butter', 'hot'];

/** A tree of 15 nodes, to compare what each search must remember. */
const small = (i: number, y: number): Point => {
  const row = Math.floor(Math.log2(i + 1));
  const n = 1 << row;
  return [180 + (i + 1 - n - (n - 1) / 2) * (320 / n), y + row * 36];
};
const DEEP: number[][] = [];
const walk = (i: number, path: number[]) => {
  if (i > 14) return;
  DEEP.push([...path, i]);
  walk(2 * i + 1, [...path, i]);
  walk(2 * i + 2, [...path, i]);
};
walk(0, []);

const SCENES: Scene[] = [
  [
    'A metro map',
    9,
    `Which route from A to H has the fewest stops? Stops joined by tracks form a ${term('graphs-graph', 'graph')}, and programs can search it.`,
    (s) => {
      const k = Math.floor((s - 0.3) / 0.35);
      return J(
        metro({
          o: (v) => (STOPS.indexOf(v) <= k ? 1 : 0),
          c: (v) => (s > 3.6 && (v === 'A' || v === 'H') ? 'hot' : 'lav'),
          on: (e) => ['AB', 'BE', 'EG', 'GH'].some((w, i) => w === e && s > 5 + i * 0.8),
        }),
        s > 4.2 && s < 7.4 && fly(dot(...follow(s, [4.2, 5, 5.8, 6.6, 7.4], [AT.A, AT.B, AT.E, AT.G, AT.H]), 9, '#d9578f')),
        fade(s, 3.8, 236, 34, 'start', 16),
        fade(s, 3.8, 310, 260, 'end', 16),
        fade(s, 4.4, 180, 322, 'Is this the shortest?', 19),
      );
    },
  ],
  [
    'How it is stored',
    11,
    `Most programs keep an ${term('graphs-list', 'adjacency list')}: for each stop, the stops next to it. It takes one entry per stop and two per track.`,
    (s) => {
      const at = Object.fromEntries(STOPS.map((k) => [k, [(AT[k][0] - 42) * 0.58 + 26, AT[k][1] * 1.16 + 8]])) as Record<string, Point>;
      const row = Math.floor((s - 0.5) / 1.05);
      const now = STOPS[row];
      return J(
        metro({ at, r: 17, c: (k) => (k === now ? 'hot' : now && NEXT[now].includes(k) ? 'butter' : 'lav'), on: (e) => now && e.includes(now) }),
        STOPS.map((k, i) => {
          if (i > row) return '';
          const y = 34 + i * 41;
          return J(
            cell(230, y, k, { w: 32, h: 33, c: i === row ? 'hot' : 'lav', z: 16 }),
            [...NEXT[k]].map((n, j) => {
              const t = 0.5 + i * 1.05 + 0.15 + j * 0.12;
              return (
                s > t && fly(cell(...move(s, t, t + 0.5, at[n], [268 + j * 34, y]), n, { w: 31, h: 33, c: i === row ? 'butter' : 'card', z: 16 }), s < t + 0.5)
              );
            }),
          );
        }),
      );
    },
  ],
  [
    'In waves',
    9,
    `${term('graphs-bfs', 'Breadth first search')}, or BFS, goes out in waves. First every stop 1 step away, then 2, then 3. So H is 3 steps away.`,
    (s) => {
      const w = (s - 0.6) / 1.9;
      const seen = (k: string) => w > (LEVEL[k] ? LEVEL[k] - 0.4 : 0);
      return J(
        range(3).map((i) => {
          const k = w - i;
          return (
            k > 0 &&
            k < 1 &&
            `<circle cx="180" cy="38" r="${mix([0, 105, 195][i], [105, 195, 260][i], k)}" fill="none" stroke="#d9578f" stroke-width="3" opacity="${(1 - k) * 0.6}"/>`
          );
        }),
        metro({ c: (k) => (seen(k) ? WAVE[LEVEL[k]] : 'card') }),
        STOPS.map(
          (k) =>
            seen(k) &&
            txt(AT[k][0] + (k === 'D' || k === 'F' ? 0 : 'BEG'.includes(k) ? -34 : 34), AT[k][1] + (k === 'D' || k === 'F' ? 40 : 6), `${LEVEL[k]}`, 18, ALERT),
        ),
        fade(s, 6.6, 180, 322, 'numbers = steps from A', 17),
      );
    },
  ],
  [
    'A queue keeps the order',
    15,
    'Take the first stop in the queue. Add its new neighbours at the back. Near stops always come out before far ones.',
    (s) => {
      const T = 1.5;
      const i = Math.max(0, Math.min(7, Math.floor((s - 1) / T)));
      const t = 1 + i * T;
      const began = s >= 1;
      const k = began ? grow(s, t, t + 0.5) : 0;
      const grown = began ? grow(s, t + 0.5, t + 1.1) : 0;
      const [before, after, now] = [QUEUES[i], QUEUES[i + 1], TAKEN[i]];
      const done = (v: string) => TAKEN.indexOf(v) < i || (v === now && began);
      const X = (j: number) => 108 + j * 44;
      const fresh = [...after].filter((v) => !before.includes(v));
      const waiting = (v: string) => (before + (grown > 0 ? after : '')).includes(v);
      return J(
        metro({
          c: (v) => (v === now && began && s < 13 ? 'hot' : done(v) ? 'mint' : waiting(v) ? 'butter' : 'card'),
          on: (e) => began && s < 13 && fresh.some((f) => same(e, now, f)),
        }),
        txt(44, 326, 'queue', 16),
        `<path d="M82 346V300H352" fill="none" stroke="var(--line)" stroke-width="2"/>`,
        [...before].map((v, j) => {
          if (j === 0) return k < 1 && fly(ball(mix(X(0), AT[v][0], k), mix(324, AT[v][1], k), v, { c: 'hot', r: 18 }), k > 0);
          return ball(X(j - k), 324, v, { c: 'butter', r: 18 });
        }),
        grown > 0 && fresh.map((v) => fly(ball(mix(AT[v][0], X(after.indexOf(v)), grown), mix(AT[v][1], 324, grown), v, { c: 'butter', r: 18 }), grown < 1)),
        fade(s, 13.1, 200, 330, 'empty: all stops seen', 16),
      );
    },
    'stacks-queues',
  ],
  [
    'Read the route',
    10,
    'Each stop remembers who found it. So walk back from H: F, then C, then A. No route can be shorter.',
    (s) => {
      const back = ['H', 'F', 'C', 'A'];
      const n = Math.min(3, Math.floor((s - 3.2) / 1.2) + 1);
      const hit = s > 3.2 ? back.slice(0, n + 1) : [];
      const from = (k: string): Point => [mix(AT[k][0], AT[FOUND[k]][0], 0.5), mix(AT[k][1], AT[FOUND[k]][1], 0.5)];
      return J(
        metro({
          c: (k) => (hit.includes(k) ? 'hot' : 'lav'),
          on: (e) => hit.some((k, i) => i > 0 && same(e, back[i - 1], k)),
          o: (k) => (s > 3 && !back.includes(k) ? 0.35 : 1),
        }),
        // A small arrow on each track points to the stop that found the other.
        STOPS.slice(1).map((k, i) => {
          if (s < 0.4 + i * 0.3) return '';
          const [x, y] = from(k);
          const a = Math.atan2(AT[FOUND[k]][1] - AT[k][1], AT[FOUND[k]][0] - AT[k][0]);
          const dim = s > 3 && !back.includes(k);
          return `<path d="M9 0L-6 8L-6 -8Z" transform="translate(${x} ${y}) rotate(${(a * 180) / Math.PI})" fill="#d9578f" opacity="${dim ? 0.25 : 1}"/>`;
        }),
        during(s, 0.4, 2.9, txt(180, 322, 'arrow = who found me', 18)),
        s > 7 && tag(s, 7, 180, 318, 'A, C, F, H: 3 steps', 20),
      );
    },
  ],
  [
    'If you forget',
    12,
    `Tracks go both ways, so B leads back to A. Without a ${term('graphs-visited', 'visited set')}, the same stops join the queue again and again. It never ends.`,
    (s) => {
      const i = Math.max(0, Math.min(12, Math.floor((s - 0.4) / 0.75)));
      const at = Object.fromEntries(STOPS.map((k) => [k, [AT[k][0], AT[k][1] * 0.78 + 2]])) as Record<string, Point>;
      const q = FORGET[i];
      const taken = range(i).map((j) => FORGET[j][0]);
      const now = taken[i - 1];
      return J(
        metro({ at, r: 19, c: (k) => (k === now ? (taken.filter((v) => v === k).length > 1 ? 'alarm' : 'hot') : taken.includes(k) ? 'mint' : 'card') }),
        txt(40, 250, 'queue', 16),
        [...q].map((v, j) => cell(92 + (j % 8) * 34, 245 + Math.floor(j / 8) * 36, v, { w: 31, h: 32, z: 16, c: taken.includes(v) ? 'alarm' : 'butter' })),
        txt(180, 340, i ? `${i} taken, ${q.length} waiting, only 8 stops` : 'only 8 stops', 17),
      );
    },
  ],
  [
    'The other way: go deep',
    13,
    `${term('graphs-dfs', 'Depth first search')}, or DFS, follows one track as far as it can. At a dead end, it steps back and tries the next track.`,
    (s) => {
      const T = 1.15;
      const i = Math.max(0, Math.min(DIVE.length - 1, Math.floor((s - 0.4) / T)));
      const [path, last] = [DIVE[i], DIVE[Math.max(0, i - 1)]];
      const seen = new Set(DIVE.slice(0, i + 1).join(''));
      const here = move(s, 0.4 + i * T, 0.4 + i * T + 0.6, AT[last.at(-1)!], AT[path.at(-1)!]);
      const back = path.length < last.length;
      return J(
        metro({
          c: (k) => (k === path.at(-1) ? 'hot' : path.includes(k) ? 'butter' : seen.has(k) ? 'mint' : 'card'),
          on: (e) => path.includes(e[0]) && path.includes(e[1]) && Math.abs(path.indexOf(e[0]) - path.indexOf(e[1])) === 1,
        }),
        `<circle cx="${here[0]}" cy="${here[1]}" r="27" fill="none" stroke="#d9578f" stroke-width="3"/>`,
        txt(180, 322, back ? 'dead end: step back' : [...seen].join(', '), 20),
      );
    },
  ],
  [
    'A stack remembers the way',
    14,
    'The path so far sits on a stack. A dead end comes off the top. With recursion, the waiting function calls are that stack.',
    (s) => {
      const at = Object.fromEntries(STOPS.map((k) => [k, [(AT[k][0] - 42) * 0.66 + 28, AT[k][1] * 1.1 + 6]])) as Record<string, Point>;
      const T = s < 9.9 ? 1.05 : 0.3;
      const i = s < 9.9 ? Math.max(0, Math.min(8, Math.floor((s - 0.4) / T))) : Math.min(PATHS.length - 1, 9 + Math.floor((s - 9.9) / T));
      const t = s < 9.9 ? 0.4 + i * T : 9.9 + (i - 9) * T;
      const [path, last] = [PATHS[i], PATHS[Math.max(0, i - 1)]];
      const seen = new Set(PATHS.slice(0, i + 1).join(''));
      const gone = last.length > path.length ? last.at(-1)! : '';
      const Y = (j: number) => 306 - j * 39;
      const k = grow(s, t, t + Math.min(0.5, T));
      const end = s > 9.9 + 7 * 0.3;
      return J(
        metro({ at, r: 18, c: (v) => (end ? 'mint' : v === path.at(-1) ? 'hot' : path.includes(v) ? 'butter' : seen.has(v) ? 'mint' : 'card') }),
        `<path d="M254 50V330H338V50" fill="none" stroke="var(--line)" stroke-width="2"/>`,
        txt(296, 350, 'stack', 16),
        !end &&
          [...path].map((v, j) =>
            cell(296, j === path.length - 1 && !gone ? mix(24, Y(j), k) : Y(j), v, { w: 68, h: 34, c: j === path.length - 1 ? 'hot' : 'butter' }),
          ),
        !end && gone !== '' && cell(296, mix(Y(path.length), 24, k), gone, { w: 68, h: 34, c: 'mint', o: 1 - k }),
      );
    },
    'recursion',
  ],
  [
    'Not the shortest',
    9,
    'DFS did reach H, but by A, B, E, G: 4 steps. BFS needed 3. DFS finds a route, but not always the shortest.',
    (s) => {
      const routes: [string, number, string, number][] = [
        ['ABEGH', 0.5, '#8d76c4', 104],
        ['ACFH', 4, '#d9578f', 256],
      ];
      return J(
        routes.map(([path, t, color]) =>
          range(path.length - 1)
            .map((i) => s > t + 0.6 + i * 0.7 && line(AT[path[i]], AT[path[i + 1]], true, 1, 21, color))
            .filter(Boolean)
            .join(''),
        ),
        metro({ c: (k) => (k === 'A' || k === 'H' ? 'mint' : 'lav') }),
        routes.map(
          ([path, t, color]) =>
            s > t &&
            s < t + 0.7 * (path.length - 1) &&
            fly(
              dot(
                ...follow(
                  s,
                  range(path.length).map((i) => t + i * 0.7),
                  [...path].map((k) => AT[k]),
                ),
                9,
                color,
              ),
            ),
        ),
        during(s, 3.3, 99, node(94, 318, 'DFS: 4 steps', { c: 'lav', w: 140, h: 48, z: 18 })),
        during(s, 6.1, 99, node(266, 318, 'BFS: 3 steps', { c: 'hot', w: 140, h: 48, z: 18 })),
      );
    },
  ],
  [
    'What each one holds',
    10,
    `Both check every stop and track: ${term('graphs-cost', 'O(V + E)')}. Both keep a visited set. Besides that, BFS holds a whole wave in memory, but DFS only one path.`,
    (s) => {
      const row = Math.min(3, Math.max(0, Math.floor((s - 0.4) / 1.6)));
      const deep = DEEP[Math.max(0, Math.min(14, Math.floor((s - 0.4) / 0.45)))];
      const tree = (y: number, held: (i: number) => boolean) =>
        J(
          range(14).map((i) => line(small(Math.floor(i / 2), y), small(i + 1, y), held(i + 1) && held(Math.floor(i / 2)), 1, 11)),
          range(15).map((i) => ball(...small(i, y), '', { r: 11, c: held(i) ? 'hot' : 'card' })),
        );
      const wide = (i: number) => Math.floor(Math.log2(i + 1)) === row;
      return J(
        left(16, 32, 'BFS', 18),
        tree(28, wide),
        txt(310, 32, `holds ${1 << row}`, 17),
        left(16, 206, 'DFS', 18),
        tree(202, (i) => deep.includes(i)),
        txt(310, 206, `holds ${deep.length}`, 17),
        s > 7.6 && fade(s, 7.6, 180, 166, 'widest wave: 8', 16, ALERT),
        s > 7.6 && fade(s, 7.6, 180, 344, 'longest path: 4', 16, ALERT),
      );
    },
  ],
  [
    'Recap',
    10,
    'In an interview, hear “fewest steps” and say BFS. Say what the nodes and links are first. A grid or maze is a graph too.',
    recap([
      ['Fewest steps', 'BFS, with a queue'],
      ['Find a loop', 'DFS, with a stack'],
      ['Explore it all', 'either one'],
      ['Always', 'keep a visited set'],
      ['Cost', 'O(V + E) time, O(V) space'],
      ['Unequal links', 'use Dijkstra instead'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'BFS and DFS',
    summary: 'Two ways to explore a graph',
    scenes: SCENES,
    more: [
      ['#shortest-path', 'Shortest path'],
      ['#topo-sort', 'Topological sort'],
    ],
  },
  words: {
    'graphs-graph': ['Graph', 'Things, called nodes, joined by links, called edges. Roads, friends, web pages and file folders can all be graphs.'],
    'graphs-list': ['Adjacency list', 'Each node with a list of its neighbours. A full table of every pair would need V × V boxes, mostly empty.'],
    'graphs-bfs': [
      'Breadth first search',
      'Visits everything near the start before anything further away. Uses a queue: first in, first out.',
      'stacks-queues',
    ],
    'graphs-visited': [
      'Visited set',
      'The stops already seen, kept in a hash set or a true/false array. Mark a stop when you add it, not when you take it, or it may be added twice.',
    ],
    'graphs-dfs': [
      'Depth first search',
      'Goes down one path to its end before trying another. Uses a stack, often the function calls themselves.',
      'recursion',
    ],
    'graphs-cost': ['O(V + E)', 'V is the number of nodes (vertices). E is the number of links (edges). The work grows with both added together.', 'big-o'],
  },
  questions: [
    [
      'How do you count the islands in a grid of land and water?',
      [
        'Each land square is a node. Its four neighbours are its links.',
        'Scan the grid. At each land square not yet visited, add one island.',
        'Then run BFS or DFS from it to mark the whole island.',
        'Each square is visited once: O(rows × columns).',
      ],
    ],
    [
      'Why mark a node as visited when you add it to the queue, not when you take it out?',
      ['Two nodes may share a neighbour that is still waiting.', 'If it is not marked yet, both will add it.', 'The queue grows, and work is repeated.'],
    ],
    [
      'How do you find a cycle in a graph with one-way links?',
      [
        'Run DFS and give each node a state: new, on the current path, or finished.',
        'A link to a node on the current path means a cycle.',
        'A link to a finished node is fine.',
        'A plain visited set is not enough, because it mixes these two cases.',
      ],
    ],
    [
      'When could DFS with recursion crash?',
      [
        'On a very long path, each step adds one function call.',
        'Languages limit this. Python stops at about 1,000 calls by default.',
        'The fix is to keep your own stack in a list, with a loop.',
      ],
    ],
  ],
};
