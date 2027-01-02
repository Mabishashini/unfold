import { term } from '../../content/terms';
import { mix, recap, tag, txt, type Point, type Scene } from '../../draw';
import { ALERT, dot, fade, grow, J, left, range } from '../../stories/kit';
import { arc, ball, cell, during, follow, move, spotX } from '../../stories/shapes';
import type { Page } from '..';

/** An arrow from a member to its parent, from edge to edge. */
const up = (a: Point, b: Point, on: unknown = false, k = 1, r = 23, bend = 0) => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const [u, v] = [((b[0] - a[0]) / d) * r, ((b[1] - a[1]) / d) * r];
  return arc([a[0] + u, a[1] + v], [b[0] - u * 1.15, b[1] - v * 1.15], bend, { k, color: on ? '#d9578f' : 'var(--line)', w: on ? 4 : 2 });
};
const fly = (inside: string) => `<g class="move">${inside}</g>`;
const big = { r: 22, z: 18 };

/** Two groups. Every member points to its parent, and a root points to nobody. */
const AT: Record<number, Point> = { 1: [112, 66], 2: [48, 160], 3: [150, 160], 4: [150, 254], 5: [276, 66], 6: [276, 160], 7: [276, 254] };
const UP: Record<number, number> = { 2: 1, 3: 1, 4: 3, 6: 5, 7: 6 };
const groups = (c: (v: number) => string, on: (v: number) => boolean = () => false) =>
  J(
    Object.entries(UP).map(([a, b]) => up(AT[+a], AT[b], on(+a))),
    Object.keys(AT).map((v) => ball(...AT[+v], v, { ...big, c: c(+v) })),
  );

const SPOT = (v: number): Point => [54 + ((v - 1) % 4) * 84, v < 5 ? 84 : 196];
const CABLES: [number, number][] = [
  [1, 2],
  [2, 3],
  [5, 6],
  [7, 8],
  [3, 7],
];
const chain = (i: number): Point => [56 + i * 54, 300 - i * 54];
const STAR: Point[] = [
  [180, 70],
  [54, 210],
  [138, 210],
  [222, 210],
  [306, 210],
];

/** The same two groups, higher up, with the list of parents below them. */
const HIGH = (v: number): Point => [AT[v][0], 34 + (AT[v][1] - 66) * 0.84];
const LIST = (v: number): Point => [spotX(v - 1, 7, 47), 284];

/** One member, drawn in pink, and the equal groups that it joins. Each one doubles the group. */
const SEAT: Record<string, Point> = { a: [226, 48], b: [86, 128], c: [226, 128], d: [314, 128], e: [46, 208], f: [132, 208], g: [226, 208], p: [46, 288] };
const OVER: Record<string, string> = { b: 'a', c: 'a', d: 'a', e: 'b', f: 'b', g: 'c', p: 'e' };
const CAME: Record<string, number> = { p: 0, e: 1, b: 2, f: 2, a: 3, c: 3, d: 3, g: 3 };

/** Cables between five towns, and what Kruskal’s algorithm does with each of them, shortest first. */
const TOWN: Record<string, Point> = { A: [44, 60], B: [176, 60], C: [62, 168], D: [190, 168], E: [122, 262] };
const COSTS: [string, number][] = [
  ['AB', 4],
  ['AC', 2],
  ['BC', 5],
  ['BD', 3],
  ['CD', 7],
  ['CE', 6],
  ['DE', 8],
];
const SORTED = [...COSTS].sort((a, b) => a[1] - b[1]);
/** Before each cable: the root of every town. After the last one there is one more entry. */
const ROOTS: Record<string, string>[] = [Object.fromEntries(Object.keys(TOWN).map((t) => [t, t]))];
const TAKEN: boolean[] = SORTED.map(([e], i) => {
  const now = ROOTS[i];
  const [p, q] = [now[e[0]], now[e[1]]];
  ROOTS.push(Object.fromEntries(Object.entries(now).map(([t, r]) => [t, r === q ? p : r])));
  return p !== q;
});
const PAINT: Record<string, string> = { A: 'mint', B: 'butter', C: 'sky', D: 'peach', E: 'lav' };
const TOTAL = (n: number) => SORTED.slice(0, n).reduce((sum, [, c], i) => sum + (TAKEN[i] ? c : 0), 0);

