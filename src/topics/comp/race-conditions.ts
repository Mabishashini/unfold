import { term } from '../../content/terms';
import { clamp, recap, tag, txt, type Point, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, J, left, node, range, wire } from '../../stories/kit';
import { cell, during, move, person, shape } from '../../stories/shapes';
import type { Page } from '..';

const MEM: Point = [180, 74];
const T1: Point = [88, 246];
const T2: Point = [272, 246];

const memory = (v: number, hot = false) => J(txt(180, 28, 'likes, in memory', 15), cell(MEM[0], MEM[1], v, { c: hot ? 'hot' : 'butter', w: 96, h: 66, z: 32 }));
const thread = ([x, y]: Point, name: string, v: string, step: string, c = 'mint', on = true) =>
  J(bar(x - 74, y - 46, 148, 130, c, on ? 1 : 0.55), txt(x, y - 22, name, 16), cell(x, y + 16, v, { w: 72, h: 46, z: 24 }), txt(x, y + 66, step, 15));
const LINKS = J(wire([152, 110], [108, 198]), wire([208, 110], [252, 198]));
/** A dot that goes between the memory and a thread. */
const hop = (s: number, a: number, x: number, up = false, d = 0.9) => {
  const low: Point = [x < 180 ? 108 : 252, 196];
  const top: Point = [x < 180 ? 152 : 208, 112];
  const p = up ? move(s, a, a + d, low, top) : move(s, a, a + d, top, low);
  return s > a && s < a + d && dot(p[0], p[1], 9, '#d9578f');
};
/** A paper ticket with a notch on both sides. */
const ticket = (x: number, y: number) =>
  `<g transform="translate(${x} ${y})">${shape('M-32 -17H32V-6a6 6 0 0 0 0 12V17H-32V6a6 6 0 0 0 0 -12Z', 'butter', { line: 'line', w: 1.8 })}${shape('M12 -12V12', 'none', { line: 'line', w: 1.8, more: 'stroke-dasharray="3 5"' })}</g>`;
/** A closed padlock. */
const padlock = (x: number, y: number, c = 'hot', z = 1) =>
  `<g transform="translate(${x} ${y}) scale(${z})">${shape('M-8 -2V-9a8 8 0 0 1 16 0V-2', 'none', { line: '#8d76c4', w: 3.5 })}<rect x="-13" y="-3" width="26" height="20" rx="5" fill="var(--${c})"/></g>`;

