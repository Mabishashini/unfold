import { term } from '../../content/terms';
import { mix, recap, tag, txt, type Point, type Scene } from '../../draw';
import { ALERT, bar, fade, grow, J, left, node, range } from '../../stories/kit';
import { arc, ball, during, spotX } from '../../stories/shapes';
import type { Page } from '..';

/** The parts of a small project. Each arrow goes from a part to the part that needs it. */
const AT: Record<string, Point> = {
  types: [88, 44],
  db: [272, 44],
  ui: [88, 126],
  api: [272, 126],
  app: [180, 204],
  tests: [180, 276],
};
const PARTS = Object.keys(AT);
const NEEDS: [string, string][] = [
  ['types', 'ui'],
  ['types', 'api'],
  ['db', 'api'],
  ['ui', 'app'],
  ['api', 'app'],
  ['app', 'tests'],
];
/** Kahn’s algorithm: the counts before each build, and the order that comes out. */
const run = (links: [string, string][]) => {
  const count = Object.fromEntries(PARTS.map((p) => [p, links.filter(([, b]) => b === p).length])) as Record<string, number>;
  const steps = [{ ...count }];
  const ready = PARTS.filter((p) => !count[p]);
  const order: string[] = [];
  while (ready.length) {
    const p = ready.shift()!;
    order.push(p);
    for (const [a, b] of links) if (a === p && !--count[b]) ready.push(b);
    steps.push({ ...count });
  }
  return { steps, order };
};
const GOOD = run(NEEDS);
const LOOP: [string, string][] = [...NEEDS, ['app', 'api']];
const STUCK = run(LOOP);

const W = 84;
const H = 40;
/** An arrow from the edge of one box to the edge of another. */
const arrow = (a: string, b: string, k = 1, on: unknown = false, bend = 0) => {
  const [p, q] = [AT[a], AT[b]];
  const [dx, dy] = [q[0] - p[0], q[1] - p[1]];
  const f = Math.min(dx ? (W / 2 + 4) / Math.abs(dx) : 9, dy ? (H / 2 + 4) / Math.abs(dy) : 9);
  return arc([p[0] + dx * f, p[1] + dy * f], [q[0] - dx * f, q[1] - dy * f], bend, { k, color: on ? '#d9578f' : 'var(--line)', w: on ? 3.5 : 2 });
};
const box = (p: string, c: string) => node(...AT[p], p, { c, w: W, h: H, z: 17 });
const count = (p: string, n: number, hot = false) => ball(AT[p][0] + W / 2 + 4, AT[p][1], n, { r: 13, z: 16, c: hot ? 'hot' : 'butter' });
const X = (i: number) => spotX(i, 6, 57);

/** What happens when the parts are built in the order of the alphabet. */
const ALPHABET: [string, string][] = [
  ['api', 'fails: no types, no db'],
  ['app', 'fails: no ui, no api'],
  ['db', 'built'],
  ['tests', 'fails: no app'],
  ['types', 'built'],
  ['ui', 'built'],
];