const SCENES: Scene[] = [
  [
    'Are they connected?',
    13,
    'Cables join computers, one by one. After each one, we ask: can 1 reach 8? Searching the whole network every time is slow.',
    (s) => {
      const at = (i: number) => 0.4 + i * 0.7 + (i === 4 ? 3.3 : 0);
      const first = Math.floor((s - 3.3) / 0.45);
      const second = Math.floor((s - 7.5) / 0.5);
      const seen = s > 7.5 ? [1, 2, 3, 7, 8].slice(0, second + 1) : s > 3.3 ? [1, 2, 3].slice(0, first + 1) : [];
      return J(
        CABLES.map(
          ([a, b], i) =>
            s > at(i) &&
            `<path class="wire" d="M${SPOT(a)}L${mix(SPOT(a)[0], SPOT(b)[0], grow(s, at(i), at(i) + 0.5))} ${mix(SPOT(a)[1], SPOT(b)[1], grow(s, at(i), at(i) + 0.5))}" stroke="${i === 4 ? '#d9578f' : 'var(--line)'}" stroke-width="4"/>`,
        ),
        range(8).map((i) => ball(...SPOT(i + 1), i + 1, { r: 25, z: 20, c: seen.includes(i + 1) ? 'hot' : 'lav' })),
        during(s, 4.3, 6.1, txt(180, 282, '1 to 8: no, after 3 looks', 19)),
        during(s, 6.6, 8.8, txt(180, 282, 'a new cable', 19)),
        fade(s, 9.6, 180, 282, '1 to 8: yes, after 5 looks', 19),
        fade(s, 10.4, 180, 322, 'a million computers: up to a million looks', 16, ALERT),
      );
    },
    'graphs',
  ],
  [
    'One root per group',
    11,
    `Instead, each member points to a parent, up to one ${term('union-find-root', 'root')}. Follow the arrows up. Different roots mean different groups.`,
    (s) =>
      J(
        groups(
          (v) => ((v === 1 && s > 3) || (v === 5 && s > 6.5) ? 'mint' : ((v === 4 || v === 3) && s > 0.6) || ((v === 7 || v === 6) && s > 4.2) ? 'hot' : 'lav'),
          (v) => (v === 4 && s > 0.6) || (v === 3 && s > 1.8) || (v === 7 && s > 4.2) || (v === 6 && s > 5.4),
        ),
        s > 0.8 && s < 3 && fly(dot(...follow(s, [0.8, 1.6, 2, 2.9], [AT[4], AT[3], AT[3], AT[1]]), 10, '#d9578f')),
        s > 4.4 && s < 6.5 && fly(dot(...follow(s, [4.4, 5.2, 5.6, 6.5], [AT[7], AT[6], AT[6], AT[5]]), 10, '#d9578f')),
        fade(s, 3.1, 104, 24, 'root of 4 is 1', 16),
        fade(s, 6.7, 272, 24, 'root of 7 is 5', 16),
        s > 8 && tag(s, 8, 180, 318, 'Not connected', 20),
      ),
  ],
  [
    'Join two groups',
    8,
    'A cable joins 4 and 7. Find both roots, then point one root at the other. One new arrow, and two whole groups become one.',
    (s) => {
      const joined = s > 4.2;
      return J(
        s > 0.5 && `<path class="wire" d="M${AT[4]}L${mix(150, 276, grow(s, 0.5, 1.2))} 254" stroke="#d9578f" stroke-width="3" stroke-dasharray="7 7"/>`,
        joined && up(AT[5], AT[1], true, grow(s, 4.2, 5.2)),
        groups((v) => (s > 5.2 ? 'mint' : (v === 1 || v === 5) && s > 2 ? 'hot' : v < 5 ? 'sky' : 'butter')),
        during(s, 0.8, 2.2, txt(212, 300, 'new cable', 17)),
        during(s, 2.4, 4.2, txt(180, 312, 'roots: 1 and 5', 19)),
        s > 5.6 && tag(s, 5.6, 180, 318, 'Now every root is 1', 20),
      );
    },
  ],
  [
    'In code: one list',
    14,
    `All the arrows fit in one list. Place 4 holds 3, the parent of 4. A root holds itself. To join two groups, change one number.`,
    (s) => {
      const parent = (v: number) => (v === 5 && s > 10.2 ? 1 : (UP[v] ?? v));
      const t = (v: number) => 0.4 + v * 0.35;
      const step = s < 5 ? -1 : Math.min(2, Math.floor((s - 5) / 1.3));
      const walk = [4, 3, 1].slice(0, step + 1);
      const finding = s > 5 && s < 9.2;
      return J(
        Object.entries(UP).map(([a, b]) => up(HIGH(+a), HIGH(b), finding && walk.includes(+a), 1, 21)),
        s > 9.6 && up(HIGH(5), HIGH(1), true, grow(s, 9.6, 10.4), 21),
        Object.keys(AT).map((v) => ball(...HIGH(+v), v, { r: 20, z: 17, c: finding && walk.includes(+v) ? 'hot' : 'lav' })),
        left(18, 236, 'parent of each', 15),
        range(7).map((i) => {
          const v = i + 1;
          const [x, y] = LIST(v);
          const from: Point = [(HIGH(v)[0] + HIGH(UP[v] ?? v)[0]) / 2, (HIGH(v)[1] + HIGH(UP[v] ?? v)[1]) / 2];
          const k = grow(s, t(v), t(v) + 0.7);
          return J(
            txt(x, y + 40, `${v}`, 15, 'fill:var(--dim)'),
            cell(x, y, '', { w: 43, h: 44, c: finding && walk.includes(v) ? 'hot' : v === 5 && s > 9.6 ? 'butter' : 'card' }),
            k > 0 && (k < 1 ? fly(txt(mix(from[0], x, k), mix(from[1], y, k) + 7, `${parent(v)}`, 20)) : txt(x, y + 7, `${parent(v)}`, 20)),
          );
        }),
        during(s, 5, 9, txt(226, 236, `root of 4: ${walk.join(' → ')}`, 16, ALERT)),
        during(s, 9.8, 99, txt(226, 236, 'join: 5 now holds 1', 16, ALERT)),
      );
    },
    'arrays-lists',
  ],
  [
    'A careless join',
    10,
    'But if we join without thinking, the arrows can form one long chain. To find the root of 6, we must take 5 hops.',
    (s) => {
      const hops = Math.max(0, Math.min(5, Math.floor((s - 4.2) / 0.65)));
      return J(
        range(6).map((i) => {
          const t = 0.3 + i * 0.6;
          // The newest root always becomes the top.
          return (
            s > t &&
            J(
              i > 0 && up(chain(i - 1), chain(i), hops >= i, grow(s, t, t + 0.5)),
              ball(...chain(i), 6 - i, { ...big, c: i === 0 && s > 3.9 ? 'hot' : hops >= i && i > 0 ? (i === 5 ? 'mint' : 'hot') : 'lav' }),
            )
          );
        }),
        fade(s, 3.9, 96, 90, 'find the root of 6', 17),
        s > 4.2 && txt(96, 124, `${hops} hop${hops === 1 ? '' : 's'}`, 20, ALERT),
      );
    },
  ],
  [
    'Small under big',
    9,
    `First fix: always put the smaller group under the bigger one. This is ${term('union-find-size', 'union by size')}. Fewer members move away from the root.`,
    (s) => {
      const k = grow(s, 2.6, 4);
      const A: Record<number, Point> = { 1: [124, 70], 2: [44, 170], 3: [124, 170], 4: [204, 170] };
      const B5: Point = [mix(292, 292, k), mix(70, 170, k)];
      const B6: Point = [292, mix(170, 262, k)];
      const join = s > 4;
      return J(
        [2, 3, 4].map((v) => up(A[v], A[1])),
        up(B6, B5),
        join && up(B5, A[1], true, grow(s, 4, 4.9)),
        [1, 2, 3, 4].map((v) => ball(...A[v], v, { ...big, c: join ? 'mint' : 'sky' })),
        ball(...B5, 5, { ...big, c: join ? 'mint' : 'butter' }),
        ball(...B6, 6, { ...big, c: join ? 'mint' : 'butter' }),
        txt(124, 30, join ? 'size 6' : 'size 4', 18),
        during(s, 0, 2.6, txt(292, 30, 'size 2', 18)),
        s > 5.6 && tag(s, 5.6, 128, 290, 'Only 5 and 6 go deeper', 18),
      );
    },
  ],
  [
    'Why chains stay short',
    11,
    'You move one hop further only when your group joins one at least as big. So it doubles or more. In a million: 19 hops at most.',
    (s) => {
      const T = 2.5;
      const at = (n: number) => 0.5 + (n - 1) * T;
      const stage = [1, 2, 3].filter((n) => s > at(n) + 1).length;
      return J(
        Object.entries(OVER).map(([a, b]) => {
          // Inside a group that arrives, the arrows are already there. The arrow from our group is new.
          const n = CAME[b];
          const joins = CAME[a] < n;
          return joins ? up(SEAT[a], SEAT[b], true, grow(s, at(n) + 0.6, at(n) + 1.2), 21) : s > at(n) + 0.3 && up(SEAT[a], SEAT[b], false, 1, 21);
        }),
        Object.keys(SEAT).map((v) => {
          const n = CAME[v];
          const k = n ? grow(s, at(n), at(n) + 0.4) : 1;
          return k > 0 && ball(...SEAT[v], '', { r: 20 * k, c: v === 'p' ? 'hot' : n > stage ? 'butter' : 'mint' });
        }),
        txt(250, 270, `${2 ** stage} member${stage ? 's' : ''}`, 20),
        txt(250, 298, `pink: ${stage} hop${stage === 1 ? '' : 's'}`, 20, ALERT),
        s > 7.6 && tag(s, 7.6, 196, 336, '19 doublings: 524,288', 18),
      );
    },
    'big-o',
  ],
  [
    'Shorten the path',
    12,
    `Second fix: after finding the root of 5, point everyone on that path straight to it. This is ${term('union-find-compress', 'path compression')}. Next time, it is one hop.`,
    (s) => {
      const from = (v: number): Point => [306 - (v - 1) * 63, 50 + (v - 1) * 58];
      const k = (v: number) => grow(s, 4.6 + (v - 2) * 0.15, 6 + (v - 2) * 0.15);
      const at = (v: number): Point => [mix(from(v)[0], STAR[v - 1][0], k(v === 1 ? 2 : v)), mix(from(v)[1], STAR[v - 1][1], k(v === 1 ? 2 : v))];
      const flat = s > 5.2;
      const walk = Math.floor((s - 0.5) / 0.85);
      const again = s > 7.8;
      return J(
        [2, 3, 4, 5].map((v) => up(at(v), at(flat ? 1 : v - 1), (!flat && 5 - v <= walk && s > 0.5) || (again && v === 5))),
        s > 0.5 && s < 3.9 && fly(dot(...follow(s, [0.5, 1.35, 2.2, 3.05, 3.9], [5, 4, 3, 2, 1].map(from)), 10, '#d9578f')),
        s > 7.8 && s < 8.8 && fly(dot(...move(s, 7.9, 8.8, STAR[4], STAR[0]), 10, '#d9578f')),
        range(5).map((i) => ball(...at(i + 1), i + 1, { ...big, c: i === 0 ? 'mint' : (!flat && 5 - i - 1 <= walk) || (again && i === 4) ? 'hot' : 'lav' })),
        during(s, 0.5, 4.5, txt(96, 90, `${Math.max(0, Math.min(4, walk))} hop${walk === 1 ? '' : 's'}`, 20)),
        s > 8.9 && tag(s, 8.9, 180, 300, 'Next time: 1 hop', 20),
      );
    },
  ],
  [
    'The cheapest network',
    13,
    `Link all towns for the least money. Try cables from cheapest to dearest, and skip one if both ends share a root. This is ${term('union-find-kruskal', 'Kruskal’s algorithm')}.`,
    (s) => {
      const T = 1.55;
      const i = Math.min(SORTED.length, Math.floor((s - 0.6) / T));
      const late = s > 0.6 + i * T + 0.8;
      const n = Math.max(0, i + (late ? 1 : 0));
      const root = ROOTS[Math.min(SORTED.length, n)];
      return J(
        COSTS.map(([e]) => {
          const j = SORTED.findIndex(([x]) => x === e);
          const took = j < n && TAKEN[j];
          const out = j < n && !TAKEN[j];
          return `<path class="wire" d="M${TOWN[e[0]]}L${TOWN[e[1]]}" stroke="${j === i && !late ? '#d9578f' : 'var(--line)'}" stroke-width="${took || j === i ? 5 : 1.6}" opacity="${out ? 0.2 : 1}"${took || j === i ? '' : ' stroke-dasharray="4 5"'}/>`;
        }),
        COSTS.map(([e, c]) => {
          const j = SORTED.findIndex(([x]) => x === e);
          return cell((TOWN[e[0]][0] + TOWN[e[1]][0]) / 2, (TOWN[e[0]][1] + TOWN[e[1]][1]) / 2, c, { w: 25, h: 23, z: 15, o: j < n && !TAKEN[j] ? 0.35 : 1 });
        }),
        Object.keys(TOWN).map((t) => ball(...TOWN[t], t, { r: 22, z: 18, c: PAINT[root[t]] })),
        SORTED.map(([e, c], j) => {
          const y = 40 + j * 38;
          return J(
            cell(260, y, `${e} ${c}`, {
              w: 62,
              h: 32,
              z: 16,
              c: j === i ? 'hot' : j < n ? (TAKEN[j] ? 'mint' : 'card') : 'card',
              o: j < n && !TAKEN[j] ? 0.5 : 1,
            }),
            j < n && left(298, y + 5, TAKEN[j] ? 'take' : 'skip', 15, TAKEN[j] ? '' : ALERT),
          );
        }),
        txt(122, 332, `total ${TOTAL(n)}`, 22),
        txt(266, 332, 'colour = root', 15),
      );
    },
    'greedy',
  ],
  [
    'It cannot undo',
    12,
    'Two cables are cut, and the groups come apart. But the arrows still show one root, because they never saved which cable made them.',
    (s) => {
      const L: Point[] = [
        [56, 96],
        [56, 220],
        [144, 96],
        [144, 220],
      ];
      const R: Point[] = [
        [270, 72],
        [222, 158],
        [314, 158],
        [314, 246],
      ];
      const cut = [grow(s, 2.6, 3.2), grow(s, 4, 4.6)];
      const apart = s > 4.6;
      const cable = (a: number, b: number, k = 0) => {
        const [[x, y], [u, v]] = [L[a], L[b]];
        const g = (1 - k * 0.5) / 2 + k * 0.12;
        return k === 0
          ? `<path class="wire" d="M${x} ${y}L${u} ${v}" stroke="var(--line)" stroke-width="5"/>`
          : `<path class="wire" d="M${x} ${y}L${mix(x, u, g)} ${y}M${u} ${v}L${mix(u, x, g)} ${v}" stroke="#d9578f" stroke-width="5" opacity="${1 - k * 0.5}"/>`;
      };
      const asked = s > 6;
      return J(
        txt(100, 34, 'real cables', 17),
        txt(268, 34, 'the arrows', 17),
        `<path d="M184 20V290" stroke="var(--line)" stroke-width="1.5" stroke-dasharray="3 5"/>`,
        cable(0, 1),
        cable(2, 3),
        cable(0, 2, cut[0]),
        cable(1, 3, cut[1]),
        up(R[1], R[0], false, 1),
        up(R[2], R[0], asked, 1),
        up(R[3], R[2], asked, 1),
        L.map((p, i) => ball(...p, i + 1, { ...big, c: apart && i > 1 ? 'butter' : 'sky' })),
        R.map((p, i) => ball(...p, i + 1, { ...big, c: asked && i !== 1 ? 'hot' : 'sky' })),
        during(s, 4.8, 99, txt(100, 280, 'two groups', 17)),
        during(s, 6.4, 99, txt(268, 290, 'root of 4: still 1', 17, ALERT)),
        s > 8.2 && tag(s, 8.2, 180, 332, 'Build it again, or use BFS', 19),
      );
    },
  ],
  [
    'Recap',
    10,
    'In an interview, think of this when links only get added and the question is “same group?” Say both fixes, and why one alone gives O(log n).',
    recap([
      ['Find', 'follow parents to the root'],
      ['Join', 'change one parent'],
      ['Keep it flat', 'small under big, shorten'],
      ['Cost', 'almost O(1) per step'],
      ['Same root?', 'the new link makes a loop'],
      ['Does not fit', 'cut links, or find a route'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Union find',
    summary: 'Are these two connected?',
    scenes: SCENES,
    more: [
      ['#graphs', 'BFS and DFS'],
      ['#trees', 'Binary search trees'],
    ],
  },
  words: {
    'union-find-kruskal': [
      'Kruskal’s algorithm',
      'Published by Joseph Kruskal in 1956. The result is a minimum spanning tree: the cheapest set of links that joins everything, with no loops.',
      'greedy',
    ],

    'union-find-root': ['Root', 'The member at the top of a group. It stands for the whole group. Two members with the same root are connected.'],
    'union-find-size': [
      'Union by size',
      'A member moves one step further from its root only when its group at least doubles. So n members are never more than log n steps away.',
    ],
    'union-find-compress': [
      'Path compression',
      'With both fixes, many operations together cost almost O(1) each. The exact name for it is the inverse Ackermann function, which stays below 5 for any real size.',
    ],
  },
  questions: [
    [
      'Cables are only cut, never added. Can you still use union find?',
      [
        'If you know all the cuts in advance, yes: work backwards in time.',
        'Start with the network after the last cut.',
        'Then put the cables back one by one, from the last cut to the first. Each one is now a join.',
        'If you must answer before the next cut is known, this trick does not work.',
      ],
    ],

    [
      'How do you join all cities with the cheapest total length of road?',
      [
        'Sort all possible roads by length, shortest first.',
        'Take a road only if its two ends have different roots, then join them.',
        'If the roots are the same, the road would only make a loop, so skip it.',
        'This is Kruskal’s algorithm. Sorting costs the most: O(E log E).',
      ],
    ],
    [
      'Land squares appear in water one by one. Count the islands after each.',
      [
        'Each new square starts as its own group, so add 1 to the count.',
        'Join it with each land neighbour.',
        'When two different roots are joined, take 1 off the count.',
        'This is much faster than counting the whole grid again each time.',
      ],
    ],
    [
      'Why not just use BFS?',
      [
        'For one question on a fixed network, BFS is fine.',
        'Here links keep arriving, and questions come in between.',
        'BFS would start again each time: O(V + E).',
        'But union find cannot give you the route, and it cannot remove a link.',
      ],
    ],
  ],
};
