import { term } from '../content/terms';
import { app, bob, ease, face, go, mix, rain, recap, seg, tag, txt, type Mood, type Point, type Scene, type Story } from '../draw';

type Look = { v?: string; label?: string; mood?: Mood; color?: string; side?: boolean; o?: number };
/** A small database. `v` is the value it holds, `side` puts its label on the right. */
const store = (x: number, y: number, s: number, { v = '', label = '', mood = 'ok', color = 'butter', side = false, o = 1 }: Look = {}) => {
  const bad = mood === 'stress',
    shake = bad ? Math.sin(s * 50) * 2 : 0;
  return (
    `<g transform="translate(${x + shake} ${y + bob(s, x) * 0.7})" opacity="${mood === 'dead' ? 0.4 : o}"><path d="M-38 10v44a38 10 0 0 0 76 0v-44" fill="var(--${bad ? 'alarm' : color})"/><ellipse cy="10" rx="38" ry="10" fill="${bad ? '#fab3cc' : color === 'butter' ? '#fff1c9' : '#e8dffd'}"/>${v ? txt(0, 44, v, 14) : face(0, 36, mood, s)}</g>` +
    (label ? (side ? `<text x="${x + 46}" y="${y + 38}" style="font-size:14px;font-weight:500">${label}</text>` : txt(x, y + 84, label, 14)) : '')
  );
};

const TOP: Point = [180, 90],
  LEAD: Point = [180, 130],
  LOW: Point = [180, 194];
const FX = [66, 180, 294],
  FY = 244;
const wire = (a: Point, b: Point) => `<path d="M${a}L${b}" stroke="var(--line)" stroke-width="1.4"/>`;
const wires = (xs = FX) => wire(TOP, LEAD) + xs.map((x) => wire(LOW, [x, FY])).join('');
const leader = (s: number, look: Look = {}) => store(180, 128, s, { label: 'Leader', side: true, color: 'lav', ...look });

