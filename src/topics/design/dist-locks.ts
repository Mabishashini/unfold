import { term } from '../../content/terms';
import { card, clamp, mix, recap, show, srv, tag, txt, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, J, left, node, store, wire } from '../../stories/kit';
import { during, move, shape } from '../../stories/shapes';
import type { Page } from '..';

/** A padlock, closed or open. */
const lock = (x: number, y: number, closed: boolean, z = 1, c = 'butter') =>
  `<g transform="translate(${x} ${y}) scale(${z})"><path d="M-11 0v-10a11 11 0 0 1 22 0${closed ? 'v10' : 'v-3'}" fill="none" stroke="#8d76c4" stroke-width="5" stroke-linecap="round"/><rect x="-19" y="0" width="38" height="30" rx="8" fill="var(--${c})"/><circle cy="13" r="4" fill="#4b2340"/><path d="M0 14v7" stroke="#4b2340" stroke-width="3" stroke-linecap="round"/></g>`;
const note = (x: number, y: number, o = 1) =>
  `<g opacity="${o}"><rect x="${x - 30}" y="${y - 17}" width="60" height="34" rx="6" fill="#a9dcc2"/><circle cx="${x}" cy="${y}" r="11" fill="var(--card)"/>${txt(x, y + 5, '₹', 14)}</g>`;
/** A bar of time that belongs to one server. */
const lane = (y: number, label: string) => J(left(12, y + 5, label, 16), shape(`M60 ${y}H346`, 'none', { line: '#cbbcec', w: 2 }));

