import { term } from '../../content/terms';
import { clamp, recap, seg, txt, type Scene } from '../../draw';
import { bar, dot, fade, grow, J, left, node, range } from '../../stories/kit';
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
const TIMES: [string, string, number, string][] = [
  ['L1 cache', '1 ns', 0, 'peach'],
  ['L3 cache', '20 ns', Math.log10(20), 'mint'],
  ['RAM', '100 ns', 2, 'sky'],
  ['SSD', '100 µs', 5, 'lav'],
  ['Hard disk', '10 ms', 7, 'hot'],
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
    `Fast memory is small and costly, so computers stack several kinds. The ${term('memory-disk-cache', 'caches')} keep copies of recent data close to the processor.`,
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
    'Real waiting times',
    9.5,
    'These are rough times for one read. Each mark to the right is ten times longer. An SSD is about a thousand times slower than RAM.',
    (s) =>
      J(
        range(8).map((i) => shape(`M${106 + i * 30} 312V322`, 'none', { line: 'line', w: 2 })),
        TIMES.map(([name, t, p, c], i) => {
          const y = 52 + i * 56;
          const a = 0.3 + i * 1.4;
          const w = 12 + p * 30;
          return J(
            left(14, y + 5, name, 15),
            bar(94, y - 17, w * grow(s, a, a + 0.9), 34, c),
            s > a + 0.7 && (p > 4 ? during(s, a + 0.7, 99, txt(94 + w - 38, y + 5, t, 16)) : during(s, a + 0.7, 99, left(94 + w + 8, y + 5, t, 16))),
          );
        }),
        txt(212, 346, 'each mark is 10 times longer', 15),
      ),
  ],
  [
    'In human time',
    10,
    'Stretch one nanosecond into one second. RAM then takes nearly two minutes, an SSD more than a day, and a hard disk almost four months.',
    (s) => {
      const days = Math.floor(clamp((s - 4.2) / 3.6) * 116);
      const line = (a: number, y: number, name: string, time: string) =>
        during(s, a, 99, J(left(24, y, name, 17), `<text x="336" y="${y}" text-anchor="end" style="font-size:18px;font-weight:600">${time}</text>`));
      const day = (x: number, y: number, c: string, k = 1) =>
        `<rect x="${x}" y="${y}" width="${18 * k}" height="18" rx="${k < 1 ? 1.5 : 5}" fill="var(--${c})"/>`;
      return J(
        line(0.2, 40, 'L1 cache', '1 second'),
        line(1.2, 76, 'RAM', '1 min 40 s'),
        line(2.4, 112, 'SSD', '28 hours'),
        s > 2.8 && day(150, 98, 'line'),
        s > 3.1 && day(171, 98, 'line', 0.17),
        line(3.8, 156, 'Hard disk', `${days} days`),
        fade(s, 3.8, 186, 156, '1 square = 1 day', 15),
        range(120).map((i) => s > 3.8 && day(24 + (i % 15) * 21, 174 + Math.floor(i / 15) * 21, i < days ? 'hot' : 'card')),
      );
    },
  ],
  [
    'Neighbours come along',
    10.5,
    `The processor does not fetch one number alone. It brings a ${term('memory-disk-line', 'block of 64 bytes')}, so the next numbers are already close.`,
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
    `Adding up a big table along its rows uses neighbours already in the cache. Going down its columns wastes them. Using neighbours is called ${term('memory-disk-locality', 'locality')}.`,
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
    'Recap',
    8,
    'In an interview, know the order of size, not exact numbers: RAM about 100 ns, SSD about 100 µs, hard disk about 10 ms.',
    recap([
      ['Closer', 'faster, smaller, costlier'],
      ['RAM', 'lost when power goes'],
      ['SSD and disk', 'kept without power'],
      ['RAM to SSD', 'about 1,000 times slower'],
      ['64 bytes', 'neighbours come along'],
      ['Fast code', 'reads data in order'],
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
  ],
};