const SCENES: Scene[] = [
  [
    'Why keep copies',
    6.5,
    'All your data is on one database. If that machine dies, the whole app stops with it.',
    (s) =>
      wire(TOP, [180, 190]) +
      (s < 2.4 ? rain(s, -0.5, 22, 0.13, TOP, [180, 194], 14) : '') +
      app(s) +
      store(180, 190, s, { label: 'Database', mood: s > 2.4 ? 'dead' : 'ok' }) +
      (s > 2.6 ? tag(s, 2.6, 180, 140, 'Everything stops', 18) : ''),
  ],
  [
    '',
    7,
    `${term('repl', 'Replication')} keeps full copies on other machines. One is the ${term('leader', 'leader')}. The others are followers.`,
    (s) => {
      const k = ease(seg(s, 1, 2.4));
      return (
        (k === 1 ? wires() : wire(TOP, LEAD)) +
        app(s) +
        FX.map((x, i) => store(mix(180, x, k), mix(128, FY, k), s, { label: k === 1 ? 'Follower ' + (i + 1) : '', o: k })).join('') +
        leader(s)
      );
    },
  ],
  [
    'How it works',
    8.5,
    'Every write goes to the leader. It passes each change on to the followers, in the same order.',
    (s) => {
      const v = (t: number) => (s > t ? '₹599' : '₹499');
      return (
        wires() +
        app(s) +
        leader(s, { v: v(1.6) }) +
        FX.map((x, i) => store(x, FY, s, { v: v(3.4 + i * 0.3), label: 'Follower ' + (i + 1) })).join('') +
        go(s, 0.5, 1.6, TOP, [180, 142], '₹599', 1) +
        FX.map((x, i) => go(s, 2.2 + i * 0.3, 3.4 + i * 0.3, LOW, [x, FY + 6], '₹599', 1)).join('')
      );
    },
  ],
  [
    '',
    8,
    'Reads can go to the followers. Need to serve more reads? Add another one. Writes still depend on one leader.',
    (s) => {
      const k = ease(seg(s, 3.4, 4.4)),
        xs = k ? [50, 137, 223, 310].map((x, i) => (i < 3 ? mix(FX[i], x, k) : mix(420, x, k))) : FX;
      return (
        xs.map((x) => wire([180, 90], [x, FY])).join('') +
        xs.map((x, i) => rain(s, (i < 3 ? 0.3 : 4.6) + i * 0.06, 40, 0.22, TOP, [x, FY], 6)).join('') +
        app(s) +
        xs.map((x, i) => store(x, FY, s, { label: i === 3 ? 'New' : 'Reads' })).join('')
      );
    },
  ],
  [
    '',
    8.5,
    `With ${term('sync', 'synchronous')} replication, the leader waits for a follower before it says done. Safer, but slower.`,
    (s) =>
      wires([180]) +
      app(s) +
      leader(s, { v: s > 1.4 ? 'new' : 'old' }) +
      store(180, FY, s, { v: s > 3.4 ? 'new' : 'old', label: 'Follower' }) +
      go(s, 0.5, 1.4, TOP, [180, 140], 'new', 1) +
      go(s, 2.2, 3.4, LOW, [180, FY + 4], 'new', 1) +
      go(s, 3.9, 4.9, [180, FY], LOW, 'got it') +
      go(s, 5.3, 6.3, LEAD, TOP, 'Done', 1) +
      (s > 1.6 && s < 5.2 ? txt(72, 168, 'Waiting', 15, 'fill:var(--hotink)') : ''),
  ],
  [
    '',
    8.5,
    `With ${term('async', 'asynchronous')} replication, it says done at once and copies later. Fast, but a crash can lose the newest writes.`,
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
    `Followers run slightly behind. That is ${term('lag', 'replication lag')}. Asha changes her name, reloads, and sees the old one.`,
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
    8,
    `One fix is ${term('ryw', 'read your own writes')}. For a short time after Asha saves, her reads go to the leader.`,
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
    `If the leader dies, the follower with the newest data is promoted, and writes move to it. That is ${term('failover', 'failover')}.`,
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
    `The old leader wakes up and still accepts writes. That is ${term('split', 'split brain')}. So a leader must have a majority.`,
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
  ],
  [
    'Other shapes',
    9,
    `${term('multi', 'Multi-leader')} lets several places accept writes. It is fast near each user, but two edits can conflict.`,
    (s) => {
      const met = s > 3.6;
      return (
        wire([134, 172], [226, 172]) +
        txt(92, 60, 'Chennai', 16) +
        txt(268, 60, 'London', 16) +
        store(92, 138, s, { v: s > 1.6 ? 'blue' : '', label: 'Leader', color: 'lav' }) +
        store(268, 138, s, { v: s > 1.6 ? 'green' : '', label: 'Leader', color: 'lav' }) +
        go(s, 0.6, 1.6, [92, 76], [92, 144], 'blue', 1) +
        go(s, 0.6, 1.6, [268, 76], [268, 144], 'green', 1) +
        go(s, 2.4, 3.6, [134, 162], [226, 162], 'blue') +
        go(s, 2.4, 3.6, [226, 184], [134, 184], 'green') +
        (met ? tag(s, 3.6, 180, 268, 'Conflict', 20) : '') +
        (s > 5 ? txt(180, 316, 'You need a rule for who wins', 16) : '')
      );
    },
  ],
  [
    '',
    10,
    `Leaderless databases use a ${term('quorum', 'quorum')}. Write to 2 of 3, read from 2 of 3. The two groups always share one.`,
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
        (s > 5.2 ? ring(132, 210, '#8a6fd1', 158) + txt(288, 292, 'Read from 2', 15) + tag(s, 5.6, 180, 326, 'This one has both', 14) : '')
      );
    },
  ],
  [
    'Recap',
    10,
    'In an interview, say which copy handles each read, how stale it can be, and what happens when the leader dies.',
    recap([
      ['Leader', 'takes every write'],
      ['Followers', 'copies, share the reads'],
      ['Sync', 'safe, waits'],
      ['Async', 'fast, can lose writes'],
      ['Lag', 'reads can be old'],
      ['Failover', 'a follower takes over'],
    ]),
  ],
];

export const story: Story = {
  title: 'Replication',
  summary: 'Copies that keep you running',
  color: 'mint',
  scenes: SCENES,
  covers: [
    'One machine is not enough',
    'Leader, followers, sync and async',
    'Lag, failover, split brain',
    'Multi-leader, leaderless, quorum',
    'Six lines to remember',
  ],
  more: [
    ['#repl-interview', 'Interview questions'],
    ['#index', 'Watch database indexes'],
  ],
};