const SCENES: Scene[] = [
  [
    'Paid twice',
    9.5,
    'Two servers run the same program, in case one fails. At midnight both start the payout job. Ravi’s shop is paid twice.',
    (s) =>
      J(
        srv(84, 30, s, 'ok', 'Server A'),
        srv(276, 30, s, 'ok', 'Server B', 1, 'peach'),
        during(s, 0.6, 99, txt(180, 76, '00:00', 24)),
        bar(56, 266, 248, 52, 'lav', 0.6),
        wire([84, 138], [84, 262], s > 2),
        wire([276, 138], [276, 262], s > 4),
        s > 1.4 && note(...move(s, 1.4, 3, [84, 146], [130, 292])),
        s > 3.4 && note(...move(s, 3.4, 5, [276, 146], [230, 292])),
        txt(180, 342, 'Ravi’s shop', 17),
        s > 5.2 && tag(s, 5.2, 180, 196, 'Paid twice', 20),
      ),
    'idem',
  ],
  [
    'One shared lock',
    10,
    'A lock inside one program is not seen by the other. So both must ask one shared store, such as Redis: create this key, only if nobody has it.',
    (s) => {
      const a = s > 2.2;
      return J(
        srv(64, 110, s, a ? 'ok' : 'ok', 'Server A'),
        srv(296, 110, s, 'ok', 'Server B', 1, 'peach'),
        wire([100, 152], [140, 152], false),
        wire([260, 152], [220, 152], false),
        store(180, 110, s, { label: 'Redis', color: 'butter' }),
        lock(180, 130, a, 0.95, 'hot'),
        s > 0.6 && s < 1.9 && dot(...move(s, 0.6, 1.8, [100, 152], [142, 152]), 8),
        s > 3.2 && s < 4.5 && dot(...move(s, 3.2, 4.4, [260, 152], [218, 152]), 8),
        fade(s, 2.2, 64, 92, 'yes', 18),
        fade(s, 4.8, 296, 92, 'no', 18, ALERT),
        card(66, 20, 228, ['SET payout-lock A7x NX'], show(s, 0.3)),
        fade(s, 2.8, 64, 248, 'pays', 16),
        fade(s, 5.4, 296, 248, 'skips it', 16),
        fade(s, 6.4, 180, 304, 'NX: only if it does not exist', 16),
        fade(s, 7.2, 180, 332, 'A7x: a random value, only A knows it', 16),
      );
    },
  ],
  [
    'Never released',
    10.5,
    `Server A gets the lock, then crashes. Now nobody can ever take it. So the lock ends by itself after some time. This is a ${term('dist-locks-lease', 'lease')}.`,
    (s) => {
      const k = clamp((s - 4.4) / 2.6);
      const dead = s > 1.4;
      const free = k >= 1;
      const mine = s > 8;
      const r = 50;
      const len = 2 * Math.PI * r;
      return J(
        srv(58, 90, s, dead ? 'dead' : 'ok', 'Server A'),
        srv(302, 90, s, 'ok', 'Server B', 1, 'peach'),
        wire([96, 134], [126, 134]),
        wire([264, 134], [234, 134]),
        `<circle cx="180" cy="134" r="${r}" fill="var(--card)" stroke="#e0d3f8" stroke-width="9"/>`,
        s > 4 &&
          !free &&
          `<circle cx="180" cy="134" r="${r}" fill="none" stroke="#ec7fae" stroke-width="9" stroke-dasharray="${(len * (1 - k)).toFixed(1)} ${len}" transform="rotate(-90 180 134)"/>`,
        lock(180, 126, !free || mine, 1.15, mine ? 'peach' : free ? 'mint' : 'hot'),
        during(s, 1.4, 99, txt(58, 74, 'crashed', 16, ALERT)),
        during(s, 1.9, 4, txt(302, 74, 'waits for ever', 16)),
        s > 7.3 && s < 8 && dot(...move(s, 7.3, 8, [264, 134], [232, 134]), 7),
        during(s, 4, 99, txt(180, 222, free ? (mine ? 'held by B' : 'free') : `${Math.ceil(30 * (1 - k))} seconds left`, 18)),
        card(40, 262, 280, [`SET payout-lock ${mine ? 'B2k' : 'A7x'} NX PX 30000`], show(s, 4)),
        fade(s, 5, 180, 326, 'A working holder renews it in time', 16),
      );
    },
  ],
  [
    'The pause',
    12.2,
    `But what if A is not dead, only ${term('dist-locks-pause', 'frozen for a while')}? Its lease ends, and B takes the lock. Then A wakes up. Now two think they have it.`,
    (s) => {
      const x = (t: number) => 66 + t * 5.4;
      const now = clamp((s - 0.5) / 8.5) * 50;
      const draw = (a: number, b: number, y: number, c: string, h = 34) => now > a && bar(x(a), y - h / 2, (Math.min(now, b) - a) * 5.4, h, c);
      return J(
        txt(206, 32, 'Time, in seconds', 15),
        [0, 10, 20, 30, 40, 50].map((t) => txt(x(t), 56, `${t}`, 14)),
        lane(100, 'Lock'),
        lane(170, 'A'),
        lane(240, 'B'),
        draw(0, 30, 100, 'sky'),
        draw(32, 50, 100, 'peach'),
        now > 20 && txt(x(15), 105, 'A’s lease', 15),
        now > 46 && txt(x(41), 105, 'B’s lease', 15),
        draw(0, 8, 170, 'sky'),
        draw(8, 40, 170, 'card'),
        draw(40, 50, 170, 'alarm'),
        now > 30 && txt(x(24), 175, 'frozen', 16),
        draw(32, 50, 240, 'peach'),
        now > 49 && J(txt(x(45), 175, 'pays', 15), txt(x(41), 245, 'pays', 15)),
        shape(`M${x(now)} 70V268`, 'none', { line: '#d9578f', w: 2 }),
        fade(s, 7.6, 180, 302, 'A never saw its lease end', 17),
        s > 9.4 && tag(s, 9.4, 180, 334, 'Two holders', 19),
      );
    },
    'garbage-collection',
  ],
  [
    'A number on every lock',
    12.5,
    `So number the locks. Each new one gets a higher number, a ${term('dist-locks-fence', 'fencing token')}. The storage refuses any number lower than one it has seen.`,
    (s) => {
      const seen = s > 4 ? 34 : 33;
      const late = s > 7;
      const back = s > 7.4;
      return J(
        srv(62, 20, s, s < 5.4 ? 'sleep' : 'ok', '', 1, 'sky'),
        srv(62, 200, s, 'ok', '', 1, 'peach'),
        txt(62, 126, 'A: 33', 17),
        during(s, 0.5, 99, txt(62, 306, 'B: 34', 17)),
        during(s, 0.3, 5.2, txt(130, 62, 'frozen', 16)),
        store(286, 120, s, { label: 'Payments' }),
        txt(286, 100, `highest: ${seen}`, 17),
        wire([102, 242], [244, 172]),
        wire([102, 74], [244, 144]),
        s > 1.8 && s < 4 && node(...move(s, 1.8, 3.9, [124, 232], [222, 184]), '34', { c: 'peach', w: 46, h: 34, z: 17 }),
        fade(s, 4.2, 286, 236, 'saved', 17),
        s > 5.6 &&
          node(...(back ? move(s, 7.4, 8.4, [222, 134], [150, 98]) : move(s, 5.6, 7, [124, 86], [222, 134])), '33', {
            c: late ? 'alarm' : 'sky',
            w: 46,
            h: 34,
            z: 17,
          }),
        during(s, 5.4, 7.4, txt(140, 40, 'awake again', 16)),
        fade(s, 7.8, 166, 48, 'refused', 18, ALERT),
        fade(s, 9, 180, 342, '33 is lower than 34: too old', 17),
      );
    },
    'leader',
  ],
  [
    'The lock store can fail too',
    11,
    `Redis copies to its replica a moment later. If it dies in between, the replica takes over without the lock. ${term('dist-locks-etcd', 'etcd and ZooKeeper')} need a majority first.`,
    (s) => {
      const dead = s > 3;
      const up = s > 4.4;
      return J(
        store(100, 30, s, { label: 'Redis', mood: dead ? 'dead' : 'ok' }),
        store(260, 30, s, { label: up ? 'now in charge' : 'Replica', color: up ? 'peach' : 'lav' }),
        wire([140, 64], [220, 64]),
        s > 1.9 && dot(mix(142, 176, clamp((s - 1.9) / 1)), 64, 7, '#ec7fae', dead ? Math.max(0, 1 - (s - 3) * 2) : 1),
        s > 1.5 && lock(100, 52, true, 0.8, 'sky'),
        up && s > 6.4 && lock(260, 52, true, 0.8, 'hot'),
        during(s, 3, 99, txt(180, 92, 'lost', 15, ALERT)),
        srv(100, 196, s, 'ok', 'Server A'),
        srv(260, 196, s, 'ok', 'Server B', 1, 'peach'),
        wire([100, 192], [100, 122]),
        wire([260, 192], [260, 122]),
        s > 0.5 && s < 1.5 && dot(...move(s, 0.5, 1.4, [100, 186], [100, 126]), 7),
        s > 5.2 && s < 6.4 && dot(...move(s, 5.2, 6.3, [260, 186], [260, 126]), 7),
        fade(s, 7.4, 180, 336, 'A and B both hold “the” lock', 18, ALERT),
      );
    },
    'repl',
  ],
  [
    'Recap',
    10.5,
    'In an interview, first ask what happens if two hold it. Only wasted work? Redis is fine. Wrong data? Add tokens, or a unique rule in the database.',
    recap([
      ['Lock', 'create a key if absent'],
      ['Lease', 'ends if the holder dies'],
      ['Unlock', 'only if the value is yours'],
      ['Long pause', 'two holders are possible'],
      ['Fencing token', 'storage refuses old ones'],
      ['Best of all', 'a job that is safe to repeat'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Distributed locks',
    summary: 'Only one machine at a time',
    scenes: SCENES,
    more: [
      ['#leader', 'Leader election'],
      ['#idem', 'Idempotency and retries'],
    ],
  },
  words: {
    'dist-locks-lease': [
      'Lease',
      'A lock that ends by itself after a set time. Too short, and it ends while you still work. Too long, and a crash blocks everyone for longer.',
    ],
    'dist-locks-pause': [
      'Pause',
      'A program can stop for seconds without knowing it: garbage collection, a virtual machine being moved, a slow disk, or a laptop going to sleep. A late network packet has the same effect.',
      'garbage-collection',
    ],
    'dist-locks-fence': [
      'Fencing token',
      'A number that only goes up. It works only if the storage checks it on every write. In SQL: UPDATE ... SET last_token = 34 WHERE last_token <= 34.',
    ],
    'dist-locks-etcd': [
      'etcd and ZooKeeper',
      'Stores that confirm a write only after most of their servers have it. Both also give numbers that go up, which you can use as fencing tokens. They are slower than Redis.',
      'leader',
    ],
  },
  questions: [
    [
      'How do you release a Redis lock safely?',
      [
        'Save a random value with the lock.',
        'Delete the key only if it still holds your value. Otherwise you may delete the lock of the next holder.',
        'Compare and delete in one step, with a small Lua script.',
      ],
    ],
    [
      'Can A check the clock just before it writes, instead of using a token?',
      [
        'It makes the risk smaller, but does not remove it.',
        'The pause can come after the check and before the write.',
        'The request can also be held up in the network.',
        'Only the storage sees the true order, so the storage must check.',
      ],
    ],
    [
      'Does a fencing token alone stop a shop from being paid twice?',
      [
        'No. It stops an old holder from writing after a newer one.',
        'If A pays with 33 and then freezes, B can still pay with 34. Both numbers are in order.',
        'So also record the payout under a unique key, such as shop and day, and check it before paying.',
      ],
    ],
    [
      'How would you avoid the lock completely?',
      [
        'A unique rule, such as one payout for each shop and day. The second insert fails.',
        'A conditional update: change it only if the status is still “waiting”.',
        'A partition of an event log, where one reader owns each key.',
        'If all data is in one database, use its row locks.',
      ],
    ],
    [
      'Is Redlock safe?',
      [
        'Redlock takes the lock on most of several separate Redis servers, so losing one is fine.',
        'Experts disagree about it. Critics say it depends on clocks and pauses behaving well, and gives no fencing token.',
        'It is reasonable to stop wasted work. For correct data, still let the storage check.',
      ],
    ],
  ],
};