const SCENES: Scene[] = [
  [
    'A like goes missing',
    6.5,
    'A photo has 7 likes. Asha and Ravi tap Like at the same moment. The counter should show 9. It shows 8.',
    (s) => {
      const a = move(s, 0.8, 2, [92, 236], [150, 128]);
      const b = move(s, 0.8, 2, [268, 236], [210, 128]);
      return J(
        bar(96, 20, 168, 150, 'card'),
        `<rect x="108" y="32" width="144" height="82" rx="12" fill="var(--sky)"/>`,
        shape('M108 104L146 66L172 92L196 72L252 108V102A12 12 0 0 1 240 114H120A12 12 0 0 1 108 102Z', 'mint'),
        dot(222, 54, 9, 'var(--butter)'),
        txt(180, 150, `${s > 2 ? 8 : 7} likes`, 22),
        person(70, 218, 'Asha', 'peach'),
        person(290, 218, 'Ravi', 'lav'),
        s > 0.8 && s < 2 && J(dot(a[0], a[1], 10), dot(b[0], b[1], 10)),
        s > 3.6 && tag(s, 3.6, 180, 222, 'not 9', 22),
      );
    },
    'process-thread',
  ],
  [
    'One line, three steps',
    9,
    'In code, this is one short line: likes++. But the processor does three things: read the number, add 1, write it back.',
    (s) =>
      J(
        wire([180, 112], [180, 196]),
        memory(s > 6 ? 8 : 7, s > 6 && s < 7),
        bar(106, 200, 148, 84, 'mint'),
        txt(180, 224, 'Thread', 16),
        cell(180, 256, s > 3.4 ? '8' : s > 1.8 ? '7' : '', { w: 72, h: 42, z: 24, c: s > 3.4 && s < 4.6 ? 'hot' : 'card' }),
        (['1. read', '2. add 1', '3. write'] as string[]).map((t, i) =>
          node(68 + i * 112, 324, t, { c: s > [0.5, 2.8, 4.6][i] ? (s < [2.8, 4.6, 7][i] ? 'hot' : 'lav') : 'card', w: 102, h: 42, z: 16 }),
        ),
        s > 0.8 && s < 1.8 && dot(180, move(s, 0.8, 1.8, [0, 114], [0, 196])[1], 9, '#d9578f'),
        s > 5 && s < 6 && dot(180, move(s, 5, 6, [0, 196], [0, 114])[1], 9, '#d9578f'),
      ),
    'cpu',
  ],
  [
    'Two at once',
    12.5,
    `Both ${term('race-conditions-thread', 'threads')} read 7 before either writes. Both write 8. One like is lost. This is a ${term('race-conditions-race', 'race condition')}.`,
    (s) =>
      J(
        LINKS,
        memory(s > 7.4 ? 8 : 7, (s > 7.4 && s < 8.2) || (s > 9 && s < 9.8)),
        thread(T1, 'Thread 1', s > 4.6 ? '8' : s > 1.3 ? '7' : '', s > 7.4 ? 'wrote 8' : s > 4.6 ? 'added 1' : s > 1.3 ? 'read 7' : ''),
        thread(T2, 'Thread 2', s > 5.6 ? '8' : s > 2.9 ? '7' : '', s > 9 ? 'wrote 8' : s > 5.6 ? 'added 1' : s > 2.9 ? 'read 7' : '', 'lav'),
        hop(s, 0.4, 88),
        hop(s, 2, 272),
        hop(s, 6.5, 88, true),
        hop(s, 8.1, 272, true),
        fade(s, 9.8, 180, 350, '7 + 1 + 1 became 8', 17, ALERT),
      ),
  ],
  [
    'Only sometimes',
    10,
    'It fails only when the steps overlap. So tests can pass a thousand times, and the bug appears on a busy day.',
    (s) => {
      const STEPS = ['read', 'add', 'write'];
      const runs: [number[], number[], string][] = [
        [[0, 1, 2], [3, 4, 5], '9'],
        [[3, 4, 5], [0, 1, 2], '9'],
        [[0, 2, 4], [1, 3, 5], '8'],
      ];
      return runs
        .map(([a, b, out], r) => {
          const t0 = 0.3 + r * 2.6;
          const y = 32 + r * 112;
          const block = (slots: number[], row: number, c: string) =>
            slots.map((q, j) => s > t0 + 0.3 + q * 0.25 && cell(46 + q * 46, y + 24 + row * 36, STEPS[j], { w: 43, h: 30, z: 13, c }));
          return J(
            during(s, t0, 99, J(left(24, y, `Run ${r + 1}`, 15), bar(20, y + 6, 282, 74, 'card', 0.6))),
            block(a, 0, 'mint'),
            block(b, 1, 'lav'),
            s > t0 + 1.9 && during(s, t0 + 1.9, 99, cell(328, y + 42, out, { w: 42, h: 50, z: 22, c: out === '9' ? 'butter' : 'alarm' })),
          );
        })
        .join('');
    },
  ],
  [
    'Check, then act',
    11.5,
    'One ticket is left. Both threads check, both see 1, and both sell it. Each step was correct alone. The gap between check and act is the bug.',
    (s) => {
      const left1 = s > 6.9 ? '-1' : s > 5 ? '0' : '1';
      const buyer = (i: number) => {
        const [x, y] = [T1, T2][i];
        const saw = [1.3, 2.9][i];
        const sell = [4.1, 6][i];
        const p = move(s, sell, sell + 0.9, [180, 74], [x, y + 54]);
        return J(
          bar(x - 74, y - 46, 148, 130, i ? 'lav' : 'mint'),
          txt(x, y - 22, `Thread ${i + 1}`, 16),
          s > saw && during(s, saw, 99, txt(x, y + 10, '1 > 0, so sell', 15)),
          s > sell && ticket(p[0], p[1]),
        );
      };
      return J(
        LINKS,
        hop(s, 0.4, 88),
        hop(s, 2, 272),
        buyer(0),
        buyer(1),
        txt(180, 28, 'tickets left', 15),
        cell(MEM[0], MEM[1], left1, { c: s > 6.9 ? 'alarm' : 'butter', w: 96, h: 66, z: 32 }),
        fade(s, 8, 180, 352, 'one ticket, two buyers', 17, ALERT),
      );
    },
    'tickets',
  ],
  [
    'Fix 1: a lock',
    13,
    `Only the thread that holds the ${term('race-conditions-lock', 'lock')} may touch the counter. The other waits. The answer is right, but waiting costs time.`,
    (s) => {
      const first = s > 0.6 && s < 5;
      const second = s > 5.4 && s < 9.6;
      const lock =
        s < 5 ? move(s, 0.2, 0.8, [180, 150], [88, 180]) : s < 9.6 ? move(s, 5, 5.6, [88, 180], [272, 180]) : move(s, 9.6, 10.2, [272, 180], [180, 150]);
      return J(
        LINKS,
        memory(s > 9 ? 9 : s > 4.4 ? 8 : 7, (s > 4.4 && s < 5.2) || (s > 9 && s < 9.8)),
        thread(T1, 'Thread 1', s > 2.7 ? '8' : s > 1.8 ? '7' : '', s > 5 ? 'done' : first ? 'has the lock' : '', 'mint', s < 5),
        thread(T2, 'Thread 2', s > 7.4 ? '9' : s > 6.6 ? '8' : '', s > 9.6 ? 'done' : second ? 'has the lock' : s > 1.2 ? 'waiting' : '', 'lav', s > 5.4),
        hop(s, 0.9, 88),
        hop(s, 3.5, 88, true),
        hop(s, 5.7, 272),
        hop(s, 8.1, 272, true),
        padlock(lock[0], lock[1], 'hot', 1.1),
      );
    },
    'deadlock',
  ],
  [
    'Fix 2: one step',
    9,
    `An ${term('race-conditions-atomic', 'atomic')} add does read, add and write as one step that nothing can interrupt. It is quick, but covers only one value.`,
    (s) => {
      const a = move(s, 0.5, 1.7, [88, 220], [180, 122]);
      const b = s < 3.4 ? move(s, 0.5, 1.7, [272, 220], [240, 156]) : move(s, 3.4, 4.2, [240, 156], [180, 122]);
      return J(
        wire([118, 220], [156, 112]),
        wire([242, 220], [204, 112]),
        memory(s > 4.9 ? 9 : s > 2.5 ? 8 : 7, (s > 1.7 && s < 3.2) || (s > 4.2 && s < 5.6)),
        bar(14, 224, 148, 76, 'mint'),
        bar(198, 224, 148, 76, 'lav'),
        txt(88, 256, 'Thread 1', 16),
        txt(272, 256, 'Thread 2', 16),
        txt(88, 282, 'atomic add', 15),
        txt(272, 282, 'atomic add', 15),
        s < 2.5 && node(a[0], a[1] + 8, '+1', { c: 'hot', w: 50, h: 34, z: 17 }),
        s < 4.9 && node(b[0], b[1] + 8, '+1', { c: 'hot', w: 50, h: 34, z: 17 }),
        fade(s, 2, 306, 168, s < 3.4 ? 'next' : '', 15),
        fade(s, 6, 180, 336, 'no step in the middle, so no gap', 17),
      );
    },
  ],
  [
    'Inside one step',
    12.5,
    `A common way is ${term('race-conditions-cas', 'compare and swap')}: “write 8, but only if it is still 7”. If another thread was faster, it fails, and you read again.`,
    (s) => {
      const box = ([x, y]: Point, name: string, saw: string, note: string, c: string) =>
        J(bar(x - 74, y - 48, 148, 128, c), txt(x, y - 20, name, 16), txt(x, y + 16, saw, 18), txt(x, y + 52, note, 15));
      const ask = (a: number, x: number, t: string, no = false) => {
        const end = a + (no ? 2.4 : 1.3);
        const p = move(s, a, a + 0.9, [x, 192], [180, 134]);
        return s > a && s < end && node(p[0], p[1], t, { c: no && s > a + 0.9 ? 'alarm' : 'card', w: 124, h: 36, z: 16 });
      };
      return J(
        LINKS,
        memory(s > 10 ? 9 : s > 3.5 ? 8 : 7, (s > 3.5 && s < 4.3) || (s > 10 && s < 10.8)),
        hop(s, 0.4, 88),
        hop(s, 1.1, 272),
        hop(s, 7.2, 272),
        box(T1, 'Thread 1', s > 1.3 ? 'saw 7' : '', s > 3.5 ? 'done' : '', 'mint'),
        box(T2, 'Thread 2', s > 8.1 ? 'saw 8' : s > 2 ? 'saw 7' : '', s > 10 ? 'done' : s > 7 ? 'try again' : s > 5.6 ? 'failed' : '', 'lav'),
        ask(2.6, 88, 'if 7, then 8'),
        ask(4.7, 272, 'if 7, then 8', true),
        ask(9.1, 272, 'if 8, then 9'),
        s > 5.6 && s < 7.1 && txt(180, 174, 'no, it is 8 now', 16, ALERT),
      );
    },
  ],
  [
    'Fix 3: do not share',
    11.5,
    `When very busy, even atomic adds wait for the same number. Give each thread its own count, and add them up on request. Java’s ${term('race-conditions-adder', 'LongAdder')} works this way.`,
    (s) => {
      const goal = [250, 260, 240, 250];
      const x = (i: number) => 54 + i * 84;
      const k = clamp((s - 0.4) / 4.4);
      const sum = grow(s, 6, 7.2);
      return J(
        goal.map((_, i) =>
          J(
            s > 5.6 && wire([x(i), 180], [180 + (i - 1.5) * 26, 262], true),
            node(x(i), 40, `Thread ${i + 1}`, { c: ['mint', 'lav', 'peach', 'sky'][i], w: 78, h: 44, z: 14 }),
          ),
        ),
        goal
          .map((_, i) =>
            range(3).map((j) => {
              const q = (s * (1.5 + i * 0.13) + j / 3) % 1;
              return k > 0 && k < 1 && dot(x(i), 68 + q * 54, 5, '#d9578f', Math.sin(q * Math.PI));
            }),
          )
          .flat(),
        goal.map((n, i) => cell(x(i), 152, Math.floor(n * k), { c: 'card', w: 74, h: 52, z: 21 })),
        s > 5.6 && during(s, 5.6, 99, cell(180, 290, Math.round(1000 * sum), { c: 'butter', w: 128, h: 54, z: 26 })),
        fade(s, 2, 180, 216, s < 5.4 ? 'nobody waits' : '', 16),
        fade(s, 7.4, 180, 342, 'the cost: a total needs four reads', 16),
      );
    },
  ],
  [
    'Many servers',
    13,
    'Each server has its own lock. It cannot protect a database row that both use. Let the database check and change in one step.',
    (s) => {
      const fix = s > 5.6;
      const x = [90, 270];
      const send = (a: number, i: number) => {
        const p = move(s, a, a + 0.9, [x[i] + (i ? -20 : 20), 126], [i ? 206 : 154, 192]);
        return s > a && s < a + 0.9 && dot(p[0], p[1], 9, '#d9578f');
      };
      const note = (i: number) =>
        fix ? (s > [7.4, 9.5][i] ? ['1 row: sold', '0 rows: too late'][i] : 'asks') : s > [2.9, 3.4][i] ? 'sold' : s > [0.5, 0.9][i] ? 'saw 1' : '';
      const stock = fix ? (s > 7.4 ? 0 : 1) : s > 2.9 ? 0 : 1;
      return J(
        x.map((u, i) =>
          J(
            wire([u + (i ? -20 : 20), 126], [i ? 206 : 154, 192]),
            bar(u - 74, 18, 148, 106, i ? 'lav' : 'mint'),
            txt(u, 40, `Server ${i + 1}`, 16),
            !fix && padlock(u, 73),
            txt(u, 108, note(i), 15),
          ),
        ),
        send(2, 0),
        send(2.5, 1),
        fix && J(send(6.5, 0), send(8.6, 1)),
        shape('M112 206v62a68 15 0 0 0 136 0v-62z', 'butter'),
        `<ellipse cx="180" cy="206" rx="68" ry="15" fill="#fff1c9"/>`,
        txt(180, 252, `stock: ${stock}`, 19),
        !fix && s > 3.8 && tag(s, 3.8, 180, 322, 'one ticket, sold twice', 16),
        fix &&
          during(
            s,
            5.6,
            99,
            `<rect x="30" y="300" width="300" height="50" rx="10" fill="var(--on)"/><text x="180" y="320" text-anchor="middle" style="font:500 14px 'Geist Mono',monospace;fill:#fff">SET stock = stock - 1</text><text x="180" y="340" text-anchor="middle" style="font:500 14px 'Geist Mono',monospace;fill:#fff">WHERE stock &gt; 0</text>`,
          ),
      );
    },
    'dist-locks',
  ],
  [
    'Recap',
    8,
    'In an interview, name the gap first: “another thread can run between this read and this write”. Then choose the smallest fix.',
    recap([
      ['Look for', 'read, decide, write'],
      ['One number', 'atomic add'],
      ['Several values', 'one lock around them all'],
      ['Very busy', 'count apart, add later'],
      ['Many servers', 'let the database decide'],
      ['Tests', 'a pass proves little'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Race conditions',
    summary: 'Two threads, one number, wrong answer',
    scenes: SCENES,
    more: [
      ['#deadlock', 'Deadlock'],
      ['#isolation', 'Isolation and locks'],
    ],
  },
  words: {
    'race-conditions-thread': ['Thread', 'One line of work inside a program. Threads of the same program share its memory.', 'process-thread'],
    'race-conditions-race': [
      'Race condition',
      'The result depends on which thread happens to be quicker. The code between the read and the write is called the critical section.',
    ],
    'race-conditions-lock': [
      'Lock',
      'Also called a mutex. One thread takes it, and others that want it must wait until it is released. Keep it for as short a time as you can.',
      'deadlock',
    ],
    'race-conditions-atomic': ['Atomic', 'It happens completely or not at all, and nobody sees it half done. Java has AtomicInteger, and C++ has std::atomic.'],
    'race-conditions-cas': [
      'Compare and swap',
      'Also called CAS. One processor instruction compares a value with the one you expect, and replaces it only if they match. Some processors use two paired instructions instead.',
      'cpu',
    ],
    'race-conditions-adder': [
      'LongAdder',
      'A Java counter that spreads over several cells when many threads add at once. Good for statistics. If you need an exact value at every moment, use AtomicLong.',
    ],
  },
  questions: [
    [
      'Is count++ safe when two threads use it?',
      [
        'No. It is a read, an add and a write, and another thread can run in between.',
        'Use an atomic counter, or a lock around it.',
        'In Java, volatile is not enough: threads see the newest value, but the three steps can still overlap.',
        'Another way: each thread keeps its own count, and you add them at the end.',
      ],
    ],
    [
      'Can you have a race condition with only one core, or only one thread?',
      [
        'One core: yes. The system may switch to another thread right after the read.',
        'One thread: also yes. JavaScript runs one piece of code at a time, but other code can run at every await.',
        'So “check the balance, await, then pay” can go wrong there too.',
        'Two servers that change the same database row have the same problem.',
      ],
    ],
    [
      'Two people buy the last ticket at the same time. How do you stop it from being sold twice?',
      [
        'A lock inside one server is not enough, because there may be many servers.',
        'Let the database do check and change in one step: update the row only where the stock is above 0.',
        'Look at how many rows changed. If it is zero, the ticket is gone.',
        'Or lock the row in a transaction, or compare a version number.',
      ],
    ],
    [
      'Lock or compare and swap: how do you choose?',
      [
        'One number or one reference: an atomic is simple and never holds a lock.',
        'Two values that must change together: use a lock, because an atomic covers only one.',
        'With many threads on one value, compare and swap fails and retries a lot, which burns processor time. A waiting lock lets threads sleep.',
        'Compare and swap can miss a value that went from A to B and back to A. A version number next to it solves this.',
      ],
    ],
  ],
};
