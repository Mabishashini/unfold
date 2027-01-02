import { term } from '../../content/terms';
import { clamp, recap, tag, txt, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, J, left, node, range, wire } from '../../stories/kit';
import { axes, during, move, plot, shape } from '../../stories/shapes';
import type { Page } from '..';

/** Objects of a small shopping app, and who points to whom. */
type Thing = [x: number, y: number, label: string];
const THINGS: Thing[] = [
  [144, 46, 'App'],
  [50, 128, 'Asha'],
  [144, 128, 'Prices'],
  [272, 128, 'Cart'],
  [50, 218, 'Photo'],
  [230, 218, 'Pen'],
  [309, 218, 'Bag'],
];
const LINKS: [number, number][] = [
  [0, 1],
  [0, 2],
  [0, 3],
  [1, 4],
  [3, 5],
  [3, 6],
];
const DEAD = [3, 5, 6];
const web = (colour: (i: number) => string, cut: boolean, fadeOut = 1, extra = '') =>
  J(
    LINKS.map(([a, b]) => {
      const [p, q] = [THINGS[a], THINGS[b]];
      if (cut && b === 3) return '';
      const wireO = DEAD.includes(b) ? fadeOut : 1;
      return wireO > 0 && `<g opacity="${wireO}">${wire([p[0] + (q[0] - p[0]) * 0.26, p[1] + 24], [q[0], q[1] - 24], true)}</g>`;
    }),
    THINGS.map(([x, y, t], i) => node(x, y, t, { c: colour(i), w: 76, h: 42, z: 15, o: DEAD.includes(i) ? fadeOut : 1 })),
    extra,
  );

