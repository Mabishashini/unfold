import { term } from '../../content/terms';
import { clamp, recap, tag, txt, type Point, type Scene } from '../../draw';
import { ALERT, bar, fade, grow, head, J, left, node, range, wire } from '../../stories/kit';
import { arc, axes, during, plot, shape } from '../../stories/shapes';
import type { Page } from '..';

/** A closed padlock. */
const padlock = (x: number, y: number, c = 'hot', z = 1, o = 1) =>
  `<g transform="translate(${x} ${y}) scale(${z})" opacity="${o}">${shape('M-8 -2V-9a8 8 0 0 1 16 0V-2', 'none', { line: '#8d76c4', w: 3.5 })}<rect x="-13" y="-3" width="26" height="20" rx="5" fill="var(--${c})"/></g>`;

const T: Point[] = [
  [84, 74],
  [276, 74],
];
const ACC: Point[] = [
  [84, 262],
  [276, 262],
];
/** The two payments above, the two accounts below. `own` says which payment has each account's lock. */
const scene = (own: [number, number], notes: [string, string], money: [string, string] = ['₹900', '₹400'], mood: [string, string] = ['mint', 'lav']) =>
  J(
    T.map(([x, y], i) => node(x, y, ['Asha pays Ravi', 'Ravi pays Asha'][i], { c: mood[i], w: 140, h: 62, z: 16, sub: notes[i] })),
    ACC.map(([x, y], i) =>
      node(x, y, ['Account 1', 'Account 2'][i], { c: own[i] >= 0 ? 'hot' : 'butter', w: 140, h: 62, z: 16, sub: `${['Asha', 'Ravi'][i]}: ${money[i]}` }),
    ),
    own.map((t, i) => t >= 0 && padlock(ACC[i][0] + (i ? 52 : -52), 222, mood[t])),
  );
/** A line from a payment to an account. Solid when it holds the lock, dashed when it waits. */
const link = (s: number, a: number, t: number, acc: number, holds: boolean) => {
  const k = grow(s, a, a + 0.8);
  const p: Point = [T[t][0] + (acc - t) * 24, 107];
  const q: Point = [ACC[acc][0] - (acc - t) * 40, 229];
  const now: Point = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
  return (
    k > 0 &&
    J(
      shape(`M${p}L${now}`, 'none', { line: holds ? '#d9578f' : 'line', w: 3, more: holds ? '' : 'stroke-dasharray="7 7"' }),
      k > 0.3 && head(p, now, holds ? '#d9578f' : '#8d76c4', 11),
    )
  );
};

