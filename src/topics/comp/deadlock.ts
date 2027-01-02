import { term } from '../../content/terms';
import { clamp, recap, tag, txt, type Point, type Scene } from '../../draw';
import { ALERT, bar, fade, grow, head, J, node, wire } from '../../stories/kit';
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
    `A ${term('deadlock-deadlock', 'deadlock')} needs all four of these at the same time. Remove any one of them, and it cannot happen.`,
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
    'In an interview, first offer one order for all locks. Then add timeouts and retries as a safety net.',
    recap([
      ['Deadlock', 'a circle of waiting'],
      ['The sign', 'stuck, but processor idle'],
      ['Best fix', 'always lock in one order'],
      ['Safety net', 'timeout, let go, retry'],
      ['Databases', 'cancel one, you retry'],
      ['Hold locks', 'briefly, few at a time'],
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
        'Also check other causes: a full connection pool, or a slow service with no timeout.',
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
  ],
};