const SCENES: Scene[] = [
  [
    'Memory fills up',
    9.5,
    `Every request makes new ${term('garbage-collection-object', 'objects')} in memory. Most are useless a moment later. If nobody clears them, the program runs out.`,
    (s) => {
      const n = Math.min(48, Math.floor(Math.max(0, s - 0.3) * 7));
      return J(
        range(48).map((i) => {
          const x = 46 + (i % 8) * 38.3;
          const y = 52 + Math.floor(i / 8) * 40;
          const keep = i % 11 === 3;
          const old = i < n - 7;
          return `<rect x="${x - 16}" y="${y - 17}" width="32" height="34" rx="9" fill="var(--${i >= n ? 'card' : keep ? 'mint' : old ? 'line' : 'hot'})" opacity="${i >= n ? 0.5 : old && !keep ? 0.45 : 1}"/>`;
        }),
        s > 7.4
          ? tag(s, 7.4, 180, 322, 'Out of memory', 19)
          : J(
              dot(40, 318, 8, 'var(--hot)'),
              left(54, 323, 'new', 15),
              dot(122, 318, 8, 'var(--mint)'),
              left(136, 323, 'in use', 15),
              dot(218, 318, 8, '#b9a5df'),
              left(232, 323, 'not needed', 15),
            ),
      );
    },
    'memory-disk',
  ],
  [
    'What is garbage?',
    9.5,
    `The app drops its link to the cart. Now no path leads there from the program’s ${term('garbage-collection-root', 'roots')}, so it can never be used again. That is garbage.`,
    (s) => {
      const cut = s > 3.2;
      return web(
        (i) => (i === 0 ? 'mint' : cut && DEAD.includes(i) ? 'card' : 'lav'),
        cut,
        1,
        J(
          s > 0.5 && !cut && txt(276, 62, 'cart = null', 16, ALERT),
          cut &&
            during(
              s,
              3.2,
              99,
              J(
                txt(276, 62, 'link removed', 15, ALERT),
                `<rect x="186" y="96" width="166" height="150" rx="22" fill="none" stroke="#a83a74" stroke-width="2.5" stroke-dasharray="8 7"/>`,
              ),
            ),
          fade(s, 4.4, 270, 274, 'nobody can reach these', 15),
          fade(s, 6.6, 180, 330, 'The cart still has links, but it is lost', 17),
        ),
      );
    },
  ],
  [
    'Mark and sweep',
    9.5,
    'First it marks everything it can reach. Then it sweeps away the rest, and that memory is free for new objects.',
    (s) => {
      const marked = [0.5, 1.5, 2.3, 99, 3.3, 99, 99];
      const gone = 1 - grow(s, 5.4, 6.4);
      return web(
        (i) => (s > marked[i] ? 'mint' : 'card'),
        true,
        gone,
        J(
          THINGS.map(
            ([x, y], i) =>
              s > marked[i] &&
              s < marked[i] + 0.9 &&
              `<circle cx="${x}" cy="${y}" r="${44}" fill="none" stroke="#d9578f" stroke-width="2.5" opacity="${1 - clamp((s - marked[i]) / 0.9)}"/>`,
          ),
          node(98, 312, '1. mark', { c: s > 0.4 && s < 4.6 ? 'hot' : 'card', w: 140, h: 48, z: 18 }),
          node(262, 312, '2. sweep', { c: s > 4.6 ? 'hot' : 'card', w: 140, h: 48, z: 18 }),
          fade(s, 6.8, 272, 174, 'free again', 18),
        ),
      );
    },
  ],
  [
    'Most objects die young',
    11.5,
    `Many collectors use ${term('garbage-collection-generation', 'generations')}. They clean the small young area often. Objects that survive move to the old area, which is cleaned rarely.`,
    (s) => {
      const keep = [5, 14];
      const round = s < 4.4 ? 0 : 1;
      const t = s - round * 4.4;
      const n = Math.floor(clamp((t - 0.3) / 1.8) * 18);
      const clean = grow(t, 2.4, 2.9);
      const go = (j: number) => move(t, 3, 4, [44 + (keep[j] % 9) * 34, 84 + Math.floor(keep[j] / 9) * 40], [44 + (round * 2 + j) * 34, 246]);
      const box = (x: number, y: number, c: string, o = 1) =>
        `<rect x="${x - 14}" y="${y - 15}" width="28" height="30" rx="8" fill="var(--${c})" opacity="${o}"/>`;
      return J(
        bar(18, 54, 324, 104, 'peach', 0.7),
        left(22, 42, 'Young: cleaned often', 16),
        bar(18, 214, 324, 104, 'sky', 0.9),
        `<text x="338" y="202" text-anchor="end" style="font-size:16px;font-weight:500">Old: cleaned rarely</text>`,
        t < 3 && range(n).map((i) => !keep.includes(i) && clean < 1 && box(44 + (i % 9) * 34, 84 + Math.floor(i / 9) * 40, 'card', 1 - clean)),
        s > 8.9 && range(Math.min(12, Math.floor((s - 8.9) * 8))).map((i) => box(44 + (i % 9) * 34, 84 + Math.floor(i / 9) * 40, 'card')),
        keep.map((k, j) => {
          const [x, y] = go(j);
          return n > k && box(x, y, 'mint');
        }),
        round === 1 && keep.map((_, j) => box(44 + j * 34, 246, 'mint')),
        fade(s, 2.6, 288, 42, s < 4.4 ? 'clean 1' : 'clean 2', 15, ALERT),
      );
    },
  ],
  [
    'The pause',
    9.5,
    `While it works, the collector may stop the whole program. A request that arrives then must wait. Newer collectors do most work alongside the program.`,
    (s) => {
      const k = clamp((s - 0.3) / 6.6);
      const row = (y: number, name: string, stops: [number, number][], side: boolean) =>
        J(
          left(24, y - 34, name, 16),
          bar(24, y - 20, 312 * k, 40, 'mint'),
          stops.map(([a, b]) => k > a && `<rect x="${24 + 312 * a}" y="${y - 20}" width="${312 * (Math.min(k, b) - a)}" height="40" fill="var(--alarm)"/>`),
          side && k > 0.3 && bar(24 + 312 * 0.3, y + 26, 312 * (Math.min(k, 0.72) - 0.3), 18, 'butter'),
        );
      return J(
        row(96, 'Stop everything', [[0.4, 0.68]], false),
        k > 0.62 && txt(192, 102, 'paused', 15),
        s > 4.2 && J(dot(178, 138, 7, '#d9578f'), txt(178, 166, 'Ravi’s request waits', 15)),
        row(
          256,
          'Work alongside',
          [
            [0.3, 0.325],
            [0.71, 0.735],
          ],
          true,
        ),
        fade(s, 4.6, 183, 322, 'collector, on another core', 15),
      );
    },
    'process-thread',
  ],
  [
    'It can still leak',
    10,
    `It clears only what nobody can reach. If a list keeps every old session, those stay forever. That is a ${term('garbage-collection-leak', 'memory leak')}.`,
    (s) => {
      const f = (t: number) => 0.12 + t * 0.62 + 0.2 * ((t * 7) % 1);
      const k = clamp((s - 0.3) / 6.4);
      return J(
        axes(36, 290, 300, 206, 'time', 'memory used'),
        shape('M36 92H336', 'none', { line: '#a83a74', w: 2, more: 'stroke-dasharray="7 7"' }),
        txt(290, 80, 'limit', 15, ALERT),
        plot(36, 290, 300, 206, f, k),
        during(s, 3, 99, shape(`M36 ${290 - 206 * 0.12}L${36 + 300} ${290 - 206 * 0.74}`, 'none', { line: '#8d76c4', w: 2.5, more: 'stroke-dasharray="3 7"' })),
        fade(s, 4, 248, 236, 'left after', 15),
        fade(s, 4, 248, 256, 'each clean', 15),
        s > 7 && tag(s, 7, 130, 130, 'rising: a leak', 16),
      );
    },
    'caching',
  ],
  [
    'Recap',
    8,
    'In an interview, say “reachable”, not “in use”. It explains both how collection works and why leaks still happen.',
    recap([
      ['Garbage', 'what roots cannot reach'],
      ['Mark', 'follow every link'],
      ['Sweep', 'free the rest'],
      ['Generations', 'clean the young often'],
      ['The cost', 'pauses, extra work'],
      ['A leak', 'a link you forgot'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Garbage collection',
    summary: 'Clearing memory nobody uses',
    scenes: SCENES,
    more: [
      ['#memory-disk', 'Memory and storage'],
      ['#compilers', 'Compilers and interpreters'],
    ],
  },
  words: {
    'garbage-collection-object': [
      'Object',
      'A piece of data a program makes while running, such as a user, a list or a piece of text. Objects live in a part of memory called the heap.',
    ],
    'garbage-collection-root': ['Roots', 'The places a program can always start from: variables of functions that are running now, and global variables.'],
    'garbage-collection-generation': ['Generations', 'Groups of objects by age. Java, .NET and JavaScript engines use them. Go’s standard collector does not.'],
    'garbage-collection-leak': [
      'Memory leak',
      'Memory that is no longer useful but never gets freed. Common causes: caches with no limit, and listeners that are never removed.',
      'caching',
    ],
  },
  questions: [
    [
      'How does a garbage collector decide what to remove?',
      [
        'It starts at the roots: variables in use now, and global ones.',
        'It follows every reference and marks each object it reaches.',
        'Everything not marked is freed. Some collectors also move the rest together to close the gaps.',
        'It looks at reachability. It cannot know what you still plan to use.',
      ],
    ],
    [
      'Why not just count how many links point to each object?',
      [
        'That is reference counting. When the count reaches zero, the object is freed at once.',
        'The weak point: two objects that point to each other never reach zero.',
        'CPython uses counting, plus a collector that finds such circles. Swift counts too, and you break circles with weak references.',
        'Counting also adds a little work to every link you change.',
      ],
    ],
    [
      'Memory in a Java service grows until it crashes. What do you do?',
      [
        'Look at memory just after each full collection. If that line keeps rising, something is holding objects.',
        'Take two heap dumps some time apart, and compare which type grew.',
        'Follow the links back to the root that keeps them alive.',
        'Usual causes: a cache or map with no limit, listeners, and values left on pool threads.',
      ],
    ],
  ],
};