const SCENES: Scene[] = [
  [
    'Two payments',
    9,
    `Each payment must ${term('deadlock-lock', 'lock')} both accounts. Asha’s takes account 1, Ravi’s takes account 2. Now each waits for the other. Forever.`,
    (s) =>
      J(
        link(s, 0.5, 0, 0, true),
        link(s, 1.8, 1, 1, true),
        link(s, 3.4, 0, 1, false),
        link(s, 4.8, 1, 0, false),
        scene(
          [s > 1.3 ? 0 : -1, s > 2.6 ? 1 : -1],
          [s > 4.2 ? 'waits for 2' : s > 1.3 ? 'locked 1' : '₹100', s > 5.6 ? 'waits for 1' : s > 2.6 ? 'locked 2' : '₹50'],
        ),
        s > 6.4 && tag(s, 6.4, 180, 330, 'Nobody can move', 19),
      ),
    'race-conditions',
  ],
  [
    'Four things together',
    11,
    `Why are they stuck? A ${term('deadlock-deadlock', 'deadlock')} needs all four of these at the same time. Take away any one of them, and it cannot happen.`,
    (s) => {
      const tile = (i: number, title: string, inside: (k: number) => string) => {
        const x = 12 + (i % 2) * 172;
        const y = 12 + Math.floor(i / 2) * 172;
        const a = 0.3 + i * 2.2;
        return during(
          s,
          a,
          99,
          J(
            bar(x, y, 164, 164, 'card', 0.75),
            txt(x + 82, y + 146, title, 15),
            `<g transform="translate(${x + 82} ${y + 66})">${inside(grow(s, a + 0.4, a + 1.4))}</g>`,
          ),
        );
      };
      const ball = (x: number, y: number, c: string, t: string) => node(x, y, t, { c, w: 36, h: 36 });
      return J(
        tile(0, 'one holder at a time', (k) =>
          J(
            ball(-46, 0, 'mint', '1'),
            ball(46 + 12 * (1 - k), 0, 'lav', '2'),
            padlock(0, 0, 'hot', 1.3),
            shape('M-28 0H-20', 'none', { line: '#d9578f', w: 3 }),
          ),
        ),
        tile(1, 'hold one, want more', (k) =>
          J(
            padlock(-58, 0, 'hot', 1.1),
            ball(-20, 0, 'mint', '1'),
            shape(`M4 0H${4 + 34 * k}`, 'none', { line: 'line', w: 3, more: 'stroke-dasharray="6 6"' }),
            padlock(60, 0, 'lav', 1.1),
          ),
        ),
        tile(2, 'no taking it away', (k) => {
          const pull = Math.sin(k * Math.PI) * 14;
          return J(
            padlock(-22, 0, 'hot', 1.3),
            ball(-60, 0, 'mint', '1'),
            shape(`M${34 - pull} 0H2`, 'none', { line: 'line', w: 3 }),
            ball(54 - pull, 0, 'lav', '2'),
            shape('M10 -12L26 12M26 -12L10 12', 'none', { line: '#d9578f', w: 4, o: k }),
          );
        }),
        tile(3, 'waiting in a circle', (k) =>
          J(arc([-30, -22], [30, -22], -26, { k }), arc([30, 22], [-30, 22], -26, { k: clamp(k * 2 - 1) }), ball(-46, 0, 'mint', '1'), ball(46, 0, 'lav', '2')),
        ),
      );
    },
  ],
  [
    'What you see',
    8,
    'Nothing crashes and there is no error. New requests need the same accounts, so they wait too. The processor has almost nothing to do.',
    (s) => {
      const k = clamp((s - 0.3) / 5);
      return J(
        axes(36, 292, 300, 214, 'time', ''),
        plot(36, 292, 300, 214, (t) => (t < 0.35 ? 0.08 : 0.08 + (t - 0.35) * 1.35), k),
        plot(36, 292, 300, 214, (t) => (t < 0.35 ? 0.55 + Math.sin(t * 60) * 0.04 : Math.max(0.03, 0.55 - (t - 0.35) * 5)), k, '#8d76c4'),
        s > 2.4 && shape('M141 292V74', 'none', { line: '#a83a74', w: 2, more: 'stroke-dasharray="6 6"' }),
        fade(s, 2.4, 141, 60, 'deadlock', 16, ALERT),
        fade(s, 0.6, 88, 150, 'processor', 15),
        fade(s, 4.6, 268, 82, 'requests waiting', 15),
      );
    },
  ],
  [
    'Fix 1: same order',
    12.5,
    'Everyone locks the smaller account number first. Ravi’s payment now waits with empty hands, so Asha’s can finish. No circle is possible.',
    (s) => {
      const done = s > 5;
      const done2 = s > 9.2;
      return J(
        !done && link(s, 0.5, 0, 0, true),
        !done && link(s, 1.8, 1, 0, false),
        !done && link(s, 3.2, 0, 1, true),
        done && !done2 && link(s, 5.6, 1, 0, true),
        done && !done2 && link(s, 7, 1, 1, true),
        scene(
          [s > 1.3 && !done ? 0 : s > 6.4 && !done2 ? 1 : -1, s > 4 && !done ? 0 : s > 7.8 && !done2 ? 1 : -1],
          [
            done ? 'done' : s > 4 ? 'locked 1 and 2' : s > 1.3 ? 'locked 1' : '₹100',
            done2 ? 'done' : s > 7.8 ? 'locked 1 and 2' : s > 6.4 ? 'locked 1' : s > 2.6 ? 'waits for 1' : '₹50',
          ],
          [done2 ? '₹850' : done ? '₹800' : '₹900', done2 ? '₹450' : done ? '₹500' : '₹400'],
        ),
        fade(s, 9.6, 180, 334, 'Both paid', 20),
      );
    },
  ],
  [
    'Why order works',
    10.5,
    'Why is no circle possible? Whoever holds lock 2 may only ask for a higher number. All arrows go up. A circle needs one going down.',
    (s) => {
      const at = (i: number): Point => [56 + i * 82, 262 - i * 62];
      const up: [number, number, number][] = [
        [0, 1, 0.5],
        [1, 3, 2],
        [2, 3, 3.5],
      ];
      const no = grow(s, 5.4, 6.8);
      return J(
        up.map(([a, b, t]) => {
          const [p, q] = [at(a), at(b)];
          return arc([p[0] - 6, p[1] - 26], [q[0] - (b - a === 1 ? 40 : 30), q[1] - (b - a === 1 ? 4 : 24)], b - a === 1 ? -22 : -56, { k: grow(s, t, t + 1) });
        }),
        arc([308, 102], [94, 278], -150, { k: no, color: '#8d76c4', dash: '7 7' }),
        range(4).map((i) => J(node(at(i)[0], at(i)[1], `lock ${i + 1}`, { c: ['mint', 'lav', 'butter', 'peach'][i], w: 72, h: 44, z: 16 }))),
        fade(s, 4.4, 92, 60, 'always up', 18),
        s > 6.8 &&
          during(s, 6.8, 99, J(shape('M237 236L261 260M261 236L237 260', 'none', { line: '#d9578f', w: 5 }), txt(262, 306, 'down: not allowed', 16, ALERT))),
      );
    },
  ],
  [
    'Fix 2: give up and retry',
    12,
    `Do not wait forever. After a ${term('deadlock-timeout', 'timeout')}, let go of what you hold, pause for a random time, and try again.`,
    (s) => {
      const gaveUp = s > 3.8;
      const first = s > 5.8;
      const again = s > 7.4;
      const done = s > 9.6;
      return J(
        !first && link(s, -2, 0, 0, true),
        !first && link(s, -2, 0, 1, gaveUp),
        !gaveUp && link(s, -2, 1, 1, true),
        !gaveUp && link(s, -2, 1, 0, false),
        again && !done && link(s, 7.4, 1, 0, true),
        again && !done && link(s, 8.2, 1, 1, true),
        scene(
          [!first ? 0 : s > 8 && !done ? 1 : -1, !gaveUp ? 1 : !first ? 0 : s > 8.8 && !done ? 1 : -1],
          [first ? 'done' : gaveUp ? 'locked 1 and 2' : 'waits for 2', done ? 'done' : again ? 'tries again' : gaveUp ? 'let go, pausing' : 'waits for 1'],
          [done ? '₹850' : first ? '₹800' : '₹900', done ? '₹450' : first ? '₹500' : '₹400'],
        ),
        !gaveUp && J(bar(206, 20, 140, 12, 'card'), bar(206, 20, 140 * clamp(1 - (s - 0.3) / 3.4), 12, 'hot')),
        fade(s, 6.2, 180, 334, 'A random pause makes a new clash unlikely', 16),
      );
    },
  ],
  [
    'Why a random pause?',
    11,
    `If both pause for the same time, they clash again and again: busy, but stuck. That is a ${term('deadlock-livelock', 'livelock')}. Random pauses let one go first.`,
    (s) => {
      const k = clamp((s - 0.4) / 3.8);
      const k2 = clamp((s - 5) / 3.8);
      const row = (y: number, now: number, tries: [number, number, string][]) =>
        J(
          shape(`M62 ${y}H340`, 'none', { line: 'line', w: 2 }),
          tries.map(([a, w, c]) => now > a && bar(62 + a * 278, y - 15, Math.min(w, now - a) * 278, 30, c)),
        );
      const half = (y: number, title: string, now: number, a: [number, number, string][], b: [number, number, string][]) =>
        J(
          bar(10, y, 340, 148, 'card', 0.6),
          left(24, y + 28, title, 16),
          left(24, y + 65, 'A', 16),
          left(24, y + 113, 'B', 16),
          row(y + 60, now, a),
          row(y + 108, now, b),
          now > 0 && now < 1 && shape(`M${62 + now * 278} ${y + 38}V${y + 132}`, 'none', { line: '#d9578f', w: 2.5 }),
        );
      const clash: [number, number, string][] = [0, 0.27, 0.54, 0.81].map((a) => [a, 0.14, 'alarm']);
      return J(
        half(14, 'Same pause', k, clash, clash),
        k >= 1 && fade(s, 4.3, 262, 42, 'four clashes', 16, ALERT),
        s > 4.8 &&
          during(
            s,
            4.8,
            99,
            half(
              184,
              'Random pause',
              k2,
              [
                [0, 0.14, 'alarm'],
                [0.24, 0.26, 'mint'],
              ],
              [
                [0, 0.14, 'alarm'],
                [0.58, 0.26, 'mint'],
              ],
            ),
          ),
        k2 >= 1 && fade(s, 8.9, 262, 212, 'both done', 16),
      );
    },
    'breaker',
  ],
  [
    'One big lock?',
    10.5,
    'One lock for everything cannot deadlock. But four one-second payments with no shared account now take 4 seconds, not 1. With little traffic, that is fine.',
    (s) => {
      const t = clamp((s - 0.5) / 6.4) * 4;
      const x = (v: number) => 30 + v * 74;
      const cols = ['mint', 'lav', 'butter', 'peach'];
      const part = (y: number, title: string, start: (i: number) => number) =>
        J(
          left(30, y - 10, title, 16),
          bar(26, y, 304, 122, 'card', 0.6),
          range(4).map((i) => {
            const from = start(i);
            return J(
              t < from && shape(`M${x(0) + 4} ${y + 18 + i * 28}H${x(t)}`, 'none', { line: 'line', w: 2, more: 'stroke-dasharray="3 7"' }),
              from > 0 && t >= from && shape(`M${x(0) + 4} ${y + 18 + i * 28}H${x(from) - 6}`, 'none', { line: 'line', w: 2, more: 'stroke-dasharray="3 7"' }),
              t > from && bar(x(from), y + 7 + i * 28, Math.min(1, t - from) * 74 - 2, 22, cols[i]),
            );
          }),
        );
      return J(
        part(34, 'One lock for all', (i) => i),
        part(200, 'A lock for each account', () => 0),
        t > 1 && fade(s, 2.2, 218, 266, 'all done after 1 second', 15),
        range(5).map((i) => txt(x(i), 344, i === 4 ? '4 s' : `${i}`, 14)),
        fade(s, 1.2, 236, 57, 'the others wait', 15),
      );
    },
  ],
  [
    'No lock in sight',
    13,
    `Two requests share a ${term('deadlock-pool', 'pool')} of two database connections. Each holds one and needs a second. Nobody gets it. With one more, somebody can always finish.`,
    (s) => {
      const third = grow(s, 5.2, 6.2);
      const one = s > 8.4;
      const two = s > 10.6;
      const R1: Point = [90, 66];
      const R2: Point = [270, 66];
      const slot = (x: number, c: string, n: number) => node(x, 226, `${n}`, { c, w: 76, h: 60, z: 22 });
      const line = (a: number, p: Point, x: number, held: boolean) => {
        const k = grow(s, a, a + 0.7);
        const from: Point = [p[0] + (x === p[0] ? 0 : Math.sign(x - p[0]) * 24), 98];
        const to: Point = [x + (x === p[0] ? 0 : Math.sign(p[0] - x) * 18), 192];
        const now: Point = [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k];
        return (
          k > 0.1 &&
          J(
            shape(`M${from}L${now}`, 'none', { line: held ? '#d9578f' : 'line', w: 3, more: held ? '' : 'stroke-dasharray="7 7"' }),
            head(from, now, held ? '#d9578f' : '#8d76c4', 11),
          )
        );
      };
      const has = s > 6.8;
      return J(
        bar(20, 180, 320, 108, 'card', 0.7),
        slot(90, s > 1.2 && !one ? 'mint' : 'butter', 1),
        slot(270, s > 1.8 && !two ? 'lav' : 'butter', 2),
        third > 0
          ? `<g transform="translate(0 ${(1 - third) * 110})" opacity="${third}">${slot(180, has ? (one ? (s > 9.2 && !two ? 'lav' : 'butter') : 'mint') : 'butter', 3)}</g>`
          : fade(s, 3, 180, 231, 'none left', 15, ALERT),
        !one && line(0.5, R1, 90, true),
        !two && line(1.1, R2, 270, true),
        !one && line(2.6, R1, 180, has),
        !two && line(3.2, R2, 180, s > 9.2),
        node(90, 66, 'Request 1', {
          c: 'mint',
          w: 140,
          h: 60,
          z: 16,
          sub: one ? 'done' : has ? 'has two' : s > 3 ? 'waits' : s > 1.2 ? 'has one' : 'needs two',
        }),
        node(270, 66, 'Request 2', {
          c: 'lav',
          w: 140,
          h: 60,
          z: 16,
          sub: two ? 'done' : s > 9.2 ? 'has two' : s > 3.6 ? 'waits' : s > 1.8 ? 'has one' : 'needs two',
        }),
        txt(180, 312, third > 0.5 ? 'three connections' : 'two connections', 16),
      );
    },
    'sql',
  ],
  [
    'What databases do',
    8,
    'A database draws who waits for whom. If it finds a circle, it cancels one payment and undoes its work. Your code should then retry.',
    (s) => {
      const cut = s > 5.6;
      const P: Point[] = [
        [180, 66],
        [292, 180],
        [180, 294],
        [68, 180],
      ];
      const names = ['Payment A', 'Payment B', 'Payment C', 'Payment D'];
      const tour = clamp((s - 2.4) / 2) * 4;
      const leg = Math.min(3, Math.floor(tour));
      return J(
        P.map((p, i) => {
          const q = P[(i + 1) % 4];
          const gone = cut && (i === 1 || i === 2);
          const at = (k: number): Point => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
          return !gone && s > 0.3 + i * 0.5 && wire(at(0.27), at(0.73), true);
        }),
        P.map(([a, b], i) =>
          node(a, b, names[i], {
            c: cut && i === 2 ? 'alarm' : ['mint', 'lav', 'butter', 'peach'][i],
            w: 116,
            h: 52,
            z: 15,
            sub: cut ? (i === 2 ? 'cancelled' : i === 1 ? 'goes on' : 'waits') : 'waits',
          }),
        ),
        s > 2.4 &&
          s < 4.4 &&
          `<rect x="${P[leg][0] - 62}" y="${P[leg][1] - 30}" width="124" height="60" rx="20" fill="none" stroke="#a83a74" stroke-width="3.5"/>`,
        s > 4.4 && !cut && J(txt(180, 176, 'circle', 18), txt(180, 200, 'found', 18)),
        cut && J(txt(180, 176, 'circle', 18), txt(180, 200, 'broken', 18)),
      );
    },
    'isolation',
  ],
  [
    'Recap',
    8,
    'In an interview, offer one order for all locks and say why it works. Then add timeouts and retries as a safety net.',
    recap([
      ['Deadlock', 'a circle of waiting'],
      ['The sign', 'stuck, processor idle'],
      ['Best fix', 'one order for all locks'],
      ['Why it works', 'no arrow ever goes back'],
      ['Safety net', 'timeout, random retry'],
      ['Hidden ones', 'pools can deadlock too'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Deadlock',
    summary: 'Everyone waits, nobody moves',
    scenes: SCENES,
    more: [
      ['#race-conditions', 'Race conditions'],
      ['#isolation', 'Isolation and locks'],
    ],
  },
  words: {
    'deadlock-lock': ['Lock', 'Only one thread can hold it. Others that want it must wait. Here it protects the balance of an account.', 'race-conditions'],
    'deadlock-deadlock': ['Deadlock', 'A group where each one holds something and waits for something held by another in the group. It never ends by itself.'],
    'deadlock-timeout': ['Timeout', 'The longest time you agree to wait. In Java, tryLock can take one.', 'idem'],
    'deadlock-livelock': ['Livelock', 'Threads keep reacting to each other and use the processor, but no work gets done. In a deadlock, they only sleep.'],
    'deadlock-pool': [
      'Connection pool',
      'A fixed set of open database connections that requests borrow and give back, because opening a new one is slow.',
      'sql',
    ],
  },
  questions: [
    [
      'What are the four conditions for a deadlock, and which do you break in practice?',
      [
        'Mutual exclusion: only one can hold the lock.',
        'Hold and wait: keeping one lock while asking for another.',
        'No preemption: nobody can take a lock away.',
        'Circular wait: a closed circle of waiting.',
        'In practice, break the circle: always take locks in the same order.',
      ],
    ],
    [
      'A service has stopped answering, but its processor use is near zero. How do you check for a deadlock?',
      [
        'Take a thread dump. In Java, jstack shows each thread, its locks, and reports a deadlock it finds.',
        'Look for threads blocked on locks that each other hold.',
        'Also check the connection pool. If each request needs two connections, a pool can deadlock: 10 requests need at least 10 × (2 − 1) + 1 = 11.',
        'A restart helps now. The real fix is the order of the locks.',
      ],
    ],
    [
      'How is a livelock different from a deadlock?',
      [
        'In a deadlock, nobody runs. In a livelock, everyone runs, but nothing gets done.',
        'Example: two threads both give up and retry at the same moment, again and again.',
        'Random pauses fix most of these.',
        'Starvation is different again: one thread never gets its turn while others do.',
      ],
    ],
    [
      'You cannot know in advance which locks you will need. How do you stay safe?',
      [
        'Ask for the extra lock with a timeout. If it fails, release everything and start again.',
        'Or learn what you need first, release, then lock all of it in order and check that nothing changed.',
        'Or use one bigger lock, and accept that more work has to wait.',
        'In a database, keep transactions short, touch rows in the same order, and retry when yours is cancelled.',
      ],
    ],
  ],
};
