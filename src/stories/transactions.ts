import { term } from '../content/terms';
import { recap, show, tag, txt, type Scene, type Story } from '../draw';
import { ALERT, bar, dot, fade, grow, J, left, node, wire } from './kit';
import { during, move } from './shapes';

const acct = (x: number, name: string, v: string, hot = false) => node(x, 96, name, { c: hot ? 'hot' : 'butter', w: 130, h: 72, sub: v, z: 17 });
const lane = (y: number, name: string, c: string) =>
  J(`<path d="M84 ${y}H340" stroke="var(--line)" stroke-width="2"/>`, node(44, y, name, { c, w: 68, h: 40, z: 14 }));
/** A step on a lane, shown from second `a`. */
const step = (s: number, a: number, x: number, y: number, t: string, c = 'card', w = 76) => node(x, y, t, { c, w, h: 36, z: 13, o: show(s, a) });

const SCENES: Scene[] = [
  [
    'All or nothing',
    8,
    'Asha sends Ravi ₹500. That is two changes. If the system crashes between them, the money disappears.',
    (s) =>
      J(
        acct(96, 'Asha', s > 1.6 ? '₹500' : '₹1,000', s > 1.6 && s < 3),
        acct(264, 'Ravi', '₹200'),
        s > 1.6 && node(96, 170, '- ₹500', { c: 'card', w: 100, h: 36, o: show(s, 1.6) }),
        s > 3 && tag(s, 3, 180, 230, 'Crash', 22),
        fade(s, 4.4, 180, 290, '₹500 is gone', 18, ALERT),
      ),
  ],
  [
    '',
    8,
    `So put both changes in one group, a ${term('transaction', 'transaction')}. All of it happens, or nothing. If something fails, the database rolls back to before.`,
    (s) =>
      J(
        `<rect x="16" y="44" width="328" height="104" rx="24" fill="none" stroke="var(--line)" stroke-width="3" stroke-dasharray="8 7"/>`,
        acct(96, 'Asha', s > 1.4 && s < 4 ? '₹500' : '₹1,000', s > 1.4 && s < 4),
        acct(264, 'Ravi', '₹200'),
        s > 2.4 && s < 4 && tag(s, 2.4, 180, 200, 'Crash', 20),
        s > 4 && tag(s, 4, 180, 200, 'Rolled back', 20),
        fade(s, 5, 180, 270, 'Asha still has her ₹1,000', 17),
      ),
  ],
  [
    '',
    9.5,
    `Databases promise four things, called ${term('acid', 'ACID')}: atomic, consistent, isolated and durable.`,
    (s) =>
      J(
        [
          ['Atomic', 'all of it, or none'],
          ['Consistent', 'your rules still hold'],
          ['Isolated', 'changes stay separate'],
          ['Durable', 'saved, even after a crash'],
        ].map(([a, b], i) => {
          const y = 54 + i * 70;
          return `<g opacity="${show(s, 0.4 + i * 1.6)}">${node(88, y, a, { c: ['hot', 'lav', 'mint', 'butter'][i], w: 128, h: 48, z: 16 })}${left(166, y + 5, b, 15)}</g>`;
        }),
      ),
  ],
  [
    '',
    12,
    `How does it survive a crash? It first writes its plan in a ${term('wal', 'log')} on disk. Then it changes the tables. After a restart, it reads the log and finishes.`,
    (s) => {
      const replay = s > 8;
      const lines = ['Asha - ₹500', 'Ravi + ₹500', 'commit'];
      const at = (i: number): [number, number] => [158, 92 + i * 56];
      const copy = (a: number, i: number) => {
        const [x, y] = move(s, a, a + 0.9, at(i), [244, i ? 190 : 104]);
        return s > a && s < a + 0.9 && dot(x, y, 8);
      };
      return J(
        txt(88, 40, 'Log', 18),
        txt(292, 40, 'Tables', 18),
        bar(16, 54, 144, 186, 'card'),
        lines.map((t, i) => node(88, 92 + i * 56, t, { c: replay && s > 8 + i * 0.1 ? 'hot' : 'butter', w: 124, h: 42, z: 14, o: show(s, 0.4 + i * 0.7) })),
        node(292, 104, 'Asha', { c: s > 4 ? 'mint' : 'card', w: 96, h: 64, sub: s > 4 ? '₹500' : '₹1,000', z: 17 }),
        node(292, 190, 'Ravi', { c: s > 9 ? 'mint' : 'card', w: 96, h: 64, sub: s > 9 ? '₹700' : '₹200', z: 17 }),
        copy(3.1, 0),
        copy(8.1, 1),
        during(s, 0.4, 2.6, txt(180, 300, '1. Write the log', 17)),
        during(s, 3, 4.4, txt(180, 300, '2. Change the tables', 17)),
        s > 4.8 && s < 6.9 && tag(s, 4.8, 180, 294, 'Crash, halfway', 19),
        during(s, 7.1, 9.3, txt(180, 300, 'Restart: read the log', 17)),
        s > 9.7 && tag(s, 9.7, 180, 294, 'Nothing lost', 19),
      );
    },
  ],
  [
    'Many people at once',
    9,
    'Two people open the same seat. Both see it is free. Both book it. One seat, two tickets.',
    (s) =>
      J(
        node(180, 40, 'Seat 12A', { c: s > 4.6 ? 'hot' : 'butter', w: 130 }),
        lane(130, 'Asha', 'mint'),
        lane(210, 'Ravi', 'lav'),
        step(s, 0.6, 140, 130, 'free?'),
        step(s, 1.4, 180, 210, 'free?'),
        step(s, 2.8, 236, 130, 'book', 'hot'),
        step(s, 3.8, 284, 210, 'book', 'hot'),
        s > 5 && tag(s, 5, 180, 286, 'Sold twice', 19),
      ),
  ],
  [
    '',
    11,
    `Asha reads the seats twice in one transaction. In between, Ravi books one. Should her second read show it? The ${term('isolation', 'isolation level')} decides.`,
    (s) => {
      const x = 112 + 228 * grow(s, 0.4, 6.4);
      const read = (at: number, y: number, t: string, c: string) => node(at, y, t, { c, w: 74, h: 38, z: 14, o: show(s, at < 200 ? 1.5 : 5.4) });
      const fall = (a: number, from: [number, number], to: [number, number]) => {
        const [u, v] = move(s, a, a + 0.6, from, to);
        return s > a && s < a + 0.6 && dot(u, v, 7);
      };
      return J(
        left(14, 69, 'The row', 15),
        bar(104, 44, Math.min(x, 222) - 104, 40, 'butter'),
        x > 224 && bar(226, 44, x - 226, 40, 'lav'),
        txt(163, 69, x > 200 ? '5 seats' : '', 15),
        x > 330 && txt(284, 69, '4 seats', 15),
        x > 224 && J(`<path d="M224 38V104" stroke="#a83a74" stroke-width="2.5"/>`, fade(s, 3.5, 224, 122, 'Ravi books', 15, ALERT)),
        left(14, 168, 'Read committed', 16),
        `<path d="M104 196H344M104 282H344" stroke="var(--line)" stroke-width="2"/>`,
        left(14, 254, 'Repeatable read', 16),
        fall(0.9, [150, 86], [150, 178]),
        read(150, 196, 'sees 5', 'butter'),
        read(150, 282, 'sees 5', 'butter'),
        fall(4.8, [300, 86], [300, 178]),
        fall(4.8, [188, 282], [264, 282]),
        read(300, 196, 'sees 4', 'lav'),
        read(300, 282, 'sees 5', 'butter'),
        fade(s, 6.6, 180, 336, 'Strictest level: as if one at a time', 15.5),
      );
    },
    'isolation',
  ],
  [
    '',
    8.5,
    `One fix: take a lock first. The second person waits until the first is done. This is ${term('pesslock', 'pessimistic locking')}.`,
    (s) =>
      J(
        node(180, 40, s > 0.8 && s < 4 ? 'Seat 12A, locked' : 'Seat 12A', { c: s > 0.8 && s < 4 ? 'hot' : 'butter', w: 170 }),
        lane(130, 'Asha', 'mint'),
        lane(210, 'Ravi', 'lav'),
        step(s, 0.6, 130, 130, 'lock', 'hot'),
        step(s, 2.6, 216, 130, 'book', 'mint'),
        s > 1.4 && `<path d="M150 210H${Math.min(272, 150 + (s - 1.4) * 46)}" stroke="var(--hot)" stroke-width="10" stroke-linecap="round" opacity=".6"/>`,
        step(s, 1.2, 130, 210, 'lock?'),
        step(s, 4.4, 292, 210, 'taken', 'peach'),
        fade(s, 1.8, 212, 246, 'Waiting', 14),
        fade(s, 5.4, 180, 300, 'Good when clashes are common', 16),
      ),
    'dist-locks',
  ],
  [
    '',
    9,
    `Other fix: no lock. Save only if nobody changed it since you looked. If someone did, try again. This is ${term('optlock', 'optimistic locking')}.`,
    (s) =>
      J(
        node(180, 40, 'Seat 12A', { c: 'butter', w: 150, sub: s > 3 ? 'version 8' : 'version 7' }),
        lane(130, 'Asha', 'mint'),
        lane(210, 'Ravi', 'lav'),
        step(s, 0.6, 134, 130, 'saw 7'),
        step(s, 1.2, 134, 210, 'saw 7'),
        step(s, 2.6, 236, 130, 'save if 7', 'mint', 90),
        step(s, 4, 270, 210, 'save if 7', 'peach', 90),
        fade(s, 5, 270, 250, 'No, it is 8 now', 14, ALERT),
        fade(s, 6, 180, 300, 'Good when clashes are rare', 16),
      ),
  ],
  [
    '',
    9,
    `Locks can go wrong. Each holds what the other needs. That is a ${term('deadlock', 'deadlock')}, so the database cancels one.`,
    (s) => {
      const done = s > 5;
      return J(
        node(72, 90, 'Asha', { c: 'mint', w: 90 }),
        node(288, 90, 'Ravi', { c: 'lav', w: 90, o: done ? 0.35 : 1 }),
        node(72, 222, 'Row 1', { c: 'butter', w: 90 }),
        node(288, 222, 'Row 2', { c: 'butter', w: 90 }),
        wire([72, 114], [72, 198], true),
        wire([288, 114], [288, 198], !done),
        txt(108, 162, 'has', 14),
        txt(256, 162, 'has', 14),
        s > 2 && wire([112, 104], [250, 206], true),
        s > 3 && !done && wire([248, 104], [110, 206], true),
        s > 2 && !done && fade(s, 3.2, 180, 60, 'Both wait forever', 16, ALERT),
        done && tag(s, 5, 180, 292, 'Ravi cancelled, tries again', 16),
        done && txt(180, 60, 'Asha goes on', 16),
      );
    },
    'deadlock',
  ],
  [
    'Recap',
    10,
    'In an interview, find the two steps that must not be split, then say how you handle two people at once.',
    recap([
      ['All or nothing', 'group steps that belong'],
      ['Log first', 'why a crash loses nothing'],
      ['Isolation', 'check your default level'],
      ['Clashes common', 'lock the row first'],
      ['Clashes rare', 'check the version, retry'],
      ['Deadlock', 'lock in the same order'],
    ]),
  ],
];

export const story: Story = {
  title: 'Transactions',
  summary: 'All of it happens, or none of it',
  scenes: SCENES,
  more: [
    ['#tx-interview', 'Interview questions'],
    ['#saga', 'Watch distributed transactions'],
  ],
};
