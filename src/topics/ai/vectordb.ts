import { term } from '../../content/terms';
import { mix, recap, show, tag, type Point, type Scene } from '../../draw';
import { ALERT, dot, fade, grow, J, range } from '../../stories/kit';
import { axes, follow, plot, shape } from '../../stories/shapes';
import type { Page } from '..';

const PINK = '#d9578f';
const LINE = '#8d76c4';
/** Points on a loose grid: always the same, but not in neat rows. */
const COLS = 7;
const P: Point[] = range(35).map((i) => {
  const [c, r] = [i % COLS, Math.floor(i / COLS)];
  return [42 + c * 46 + (((i * 37) % 23) - 11) * 1.1, 44 + r * 54 + (((i * 53) % 25) - 12) * 1.1];
});
const far = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const nearest = (q: Point, n: number, from = P) =>
  range(from.length)
    .sort((a, b) => far(from[a], q) - far(from[b], q))
    .slice(0, n);
const Q: Point = [252, 196];
const TOP = nearest(Q, 3);
/** Each point is linked to its four nearest. */
const LINKS = P.flatMap((p, i) =>
  nearest(p, 5)
    .slice(1)
    .map((j): [number, number] => [Math.min(i, j), Math.max(i, j)]),
).filter(([a, b], i, all) => all.findIndex(([c, d]) => a === c && b === d) === i);
const friends = (i: number) => LINKS.filter((l) => l.includes(i)).map(([a, b]) => (a === i ? b : a));
/** Walk: always go to the linked point that is closest to the question, and stop when none is closer. */
const walk = (start: number, q: Point) => {
  const way = [start];
  for (;;) {
    const at = way.at(-1)!;
    const next = friends(at).sort((a, b) => far(P[a], q) - far(P[b], q))[0];
    if (far(P[next], q) >= far(P[at], q)) return way;
    way.push(next);
  }
};
const WAY = walk(0, Q);
/** Every point the walk had to measure: where it stood, and all the links from there. */
const MEASURED = new Set(WAY.flatMap((i) => [i, ...friends(i)])).size;
const question = (x: number, y: number, o = 1) =>
  `<g opacity="${o}">${shape(`M${x} ${y - 13}L${x + 13} ${y}L${x} ${y + 13}L${x - 13} ${y}z`, PINK, { line: '#fff', w: 2 })}</g>`;
const web = (o = 0.5) => LINKS.map(([a, b]) => shape(`M${P[a]}L${P[b]}`, 'none', { line: 'line', w: 1.3, o })).join('');

/** Three floors of the layered graph, seen from the side: [x, y] on a tilted plate. */
const floor = (l: number, x: number, d: number): Point => [44 + x * 250 + d * 34, 98 + l * 92 - d * 52];
const FLOORS: [number, number][][] = [
  [
    [0.06, 0.4],
    [0.56, 0.2],
  ],
  [
    [0.06, 0.4],
    [0.34, 0.8],
    [0.56, 0.2],
    [0.8, 0.5],
  ],
  [
    [0.06, 0.4],
    [0.18, 0.85],
    [0.25, 0.15],
    [0.34, 0.8],
    [0.45, 0.45],
    [0.56, 0.2],
    [0.66, 0.85],
    [0.8, 0.5],
    [0.9, 0.2],
    [0.97, 0.95],
  ],
];
/** One hop on each floor, and a drop to the same point on the floor below. */
const DOWN: Point[] = [floor(0, 0.06, 0.4), floor(0, 0.56, 0.2), floor(1, 0.56, 0.2), floor(1, 0.8, 0.5), floor(2, 0.8, 0.5), floor(2, 0.9, 0.2)];
const DOWN_AT = [3, 4.5, 5.3, 6.5, 7.3, 8.3];
const GOAL = floor(2, 0.98, 0.38);

