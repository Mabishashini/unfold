import { term } from '../../content/terms';
import { clamp, mix, recap, seg, tag, txt, type Point, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, J, left, node, range, store, wire } from '../../stories/kit';
import { cell, during, follow, move, shape } from '../../stories/shapes';
import type { Page } from '..';

/** From the fastest to the slowest: name, usual size, colour. */
const LEVELS: [string, string, string][] = [
  ['Registers', 'under 1 KB', 'hot'],
  ['L1 cache', 'about 48 KB', 'peach'],
  ['L2 cache', 'about 1 MB', 'butter'],
  ['L3 cache', 'tens of MB', 'mint'],
  ['RAM', 'many GB', 'sky'],
  ['SSD or disk', 'TBs', 'lav'],
];
/** A table of 8 by 8 numbers, where one row is one block, read in some order. Pink: had to go to RAM. Green: already in the cache. */
const table = (x: number, done: number, byRow: boolean) =>
  range(64).map((i) => {
    const r = Math.floor(i / 8);
    const c = i % 8;
    const turn = byRow ? i : c * 8 + r;
    const miss = byRow ? c === 0 : true;
    return cell(x + c * 20, 80 + r * 20, '', { w: 18, h: 18, c: turn < done ? (miss ? 'hot' : 'mint') : 'card', ring: turn === done - 1 && done < 64 });
  });

/** Which of 100 reads miss the cache. */
const MISSES = [[37], [8, 27, 46, 65, 84]];
const MISS = 100;
/** How many reads are finished after `t` nanoseconds. */
const readsDone = (misses: number[], t: number) => {
  let n = 0;
  for (let used = 0; n < 100; n++) {
    used += misses.includes(n) ? MISS : 1;
    if (used > t) break;
  }
  return n;
};

/** The disk: its middle, the pivot of the arm, the length of the arm, and how fast it turns. */
const HUB: Point = [122, 196];
const PIVOT: Point = [308, 306];
const ARM = 196;
const SPIN = 2.2;
/** Where the tip of the arm is when it reads the track of radius `r`. */
const tip = (r: number): Point => {
  const far = Math.hypot(HUB[0] - PIVOT[0], HUB[1] - PIVOT[1]);
  const turn = Math.atan2(HUB[1] - PIVOT[1], HUB[0] - PIVOT[0]) + Math.acos((ARM ** 2 + far ** 2 - r ** 2) / (2 * ARM * far));
  return [PIVOT[0] + ARM * Math.cos(turn), PIVOT[1] + ARM * Math.sin(turn)];
};
/** Pieces of data: track, and the second at which each one is read. */
const SCATTERED = [
  [92, 2.2],
  [44, 4.2],
  [72, 6.2],
];
const IN_ORDER = [
  [58, 9.2],
  [58, 9.5],
  [58, 9.8],
];

