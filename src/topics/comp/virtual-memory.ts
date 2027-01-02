import { term } from '../../content/terms';
import { mix, recap, tag, txt, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, head, J, left, node, range, store, wire } from '../../stories/kit';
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
    `Because neither sees the real address. Each program sees its own private addresses, cut into ${term('virtual-memory-page', 'pages')}, usually of 4 KB. Each page can sit anywhere in the real RAM.`,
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
        s > 1 && J(wire([120, 66], [96, 98]), wire([240, 66], [277, 98])),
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
    'A tree, not a list',
    11.5,
    `One list for 256 TB of addresses would take 512 GB for each program. So the table is a ${term('virtual-memory-tree', 'tree')}, and branches nobody uses are never made.`,
    (s) => {
      const flat = grow(s, 0.3, 2.6);
      const table = (x: number, y: number, used: number[], gap: number, k: number) =>
        k > 0 && range(8).map((i) => cell(x + (i - 3.5) * gap, y, '', { w: gap - 3, h: 34, c: used.includes(i) ? 'hot' : 'card', o: k }));
      const line = (a: [number, number], b: [number, number], from: number) => {
        const k = grow(s, from, from + 0.6);
        return k > 0 && shape(`M${a}L${a[0] + (b[0] - a[0]) * k} ${a[1] + (b[1] - a[1]) * k}`, 'none', { line: '#d9578f', w: 2.5 });
      };
      return J(
        left(16, 32, 'One list', 17),
        `<text x="344" y="32" text-anchor="end" style="font-size:20px;font-weight:600">${Math.round(512 * flat)} GB</text>`,
        bar(16, 46, 328 * flat, 42, 'card'),
        flat >= 1 && [70, 262].map((x) => bar(x, 46, 7, 42, 'hot')),
        fade(s, 3, 180, 110, 'pink: the parts in use', 15),
        during(
          s,
          4,
          99,
          J(left(16, 152, 'Tree', 17), `<text x="344" y="152" text-anchor="end" style="font-size:20px;font-weight:600">${s > 6.6 ? 'a few KB' : ''}</text>`),
        ),
        table(180, 182, [1, 6], 27, grow(s, 4, 4.5)),
        line([112, 201], [96, 232], 4.8),
        line([248, 201], [264, 232], 4.8),
        table(96, 250, [2], 19, grow(s, 5.3, 5.8)),
        table(264, 250, [5], 19, grow(s, 5.3, 5.8)),
        line([68, 269], [84, 300], 6),
        line([292, 269], [276, 300], 6),
        during(s, 6.5, 99, J(node(96, 322, 'page in RAM', { c: 'mint', w: 120, h: 42 }), node(264, 322, 'page in RAM', { c: 'mint', w: 120, h: 42 }))),
      );
    },
  ],
  [
    'Remember the answer',
    12,
    `With a four-level tree, one read could need five trips to memory. Too slow. So the processor keeps recent answers in a tiny cache, the ${term('virtual-memory-tlb', 'TLB')}.`,
    (s) => {
      const first = 0.6;
      const again = 8.3;
      const hop = 1.1;
      const second = s > 6.9;
      const y = (i: number) => 92 + i * 52;
      const t = second ? s - again : s - first;
      const n = Math.floor(t / hop);
      const to = second ? 4 : n;
      const busy = second ? n === 0 : n >= 0 && n < 5;
      const q = (t / hop) % 1;
      const p = follow(
        q,
        [0.05, 0.5, 0.95],
        [
          [142, second ? 92 : 92],
          [222, y(Math.max(0, to))],
          [142, 92],
        ],
      );
      const known = s > first + 4 * hop;
      const trips = second ? (t > hop ? 1 : 0) : Math.max(0, Math.min(5, n));
      return J(
        bar(14, 40, 130, 296, 'lav', 0.6),
        txt(79, 30, 'Processor', 16),
        bar(220, 40, 126, 296, 'sky', 0.8),
        txt(283, 30, 'RAM', 16),
        node(79, 92, 'page 1', { c: second ? 'butter' : 'mint', w: 112, h: 58, z: 17, sub: second ? 'second read' : 'first read' }),
        txt(79, 186, 'TLB', 16),
        cell(79, 220, known ? 'page 1: frame 6' : 'empty', { c: known ? 'hot' : 'card', w: 118, h: 42, z: 14, ring: s > 7.3 && s < again }),
        range(5).map((i) =>
          cell(283, y(i), i < 4 ? `table ${i + 1}` : 'the data', { c: busy && i === to && q > 0.4 ? 'hot' : i < 4 ? 'card' : 'mint', w: 106, h: 40, z: 15 }),
        ),
        s > 7.3 && s < again + 0.4 && shape('M79 122V166', 'none', { line: '#d9578f', w: 3 }),
        busy && dot(p[0], p[1], 9, '#d9578f'),
        txt(79, 282, String(trips), 34),
        txt(79, 308, trips === 1 ? 'trip' : 'trips', 16),
      );
    },
    'caching',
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
    'Asked for, not given',
    12,
    `Asking for memory only reserves addresses. RAM is given when a page is first touched. If RAM and disk run out, Linux ${term('virtual-memory-oom', 'kills a process')}.`,
    (s) => {
      const n = Math.max(0, Math.min(14, Math.floor((s - 1.6) / 0.42)));
      const full = s > 7.6;
      const dead = s > 9;
      const grid = (x: number, i: number, c: string, o = 1) => cell(x + (i % 4) * 34, 108 + Math.floor(i / 4) * 34, '', { w: 30, h: 30, c, o });
      return J(
        txt(91, 34, 'Program A', 17),
        txt(91, 58, dead ? 'killed' : 'asked for 24 pages', 15, dead ? ALERT : ''),
        txt(269, 34, 'RAM', 17),
        txt(269, 58, dead ? 'room again' : full ? 'full' : `${10 + n} of 24 in use`, 15, full && !dead ? ALERT : ''),
        bar(20, 84, 142, 214, 'mint', dead ? 0.3 : 0.8),
        bar(198, 84, 142, 214, full && !dead ? 'alarm' : 'sky', 0.8),
        range(24).map((i) => grid(40, i, i < n && !dead ? 'lav' : 'card', dead ? 0.4 : 1)),
        range(24).map((i) => grid(218, i, i < 10 ? 'butter' : i < 10 + n && !dead ? 'lav' : 'card')),
        dead && cross(91, 191, 26),
        dot(48, 330, 7, 'var(--lav)'),
        left(61, 335, 'A touched it', 15),
        dot(192, 330, 7, 'var(--butter)'),
        left(205, 335, 'other programs', 15),
      );
    },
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
    'Copy only when needed',
    12,
    `On Linux, fork makes a new process that shares every page with the old one. Only when one of them writes is that page copied: ${term('virtual-memory-cow', 'copy on write')}.`,
    (s) => {
      const k = grow(s, 0.5, 1.6);
      const cx = 54 + 252 * k;
      const Y = (i: number) => 118 + i * 56;
      const c = grow(s, 5.2, 6.4);
      const moved = s > 6.4;
      const link = (x: number, i: number, to: number, on = false) =>
        shape(`M${x} ${Y(i)}L${x < 180 ? 126 : 234} ${to}`, 'none', { line: on ? '#d9578f' : 'line', w: on ? 3 : 2 });
      const values = ['name', 'cart', 'total'];
      return J(
        txt(180, 48, 'RAM', 16),
        range(3).map((i) => link(92, i, Y(i))),
        s > 1.8 && range(3).map((i) => link(268, i, i === 1 && moved ? 306 : Y(i), i === 1 && s > 3.4)),
        s > 5.2 && cell(180, mix(Y(1), 306, c), c < 0.9 ? '' : s > 7.4 ? 'cart + 1' : 'cart', { w: 104, h: 42, z: 16, c: 'hot' }),
        values.map((v, i) => cell(180, Y(i), v, { w: 104, h: 42, z: 16, c: 'butter' })),
        k > 0 &&
          J(
            txt(cx, 48, k < 1 ? '' : 'Child', 16),
            range(3).map((i) =>
              cell(cx, Y(i), k < 1 ? '' : i === 1 && s > 3.4 && s < 6.4 ? 'writes' : `page ${i}`, {
                c: 'lav',
                w: 72,
                h: 42,
                z: 15,
                ring: i === 1 && s > 3.4 && s < 7.8,
              }),
            ),
          ),
        txt(54, 48, 'Parent', 16),
        range(3).map((i) => cell(54, Y(i), `page ${i}`, { c: 'mint', w: 72, h: 42, z: 15 })),
        fade(s, 6.4, 306, 312, 'has its own', 14, ALERT),
        fade(s, 8.4, 180, 348, '3 pages shared, only 1 copied', 16),
      );
    },
    'process-thread',
  ],
  [
    'Recap',
    8.5,
    'In an interview, give the three gains: programs are kept apart, memory can be shared out in any order, and disk can help when RAM is full.',
    recap([
      ['Page table', 'page to real place in RAM'],
      ['TLB', 'remembers recent lookups'],
      ['Page fault', 'often normal: load it'],
      ['Segfault', 'no such page: program ends'],
      ['Copy on write', 'share until someone writes'],
      ['Thrashing', 'needs more than the RAM'],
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
      'A list kept by the operating system for each program. Each entry also says whether the program may write to the page or run code from it.',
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
    'virtual-memory-tree': [
      'Page table tree',
      '256 TB ÷ 4 KB is 69 billion pages, and 8 bytes for each makes 512 GB. Intel, AMD and Arm chips commonly use four levels instead. Each table is itself one page.',
      'trees',
    ],
    'virtual-memory-tlb': [
      'TLB',
      'Translation lookaside buffer: a cache of page to frame answers inside each core. A typical one holds from about a hundred to a few thousand.',
    ],
    'virtual-memory-oom': [
      'Out of memory killer',
      'The part of Linux that picks a process to end, often one that uses a lot. A container that passes its memory limit meets it too: Kubernetes reports OOMKilled.',
      'k8s',
    ],
    'virtual-memory-cow': [
      'Copy on write',
      'Shared pages are marked read-only. The first write causes a page fault, and the system makes the copy then. Redis uses this to save a snapshot while it keeps serving.',
      'process-thread',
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
    [
      'A process shows 20 GB of virtual memory on a machine with 8 GB of RAM. Is that a problem?',
      [
        'Not by itself. Virtual size counts reserved addresses, including files and pages never touched.',
        'Look at the resident size (RSS), which is what sits in RAM now.',
        'It becomes a problem when the pages in regular use do not fit in RAM.',
        'Shared pages count in every process that uses them, so adding up RSS gives too much.',
      ],
    ],
    [
      'What is the difference between a page fault and a segmentation fault?',
      [
        'Both start the same way: the processor cannot translate the address, and calls the system.',
        'If the address belongs to the program, the system brings the page and the instruction runs again.',
        'If it does not, or the access is not allowed, the program gets a segmentation fault and usually ends.',
        'A minor fault needs no disk. A major fault does, so it is much slower.',
      ],
    ],
  ],
};
