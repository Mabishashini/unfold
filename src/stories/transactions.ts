import { term } from '../content/terms';
import { card, recap, show, tag, txt, type Scene, type Story } from '../draw';
import { ALERT, fade, J, left, node, wire } from './kit';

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
    `A ${term('transaction', 'transaction')} groups them. If anything fails, the database rolls back, as if nothing had happened.`,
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
    8.5,
    `How does it survive a crash? It writes the change to a ${term('wal', 'log')} first. After a restart, it reads the log and finishes.`,
    (s) =>
      J(
        node(180, 50, 'COMMIT', { c: 'mint', w: 130 }),
        wire([180, 74], [180, 108]),
        card(90, 110, 180, ['Asha - 500', 'Ravi + 500', 'commit'], show(s, 0.8), 'butter'),
        fade(s, 0.8, 306, 150, '1. Log', 15),
        wire([180, 186], [180, 236]),
        node(180, 260, 'Tables', { c: 'lav', w: 180, o: show(s, 2.4) }),
        fade(s, 2.4, 314, 264, '2. Data', 15),
        fade(s, 4.4, 180, 318, 'Crashed before step 2? Replay the log', 15),
      ),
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
    9.5,
    `${term('isolation', 'Isolation levels')} decide how much one transaction can see of another. Safer levels cost more waiting.`,
    (s) =>
      J(
        [
          ['Read committed', 'only finished changes', 0.4],
          ['Repeatable read', 'same answer twice', 0.7],
          ['Serializable', 'as if one at a time', 1],
        ].map(([a, b, w], i) => {
          const y = 50 + i * 92;
          return `<g opacity="${show(s, 0.4 + i * 1.8)}">${left(30, y, String(a), 18)}<text x="330" y="${y}" text-anchor="end" style="font-size:14px">${b}</text><rect x="30" y="${y + 12}" width="300" height="26" rx="10" fill="var(--card)"/><rect x="30" y="${y + 12}" width="${300 * Number(w)}" height="26" rx="10" fill="var(--${['mint', 'butter', 'hot'][i]})"/></g>`;
        }),
        fade(s, 6.4, 180, 318, 'Longer bar: safer, and slower', 15),
      ),
  ],
  [
    '',
    8.5,
    `${term('pesslock', 'Pessimistic locking')}: take a lock first. The second person waits until the first is done.`,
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
  ],
  [
    '',
    9,
    `${term('optlock', 'Optimistic locking')}: do not lock. Save only if the version has not changed. If it has, try again.`,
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
  ],
  [
    'Recap',
    10,
    'In an interview, find the two steps that must not be split, then say how you handle two people at once.',
    recap([
      ['Atomic', 'all or nothing'],
      ['Log first', 'survives a crash'],
      ['Isolation', 'who sees what, when'],
      ['Pessimistic', 'lock, then change'],
      ['Optimistic', 'check version, retry'],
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