const SCENES: Scene[] = [
  [
    'The long wait',
    9,
    'The processor asks RAM for one number. The answer takes about 100 nanoseconds. In that time, it could have done hundreds of sums.',
    (s) => {
      const p = follow(
        s,
        [0.5, 3, 3.5, 6],
        [
          [120, 124],
          [240, 124],
          [240, 196],
          [120, 196],
        ],
      );
      const back = s > 6;
      return J(
        shape('M96 124H264M96 196H264', 'none', { line: 'line', w: 2 }),
        node(64, 160, 'Processor', { c: back ? 'mint' : 'hot', w: 100, h: 130, sub: back ? 'has it' : 'waiting' }),
        node(296, 160, 'RAM', { c: 'sky', w: 100, h: 130 }),
        s > 0.4 && !back && dot(p[0], p[1], 9),
        txt(180, 290, `${Math.round(seg(s, 0.5, 6) * 300)}`, 40),
        txt(180, 318, 'clock ticks lost', 16),
        txt(180, 60, '3 GHz: about 3 ticks every nanosecond', 15),
      );
    },
    'cpu',
  ],
  [
    'Small and fast, big and slow',
    8,
    `Why not make all memory fast? It is costly and small. So computers stack several kinds. The ${term('memory-disk-cache', 'caches')} keep copies of recent data close to the processor.`,
    (s) =>
      J(
        LEVELS.map(([name, size, c], i) => {
          const a = 0.3 + i * 1;
          const k = grow(s, a, a + 0.5);
          const half = (at: number) => 48 + (at - 22) * 0.25;
          const y = 26 + i * 52;
          return (
            k > 0 &&
            `<g opacity="${k}">${shape(`M${130 - half(y)} ${y}H${130 + half(y)}L${130 + half(y + 43)} ${y + 43}H${130 - half(y + 43)}Z`, c)}${txt(130, y + 27, name, 15)}<text x="348" y="${y + 27}" text-anchor="end" style="font-size:14px;font-weight:500">${size}</text></g>`
          );
        }),
      ),
  ],
  [
    'In human time',
    10.5,
    'Stretch one nanosecond into one second. RAM then takes nearly two minutes, an SSD more than a day, and a hard disk almost four months.',
    (s) => {
      const days = Math.floor(clamp((s - 4.2) / 3.6) * 116);
      const line = (a: number, y: number, name: string, time: string) =>
        during(s, a, 99, J(left(24, y, name, 17), `<text x="336" y="${y}" text-anchor="end" style="font-size:18px;font-weight:600">${time}</text>`));
      const day = (x: number, y: number, c: string, k = 1) =>
        `<rect x="${x}" y="${y}" width="${18 * k}" height="18" rx="${k < 1 ? 1.5 : 5}" fill="var(--${c})"/>`;
      return J(
        line(0.2, 40, 'L1 cache, 1 ns', '1 second'),
        line(1.2, 76, 'RAM, 100 ns', '1 min 40 s'),
        line(2.4, 112, 'SSD, 100 µs', '28 hours'),
        s > 2.8 && day(168, 98, 'line'),
        s > 3.1 && day(189, 98, 'line', 0.17),
        line(3.8, 156, 'Hard disk, 10 ms', `${days} days`),
        s > 3.8 && J(day(168, 142, 'hot'), left(192, 156, '= 1 day', 15)),
        range(120).map((i) => s > 3.8 && day(24 + (i % 15) * 21, 174 + Math.floor(i / 15) * 21, i < days ? 'hot' : 'card')),
      );
    },
  ],
  [
    'Neighbours come along',
    10.5,
    `The processor does not fetch one number alone. It brings a ${term('memory-disk-line', 'block of 64 bytes')}, so its neighbours are already there when they are needed.`,
    (s) => {
      const k = move(s, 1.5, 2.9, [180, 250], [180, 150]);
      const read = Math.floor((s - 3.5) / 0.6);
      const gx = (i: number) => 54 + i * 36;
      const block = (y: number, hot: boolean) =>
        range(8).map((i) => cell(gx(i), y, i * 3 + 4, { w: 33, h: 42, z: 15, c: hot && i <= read ? 'mint' : 'butter' }));
      return J(
        txt(180, 32, 'Processor', 16),
        node(180, 62, s < 1 ? 'needs 4' : read < 0 ? 'waiting' : `reads ${Math.min(7, read) * 3 + 4}`, { c: read >= 0 ? 'mint' : 'hot', w: 130, h: 40, z: 16 }),
        bar(20, 120, 320, 60, 'peach', 0.7),
        txt(180, 110, 'L1 cache', 15),
        txt(180, 348, 'RAM', 15),
        bar(20, 214, 320, 116, 'sky', 0.8),
        range(8).map((i) => cell(gx(i), 250, s > 1.5 && s < 2.5 ? '' : i * 3 + 4, { w: 33, h: 42, z: 15, c: s > 0.8 && i === 0 ? 'hot' : 'card' })),
        range(8).map((i) => cell(gx(i), 298, i * 3 + 28, { w: 33, h: 42, z: 15, c: 'card' })),
        s > 1.5 && block(k[1], s > 2.9),
      );
    },
  ],
  [
    'Same work, different order',
    11.5,
    `Along the rows, each block is fully used. Down the columns of a big table, it is thrown out before its neighbours are read. Using what is near is called ${term('memory-disk-locality', 'locality')}.`,
    (s) => {
      const fast = Math.min(64, Math.floor(Math.max(0, s - 0.5) * 18));
      const slow = Math.min(64, Math.floor(Math.max(0, s - 0.5) * 7.5));
      return J(
        txt(87, 44, 'Along the rows', 16),
        txt(273, 44, 'Down the columns', 16),
        table(17, fast, true),
        table(203, slow, false),
        txt(87, 268, `${Math.ceil(fast / 8)}`, 30),
        txt(273, 268, `${slow}`, 30),
        txt(87, 292, 'trips to RAM', 15),
        txt(273, 292, 'trips to RAM', 15),
        dot(74, 330, 7, 'var(--mint)'),
        left(88, 335, 'in cache', 14),
        dot(190, 330, 7, 'var(--hot)'),
        left(204, 335, 'from RAM', 14),
      );
    },
  ],
  [
    'Hit or miss',
    11.5,
    `A ${term('memory-disk-hit', 'hit')} costs 1 ns, a miss about 100. 95 hits in 100 sounds close to 99. But the total wait is three times longer.`,
    (s) => {
      const t = Math.max(0, s - 0.5) * 75;
      return J(
        MISSES.map((misses, k) => {
          const n = readsDone(misses, t);
          const all = 100 - misses.length + misses.length * MISS;
          const x = 24 + k * 172;
          return J(
            txt(x + 70, 36, `${100 - misses.length} hits in 100`, 17),
            range(100).map(
              (i) =>
                `<rect x="${x + (i % 10) * 14}" y="${54 + Math.floor(i / 10) * 18}" width="12" height="16" rx="4" fill="var(--${i < n ? (misses.includes(i) ? 'hot' : 'mint') : i === n && misses.includes(i) ? 'alarm' : 'card'})"/>`,
            ),
            txt(x + 70, 282, `${Math.round(Math.min(all, t))} ns`, 30),
          );
        }),
        dot(122, 325, 7, 'var(--mint)'),
        left(135, 330, 'hit', 15),
        dot(196, 325, 7, 'var(--hot)'),
        left(209, 330, 'miss', 15),
      );
    },
    'caching',
  ],
  [
    'Two cores, one block',
    12,
    `Each core keeps its own copy. When one core writes, the other copy is out of date and must be fetched again. Even a ${term('memory-disk-false', 'neighbouring number')} suffers.`,
    (s) => {
      // Each turn: one core writes its number, and the copy of the other core becomes useless.
      const turns: [number, number][] = [
        [0.8, 0],
        [4.4, 1],
        [8, 0],
      ];
      const X = [92, 268];
      const now = turns.filter(([a]) => s >= a).at(-1);
      /** What core `c` sees of number `j`: its own writes at once, those of the other core only after fetching. */
      const seen = (c: number, j: number) => turns.filter(([a, w], i) => w === j && s > (c === j ? a + 0.3 : (turns[i + 1]?.[0] ?? 99) - 0.5)).length;
      const bad = (c: number) => turns.some(([a, w], i) => w !== c && s > a + 1.5 && s < (turns[i + 1]?.[0] ?? 99) - 0.5);
      const trips = turns.filter(([a], i) => i > 0 && s > a - 0.5).length;
      return J(
        shape('M92 170V252H268V170', 'none', { line: 'line', w: 2 }),
        X.map((x, c) =>
          J(
            bar(x - 76, 20, 152, 158, c ? 'sky' : 'mint', 0.8),
            txt(x, 46, `Core ${c + 1}`, 17),
            txt(x, 72, bad(c) ? 'out of date' : now && now[1] === c && s > now[0] && s < now[0] + 1.2 ? 'writes' : 'its copy', 14, bad(c) ? ALERT : ''),
            ['a', 'b'].map((n, j) =>
              cell(x - 31 + j * 62, 118, `${n}: ${seen(c, j)}`, {
                w: 58,
                h: 52,
                z: 18,
                c: bad(c) ? 'alarm' : j === c ? 'butter' : 'card',
                ring: now && now[1] === c && j === c && s < now[0] + 1.2,
                o: bad(c) ? 0.5 : 1,
              }),
            ),
          ),
        ),
        turns.map(([a, c], i) => {
          const p = follow(
            s,
            [a + 0.5, a + 0.8, a + 1.3, a + 1.5],
            [
              [X[c], 184],
              [X[c], 252],
              [X[1 - c], 252],
              [X[1 - c], 184],
            ],
          );
          const next = turns[i + 1]?.[0];
          const back = next
            ? follow(
                s,
                [next - 1.4, next - 1.1, next - 0.7, next - 0.5],
                [
                  [X[c], 184],
                  [X[c], 252],
                  [X[1 - c], 252],
                  [X[1 - c], 184],
                ],
              )
            : p;
          return J(
            s > a + 0.5 && s < a + 1.5 && dot(p[0], p[1], 9, '#d9578f'),
            next !== undefined && s > next - 1.4 && s < next - 0.5 && node(back[0], back[1], 'a b', { c: 'butter', w: 54, h: 32, z: 15 }),
          );
        }),
        txt(180, 306, `Fetched again: ${trips}`, 22),
        fade(s, 0.3, 180, 336, 'core 1 uses only a, core 2 only b', 15),
      );
    },
    'race-conditions',
  ],
  [
    'Why disks are slow',
    12.5,
    'A hard disk moves an arm, then waits for the disk to turn. Scattered data repeats that for every piece. Data in order waits only once.',
    (s) => {
      const second = s > 7.4;
      const list = second ? IN_ORDER : SCATTERED;
      const r = second
        ? mix(72, 58, grow(s, 7.6, 8.3))
        : s < 2.3
          ? mix(60, 92, grow(s, 0.4, 1.1))
          : s < 4.3
            ? mix(92, 44, grow(s, 2.4, 3.3))
            : mix(44, 72, grow(s, 4.4, 5.2));
      const end = tip(r);
      const spin = Math.min(s, 10.6) * SPIN;
      const at = (i: number) => {
        const [track, when] = list[i];
        const p = tip(track);
        const q = Math.atan2(p[1] - HUB[1], p[0] - HUB[0]) + spin - when * SPIN;
        return [HUB[0] + track * Math.cos(q), HUB[1] + track * Math.sin(q)];
      };
      const reads = (data: number[][]) => data.filter(([, when]) => s > when).length;
      return J(
        `<circle cx="${HUB[0]}" cy="${HUB[1]}" r="110" fill="var(--lav)"/>`,
        [92, 72, 58, 44].map((q) => `<circle cx="${HUB[0]}" cy="${HUB[1]}" r="${q}" fill="none" stroke="#fff" stroke-width="2" opacity=".75"/>`),
        dot(HUB[0], HUB[1], 15, '#fff'),
        dot(HUB[0] + 103 * Math.cos(spin), HUB[1] + 103 * Math.sin(spin), 3.5, '#8d76c4'),
        list.map((d, i) => dot(at(i)[0], at(i)[1], 11, s > d[1] ? '#4caf72' : '#ffe6a6')),
        shape(`M${PIVOT[0] - 7} ${PIVOT[1] + 9}L${end[0]} ${end[1]}L${PIVOT[0] + 9} ${PIVOT[1] - 7}Z`, '#8d76c4'),
        dot(PIVOT[0], PIVOT[1], 17, '#8d76c4'),
        dot(end[0], end[1], 6, '#d9578f'),
        txt(122, 36, second ? 'Three pieces in order' : 'Three scattered pieces', 17),
        txt(298, 74, 'Scattered', 16),
        txt(298, 108, `${reads(SCATTERED)} waits`.replace('1 waits', '1 wait'), 24),
        second && during(s, 7.4, 99, J(txt(298, 160, 'In order', 16), txt(298, 194, `${Math.min(1, reads(IN_ORDER))} wait${reads(IN_ORDER) ? '' : 's'}`, 24))),
      );
    },
  ],
  [
    'Saved, but not safe',
    11.5,
    `A normal save returns while the data is still only in RAM. Without power, it is gone. Databases call ${term('memory-disk-fsync', 'fsync')}, which waits for the disk.`,
    (s) => {
      const cut = s > 6.2;
      const lane = (y: number, name: string, safe: boolean) => {
        const a = safe ? 2.4 : 0.6;
        const p = safe
          ? follow(
              s,
              [a, a + 0.9, a + 1.3, a + 2.5],
              [
                [62, y],
                [180, y],
                [180, y],
                [300, y],
              ],
            )
          : move(s, a, a + 0.9, [62, y], [180, y]);
        const told = s > (safe ? a + 2.6 : a + 1);
        return J(
          left(16, y - 50, name, 17),
          wire([108, y], [134, y]),
          wire([228, y], [258, y]),
          node(62, y, 'Program', { c: 'mint', w: 90, h: 58, sub: told ? 'told: saved' : s > a ? 'waits' : 'saves' }),
          `<rect x="134" y="${y - 32}" width="92" height="64" rx="16" fill="var(--${cut ? 'line' : 'sky'})" opacity="${cut ? 0.35 : 1}"/>`,
          txt(180, y + 50, 'RAM', 15),
          store(300, y - 34, 0, { color: 'lav' }),
          txt(300, y + 50, 'Disk', 15),
          s > a &&
            p[0] > 112 &&
            !(cut && !safe) &&
            cell(p[0], p[1], p[0] > 181 && p[0] < 299 ? '' : 'order 7', { c: 'hot', w: 72, h: 34, z: 15, o: s < a + 0.35 ? 0.9 : 1 }),
          safe && p[0] > 250 && !cut && cell(180, y, 'order 7', { c: 'hot', w: 72, h: 34, z: 15 }),
          fade(s, 7.4, 180, y + 6, safe ? 'empty' : 'lost', 16, safe ? '' : ALERT),
        );
      };
      return J(
        lane(92, 'Write', false),
        lane(254, 'Write, then fsync', true),
        cut && tag(s, 6.2, 180, 168, 'power cut', 16),
        fade(s, 8, 300, 332, 'still there', 16, ALERT),
      );
    },
    'tx',
  ],
  [
    'Recap',
    8.5,
    'In an interview, know the order of size, not exact numbers: RAM about 100 ns, SSD about 100 µs, hard disk about 10 ms.',
    recap([
      ['RAM to SSD', 'about 1,000 times slower'],
      ['64-byte block', 'neighbours come along'],
      ['Along the rows', 'uses the whole block'],
      ['99 to 95 hits', 'three times the wait'],
      ['Hard disk', 'reads in order best'],
      ['fsync', 'on disk, not only in RAM'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Memory and storage',
    summary: 'Why some data is a thousand times slower',
    scenes: SCENES,
    more: [
      ['#caching', 'Caching'],
      ['#virtual-memory', 'Virtual memory'],
    ],
  },
  words: {
    'memory-disk-cache': [
      'Cache',
      'A small, fast store for copies of data used recently. L1 is closest to the core, then L2, then L3, which cores often share.',
      'caching',
    ],
    'memory-disk-line': [
      'Cache line',
      'The fixed block that moves between RAM and the cache. It is 64 bytes on most processors, room for eight 8-byte numbers.',
    ],
    'memory-disk-locality': [
      'Locality',
      'Using data again soon, or using data that sits next to it. Both make it likely that the cache already has it. Most languages store a table row by row, but Fortran goes by column.',
    ],
    'memory-disk-hit': [
      'Hit and miss',
      'A hit means the cache has the data. A miss means going to slower memory. When the cache is full, it drops a block that was not used lately to make room.',
      'caching',
    ],
    'memory-disk-false': [
      'False sharing',
      'Two cores write different numbers that sit in the same block, so they keep taking it from each other. The cure is to place the numbers in different blocks.',
    ],
    'memory-disk-fsync': [
      'fsync',
      'The call that asks the system to put a file’s data on the disk, and waits until that is done. PostgreSQL does this for each commit by default.',
      'tx',
    ],
  },
  questions: [
    [
      'Why can looping over an array be much faster than over a linked list of the same size?',
      [
        'Both are O(n), but big O ignores the cost of each step.',
        'An array sits side by side, so one cache line brings several items.',
        'The processor also notices the pattern and fetches ahead.',
        'List nodes can be anywhere, so each step may be a trip to RAM, about 100 ns.',
      ],
    ],
    [
      'If RAM is so much faster than an SSD, why not keep everything in RAM?',
      [
        'RAM forgets everything when the power goes.',
        'It costs far more for each gigabyte.',
        'Usually a small part of the data gets most of the reads, so cache that part.',
        'Databases do this: recent pages in RAM, and everything on disk.',
      ],
    ],
    [
      'Why are hard disks so slow at reading scattered data?',
      [
        'An arm must move to the right track, then the disk must turn to the right place. That takes milliseconds.',
        'Reading in order avoids most of this, so it is far quicker.',
        'An SSD has no moving parts, but reading in order still helps.',
        'This is why many databases write to a log, one entry after another.',
      ],
    ],
    [
      'You use 8 threads, each adding to its own counter in one array. It is slower than 1 thread. Why?',
      [
        'Eight 8-byte counters fit in one 64-byte block. This is false sharing.',
        'Every write makes the copies in the other cores useless, so the block travels all the time.',
        'Fix: keep a local counter in each thread, and add them up at the end.',
        'Or leave space, so that each counter has its own block.',
      ],
    ],
    [
      'How do databases stay fast if each commit must reach the disk?',
      [
        'They append a short entry to a log, in order, and call fsync on that. The big tables are written later.',
        'One fsync can cover many commits that arrive together. This is called group commit.',
        'After a crash, they replay the log.',
        'Trade-off: some let you skip the wait, and then a crash can lose the last moments.',
      ],
    ],
  ],
};
