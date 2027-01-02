import { term } from '../../content/terms';
import { clamp, recap, tag, txt, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, head, J, left, node, range, wire } from '../../stories/kit';
import { arc, axes, during, move, plot, shape } from '../../stories/shapes';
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
    'Just count links?',
    11,
    `One way is ${term('garbage-collection-count', 'counting links')}: at zero, free it at once. But a cart and its pen point to each other, so neither ever reaches zero.`,
    (s) => {
      const c1 = s > 1.8;
      const gone = 1 - grow(s, 2.6, 3.4);
      const c2 = s > 5;
      const item = (x: number, y: number, name: string, n: number, c: string, o = 1) => node(x, y, name, { c, w: 100, h: 58, z: 17, sub: `links: ${n}`, o });
      return J(
        !c1 && wire([150, 78], [88, 142], true),
        !c2 && wire([210, 78], [262, 142], true),
        arc([232, 204], [232, 264], 26),
        arc([292, 264], [292, 204], 26),
        node(180, 50, 'App', { c: 'mint', w: 110, h: 54, z: 18 }),
        gone > 0 && item(80, 174, 'Photo', c1 ? 0 : 1, c1 ? 'hot' : 'lav', gone),
        item(262, 174, 'Cart', c2 ? 1 : 2, c2 ? 'alarm' : 'lav'),
        item(262, 295, 'Pen', 1, c2 ? 'alarm' : 'lav'),
        s > 1.8 && s < 4.6 && txt(72, 104, 'cut', 16, ALERT),
        s > 5 && during(s, 5, 99, txt(292, 104, 'cut', 16, ALERT)),
        fade(s, 3.4, 80, 180, 'freed', 18),
        s > 6.6 && during(s, 6.6, 99, J(txt(90, 262, 'nobody can use them,', 15), txt(90, 284, 'but both still count 1', 15))),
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
    'Holes in memory',
    12,
    `After a sweep, free memory is in small holes. Five blocks are free, yet an object of three does not fit. Some collectors ${term('garbage-collection-compact', 'slide')} the survivors together.`,
    (s) => {
      const live = [0, 2, 3, 6, 8];
      const x = (i: number) => 27 + i * 34;
      const colours = ['mint', 'lav', 'butter', 'sky', 'mint'];
      const look = s < 4.4 ? [x(1), x(4) + 17, x(7), x(9)] : [];
      const seek =
        s < 1.2 ? x(1) : s < 2.2 ? move(s, 1.2, 1.8, [x(1), 0], [x(4) + 17, 0])[0] : s < 3.2 ? move(s, 2.2, 2.8, [x(4) + 17, 0], [x(7), 0])[0] : x(7);
      const place = s < 6.8 ? [Math.min(295, Math.max(61, seek)), 92] : move(s, 7.4, 8.6, [x(7), 92], [x(6), 200]);
      return J(
        txt(180, 36, s > 8.6 ? 'it fits' : s > 3.4 && s < 4.8 ? 'no hole is big enough' : 'new object: 3 blocks', 17, s > 3.4 && s < 4.8 ? ALERT : ''),
        bar(8, 164, 344, 72, 'card', 0.7),
        range(10).map(
          (i) =>
            `<rect x="${x(i) - 15}" y="172" width="30" height="56" rx="8" fill="none" stroke="var(--line)" stroke-width="1.5" stroke-dasharray="4 5" opacity="0.6"/>`,
        ),
        look.map((u) => Math.abs(u - seek) < 2 && s < 3.4 && shape(`M${u} 120V154`, 'none', { line: '#d9578f', w: 3 })),
        live.map((at, j) => {
          const p = move(s, 4.8 + j * 0.3, 5.5 + j * 0.3, [x(at), 0], [x(j), 0]);
          return bar(p[0] - 15, 172, 30, 56, colours[j]);
        }),
        bar(place[0] - 49, place[1] - 28, 98, 56, s > 3.4 && s < 4.8 ? 'alarm' : 'hot'),
        txt(180, 268, s > 8.6 ? 'free: 2 of 10' : 'free: 5 of 10', 17),
        fade(s, 9, 180, 316, 'The cost: every link to a moved', 15),
        fade(s, 9, 180, 337, 'object must be changed too', 15),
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
    'A note for old links',
    12,
    `Cleaning the young area should not mean reading the whole old one. So when an old object gets a link to a young one, a ${term('garbage-collection-barrier', 'note')} is kept.`,
    (s) => {
      const pts = range(7).map((i) => 52 + i * 42.5);
      const swept = 1 - grow(s, 7.4, 8.4);
      const walk = s > 5 && s < 7.2;
      const p = move(s, 5, 7, [290, 166], [204, 236]);
      return J(
        left(22, 32, 'Old: not read', 16),
        bar(18, 42, 206, 112, 'sky', 0.9),
        left(22, 212, 'Young: being cleaned', 16),
        bar(18, 222, 324, 76, 'peach', 0.7),
        range(8).map((i) => i !== 7 && bar(28 + (i % 4) * 47, 52 + Math.floor(i / 4) * 48, 40, 40, 'card', 0.8)),
        node(190, 120, 'Cart', { c: 'lav', w: 50, h: 40, z: 15 }),
        pts.map((x, i) => i !== 3 && swept > 0 && bar(x - 17, 242, 34, 36, 'card', swept)),
        s > 0.6 && shape(`M190 142V${142 + 92 * grow(s, 0.6, 1.6)}`, 'none', { line: '#d9578f', w: 3 }),
        s > 1.5 && head([190, 142], [190, 237], '#d9578f', 10),
        node(pts[3], 260, 'Pen', { c: s > 7 ? 'mint' : 'card', w: 46, h: 38, z: 15 }),
        s > 2.6 &&
          during(
            s,
            2.6,
            99,
            J(
              bar(244, 42, 100, 112, 'butter'),
              txt(294, 66, 'Notes', 16),
              shape('M256 78H332', 'none', { line: 'line', w: 1.6 }),
              txt(294, 106, 'Cart', 16),
              txt(294, 128, 'to Pen', 15),
            ),
          ),
        walk && dot(p[0], p[1], 9, '#a83a74'),
        fade(s, 8.4, 180, 336, 'Pen was saved by one short note', 17),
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
    'More memory, fewer cleans',
    11,
    'A service makes 100 MB of objects per second. With 200 MB free, it cleans every 2 seconds. With 800 MB, every 8. You pay with memory.',
    (s) => {
      const t = clamp((s - 0.4) / 7.4) * 16;
      const X = (v: number) => 44 + v * 18;
      const Y = (mb: number) => 282 - mb * 0.27;
      const saw = (space: number, line: string) => {
        const every = space / 100;
        let d = `M${X(0)} ${Y(0)}`;
        for (let a = 0; a < t; a += every) {
          const b = Math.min(t, a + every);
          d += `L${X(b)} ${Y((b - a) * 100)}`;
          if (b - a >= every) d += `L${X(b)} ${Y(0)}`;
        }
        return J(
          shape(d, 'none', { line, w: 3.5 }),
          range(Math.floor(t / every + 0.001)).map((i) => dot(X((i + 1) * every), Y(space), 6, line)),
        );
      };
      return J(
        axes(44, 282, 290, 236, '', 'memory filled'),
        [0, 4, 8, 12, 16].map((v) => txt(X(v), 302, v === 16 ? '16 s' : `${v}`, 14)),
        saw(800, '#8d76c4'),
        saw(200, '#d9578f'),
        fade(s, 2, 108, 62, '800 MB', 16),
        fade(s, 3.6, 140, 210, '200 MB', 16, ALERT),
        t >= 16 && during(s, 7.8, 99, J(txt(180, 330, '2 cleans with 800 MB,', 16), txt(180, 350, '8 cleans with 200 MB', 16))),
      );
    },
    'estimate',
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
    'In an interview, say “reachable”, not “in use”. Then name the trade: short pauses, high speed, little memory. You rarely get all three.',
    recap([
      ['Garbage', 'what roots cannot reach'],
      ['Counting', 'quick, but misses circles'],
      ['Generations', 'most objects die young'],
      ['Moving', 'closes the holes'],
      ['The trade', 'pauses, speed or memory'],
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
    'garbage-collection-count': [
      'Reference counting',
      'Each object knows how many links point to it. Python’s usual version works this way, and also runs a second collector that finds circles.',
    ],
    'garbage-collection-compact': [
      'Compaction',
      'Moving live objects next to each other, so that free memory is one piece. A new object then simply goes at the end, which is very quick.',
    ],
    'garbage-collection-barrier': [
      'Notes on old links',
      'The notes are called a remembered set. The small extra code that writes them at each change of a link is called a write barrier.',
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
    [
      'When is a garbage collected language the wrong choice?',
      [
        'When a pause at a bad moment is not acceptable, as in some audio, control or trading systems.',
        'When memory is very small, because a collector needs spare room to work well.',
        'In C you free memory by hand. This is quick, but freeing twice or too early is a serious bug.',
        'Rust checks at compile time who owns each value, and frees it when the owner ends. You work harder for the compiler, and there is no collector.',
        'For most web services, a modern collector is fast enough.',
      ],
    ],
  ],
};
