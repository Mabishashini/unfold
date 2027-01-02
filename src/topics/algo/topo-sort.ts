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

/** Minutes to build each part. A part starts when the last thing it needs is ready. */
const TAKES: Record<string, number> = { types: 2, db: 3, ui: 4, api: 6, app: 3, tests: 5 };
const BEGIN: Record<string, number> = {};
/** The part that each one waited for the longest. */
const LATEST: Record<string, string> = {};
for (const p of GOOD.order) {
  BEGIN[p] = 0;
  for (const [a, b] of NEEDS)
    if (b === p && BEGIN[a] + TAKES[a] > BEGIN[p]) {
      BEGIN[p] = BEGIN[a] + TAKES[a];
      LATEST[p] = a;
    }
}
const LONGEST = Math.max(...PARTS.map((p) => BEGIN[p] + TAKES[p]));
const CHAIN = [PARTS.find((p) => BEGIN[p] + TAKES[p] === LONGEST)!];
while (LATEST[CHAIN[0]]) CHAIN.unshift(LATEST[CHAIN[0]]);

/** Depth first search: the path we stand on after each step, and the parts finished so far. It stops at the first loop. */
type Dive = { path: string[]; done: string[]; loop: string };
const dive = (links: [string, string][]) => {
  const log: Dive[] = [];
  const done: string[] = [];
  let loop = '';
  const go = (p: string, path: string[]) => {
    const here = [...path, p];
    log.push({ path: here, done: [...done], loop });
    for (const [a, b] of links) {
      if (a !== p || loop || done.includes(b)) continue;
      if (here.includes(b)) {
        loop = b;
        log.push({ path: here, done: [...done], loop });
        return;
      }
      go(b, here);
    }
    if (loop) return;
    done.push(p);
    log.push({ path, done: [...done], loop });
  };
  for (const p of PARTS) if (!done.includes(p) && !loop) go(p, []);
  return log;
};
const DEEP = dive(NEEDS);
const CAUGHT = dive(LOOP);
/** What must be built again when one part changes: everything its arrows lead to. */
const AFTER: [string, number][] = [['db', 0]];
for (const [p, d] of AFTER) for (const [a, b] of NEEDS) if (a === p && !AFTER.some(([q]) => q === b)) AFTER.push([b, d + 1]);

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
    'The longest chain',
    12,
    `Each part starts when the last thing it needs is ready. The chain db, api, app, tests takes 17 minutes. More computers cannot beat this ${term('topo-sort-critical', 'critical path')}.`,
    (s) => {
      const U = 15.4;
      const X0 = 78;
      const now = Math.max(0, Math.min(LONGEST, (s - 0.6) / 0.4));
      const end = s > 0.6 + LONGEST * 0.4 + 0.4;
      return J(
        range(4).map((i) => `<path d="M${X0 + i * 5 * U} 40V302" stroke="var(--line)" stroke-width="1.5" stroke-dasharray="3 5" opacity=".6"/>`),
        range(4).map((i) => txt(X0 + i * 5 * U, 28, `${i * 5}`, 15)),
        txt(36, 28, 'minute', 15),
        GOOD.order.map((p, i) => {
          const y = 62 + i * 43;
          const w = Math.min(TAKES[p], now - BEGIN[p]) * U;
          const key = end && CHAIN.includes(p);
          return J(
            txt(36, y + 6, p, 16),
            now > BEGIN[p] && bar(X0 + BEGIN[p] * U, y - 16, w, 32, key ? 'hot' : 'mint'),
            now >= BEGIN[p] + TAKES[p] && txt(X0 + (BEGIN[p] + TAKES[p] / 2) * U, y + 6, `${TAKES[p]}`, 16),
          );
        }),
        !end && `<path d="M${X0 + now * U} 40V302" stroke="#d9578f" stroke-width="3"/>`,
        end && tag(s, 0.6 + LONGEST * 0.4 + 0.4, 180, 330, `${CHAIN.map((p) => TAKES[p]).join(' + ')} = ${LONGEST} minutes`, 20),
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
    'Or go deep first',
    14,
    'Depth first search also gives an order. Follow the arrows to the end. When nothing is left after a part, put it at the front of the line.',
    (s) => {
      const T = 0.95;
      const i = Math.min(DEEP.length - 1, Math.floor((s - 0.5) / T));
      const { path, done } = i < 0 ? { path: [] as string[], done: [] as string[] } : DEEP[i];
      const t = 0.5 + i * T;
      return J(
        NEEDS.map(([a, b]) => arrow(a, b, 1, path.includes(a) && path[path.indexOf(a) + 1] === b)),
        PARTS.map((p) => box(p, done.includes(p) ? 'mint' : p === path.at(-1) ? 'hot' : path.includes(p) ? 'butter' : 'lav')),
        done.map((p, j) => {
          const k = j === done.length - 1 ? grow(s, t, t + 0.7) : 1;
          const g = node(mix(AT[p][0], X(5 - j), k), mix(AT[p][1], 330, k), p, { c: 'mint', w: mix(W, 54, k), h: 36, z: 15 });
          return k < 1 ? `<g class="move">${g}</g>` : g;
        }),
      );
    },
    'graphs',
  ],
  [
    'Name the loop',
    11,
    'Which parts form the circle? In the same search, an arrow back to a part still on the current path closes a loop. Good tools print that path.',
    (s) => {
      const T = 1.1;
      const i = Math.max(0, Math.min(CAUGHT.length - 1, Math.floor((s - 0.5) / T)));
      const { path, done, loop } = CAUGHT[i];
      const ring = loop ? path.slice(path.indexOf(loop)) : [];
      const end = s > 0.5 + (CAUGHT.length - 1) * T + 0.8;
      const last = 0.5 + (CAUGHT.length - 1) * T;
      return J(
        LOOP.map(([a, b]) => {
          const back = loop !== '' && a === path.at(-1) && b === loop;
          const on = path.includes(a) && path[path.indexOf(a) + 1] === b;
          const both = (a === 'api' && b === 'app') || (a === 'app' && b === 'api');
          return J(arrow(a, b, 1, on, both ? 20 : 0), back && arrow(a, b, grow(s, last, last + 0.7), true, 20));
        }),
        PARTS.map((p) =>
          box(p, end && ring.includes(p) ? 'alarm' : done.includes(p) ? 'mint' : p === path.at(-1) ? 'hot' : path.includes(p) ? 'butter' : 'lav'),
        ),
        !end && txt(180, 332, done.length ? 'yellow = on the path, green = done' : 'yellow = on the path', 16),
        end && tag(s, last + 0.8, 180, 332, [...ring, loop].join(' → '), 21),
      );
    },
  ],
  [
    'Change one part',
    10,
    'Now you edit db. Follow the arrows: only api, app and tests must be built again. The rest is reused. Make and Bazel save time this way.',
    (s) => {
      const level = (p: string) => AFTER.find(([q]) => q === p)?.[1] ?? 9;
      const t = (d: number) => 1 + d * 1.5;
      return J(
        NEEDS.map(([a, b]) => arrow(a, b, 1, false)),
        NEEDS.map(([a, b]) => level(a) < 9 && arrow(a, b, grow(s, t(level(a)) + 0.4, t(level(a)) + 1.4), true)),
        PARTS.map((p) => box(p, s > t(level(p)) ? (level(p) ? 'hot' : 'butter') : s > 7 && level(p) === 9 ? 'mint' : 'lav')),
        during(s, 1, 99, txt(334, 50, 'edit', 16, ALERT)),
        during(s, 7, 99, txt(54, 176, 'both reused', 15)),
        s > 7 && tag(s, 7, 180, 332, 'Build 4 parts, not 6', 20),
      );
    },
    'cicd',
  ],
  [
    'Recap',
    10,
    'In an interview, hear “before”, “depends on” or “prerequisite” and think of this. Say what happens with a cycle before they ask.',
    recap([
      ['The idea', 'build what waits for 0'],
      ['Or with DFS', 'finished last goes first'],
      ['Some left over', 'there is a cycle'],
      ['Least time', 'the longest chain'],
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
    'topo-sort-critical': [
      'Critical path',
      'The longest chain of work that must happen one after another. To finish sooner, make something on this chain faster. Speeding up anything else changes nothing.',
    ],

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
      'Kahn’s algorithm or depth first search: which would you choose?',
      [
        'Both cost O(V + E).',
        'Kahn’s shows which parts can run at the same time, and has no deep recursion.',
        'Depth first search can name the loop, because it holds the current path.',
        'In depth first search, a plain visited set is not enough. You need: new, on the path, finished.',
      ],
    ],
    [
      'Every task has a length, and you have plenty of workers. How soon can all of it be done?',
      [
        'Go through the tasks in topological order.',
        'Start of a task = the latest finish among the tasks it needs.',
        'The answer is the largest finish time: the longest chain.',
        'In a graph with loops this does not work, and the longest simple path is a very hard problem.',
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
