import { term } from '../content/terms';
import { ALERT, bar, fade, grow, node, store, wire, type Look } from './kit';
import { app, ease, go, mix, rain, recap, seg, tag, txt, type Point, type Scene, type Story } from '../draw';
import { cell } from './shapes';

const TOP: Point = [180, 90],
  LEAD: Point = [180, 130],
  LOW: Point = [180, 194];
const FX = [66, 180, 294],
  FY = 244;
const wires = (xs = FX) => wire(TOP, LEAD) + xs.map((x) => wire(LOW, [x, FY])).join('');
const leader = (s: number, look: Look = {}) => store(180, 128, s, { label: 'Leader', side: true, color: 'lav', ...look });

const SCENES: Scene[] = [
  [
    'Why keep copies',
    10.5,
    `One database on one machine. If it dies, the app stops. So keep full copies on others. This is ${term('repl', 'replication')}: one ${term('leader', 'leader')}, and its followers.`,
    (s) => {
      if (s < 4.4)
        return (
          wire(TOP, [180, 190]) +
          (s < 1.8 ? rain(s, -0.5, 18, 0.13, TOP, [180, 194], 14) : '') +
          app(s) +
          store(180, 190, s, { label: 'Database', mood: s > 1.8 ? 'dead' : 'ok' }) +
          (s > 2 ? tag(s, 2, 180, 140, 'Everything stops', 18) : '')
        );
      const k = ease(seg(s, 5.2, 6.6));
      return (
        (k === 1 ? wires() : wire(TOP, LEAD)) +
        app(s) +
        FX.map((x, i) => store(mix(180, x, k), mix(128, FY, k), s, { label: k === 1 ? 'Follower ' + (i + 1) : '', o: k })).join('') +
        leader(s)
      );
    },
  ],
  [
    'How copies stay equal',
    13,
    `All writes go to the leader. It writes them in a numbered list, a ${term('repl-log', 'log')}. Followers copy the list in order. After a break, they ask for what they missed.`,
    (s) => {
      const Y = [96, 186, 276];
      const X = (i: number) => 128 + i * 48;
      const write = [0.5, 1.7, 2.9, 4.1, 5.3];
      const off = s > 3 && s < 7.4;
      const arrive = (row: number, i: number) => (row === 1 ? write[i] + 1 : i < 2 ? write[i] + 1.1 : 8.2 + (i - 2) * 0.8);
      return [
        txt(180, 40, 'Writes, in order', 16),
        ...Y.map((y, r) =>
          node(54, y, r ? `Follower ${r}` : 'Leader', {
            c: r ? 'butter' : 'lav',
            w: 92,
            h: 44,
            o: r === 2 && off ? 0.35 : 1,
            sub: r === 2 && off ? 'offline' : '',
          }),
        ),
        ...Y.map((y) => bar(104, y - 24, 240, 48, 'card', 0.6)),
        ...write.map((a, i) => (s > a ? cell(X(i), mix(60, Y[0], grow(s, a, a + 0.4)), i + 1, { c: 'hot', w: 40, h: 36 }) : '')),
        ...[1, 2].flatMap((r) =>
          write.map((_, i) => {
            const a = arrive(r, i);
            return s > a - 0.5 ? cell(X(i), mix(Y[r] - 88, Y[r], grow(s, a - 0.5, a)), i + 1, { c: 'mint', w: 40, h: 36, o: grow(s, a - 0.5, a - 0.1) }) : '';
          }),
        ),
        s > 7 && s < 10.6 ? fade(s, 7, 180, 332, '“I have 2. What came after?”', 16, ALERT) : fade(s, 10.6, 180, 332, 'Same log, same order, same data', 16),
      ].join('');
    },
    'event-log',
  ],
  [
    'A bonus',
    8,
    'Followers have the same data, so they can answer reads. Too many reads? Add a follower. But writes still go to one leader.',
    (s) => {
      const k = ease(seg(s, 3.4, 4.4)),
        xs = k ? [50, 137, 223, 310].map((x, i) => (i < 3 ? mix(FX[i], x, k) : mix(310, x, k))) : FX;
      return (
        xs.map((x) => wire([180, 90], [x, FY])).join('') +
        xs.map((x, i) => rain(s, (i < 3 ? 0.3 : 4.6) + i * 0.06, 40, 0.22, TOP, [x, FY], 6)).join('') +
        app(s) +
        xs.map((x, i) => store(x, FY, s, { label: i === 3 ? 'New' : 'Reads', o: i === 3 ? k : 1 })).join('')
      );
    },
  ],
  [
    'When to say “done”',
    11,
    `The leader can wait until a follower has the copy. This is ${term('sync', 'synchronous')}. Nothing confirmed is lost, but every write waits for that trip.`,
    (s) =>
      wires([180]) +
      app(s) +
      leader(s, { v: s > 1.4 ? 'new' : 'old' }) +
      store(180, FY, s, { v: s > 3.4 ? 'new' : 'old', label: 'Follower' }) +
      go(s, 0.5, 1.4, TOP, [180, 140], 'new', 1) +
      go(s, 2.2, 3.4, LOW, [180, FY + 4], 'new', 1) +
      go(s, 3.9, 4.9, [180, FY], LOW, 'got it') +
      go(s, 5.3, 6.3, LEAD, TOP, 'Done', 1) +
      (s > 1.6 && s < 5.2 ? txt(72, 168, 'Waiting', 15, 'fill:var(--hotink)') : '') +
      (s > 6.6 ? fade(s, 6.6, 78, 226, 'Same building:', 14) + fade(s, 6.6, 78, 248, 'about 1 ms', 17) : '') +
      (s > 7.8 ? fade(s, 7.8, 282, 226, 'Mumbai to London:', 14) + fade(s, 7.8, 282, 248, 'over 100 ms', 17, 'fill:var(--hotink)') : ''),
  ],
  [
    '',
    8.5,
    `Or it says done at once and copies later. This is ${term('async', 'asynchronous')}. Fast, but if the leader crashes now, the newest writes are gone.`,
    (s) => {
      const dead = s > 4;
      return (
        wires([180]) +
        app(s) +
        leader(s, { v: s > 1.4 ? 'new' : 'old', mood: dead ? 'dead' : 'ok' }) +
        store(180, FY, s, { v: 'old', label: 'Follower' }) +
        go(s, 0.5, 1.4, TOP, [180, 140], 'new', 1) +
        go(s, 1.8, 2.7, LEAD, TOP, 'Done', 1) +
        (dead ? tag(s, 4, 72, 170, 'Crash', 15) : '') +
        (s > 5 ? tag(s, 5, 180, 222, 'Never copied', 15) : '')
      );
    },
  ],
  [
    'What goes wrong',
    9.5,
    `Followers are a little late. This is ${term('lag', 'replication lag')}. Asha changes her name, opens the page again, and sees the old one.`,
    (s) =>
      wire(TOP, [92, 190]) +
      wire(TOP, [268, 190]) +
      wire([134, 222], [226, 222]) +
      app(s) +
      store(92, 188, s, { v: s > 1.6 ? 'Asha K' : 'Asha', label: 'Leader', color: 'lav' }) +
      store(268, 188, s, { v: s > 7.6 ? 'Asha K' : 'Asha', label: 'Follower' }) +
      go(s, 0.5, 1.6, TOP, [92, 196], 'Asha K', 1) +
      go(s, 2.4, 3.4, TOP, [268, 196], 'name ?') +
      go(s, 3.8, 4.8, [268, 190], TOP, 'Asha') +
      (s > 5 && s < 7.6 ? tag(s, 5, 180, 134, 'Old name', 16) : '') +
      go(s, 6.4, 7.6, [134, 222], [226, 222], 'Asha K', 1),
  ],
  [
    '',
    8.5,
    `Fix: for a short time after she saves, Asha reads from the leader. This is called ${term('ryw', 'read your own writes')}.`,
    (s) =>
      wire(TOP, [92, 190]) +
      wire(TOP, [268, 190]) +
      app(s) +
      store(92, 188, s, { v: s > 1.5 ? 'Asha K' : 'Asha', label: 'Leader', color: 'lav' }) +
      store(268, 188, s, { v: 'Asha', label: 'Follower' }) +
      go(s, 0.5, 1.5, TOP, [92, 196], 'Asha K', 1) +
      go(s, 2.2, 3.2, TOP, [92, 196], 'Asha ?') +
      go(s, 3.6, 4.6, [92, 190], TOP, 'Asha K', 1) +
      go(s, 5, 6, TOP, [268, 196], 'Ravi ?') +
      go(s, 6.3, 7.3, [268, 190], TOP, 'Ravi') +
      (s > 4.8 ? txt(180, 318, 'Everyone else can use the follower', 15) : ''),
  ],
  [
    '',
    9.5,
    `The leader dies. The follower with the newest data becomes the new leader, and writes go there. This is ${term('failover', 'failover')}.`,
    (s) => {
      const dead = s > 1.4,
        up = s > 3.6;
      return (
        (up
          ? wire(TOP, [66, FY]) + `<path d="M66 ${FY}Q123 206 180 ${FY}M66 ${FY}Q180 176 294 ${FY}" fill="none" stroke="var(--line)" stroke-width="1.4"/>`
          : wires()) +
        app(s) +
        leader(s, { mood: dead ? 'dead' : 'ok', v: '12' }) +
        FX.map((x, i) =>
          store(x, FY, s, { v: ['12', '11', '10'][i], label: up && i === 0 ? 'New leader' : 'Follower', color: up && i === 0 ? 'lav' : 'butter' }),
        ).join('') +
        (dead && !up ? tag(s, 2.2, 180, 222, 'Who has the newest?', 14) : '') +
        (up ? rain(s, 4.2, 40, 0.14, TOP, [66, FY], 6) : '')
      );
    },
  ],
  [
    '',
    10,
    `Then the old leader wakes up and takes writes too. Two leaders: ${term('split', 'split brain')}. So you may lead only if more than half agree, a majority.`,
    (s) => {
      const vote = s > 5;
      return (
        wire(TOP, [92, 170]) +
        wire(TOP, [268, 170]) +
        app(s) +
        store(92, 168, s, { label: vote ? '1 of 3 votes' : 'Old leader', color: vote ? 'butter' : 'lav', mood: vote ? 'dead' : s > 1.6 ? 'stress' : 'ok' }) +
        store(268, 168, s, { label: vote ? '2 of 3 votes' : 'New leader', color: 'lav', mood: !vote && s > 1.6 ? 'stress' : 'ok' }) +
        (vote ? rain(s, 5.4, 40, 0.13, TOP, [268, 170], 8) : rain(s, 0.6, 26, 0.16, TOP, [92, 170], 8) + rain(s, 0.7, 26, 0.16, TOP, [268, 170], 8)) +
        (!vote && s > 2 ? tag(s, 2, 180, 300, 'Two versions of the truth', 15) : '') +
        (vote ? tag(s, 5, 180, 300, 'Only one may lead', 16) : '')
      );
    },
    'leader',
  ],
  [
    'Other ways',
    11.5,
    `What if Chennai and London both take writes? That is ${term('multi', 'multi-leader')}. Two edits can clash. A common rule, ${term('repl-lww', 'last write wins')}, silently drops one.`,
    (s) => {
      const met = s > 3.6;
      const done = s > 6.4;
      return (
        wire([134, 172], [226, 172]) +
        txt(92, 60, 'Chennai', 16) +
        txt(268, 60, 'London', 16) +
        store(92, 138, s, { v: done ? 'green' : s > 1.6 ? 'blue' : '', label: 'Leader', color: 'lav' }) +
        store(268, 138, s, { v: s > 1.6 ? 'green' : '', label: 'Leader', color: 'lav' }) +
        go(s, 0.6, 1.6, [92, 76], [92, 144], 'blue', 1) +
        go(s, 0.6, 1.6, [268, 76], [268, 144], 'green', 1) +
        go(s, 2.4, 3.6, [134, 162], [226, 162], 'blue') +
        go(s, 2.4, 3.6, [226, 184], [134, 184], 'green') +
        fade(s, 1.8, 92, 246, 'at 10:01', 15) +
        fade(s, 1.8, 268, 246, 'at 10:02', 15) +
        (met && !done ? tag(s, 3.6, 180, 292, 'Conflict', 20) : '') +
        (done ? tag(s, 6.4, 180, 292, 'Later one wins', 18) + fade(s, 7.8, 180, 338, 'The blue edit is gone. No error.', 16, 'fill:var(--hotink)') : '')
      );
    },
  ],
  [
    '',
    10,
    `Or no leader at all. Write to 2 of 3 copies, and read from 2 of 3. One copy is always in both groups, so you see the newest. A ${term('quorum', 'quorum')}.`,
    (s) => {
      const w = s > 2,
        rd = s > 4;
      const ring = (x: number, wd: number, color: string, a: number) =>
        `<rect x="${x}" y="${a}" width="${wd}" height="${a === 150 ? 118 : 102}" rx="24" fill="none" stroke="${color}" stroke-width="3"/>`;
      return (
        FX.map((x) => wire(TOP, [x, 172])).join('') +
        app(s) +
        FX.map((x, i) => store(x, 168, s, { v: w && i < 2 ? 'new' : 'old' })).join('') +
        FX.slice(0, 2)
          .map((x) => go(s, 0.8, 2, TOP, [x, 176], 'new', 1))
          .join('') +
        (rd
          ? FX.slice(1)
              .map((x) => go(s, 4, 5.2, TOP, [x, 176], 'read'))
              .join('')
          : '') +
        (w ? ring(18, 210, '#ec7fae', 150) + txt(72, 292, 'Write to 2', 15) : '') +
        (s > 5.2 ? ring(132, 210, '#8a6fd1', 158) + txt(288, 292, 'Read from 2', 15) + tag(s, 5.6, 180, 328, 'They must meet: 2 + 2 > 3', 15) : '')
      );
    },
    'cap',
  ],
  [
    'Not a backup',
    10.5,
    'Replication is not a backup. Someone deletes the orders by mistake, and the followers copy that too, at once. Only last night’s backup still has them.',
    (s) => {
      const gone = (t: number) => (s > t ? '0 rows' : '9,000');
      return (
        wire(TOP, LEAD) +
        [66, 180].map((x) => wire(LOW, [x, FY])).join('') +
        app(s) +
        leader(s, { v: gone(1.7), mood: 'ok' }) +
        [66, 180].map((x, i) => store(x, FY, s, { v: gone(3.4), label: `Follower ${i + 1}` })).join('') +
        store(294, FY, s, { v: '9,000', label: 'Last night', color: 'lav' }) +
        go(s, 0.5, 1.7, TOP, [180, 142], 'delete all', 1) +
        [66, 180].map((x) => go(s, 2.2, 3.4, LOW, [x, FY + 6], 'delete all', 1)).join('') +
        (s > 4.8
          ? `<path d="M294 236V150H226" fill="none" stroke="#d9578f" stroke-width="2.5" stroke-dasharray="6 5"/>` +
            fade(s, 4.8, 294, 132, 'restore', 16, 'fill:var(--hotink)')
          : '')
      );
    },
  ],
  [
    'Recap',
    10,
    'In an interview, say which copy handles each read, how stale it can be, and what happens when the leader dies.',
    recap([
      ['More reads', 'add followers'],
      ['More writes', 'followers do not help'],
      ['Lag', 'your own edit looks lost'],
      ['Sync or async', 'slower, or can lose some'],
      ['Two leaders', 'stopped by a majority'],
      ['Not a backup', 'a bad delete copies too'],
    ]),
  ],
];

export const story: Story = {
  title: 'Replication',
  summary: 'Copies that keep you running',
  scenes: SCENES,
  more: [
    ['#repl-interview', 'Interview questions'],
    ['#index', 'Watch database indexes'],
  ],
};
