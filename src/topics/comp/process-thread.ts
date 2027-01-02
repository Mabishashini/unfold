import { term } from '../../content/terms';
import { clamp, mix, recap, txt, type Point, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, J, left, node, range, store, wire } from '../../stories/kit';
import { cell, during, follow, move, shape } from '../../stories/shapes';
import type { Page } from '..';

const INK = '#8d76c4';
const PINK = '#d9578f';
/** A thread, drawn as a line of work going down. */
const strand = (x: number, y: number, h: number, c = PINK, s = 0, o = 1) =>
  shape(
    `M${range(25)
      .map((i) => `${(x + Math.sin(i * 0.9 - s * 3) * 5).toFixed(1)} ${(y + (i / 24) * h).toFixed(1)}`)
      .join('L')}`,
    'none',
    { line: c, w: 4, o },
  );
const frame = (x: number, y: number, w: number, h: number, c = 'card', o = 1) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="22" fill="var(--${c})" opacity="${o}" stroke="var(--line)" stroke-width="2"/>`;

const SCENES: Scene[] = [
  [
    'One at a time',
    9,
    'This web server handles one request at a time. Asha’s needs the database, so the server just waits. Ravi and Meena wait too.',
    (s) => {
      const p = follow(
        s,
        [0.5, 1.6, 2.6, 5.6, 6.6],
        [
          [234, 150],
          [260, 150],
          [262, 150],
          [262, 150],
          [234, 150],
        ],
      );
      const waiting = s > 1.4 && s < 6.4;
      return J(
        wire([222, 150], [266, 150]),
        wire([100, 102], [128, 124], s > 0.2),
        ['Asha', 'Ravi', 'Meena'].map((n, i) =>
          node(56, 90 + i * 62, n, { c: i === 0 ? 'mint' : 'card', w: 84, h: 48, sub: i === 0 ? (s > 6.6 ? 'answered' : 'asks') : s > 1.4 ? 'waits' : '' }),
        ),
        node(180, 150, 'Server', { c: waiting ? 'hot' : 'lav', w: 96, h: 96, sub: waiting ? 'waiting' : s > 6.4 ? 'answers' : 'working' }),
        store(304, 116, 0, { label: 'Database' }),
        s > 0.5 && s < 6.6 && (s < 1.6 || s > 5.6) && dot(p[0], p[1], 9, PINK),
        bar(20, 282, 320, 26, 'card'),
        bar(20, 282, 320 * clamp((s - 0.5) / 6.1), 26, 'mint'),
        s > 1.4 && bar(20 + 320 * 0.16, 282, 320 * (Math.min(0.84, (s - 0.5) / 6.1) - 0.16), 26, 'hot'),
        txt(180, 334, 'most of the time: waiting', 16),
      );
    },
  ],
  [
    'A process',
    9,
    `A program is a file. Run it, and it becomes a ${term('process-thread-process', 'process')} with its own memory. Run it twice: two processes, and neither sees the other’s memory.`,
    (s) => {
      const proc = (x: number, a: number, v: string, c: string) => {
        const k = grow(s, a, a + 0.9);
        const y = 110 + 120 * k;
        return (
          k > 0 &&
          `<g opacity="${k}">${J(frame(x - 76, y - 64, 152, 164, c), txt(x, y - 36, 'Process', 17), bar(x - 58, y - 18, 116, 96, 'card'), txt(x, y + 8, 'own memory', 15), cell(x, y + 44, v, { c: 'butter', w: 92, h: 38, z: 16 }))}</g>`
        );
      };
      return J(
        s > 0.5 && wire([150, 84], [108, 158], true),
        s > 2.6 && wire([210, 84], [252, 158], true),
        proc(96, 0.6, s > 5 ? 'page 7' : 'page 1', 'mint'),
        proc(264, 2.7, 'page 1', 'lav'),
        node(180, 52, 'reader.exe', { c: 'peach', w: 150, h: 54, z: 17, sub: 'a file on disk' }),
        s > 5 && s < 6.4 && `<rect x="48" y="253" width="96" height="42" rx="12" fill="none" stroke="${PINK}" stroke-width="3"/>`,
        fade(s, 6, 180, 350, 'one changes, the other does not', 16),
      );
    },
    'virtual-memory',
  ],
  [
    'Threads',
    11.5,
    `A process can have many ${term('process-thread-thread', 'threads')}, lines of work that run through the same code. They share its memory, but each has its own ${term('process-thread-stack', 'stack')}.`,
    (s) =>
      J(
        frame(14, 14, 332, 332, 'mint', 0.5),
        txt(180, 42, 'One process', 17),
        bar(34, 58, 292, 96, 'card'),
        txt(180, 82, 'shared memory', 15),
        cell(108, 120, 'prices', { c: 'butter', w: 110, h: 42, z: 16 }),
        cell(252, 120, 'users', { c: 'butter', w: 110, h: 42, z: 16 }),
        range(3).map((i) => {
          const x = 78 + i * 102;
          const a = 0.5 + i * 1.3;
          const t = s - 4.6 - i * 1.1;
          const q = follow(
            t,
            [0, 0.8, 1.6],
            [
              [x, 196],
              [i === 1 ? 108 : i ? 252 : 108, 142],
              [x, 196],
            ],
          );
          return J(
            during(
              s,
              a,
              99,
              J(
                strand(x, 204, 52 * grow(s, a, a + 0.8), ['#d9578f', INK, '#a83a74'][i], s),
                node(x, 284, 'own stack', { c: 'lav', w: 94, h: 40, z: 15 }),
                txt(x, 328, `thread ${i + 1}`, 15),
              ),
            ),
            t > 0 && t < 1.6 && dot(q[0], q[1], 8, PINK),
          );
        }),
      ),
    'memory-disk',
  ],
  [
    'When something breaks',
    11,
    'If one process crashes, the others go on. If one thread crashes badly, the whole process usually dies. So browsers run sites in separate processes.',
    (s) => {
      const d1 = s > 1.6;
      const d2 = s > 4.6;
      const cross = (x: number, y: number) =>
        shape(`M${x - 11} ${y - 11}L${x + 11} ${y + 11}M${x + 11} ${y - 11}L${x - 11} ${y + 11}`, 'none', { line: PINK, w: 5 });
      return J(
        left(20, 34, 'Three processes', 16),
        range(3).map((i) => {
          const dead = d1 && i === 1;
          const x = 66 + i * 114;
          return J(
            frame(x - 48, 48, 96, 104, dead ? 'alarm' : 'mint', dead ? 0.5 : 1),
            dead ? cross(x, 92) : strand(x, 66, 52, PINK, s),
            txt(x, 140, dead ? 'stopped' : 'running', 14),
          );
        }),
        left(20, 198, 'One process, three threads', 16),
        frame(18, 212, 324, 118, d2 ? 'alarm' : 'mint', d2 ? 0.5 : 1),
        range(3).map((i) => {
          const x = 66 + i * 114;
          const mine = s > 3.6 && i === 1;
          return d2 || mine ? cross(x, 256) : strand(x, 230, 52, PINK, s);
        }),
        txt(180, 316, d2 ? 'all stopped' : 'running', 15),
      );
    },
  ],
  [
    'Taking turns',
    10.5,
    `One core runs one thread at a time. To change, the system saves the ${term('process-thread-registers', 'registers')} of one and loads those of the next. This is a context switch.`,
    (s) => {
      const outA = move(s, 1, 2.2, [180, 86], [84, 268]);
      const inB = move(s, 2.6, 3.8, [276, 268], [180, 86]);
      const outB = move(s, 5.6, 6.8, [180, 86], [276, 268]);
      const inA = move(s, 7, 8.2, [84, 268], [180, 86]);
      const A = s < 2.2 ? (s < 1 ? [180, 86] : outA) : inA;
      const B = s < 5.6 ? inB : outB;
      const on = s < 1 ? 'runs thread 1' : s > 3.8 && s < 5.6 ? 'runs thread 2' : s > 8.2 ? 'runs thread 1' : 'switching';
      const pack = (p: number[], t: string, v: string, c: string) => node(p[0], p[1], t, { c, w: 126, h: 54, z: 15, sub: v });
      return J(
        bar(66, 14, 228, 120, on === 'switching' ? 'butter' : 'sky'),
        txt(180, 42, `Core: ${on}`, 16),
        `<rect x="112" y="55" width="136" height="62" rx="18" fill="none" stroke="var(--line)" stroke-width="2" stroke-dasharray="6 5"/>`,
        txt(180, 348, 'saved in memory', 15),
        [84, 276].map(
          (x) => `<rect x="${x - 68}" y="237" width="136" height="62" rx="18" fill="none" stroke="var(--line)" stroke-width="2" stroke-dasharray="6 5"/>`,
        ),
        txt(84, 324, 'Thread 1', 16),
        txt(276, 324, 'Thread 2', 16),
        pack(A, 'at line 120', 'total = 236', 'mint'),
        pack(B, s > 4.8 ? 'at line 48' : 'at line 45', 'name = Ravi', 'lav'),
      );
    },
    'cpu',
  ],
  [
    'Two words people mix up',
    10,
    `${term('process-thread-concurrency', 'Concurrency')}: several jobs are in progress, perhaps taking turns, like one cook with three pots. Parallelism: three cooks at the same moment. That needs more than one core.`,
    (s) => {
      const k1 = clamp((s - 0.4) / 3.6);
      const k2 = clamp((s - 5) / 1.8);
      return J(
        fade(s, 0.1, 180, 40, 'Concurrent: one core', 18),
        bar(20, 62, 320, 54, 'card'),
        range(8).map((i) => {
          const q = clamp(k1 * 8 - i);
          return q > 0 && bar(22 + i * 39.6, 65, 38 * q, 48, i % 2 ? 'lav' : 'hot');
        }),
        s > 4.8 &&
          during(
            s,
            4.8,
            99,
            J(
              txt(180, 172, 'Parallel: two cores', 18),
              bar(20, 192, 320, 54, 'card'),
              bar(20, 254, 320, 54, 'card'),
              bar(22, 195, 158 * k2, 48, 'hot'),
              bar(22, 257, 158 * k2, 48, 'lav'),
            ),
          ),
        fade(s, 7.2, 262, 224, 'half the time', 16),
        dot(120, 334, 7, 'var(--hot)'),
        left(133, 339, 'job 1', 14),
        dot(212, 334, 7, 'var(--lav)'),
        left(225, 339, 'job 2', 14),
      );
    },
  ],
  [
    'Waiting work',
    10.5,
    'Back to the server. Each request needs 10 ms of work and 50 ms of waiting. With three threads, the waits overlap, even on one core.',
    (s) => {
      // 1 ms is 1.6 pixels.
      const t1 = clamp((s - 0.4) / 3.6) * 180;
      const t2 = clamp((s - 5.4) / 2.4) * 80;
      const part = (t: number, from: number, y: number, h: number) =>
        J(
          t > from + 10 && bar(36 + (from + 10) * 1.6, y, Math.min(50, t - from - 10) * 1.6, h, 'card'),
          t > from && `<rect x="${36 + from * 1.6}" y="${y}" width="${Math.min(10, t - from) * 1.6}" height="${h}" rx="4" fill="var(--hot)"/>`,
        );
      return J(
        left(36, 42, 'One thread', 17),
        [0, 60, 120].map((f) => part(t1, f, 56, 40)),
        fade(s, 4, 288, 122, '180 ms', 20),
        s > 5 && during(s, 5, 99, left(36, 166, 'Three threads, one core', 17)),
        [0, 10, 20].map((f, i) => part(t2, f, 180 + i * 40, 34)),
        fade(s, 7.8, 226, 244, '80 ms', 26),
        dot(90, 334, 8, 'var(--hot)'),
        left(104, 339, 'working', 15),
        dot(200, 334, 8, '#fff'),
        left(214, 339, 'waiting', 15),
      );
    },
    'scaling',
  ],
  [
    'Sharing has a price',
    12,
    'Processes usually share by sending copies, which is slower but safe. Threads use the same data directly, which is quick, until two change it at once.',
    (s) => {
      const k = (s - 0.5) % 3;
      const p = move(k, 0, 1.6, [112, 92], [248, 92]);
      const clash = s > 7;
      return J(
        txt(180, 30, 'Two processes', 17),
        frame(16, 46, 128, 100, 'mint'),
        frame(216, 46, 128, 100, 'lav'),
        cell(66, 96, 'prices', { c: 'butter', w: 78, h: 42, z: 15 }),
        s > 2.1 && cell(294, 96, 'copy', { c: 'butter', w: 78, h: 42, z: 15 }),
        shape('M146 96H214', 'none', { line: 'line', w: 2, more: 'stroke-dasharray="5 5"' }),
        s > 0.5 && k < 1.6 && s < 6.5 && dot(p[0], 96, 9, PINK),
        txt(180, 192, 'Two threads', 17),
        frame(16, 206, 328, 134, 'mint'),
        s > 3.6 &&
          J(
            shape(`M88 272H${88 + 42 * grow(s, 3.6, 4.4)}`, 'none', { line: PINK, w: 3 }),
            shape(`M272 272H${272 - 42 * grow(s, 5, 5.8)}`, 'none', { line: INK, w: 3 }),
          ),
        strand(64, 232, 76, PINK, s),
        strand(296, 232, 76, INK, s),
        node(180, 272, clash ? 'clash' : 'prices', { c: clash ? 'alarm' : 'butter', w: 92, h: 50, z: 17 }),
        fade(s, 7.4, 180, 322, 'so they need locks', 15, ALERT),
      );
    },
    'race-conditions',
  ],
  [
    'Not one thread each',
    12,
    `Ten thousand threads waste memory and time on switching. So servers keep a ${term('process-thread-pool', 'thread pool')}: a fixed team that takes the next task from a queue.`,
    (s) => {
      const START = 1;
      const EACH = 2.3;
      return J(
        txt(66, 34, 'Queue', 16),
        txt(210, 34, 'Pool of 4', 16),
        txt(318, 34, 'Done', 16),
        frame(150, 48, 120, 292, 'sky'),
        range(4).map((i) =>
          J(
            strand(174, 72 + i * 70, 40, PINK, s),
            `<rect x="192" y="${69 + i * 70}" width="62" height="46" rx="12" fill="none" stroke="var(--line)" stroke-width="2" stroke-dasharray="5 5"/>`,
          ),
        ),
        range(12).map((i) => {
          const lane = i % 4;
          const batch = Math.floor(i / 4);
          const a = START + batch * EACH + lane * 0.35;
          const home: Point = [66, 62 + i * 24.6];
          const work: Point = [223, 92 + lane * 70];
          const end: Point = [318, 72 + i * 23.5];
          const p = s < a + 1.6 ? move(s, a, a + 0.7, home, work) : move(s, a + 1.7, a + 2.2, work, end);
          const k = grow(s, a + 1.7, a + 2.2);
          return node(p[0], p[1], k > 0.6 ? '' : String(i + 1), {
            c: k > 0.3 ? 'mint' : s > a ? 'hot' : 'butter',
            w: 50 - 4 * k,
            h: mix(s > a ? 36 : 21, 18, k),
            z: 15,
          });
        }),
      );
    },
    'queue',
  ],
  [
    'How many threads?',
    11.5,
    `Each request needs 10 ms of work and 50 ms of waiting, so ${term('process-thread-size', 'six threads')} keep one core busy. Work that never waits needs one thread per core.`,
    (s) => {
      const t = clamp((s - 0.5) / 7.5) * 120;
      const C = ['hot', 'butter', 'mint', 'peach', 'lav', 'sky'];
      const X = (ms: number) => 40 + ms * 2.5;
      const work = (ms: number, y: number, h: number, c: string) => t > ms && bar(X(ms) + 1, y, Math.min(10, t - ms) * 2.5 - 2, h, c);
      return J(
        left(16, 32, 'One core', 17),
        `<text x="340" y="32" text-anchor="end" style="font-size:17px;font-weight:600">${t >= 60 ? 'always busy' : ''}</text>`,
        bar(40, 44, 300, 40, 'card'),
        range(12).map((i) => work(i * 10, 44, 40, C[i % 6])),
        left(16, 116, 'Six threads', 17),
        range(6).map((i) =>
          J(
            txt(24, 145 + i * 31, String(i + 1), 15),
            bar(40, 128 + i * 31, 300, 25, 'card', 0.5),
            [0, 60].map((f) => work(f + i * 10, 128 + i * 31, 25, C[i])),
          ),
        ),
        fade(s, 5, 180, 342, '(10 + 50) ÷ 10 = 6', 20),
      );
    },
    'scaling',
  ],
  [
    'One thread, many waits',
    12.5,
    `Node.js runs your code on one thread that never waits. It starts a request, then takes the next ready one. But one long sum ${term('process-thread-loop', 'blocks everyone')}.`,
    (s) => {
      const L = (j: number): Point => [56, 84 + j * 46];
      const M: Point = [180, 128];
      const R = (j: number): Point => [304, 84 + j * 46];
      const D = (j: number): Point => [86 + j * 62, 316];
      // For each request: when it starts, and when its answer from the database is ready.
      const jobs: [number, number, number][] = [
        [0.5, 4.2, 4.3],
        [1.3, 4.8, 5.1],
        [2.1, 5.4, 5.9],
        [2.9, 7.6, 99],
      ];
      const stuck = s > 7.2;
      return J(
        txt(56, 36, 'Ready', 16),
        txt(180, 36, 'One thread', 16),
        txt(304, 36, 'Waiting for', 15),
        txt(304, 54, 'the database', 15),
        bar(14, 60, 84, 232, 'card', 0.6),
        bar(262, 60, 84, 232, 'butter', 0.5),
        frame(132, 60, 96, 140, stuck ? 'alarm' : 'sky'),
        strand(180, 156, 32, PINK, stuck ? 7.2 : s),
        jobs.map(([a, ready, b], i) => {
          const p =
            s < a + 0.6
              ? follow(s, [a, a + 0.3], [L(i), M])
              : s < ready
                ? move(s, a + 0.6, a + 0.9, M, R(i))
                : b > 90
                  ? move(s, ready, ready + 0.5, R(i), L(1))
                  : s < b + 0.5
                    ? move(s, b, b + 0.3, R(i), M)
                    : move(s, b + 0.5, b + 0.8, M, D(i));
          const done = b < 90 && s > b + 0.6;
          return node(p[0], p[1], String(i + 1), { c: done ? 'mint' : 'hot', w: 50, h: 36, z: 17 });
        }),
        s > 5.6 && node(...(move(s, 6.9, 7.3, L(0), M) as [number, number]), '5', { c: 'lav', w: 50, h: 36, z: 17, o: grow(s, 5.6, 6) }),
        fade(s, 7.4, 180, 222, 'long sum', 16, ALERT),
        s > 4.8 && left(14, 322, 'Done', 15),
        fade(s, 8.6, 180, 351, '4 is ready, but has to wait', 16),
      );
    },
  ],
  [
    'Recap',
    9,
    'In an interview, start with memory: processes do not share it, threads do. Then ask whether the work waits or computes.',
    recap([
      ['Process', 'own memory, crashes alone'],
      ['Thread', 'shared memory, needs locks'],
      ['Context switch', 'save one, load the next'],
      ['Mostly waiting', 'more threads, or async'],
      ['Heavy sums', 'one thread per core'],
      ['Thread pool', 'fixed team, one queue'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Processes and threads',
    summary: 'Separate programs, shared work',
    scenes: SCENES,
    more: [
      ['#race-conditions', 'Race conditions'],
      ['#deadlock', 'Deadlock'],
    ],
  },
  words: {
    'process-thread-process': [
      'Process',
      'A running program, with its own private memory, open files and at least one thread. The operating system keeps processes apart.',
      'virtual-memory',
    ],
    'process-thread-thread': [
      'Thread',
      'One line of work inside a process. It has its own place in the code, its own registers and its own stack.',
      'race-conditions',
    ],
    'process-thread-stack': [
      'Stack',
      'Memory for the functions a thread is running now, and their local variables. Each call adds a piece, and each return removes it.',
      'recursion',
    ],
    'process-thread-registers': [
      'Registers',
      'The few values a core is working with right now, including which line comes next. A switch takes roughly one to a few microseconds.',
      'cpu',
    ],
    'process-thread-concurrency': [
      'Concurrency',
      'Dealing with many things in the same period. One core can do it by switching. Parallelism is doing many things at the same instant.',
    ],
    'process-thread-pool': [
      'Thread pool',
      'A set of threads made once and used again. It limits how much runs at once. Java calls one an ExecutorService.',
      'queue',
    ],
    'process-thread-size': [
      'Size of a pool',
      'A common start is cores × (1 + waiting time ÷ working time). Here that is 1 × (1 + 50 ÷ 10) = 6. Then measure, because the database may allow fewer connections.',
    ],
    'process-thread-loop': [
      'Event loop',
      'The loop that takes the next ready task, again and again. Long work belongs in another thread or process, so that the loop stays free. nginx workers use one too.',
      'queue',
    ],
  },
  questions: [
    [
      'What is the difference between a process and a thread?',
      [
        'A process has its own memory. Threads of one process share memory, and each has its own stack and registers.',
        'Threads are cheaper to start and to switch between.',
        'A crash in one process does not touch another. A crash in one thread can end the whole process.',
        'Threads talk through shared data, with locks. Processes talk through pipes, sockets or agreed shared memory.',
      ],
    ],
    [
      'How many threads should a pool have?',
      [
        'For heavy computing: about one for each core. More only adds switching.',
        'For work that mostly waits: more. A common start is cores × (1 + wait time ÷ compute time).',
        'Example: 8 cores, 50 ms waiting, 10 ms computing gives 8 × 6 = 48.',
        'Then measure. The database may allow fewer connections than that.',
        'Put a limit on the queue as well, and decide what happens when it is full.',
      ],
    ],
    [
      'Why might adding threads not make a Python program faster?',
      [
        'Standard Python has a global lock, the GIL: only one thread runs Python code at a time.',
        'Threads still help when they wait for a network or a disk, because the lock is released.',
        'For heavy computing, use several processes, or libraries that do the work outside Python code.',
        'Newer versions offer a build without this lock, but it is not the usual one.',
      ],
    ],
    [
      'How can one thread serve thousands of connections?',
      [
        'With an event loop. It asks the system which connections are ready, and handles only those.',
        'While one request waits for the database, the thread works on another.',
        'Node.js and nginx work this way.',
        'The danger: one long computation blocks everybody, so move it to another thread or process.',
      ],
    ],
    [
      'Why is switching between two processes usually dearer than between two threads of one process?',
      [
        'Both save and load registers.',
        'Threads of one process use the same page table. Another process needs its own.',
        'So recent address lookups (the TLB) may be lost, and the caches hold the other program’s data.',
        'The hidden cost, filling the caches again, is often larger than the switch itself.',
      ],
    ],
  ],
};
