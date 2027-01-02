import { term } from '../../content/terms';
import { recap, tag, txt, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, head, J, node, range, store, wire } from '../../stories/kit';
import { cell, during, follow, move, shape } from '../../stories/shapes';
import type { Page } from '..';

const A_MAP = [2, 6, 1];
const B_MAP = [4, 0, 7];
const frameY = (i: number) => 62 + i * 38;
const pageY = (i: number) => 110 + i * 78;
const owner = (f: number) => (A_MAP.includes(f) ? 'mint' : B_MAP.includes(f) ? 'butter' : 'card');

/** A cross, for something that is not allowed. */
const cross = (x: number, y: number, r = 11) =>
  shape(`M${x - r} ${y - r}L${x + r} ${y + r}M${x + r} ${y - r}L${x - r} ${y + r}`, 'none', { line: '#d9578f', w: 5 });

const SCENES: Scene[] = [
  [
    'Same address, two programs',
    9.5,
    'Two programs each save a number at address 5,000. Then each one reads it back. Neither has ruined the other. How?',
    (s) => {
      const prog = (x: number, name: string, v: number, c: string, a: number) => {
        const low: [number, number] = [180 + (x - 180) * 0.4, 222];
        const down = move(s, a, a + 1.1, [x, 116], low);
        const up = move(s, a + 3.4, a + 4.5, low, [x, 116]);
        return J(
          wire([x, 108], low),
          node(x, 74, name, { c, w: 144, h: 68, z: 18, sub: s > a + 4.5 ? `read ${v}` : s > a + 1.1 ? 'saved it' : `saves ${v}` }),
          s > a && s < a + 1.1 && node(down[0], down[1], String(v), { c, w: 40, h: 36, z: 18 }),
          s > a + 3.4 && s < a + 4.5 && node(up[0], up[1], String(v), { c, w: 40, h: 36, z: 18 }),
        );
      };
      return J(
        node(180, 262, 'address 5,000', { c: 'card', w: 250, h: 76, z: 22 }),
        prog(92, 'Program A', 7, 'mint', 0.4),
        prog(268, 'Program B', 9, 'butter', 1.6),
        s > 6.3 && tag(s, 6.3, 180, 332, 'holds 7 and 9?', 18),
      );
    },
  ],
  [
    'Pages',
    9.5,
    `Each program sees its own private addresses, cut into ${term('virtual-memory-page', 'pages')}, usually of 4 KB. Each page can sit anywhere in the real RAM.`,
    (s) => {
      const link = (x: number, i: number, f: number, a: number, side: number) => {
        const k = grow(s, a, a + 0.7);
        return k > 0 && shape(`M${x} ${pageY(i)}L${x + (180 + side * 48 - x) * k} ${pageY(i) + (frameY(f) - pageY(i)) * k}`, 'none', { line: '#d9578f', w: 2 });
      };
      const at = (i: number) => 0.6 + i * 1.2;
      return J(
        txt(54, 62, 'Program A', 15),
        txt(306, 62, 'Program B', 15),
        txt(180, 30, 'RAM', 16),
        A_MAP.map((f, i) => link(90, i, f, at(i * 2), -1)),
        B_MAP.map((f, i) => link(270, i, f, at(i * 2 + 1), 1)),
        range(3).map((i) =>
          J(cell(54, pageY(i), `page ${i}`, { c: 'mint', w: 72, h: 50, z: 15 }), cell(306, pageY(i), `page ${i}`, { c: 'butter', w: 72, h: 50, z: 15 })),
        ),
        range(8).map((f) => {
          const t = A_MAP.includes(f) ? at(A_MAP.indexOf(f) * 2) : B_MAP.includes(f) ? at(B_MAP.indexOf(f) * 2 + 1) : 99;
          return cell(180, frameY(f), s > t + 0.6 ? `${A_MAP.includes(f) ? 'A' : 'B'} ${A_MAP.includes(f) ? A_MAP.indexOf(f) : B_MAP.indexOf(f)}` : '', {
            c: s > t + 0.6 ? owner(f) : 'card',
            w: 96,
            h: 34,
            z: 15,
          });
        }),
      );
    },
  ],
  [
    'The page table',
    9,
    `A ${term('virtual-memory-table', 'page table')} says where each page really is. The processor looks it up on every access. The place inside the page stays the same.`,
    (s) => {
      const drop = grow(s, 4.4, 5.4);
      const hit = s > 2.8;
      return J(
        node(180, 42, 'Program A: address 5,000', { c: 'mint', w: 250, h: 46, z: 17 }),
        s > 1 && J(wire([120, 66], [96, 100]), wire([240, 66], [277, 100])),
        during(s, 1, 99, J(node(96, 120, 'page 1', { c: 'hot', w: 120, h: 42, z: 17 }))),
        s > 1 && shape('M277 100V268', 'none', { line: 'line', w: 1.6 }),
        range(3).map((i) =>
          J(
            cell(68, 176 + i * 36, `page ${i}`, { c: hit && i === 1 ? 'hot' : 'card', w: 80, h: 32, z: 15 }),
            cell(150, 176 + i * 36, `frame ${A_MAP[i]}`, { c: hit && i === 1 ? 'hot' : 'card', w: 80, h: 32, z: 15 }),
          ),
        ),
        hit &&
          J(
            during(s, 3.3, 99, shape('M192 212H199V298H166', 'none', { line: '#d9578f' }) + head([199, 298], [160, 298])),
            during(s, 4, 99, node(96, 298, 'frame 6', { c: 'hot', w: 120, h: 42, z: 17 })),
          ),
        during(s, 1, 99, node(277, 120 + 178 * drop, '904 bytes in', { c: 'butter', w: 130, h: 42, z: 17 })),
        fade(s, 6, 180, 344, 'real address: 6 × 4,096 + 904 = 25,480', 16),
      );
    },
    'cpu',
  ],
  [
    'Page fault',
    9.5,
    `A page may not be in RAM yet. The processor stops and calls the operating system, which loads it from disk. This is a ${term('virtual-memory-fault', 'page fault')}.`,
    (s) => {
      const loaded = s > 5.6;
      const p = move(s, 4, 5.6, [276, 234], [111, 250]);
      return J(
        wire([118, 70], [204, 70], s > 0.5),
        node(68, 70, 'Program A', { c: 'mint', w: 104, h: 56, sub: loaded ? 'goes on' : s > 2 ? 'paused' : 'reads page 3' }),
        cell(276, 48, 'page 2: frame 1', { w: 140, h: 38, z: 15 }),
        cell(276, 92, loaded ? 'page 3: frame 3' : 'page 3: not here', { w: 140, h: 38, z: 15, c: loaded ? 'mint' : s > 1.4 ? 'alarm' : 'card' }),
        bar(36, 168, 150, 166, 'sky', 0.8),
        txt(111, 160, 'RAM', 16),
        range(4).map((i) => i !== 2 && cell(111, 190 + i * 41, ['frame 1', 'frame 2', '', 'frame 4'][i], { w: 126, h: 34, z: 14, c: 'card' })),
        `<rect x="48" y="253" width="126" height="38" rx="10" fill="none" stroke="var(--line)" stroke-width="2" stroke-dasharray="6 5"/>`,
        store(276, 210, 0, { color: 'lav' }),
        txt(276, 196, 'Disk', 16),
        s > 2.6 && !loaded && tag(s, 2.6, 268, 148, 'System loads it', 14),
        s > 4 && cell(p[0], p[1] + 22, 'page 3', { c: 'hot', w: 120, h: 34, z: 15 }),
        fade(s, 6.6, 276, 326, 'then it tries again', 15),
      );
    },
    'memory-disk',
  ],
  [
    'When RAM is full',
    9,
    `The system moves a page nobody used lately to disk. This is called ${term('virtual-memory-swap', 'swapping')}. If it happens all the time, called thrashing, everything crawls.`,
    (s) => {
      const out = move(s, 1.6, 3.2, [96, 178], [276, 132]);
      const into = move(s, 4.2, 5.8, [276, 232], [96, 178]);
      const labels = ['browser', 'music', 'old tab', 'editor', 'chat'];
      return J(
        bar(20, 50, 152, 262, 'sky', 0.8),
        txt(96, 38, 'RAM', 16),
        shape('M200 84v210a76 16 0 0 0 152 0v-210', 'lav'),
        `<ellipse cx="276" cy="84" rx="76" ry="16" fill="#e8dffd"/>`,
        txt(276, 54, 'Disk', 16),
        labels.map((t, i) => i !== 2 && cell(96, 82 + i * 48, t, { w: 124, h: 40, z: 15 })),
        cell(276, 232, s > 4.2 ? '' : 'photos', { w: 120, h: 40, z: 15, c: s > 4.2 ? 'lav' : 'hot', o: s > 4.2 ? 0.01 : 1 }),
        s > 4.2 && cell(into[0], into[1], 'photos', { w: 124, h: 40, z: 15, c: 'hot' }),
        cell(out[0], out[1], 'old tab', { w: 124, h: 40, z: 15, c: s > 0.6 ? 'butter' : 'card' }),
        fade(s, 6.4, 180, 344, 'each trip to disk: 1,000 times slower', 16, ALERT),
      );
    },
    'memory-disk',
  ],
  [
    'Walls between programs',
    7.5,
    `If a program uses an address that is not in its table, the system stops it. You may have seen this as a ${term('virtual-memory-segfault', 'segmentation fault')}.`,
    (s) => {
      const p = follow(
        s,
        [0.5, 2.2],
        [
          [92, 108],
          [92, 192],
        ],
      );
      const stopped = s > 2.2;
      const wallO = 1;
      return J(
        node(92, 74, 'Program A', { c: stopped && s > 3.4 ? 'alarm' : 'mint', w: 144, h: 64, z: 18, sub: s > 3.4 ? 'stopped' : 'reads 900,000' }),
        node(268, 74, 'Program B', { c: 'butter', w: 144, h: 64, z: 18, sub: 'still running' }),
        bar(20, 196, 144, 68, 'card', wallO),
        bar(196, 196, 144, 68, 'card', wallO),
        txt(92, 224, 'A’s table', 16),
        txt(92, 248, 'pages 0 to 3', 14),
        txt(268, 224, 'B’s table', 16),
        txt(268, 248, 'pages 0 to 3', 14),
        wire([268, 108], [268, 194], true),
        wire([92, 108], [92, 194]),
        stopped ? cross(92, 168) : s > 0.5 && dot(p[0], p[1], 9),
        fade(s, 2.8, 92, 296, 'no such page', 17, ALERT),
        fade(s, 4.6, 180, 336, 'A cannot even point at B’s memory', 17),
      );
    },
    'process-thread',
  ],
  [
    'Recap',
    8,
    'In an interview, give the three gains: programs are kept apart, memory can be shared out in any order, and disk can help when RAM is full.',
    recap([
      ['Virtual address', 'what the program sees'],
      ['Page', 'a 4 KB piece'],
      ['Page table', 'page to real place'],
      ['Page fault', 'load it, then try again'],
      ['Swap', 'unused pages go to disk'],
      ['Thrashing', 'swapping all the time'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Virtual memory',
    summary: 'Every program thinks it is alone',
    scenes: SCENES,
    more: [
      ['#memory-disk', 'Memory and storage'],
      ['#process-thread', 'Processes and threads'],
    ],
  },
  words: {
    'virtual-memory-page': [
      'Page',
      'A fixed piece of a program’s memory. 4 KB is the usual size; some systems use 16 KB. The matching place in RAM is called a frame.',
    ],
    'virtual-memory-table': [
      'Page table',
      'A list kept by the operating system for each program. The processor remembers recent lookups in a small cache called the TLB, so most cost almost nothing.',
    ],
    'virtual-memory-fault': [
      'Page fault',
      'The moment a program touches a page that is not ready in RAM. It is often normal, such as when a program starts, and not an error.',
      'memory-disk',
    ],
    'virtual-memory-swap': [
      'Swapping',
      'Moving pages between RAM and disk to make room. Phones often compress unused pages, or close apps, instead of using storage.',
    ],
    'virtual-memory-segfault': [
      'Segmentation fault',
      'The program used memory it has no right to, such as after the end of an array in C. The system ends the program to protect the rest.',
    ],
  },
  questions: [
    [
      'What does virtual memory give us?',
      [
        'Isolation: a program cannot read or write another program’s memory.',
        'Simplicity: every program sees one clean range of addresses, even if its pages are scattered in RAM.',
        'Sharing: two programs can map the same page, such as a common library, and keep one copy.',
        'Room: pages not in use can live on disk.',
      ],
    ],
    [
      'Every memory access needs a lookup in the page table. Why is this not terribly slow?',
      [
        'The processor keeps recent translations in the TLB, a tiny and very fast cache.',
        'One entry covers a whole page, so nearby data uses the same entry.',
        'On a miss, the processor reads the table from memory, which costs extra.',
        'Programs that use a lot of memory may ask for huge pages, such as 2 MB, to need fewer entries.',
      ],
    ],
    [
      'A server is slow, its disk is busy and its processor is mostly waiting. What do you suspect?',
      [
        'Thrashing: the programs need more memory than there is RAM.',
        'Check the swap activity and the number of major page faults.',
        'Fix: use less memory, run fewer programs on the machine, or add RAM.',
        'Adding processor cores would not help.',
      ],
    ],
  ],
};