const SCENES: Scene[] = [
  [
    'Which part first?',
    10,
    'A project has six parts, and some need others to be built first. Build them from A to Z, and half of them fail.',
    (s) =>
      J(
        ALPHABET.map(([p, out], i) => {
          const t = 0.4 + i * 1.1;
          const y = 40 + i * 56;
          const bad = out !== 'built';
          const k = grow(s, t, t + 0.7);
          return J(
            node(62, y, p, { c: s > t + 0.7 ? (bad ? 'alarm' : 'mint') : 'card', w: 92, h: 42, z: 17 }),
            s > t && s < t + 0.9 && J(bar(124, y - 7, 216, 14, 'card'), bar(124, y - 7, 216 * k * (bad ? 0.5 : 1), 14, bad ? 'alarm' : 'mint')),
            during(s, t + 1, 99, left(128, y + 6, out, 17, bad ? ALERT : '')),
          );
        }),
      ),
  ],
  [
    'Draw what needs what',
    12,
    `Draw an arrow from each part to what needs it. We want a line where every arrow points forward: a ${term('topo-sort-order', 'topological order')}.`,
    (s) => {
      const k = grow(s, 4.9, 6.6);
      const order = (p: string) => GOOD.order.indexOf(p);
      return J(
        k === 0 && NEEDS.map(([a, b], i) => s > 0.9 + i * 0.6 && arrow(a, b, grow(s, 0.9 + i * 0.6, 1.5 + i * 0.6), true)),
        PARTS.map((p) => {
          const m = grow(s, 4.9 + order(p) * 0.16, 5.8 + order(p) * 0.16);
          const g = node(mix(AT[p][0], X(order(p)), m), mix(AT[p][1], 220, m), p, {
            c: order(p) % 2 ? 'sky' : 'lav',
            w: mix(W, 53, m),
            h: mix(H, 56, m),
            z: mix(17, 15, m),
          });
          return m > 0 && m < 1 ? `<g class="move">${g}</g>` : g;
        }),
        k === 1 &&
          NEEDS.map(([a, b], i) => {
            const far = X(order(b)) - X(order(a));
            const t = 6.7 + i * 0.3;
            return s > t && arc([X(order(a)) + 7, 188], [X(order(b)) - 7, 188], -far * 1.5, { k: grow(s, t, t + 0.4) });
          }),
        s > 9 && tag(s, 9, 180, 300, 'Every arrow goes right', 19),
      );
    },
    'graphs',
  ],
  [
    'Count the waiting',
    9,
    `How do we find such an order? For each part, count how many others it still waits for. This is ${term('topo-sort-kahn', 'Kahn’s algorithm')}.`,
    (s) => {
      const now = Math.floor((s - 0.6) / 0.85);
      return J(
        NEEDS.map(([a, b], i) => arrow(a, b, 1, i === now)),
        PARTS.map((p) => box(p, now >= 6 && !GOOD.steps[0][p] ? 'mint' : 'lav')),
        PARTS.map((p) => count(p, NEEDS.filter(([, b], i) => b === p && i <= now).length, NEEDS[now]?.[1] === p)),
        fade(s, 6.2, 180, 332, 'types and db wait for nothing', 18),
      );
    },
  ],
  [
    'Build at zero',
    14,
    'Anything at 0 can be built now. Build it, then take 1 off every part that was waiting for it. New zeros appear.',
    (s) => {
      const T = 1.9;
      const i = Math.floor((s - 0.5) / T);
      const t = 0.5 + i * T;
      const late = s > t + 1;
      const n = Math.min(6, i < 0 ? 0 : i + (late ? 1 : 0));
      const built = GOOD.order.slice(0, Math.min(6, i + 1));
      const now = i >= 0 && i < 6 ? GOOD.order[i] : '';
      return J(
        NEEDS.map(([a, b]) => (built.includes(a) && a !== now ? '' : arrow(a, b, 1, a === now))),
        PARTS.map((p) => box(p, p === now ? 'hot' : built.includes(p) ? 'mint' : GOOD.steps[n][p] ? 'lav' : 'butter')),
        PARTS.map((p) => !built.includes(p) && count(p, GOOD.steps[n][p], late && now !== '' && NEEDS.some(([a, b]) => a === now && b === p))),
        built.map((p, j) => {
          const a = 0.5 + j * T;
          const k = grow(s, a + 0.2, a + 1);
          const g = node(mix(AT[p][0], X(j), k), mix(AT[p][1], 330, k), p, { c: 'mint', w: mix(W, 54, k), h: 36, z: 15 });
          return k < 1 ? `<g class="move">${g}</g>` : g;
        }),
      );
    },
  ],
  [
    'Two at the same time',
    10,
    'When two parts are at 0 together, either order is right. Or build both at once. Six builds then take only four rounds.',
    (s) => {
      const rounds = [['types', 'db'], ['ui', 'api'], ['app'], ['tests']];
      return J(
        range(4).map((i) => txt(97 + i * 72, 62, `${i + 1}`, 17)),
        txt(30, 62, 'round', 15),
        range(2).map((w) => bar(56, 88 + w * 92, 296, 72, 'card', 0.6)),
        ['PC 1', 'PC 2'].map((w, i) => txt(30, 129 + i * 92, w, 15)),
        rounds.flatMap((parts, i) =>
          parts.map((p, w) => {
            const t = 0.5 + i * 1.6;
            const k = grow(s, t, t + 1.3);
            return s > t && J(bar(64 + i * 72, 98 + w * 92, 66 * k, 52, i % 2 ? 'sky' : 'mint'), txt(97 + i * 72, 130 + w * 92, p, 16));
          }),
        ),
        s > 7.2 && tag(s, 7.2, 180, 310, 'Same rule: wait for zero', 19),
      );
    },
  ],
  [
    'A circle has no start',
    10,
    `Now api also needs app. Each waits for the other, so neither reaches 0. Parts left over at the end mean there is a ${term('topo-sort-cycle', 'cycle')}.`,
    (s) => {
      const T = 1.5;
      const i = Math.floor((s - 2) / T);
      const n = Math.max(0, Math.min(3, i + 1));
      const built = STUCK.order.slice(0, n);
      const end = s > 2 + 3 * T + 0.4;
      return J(
        LOOP.map(([a, b], j) => {
          if (built.includes(a)) return '';
          const loop = (a === 'api' && b === 'app') || (a === 'app' && b === 'api');
          return arrow(a, b, j === 6 ? grow(s, 0.5, 1.3) : 1, loop && (end || j === 6), loop ? 20 : 0);
        }),
        PARTS.map((p) => box(p, built.includes(p) ? 'mint' : end && p !== 'tests' ? 'alarm' : STUCK.steps[n][p] ? 'lav' : 'butter')),
        PARTS.map((p) => !built.includes(p) && count(p, STUCK.steps[n][p] - (p === 'api' && s < 1.3 ? 1 : 0))),
        during(s, 0.5, 6.4, txt(180, 330, `${n} of 6 built`, 18)),
        end && tag(s, 2 + 3 * T + 0.4, 180, 328, 'Stuck at 3 of 6: a cycle', 19),
      );
    },
  ],
  [
    'Recap',
    10,
    'In an interview, hear “before”, “depends on” or “prerequisite”, and think of this. Always say what happens if there is a cycle.',
    recap([
      ['Input', 'one-way links, no cycle'],
      ['Count', 'how many each waits for'],
      ['Take a zero', 'then lower its neighbours'],
      ['Some left over', 'there is a cycle'],
      ['Cost', 'O(V + E) time, O(V) space'],
      ['Used for', 'builds, courses, pipelines'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Topological sort',
    summary: 'What must come before what',
    scenes: SCENES,
    more: [
      ['#graphs', 'BFS and DFS'],
      ['#union-find', 'Union find'],
    ],
  },
  words: {
    'topo-sort-order': [
      'Topological order',
      'A list of all the parts in which each one comes after everything it needs. There is often more than one right order.',
    ],
    'topo-sort-kahn': [
      'Kahn’s algorithm',
      'Published by Arthur Kahn in 1962. The number of links coming into a node is called its in-degree. A queue holds the nodes whose count is 0.',
    ],
    'topo-sort-cycle': ['Cycle', 'A path of links that comes back to where it began. No order can satisfy it, so build tools report an error.'],
  },
  questions: [
    [
      'You have courses with prerequisites. Can a student finish them all?',
      [
        'Each course is a node. Draw a link from a course to the ones that need it.',
        'Run Kahn’s algorithm and count how many courses come out.',
        'If all of them come out, the answer is yes, and the list is a valid order.',
        'If some are left over, there is a cycle, so no.',
      ],
    ],
    [
      'How can depth first search give the same kind of order?',
      [
        'Visit everything a node leads to first. Then add the node to a list.',
        'At the end, reverse the list.',
        'If you meet a node that is still on the current path, there is a cycle.',
      ],
    ],
    [
      'You want the order that comes first in the alphabet. What changes?',
      [
        'Several nodes can be at 0 at the same time.',
        'Keep them in a min heap instead of a queue.',
        'Always take the smallest one.',
        'The cost becomes O(E + V log V).',
      ],
    ],
  ],
};