const SCENES: Scene[] = [
  [
    'Closest to this',
    8.4,
    `An AI gives every document a place on a map, by meaning. To search, put the question there too and take its ${term('vectordb-nn', 'nearest neighbours')}. But how to find them fast?`,
    (s) => {
      // The circle ends between the third and the fourth nearest point.
      const [third, fourth] = nearest(Q, 4).slice(2);
      const r = (far(P[third], Q) + far(P[fourth], Q)) / 2;
      const k = grow(s, 2.4, 5);
      return J(
        k > 0 && `<circle cx="${Q[0]}" cy="${Q[1]}" r="${r * k}" fill="var(--hot)" opacity=".35"/>`,
        P.map((p, i) =>
          dot(p[0], p[1], TOP.includes(i) && far(p, Q) < r * k ? 10 : 7, TOP.includes(i) && far(p, Q) < r * k ? '#58b98f' : LINE, show(s, (i % 9) * 0.12)),
        ),
        s > 1.4 && question(Q[0], Q[1], show(s, 1.4)),
        fade(s, 5.4, 180, 326, 'The three best matches', 18),
      );
    },
    'embeddings',
  ],
  [
    'The exact way',
    10,
    'Simplest: measure the distance to every point. With 10 million documents of 1,000 numbers each, one search needs 10 billion multiplications.',
    (s) => {
      const n = Math.min(35, Math.floor(Math.max(0, s - 0.5) * 6));
      const now = Math.min(34, n);
      return J(
        n < 35 && shape(`M${Q}L${P[now]}`, 'none', { line: PINK, w: 2.5 }),
        P.map((p, i) => dot(p[0], p[1], i === now && n < 35 ? 9 : 7, n >= 35 && TOP.includes(i) ? '#58b98f' : i < n ? '#ec7fae' : LINE)),
        question(Q[0], Q[1]),
        fade(s, 0.5, 180, 316, `${n} of 35 measured`, 18),
        fade(s, 7, 180, 344, 'Correct, but the work grows with the data', 15.5),
      );
    },
  ],
  [
    'Link the neighbours',
    10.5,
    `So prepare first: link each point to a few close ones. To search, start anywhere, hop to the linked point nearest the question, and stop when none is closer.`,
    (s) => {
      const stops = WAY.map((_, i) => 2.6 + i * 1);
      const at = follow(
        s,
        stops,
        WAY.map((i) => P[i]),
      );
      const gone = WAY.filter((_, i) => s >= stops[i]);
      return J(
        web(0.55 * grow(s, 0.3, 1.8)),
        gone.length > 0 && shape(`M${gone.map((i) => P[i]).join('L')}L${at}`, 'none', { line: '#ec7fae', w: 5 }),
        P.map((p) => dot(p[0], p[1], 7, LINE)),
        question(Q[0], Q[1]),
        s > 2 && dot(at[0], at[1], 10, PINK, show(s, 2)),
        s > stops.at(-1)! + 0.3 && fade(s, stops.at(-1)! + 0.3, 180, 326, `${WAY.length - 1} hops, ${MEASURED} of 35 measured`, 18),
      );
    },
    'graphs',
  ],
  [
    'Add fast lanes',
    11.4,
    `${term('vectordb-hnsw', 'HNSW')} stacks several of these graphs. The top has few points and long jumps. Each level down has more points and shorter steps.`,
    (s) => {
      const at = follow(s, DOWN_AT, DOWN);
      return J(
        range(3).map((i) => {
          const l = 2 - i;
          const o = show(s, 0.3 + l * 0.7);
          return (
            o > 0 &&
            `<g opacity="${o}">${shape(`M${floor(l, 0, 0)}L${floor(l, 1, 0)}L${floor(l, 1, 1)}L${floor(l, 0, 1)}z`, ['hot', 'lav', 'sky'][l], { o: 0.75 })}${shape(
              `M${FLOORS[l].map(([x, d]) => floor(l, x, d)).join('L')}`,
              'none',
              { line: 'line', w: 1.4 },
            )}${FLOORS[l].map(([x, d]) => dot(...floor(l, x, d), 6, LINE)).join('')}</g>`
          );
        }),
        question(GOAL[0], GOAL[1]),
        s > 3 && shape(`M${DOWN.filter((_, i) => s >= DOWN_AT[i]).join('L')}L${at}`, 'none', { line: PINK, w: 4 }),
        s > 2.6 && dot(at[0], at[1], 10, PINK, show(s, 2.6)),
        fade(s, 8.8, 180, 330, 'Far first, then close', 18),
      );
    },
  ],
  [
    'It can miss one',
    10.3,
    `The walk checks only a few points, so it can miss a close one. This is ${term('vectordb-ann', 'approximate')} search. ${term('vectordb-recall', 'Recall')} is the share of true neighbours it found.`,
    (s) =>
      J(
        range(10).map((i) => {
          const a = 0.5 + i * 0.55;
          const t = (i / 10) * 2 * Math.PI + 0.3;
          const r = 76 + ((i * 29) % 34);
          const p: Point = [180 + r * Math.cos(t), 136 + r * Math.sin(t)];
          const miss = i === 6;
          const k = grow(s, a, a + 0.5);
          return J(
            !miss && k > 0 && shape(`M180 136L${mix(180, p[0], k)} ${mix(136, p[1], k)}`, 'none', { line: '#ec7fae', w: 2 }),
            dot(p[0], p[1], 10, !miss && s > a + 0.5 ? '#58b98f' : LINE),
            miss && s > 6.4 && `<circle cx="${p[0]}" cy="${p[1]}" r="18" fill="none" stroke="${PINK}" stroke-width="3"/>`,
            miss && fade(s, 6.4, p[0] - 24, p[1] - 28, 'missed', 16, ALERT),
          );
        }),
        question(180, 136),
        fade(s, 6.4, 180, 290, 'Found 9 of the 10 closest', 17),
        s > 7.6 && tag(s, 7.6, 180, 328, 'Recall 90%', 20),
      ),
  ],
  [
    'The knob',
    11,
    'Look at more points, and recall goes up, but each search takes longer. You choose the spot by testing with your own data.',
    (s) => {
      const k = grow(s, 0.5, 3);
      const t = s < 3.4 ? 0.06 : mix(0.06, 0.94, grow(s, 3.4, 5.6)) - 0.5 * grow(s, 6.4, 7.8);
      const f = (v: number) => 0.96 * (1 - Math.exp(-5.2 * v)) + 0.02;
      return J(
        axes(56, 290, 276, 210, 'time for one search', 'recall'),
        plot(56, 290, 270, 210, f, k),
        s > 3.1 &&
          J(
            shape(`M${56 + t * 270} 290V${290 - 210 * f(t)}H56`, 'none', { line: 'line', w: 2, more: 'stroke-dasharray="5 6"' }),
            dot(56 + t * 270, 290 - 210 * f(t), 12, PINK),
          ),
        s > 7.8 && tag(s, 7.8, 264, 180, 'Good enough', 17),
        fade(s, 8.4, 264, 220, 'The last bit', 15),
        fade(s, 8.4, 264, 240, 'costs the most', 15),
      );
    },
  ],
  [
    'Recap',
    9.5,
    'In an interview, say you would start simple. For small data, exact search or an add-on to your current database is often enough.',
    recap([
      ['Search', 'find the nearest points'],
      ['Exact', 'right, but checks them all'],
      ['HNSW', 'hop along links, in layers'],
      ['Recall', 'true matches it found'],
      ['Trade-off', 'recall, speed and memory'],
      ['Also needed', 'filters, updates, deletes'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Vector databases',
    summary: 'Search by meaning',
    scenes: SCENES,
    more: [
      ['#embeddings', 'Embeddings'],
      ['#rag', 'RAG'],
    ],
  },
  words: {
    'vectordb-nn': [
      'Nearest neighbours',
      'The stored points closest to a given point. A vector is just a list of numbers, such as an embedding.',
      'embeddings',
    ],
    'vectordb-hnsw': [
      'HNSW',
      'Hierarchical Navigable Small World, a popular index for vectors. It is fast, but it keeps the links in memory, and changing or deleting many points costs extra work.',
    ],
    'vectordb-ann': [
      'Approximate search',
      'Gives almost the best answer much faster. For search by meaning that is usually fine, because closeness is itself a rough measure.',
    ],
    'vectordb-recall': [
      'Recall',
      'True neighbours found, divided by all true neighbours. To measure it, run exact search on some sample questions and compare.',
    ],
  },
  questions: [
    [
      'Why not use a normal database index for vectors?',
      [
        'A B-tree sorts by one order. A vector has hundreds of directions, and no single order keeps close points together.',
        'With so many directions, methods that cut space into boxes end up visiting most boxes.',
        'So we use approximate indexes, such as HNSW, and accept a small loss.',
      ],
    ],
    [
      'You need the nearest documents, but only from one customer. What is hard?',
      [
        'If you search first and filter later, all ten results may belong to other customers.',
        'If you filter first, the links of the graph may lead through points you must skip.',
        'Many systems filter during the walk, or keep a separate index for each customer.',
        'For a small customer, exact search over only their rows is simple and fast.',
      ],
    ],
    [
      'When do you need a separate vector database?',
      [
        'Not at the start. Popular databases have vector add-ons, such as pgvector for PostgreSQL.',
        'One database keeps text, permissions and vectors in step.',
        'Move when size, memory, speed or update rate no longer fits, and you have measured it.',
      ],
    ],
  ],
};
