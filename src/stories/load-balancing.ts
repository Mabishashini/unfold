import { term } from '../content/terms';
import { balancer, bob, ease, go, mix, people, phone, rain, recap, seg, srv, tag, txt, type Mood, type Point, type Scene, type Story } from '../draw';
import { ALERT, bar, dot, fade, grow, J, node, range, store, wire } from './kit';
import { fan, spread, SX, SY, toLB, U } from './server-kit';
import { during, follow, move, shape } from './shapes';

const DOT = '#ec7fae';
const DARK = '#4b2340';
const servers = (s: number, moods: Mood[] = [], names = ['Server 1', 'Server 2', 'Server 3']) => SX.map((x, i) => srv(x, SY, s, moods[i], names[i])).join('');
const setup = (s: number, extra: string, moods?: Mood[], names?: string[]) => toLB + fan(SX) + extra + people(s) + balancer() + servers(s, moods, names);

/** A labelled request travels from the users, through the balancer, to one server. */
const send = (s: number, start: number, label: string, x: number, y = SY) =>
  go(s, start, start + 0.6, U, [180, 112], label, 1) + go(s, start + 0.65, start + 1.4, [180, 146], [x, y], label, 1);

/** Requests shown as small dots under a server. */
const load = (x: number, n: number) => Array.from({ length: n }, (_, i) => `<circle cx="${x - (n - 1) * 7 + i * 14}" cy="332" r="5" fill="${DOT}"/>`).join('');

/** Twelve requests, and every third one is slow. Who gets them under each rule, and until when they stay open? */
type Job = { at: number; end: number; slow: boolean; to: number };
const jobs = (rule: 'turns' | 'least'): Job[] => {
  const all: Job[] = [];
  for (const i of range(12)) {
    const at = 1 + i * 0.6;
    const open = (x: number) => all.filter((j) => j.to === x && j.end > at - 0.4).length;
    const to = rule === 'turns' ? i % 3 : [0, 1, 2].reduce((best, x) => (open(x) < open(best) ? x : best), 0);
    all.push({ at, end: i % 3 === 2 ? 99 : at + 1, slow: i % 3 === 2, to });
  }
  return all;
};
const JOBS = { turns: jobs('turns'), least: jobs('least') };
const lanes = (s: number, rule: 'turns' | 'least', y: number, title: string) =>
  J(
    txt(180, y + 18, title, 16),
    SX.map((x, i) => {
      const open = JOBS[rule].filter((j) => j.to === i && j.at <= s && j.end > s);
      return J(
        bar(x - 44, y + 112, 88, 34, open.length > 2 ? 'alarm' : 'sky'),
        txt(x, y + 134, `Server ${i + 1}`, 14),
        open.map((j, k) => dot(x, y + 101 - k * 16, 7, j.slow ? DARK : DOT)),
      );
    }),
    JOBS[rule].map((j) => {
      const k = (s - j.at + 0.4) / 0.4;
      return k > 0 && k < 1 && dot(...move(s, j.at - 0.4, j.at, [180, y + 30], [SX[j.to], y + 96]), 7, j.slow ? DARK : DOT);
    }),
  );

/** A packet. The address is on the outside. The inside is closed, or open with its path. */
const packet = ([x, y]: Point, path = '') =>
  `<g transform="translate(${x} ${y})"><rect x="-38" y="-24" width="76" height="48" rx="10" fill="var(--${path ? 'card' : 'lav'})" stroke="#d9578f" stroke-width="2"/><path d="M-38 -4v-10a10 10 0 0 1 10 -10h56a10 10 0 0 1 10 10v10z" fill="var(--butter)"/>${txt(0, -9, 'IP : port', 13)}${path ? txt(0, 15, path, 13) : '<path d="M-5 8v-3a5 5 0 0 1 10 0v3" fill="none" stroke="#8d76c4" stroke-width="2.5"/><rect x="-8" y="7" width="16" height="12" rx="3" fill="#8d76c4"/>'}</g>`;
const SIDE = [66, 172, 278];
const across = (s: number, names: string[], lit: number, join: string) =>
  J(
    join,
    phone(46, 120, s),
    `<g class="box"><rect x="146" y="112" width="68" height="120" rx="20" fill="var(--lav)"/></g>`,
    txt(180, 102, 'Balancer', 15),
    SIDE.map((y, i) => node(312, y, names[i], { c: i === lit ? 'mint' : 'sky', w: 80, h: 54, z: 14 })),
  );

/** Three servers as columns. How full is each one, before and after one of them dies? */
const BASE = 292;
const columns = (s: number, busy: number) => {
  const dead = s > 2;
  const half = busy / 2;
  const k = grow(s, 2.6, 4);
  const sum = busy + (k === 1 ? half : 0);
  return J(
    SX.map((x, i) => {
      const full = i !== 1 && sum > 100;
      const h = busy * 2 * grow(s, 0.2, 1);
      return J(
        `<rect x="${x - 36}" y="${BASE - 200}" width="72" height="200" rx="12" fill="var(--card)" opacity="${i === 1 && dead ? 0.4 : 1}"/>`,
        (i !== 1 || !dead) && `<rect x="${x - 36}" y="${BASE - h}" width="72" height="${h}" rx="10" fill="var(--${full ? 'alarm' : 'sky'})"/>`,
        txt(x, BASE + 22, `Server ${i + 1}`, 14),
        i === 1 && dead ? fade(s, 4, x, BASE - 90, 'Down', 16) : s > 0.8 && txt(x, BASE - 12, `${sum}%`, 18),
      );
    }),
    dead &&
      [0, 2].map((i, n) => {
        const [x, y] = move(s, 2.6, 4, [180, BASE - half * (n + 1) * 2], [SX[i], BASE - (busy + half) * 2]);
        return `<rect x="${x - 36}" y="${y}" width="72" height="${half * 2}" rx="10" fill="var(--${k === 1 ? (sum > 100 ? 'alarm' : 'mint') : 'hot'})"/>${txt(x, y + half + 6, `+${half}`, 15)}`;
      }),
    `<path d="M16 ${BASE - 200}H344" stroke="#d9578f" stroke-width="2.5" stroke-dasharray="6 5"/>`,
    txt(123, BASE - 208, '100%', 14),
  );
};

const SCENES: Scene[] = [
  [
    'Too many for one',
    11,
    `One server was full, so we added two more. But everyone still goes to the first. A ${term('lb', 'load balancer')} gives them one address, and shares the requests.`,
    (s) =>
      s < 4.6
        ? SX.map((x) => wire(U, [x, SY])).join('') +
          rain(s, 0.2, 36, 0.1, U, [SX[0], SY], 16) +
          people(s) +
          servers(s, [s > 1.8 ? 'stress' : 'ok']) +
          (s > 2.2 ? txt(SX[1], 336, 'Idle', 14) + txt(SX[2], 336, 'Idle', 14) : '')
        : setup(s, spread(s, 4.9, 30, 0.18, SX)),
  ],
  [
    'How it picks',
    12.5,
    `Simplest rule: take turns. This is ${term('rr', 'round robin')}. A bigger server gets a ${term('wrr', 'weight')} of 3, so it has three turns for every one of the others.`,
    (s) => {
      const turns: [number, number][] = [0, 1, 2, 0].map((x, i) => [0.4 + i, x]);
      const weighted: [number, number][] = [0, 0, 0, 1, 2].map((x, i) => [6.2 + i * 0.85, x]);
      const late = s > 5.4;
      const k = grow(s, 5.4, 6);
      const got = (x: number) => (late ? weighted : turns).filter(([at, to]) => to === x && s > at + 1.4).length;
      return J(
        toLB,
        fan(SX),
        turns.map(([at, x], i) => send(s, at, String(i + 1), SX[x])),
        weighted.map(([at, x], i) => send(s, at, String(i + 1), SX[x], x ? SY : SY - 21)),
        people(s),
        balancer(),
        SX.map((x, i) => srv(x, SY - (i ? 0 : 21 * k), s, 'ok', late ? `Weight ${i ? 1 : 3}` : `Server ${i + 1}`, i ? 1 : 1 + 0.25 * k)),
        SX.map((x, i) => load(x, got(i))),
      );
    },
  ],
  [
    '',
    12,
    `But not all work is equal. Every third request here is a slow upload, and all land on server 3. ${term('least', 'Least connections')} picks the server with the fewest still open.`,
    (s) => J(lanes(s, 'turns', 4, 'Round robin'), lanes(s, 'least', 168, 'Least connections'), dot(118, 340, 7, DARK), txt(190, 345, 'slow, still open', 14)),
  ],
  [
    '',
    9.5,
    `${term('hash', 'IP hash')} picks by the caller’s address, so each caller always gets the same server. But a whole office shares one address, and fills that server.`,
    (s) => {
      const office: Point = [104, 68];
      const home: Point = [268, 68];
      return J(
        wire(office, [150, 114]),
        wire(home, [210, 114]),
        fan(SX),
        rain(s, 0.3, 60, 0.13, office, [152, 116], 8, 0.5),
        rain(s, 0.8, 60, 0.13, [180, 146], [SX[1], SY], 14, 0.6),
        rain(s, 0.5, 5, 1.6, home, [208, 116], 0, 0.5),
        rain(s, 1, 5, 1.6, [180, 146], [SX[2], SY], 0, 0.6),
        node(104, 42, 'Office, 300 people', { c: 'peach', w: 158, h: 52, sub: '203.0.113.7' }),
        node(268, 42, 'Ravi, at home', { c: 'mint', w: 130, h: 52, sub: '198.51.100.4' }),
        balancer(),
        servers(s, ['ok', s > 2.4 ? 'stress' : 'ok', 'ok']),
        fade(s, 3.4, SX[0], 340, 'Idle', 15),
        fade(s, 3.4, SX[1], 340, 'Full', 15, ALERT),
      );
    },
    'hash',
  ],
  [
    '',
    12.5,
    `Why would you want the same server? It remembers your login: a ${term('lb-sticky', 'sticky session')}. Better: keep logins in a shared store, and any server can answer.`,
    (s) => {
      const shared = s > 5.8;
      const lost = s > 4 && !shared;
      const k = grow(s, 5.8, 6.5);
      return J(
        toLB,
        fan(SX, 190),
        send(s, 0.4, 'Asha', SX[0], 190),
        send(s, 2.5, 'Asha', SX[2], 190),
        send(s, 6.8, 'Asha', SX[2], 190),
        people(s),
        balancer(),
        SX.map(
          (x, i) =>
            shared &&
            `<path d="M${x} 236L180 276" stroke="${i === 2 && s > 8.3 ? '#d9578f' : 'var(--line)'}" stroke-width="${i === 2 && s > 8.3 ? 2.5 : 1.4}" opacity="${k}"/>`,
        ),
        SX.map((x, i) =>
          node(x, 212, `Server ${i + 1}`, {
            c: i === 2 && lost ? 'alarm' : i === 2 && s > 9.8 ? 'mint' : 'sky',
            w: 106,
            h: 48,
            sub: i === 0 && s > 1.8 && !shared ? 'knows Asha' : i === 2 && lost ? 'who is this?' : i === 2 && s > 9.8 ? 'hello, Asha' : '',
          }),
        ),
        shared && store(180, 276, s, { v: 'Asha', label: 'Logins', side: true, o: k }),
        s > 8.3 &&
          s < 9.8 &&
          dot(
            ...follow(
              s - 8.3,
              [0, 0.7, 1.4],
              [
                [SX[2], 236],
                [200, 272],
                [SX[2], 236],
              ],
            ),
            8,
            '#d9578f',
          ),
      );
    },
  ],
  [
    '',
    13,
    `With many balancers, each sees slightly old counts. So all rush to the same free server. ${term('p2c', 'Power of two choices')}: look at two random ones, take the better.`,
    (s) => {
      const xs = [40, 110, 180, 250, 320];
      const old = [3, 4, 1, 3, 2];
      const second = s > 5.4;
      // Each balancer looks at two servers and takes the one that had fewer.
      const picks: [number, number, number][][] = [
        [
          [0, 4, 4],
          [1, 2, 2],
          [0, 3, 3],
        ],
        [
          [1, 4, 4],
          [1, 2, 2],
          [0, 1, 0],
        ],
      ];
      const pick = (round: number, i: number) => (second ? picks[round][i][2] : 2);
      const start = (round: number) => (second ? 6.9 + round * 2.4 : 0.9 + round * 1.1);
      const count = (x: number) => old[x] + [0, 1].flatMap((r) => [0, 1, 2].filter((i) => pick(r, i) === x && s > start(r) + 0.7)).length;
      return J(
        second &&
          [0, 1].flatMap((r) =>
            picks[r].map(([a, b, c], i) => during(s, start(r) - 0.9, start(r) + 0.9, [a, b].map((x) => wire([SX[i], 54], [xs[x], 146], x === c)).join(''))),
          ),
        !second && SX.map((x) => wire([x, 54], [180, 146])),
        [0, 1].flatMap((r) =>
          [0, 1, 2].map((i) => s > start(r) && s < start(r) + 0.7 && dot(...move(s, start(r), start(r) + 0.7, [SX[i], 56], [xs[pick(r, i)], 146]), 8, DOT)),
        ),
        SX.map((x) => node(x, 34, 'Balancer', { w: 98, h: 40 })),
        xs.map((x, i) =>
          J(
            srv(x, 148, s, count(i) > 5 ? 'stress' : 'ok', '', 0.8),
            range(count(i)).map((k) => dot(x, 230 + k * 13, 5, k < old[i] ? '#b59be8' : DOT)),
          ),
        ),
        second ? fade(s, 5.6, 180, 346, 'Two random ones each', 16) : fade(s, 1.4, 180, 346, 'All pick the same one', 16, ALERT),
      );
    },
  ],
  [
    'Look at the address only?',
    9.5,
    `A ${term('l4', 'layer 4')} balancer reads only the address and port. It never opens the packet, so it is quick, and works for more than web pages.`,
    (s) => {
      const first: Point[] = [
        [122, 172],
        [180, 172],
        [248, 278],
      ];
      const lit = s > 1.4;
      return J(
        across(
          s,
          ['Server 1', 'Server 2', 'Server 3'],
          s > 2.4 ? 2 : -1,
          `<path d="M80 172H180L272 278" fill="none" stroke="${lit ? '#d9578f' : 'var(--line)'}" stroke-width="${lit ? 7 : 1.6}" stroke-linejoin="round" opacity="${lit ? 0.45 : 1}"/>`,
        ),
        [0, 1, 2].map((i) => {
          const t = s - 0.3 - i * 2.2;
          return t > 0 && t < 2.3 && packet(follow(t, [0, 0.8, 2], first));
        }),
        fade(s, 3, 180, 340, 'One connection, straight through', 16),
      );
    },
  ],
  [
    'Or look inside?',
    11.5,
    `A ${term('l7', 'layer 7')} balancer opens the request and reads the path. So /images can go to one server, and /api to another. More choice, but more work.`,
    (s) => {
      const t = s % 4.6;
      const second = s > 4.6;
      const y = SIDE[second ? 0 : 1];
      const path = second ? '/api' : '/images';
      return J(
        across(
          s,
          ['/api', '/images', '/pay'],
          t > 3 && s < 9.2 ? (second ? 0 : 1) : -1,
          J(
            `<path d="M80 172H146" stroke="#d9578f" stroke-width="7" opacity=".45"/>`,
            SIDE.map((q) => `<path d="M214 172L272 ${q}" stroke="#8d76c4" stroke-width="7" opacity=".4"/>`),
          ),
        ),
        s < 9.2 &&
          t > 0.2 &&
          t < 3.6 &&
          packet(
            follow(
              t,
              [0.2, 1.1, 2.1, 3.2],
              [
                [112, 172],
                [180, 172],
                [180, 172],
                [250, y],
              ],
            ),
            t > 1.3 ? path : '',
          ),
        fade(s, 3, 180, 340, 'Two connections, read in between', 16),
      );
    },
    'gateway',
  ],
  [
    'When things go wrong',
    11.5,
    `Is a server alive? Ask it every 5 seconds: a ${term('health', 'health check')}. One miss can be bad luck. After 3 in a row, it gets no more requests.`,
    (s) => {
      const dead = s > 1.7;
      const out = s > 7;
      const checks = [0.4, 2.2, 3.9, 5.6];
      const missed = checks.filter((a) => a > 1 && s > a + 1).length;
      return J(
        setup(
          s,
          J(
            out && spread(s, 7.2, 20, 0.17, [SX[0], SX[2]]),
            checks.flatMap((a) => SX.map((x) => go(s, a + x / 500, a + 0.8 + x / 500, [180, 146], [x, SY], 'OK?'))),
          ),
          ['ok', dead ? 'dead' : 'ok', 'ok'],
          ['Server 1', out ? 'Removed' : 'Server 2', 'Server 3'],
        ),
        range(missed).map((i) => shape(`M${160 + i * 20 - 5} 327l10 10m0 -10l-10 10`, 'none', { line: '#d9578f', w: 3.5 })),
        fade(s, 7.6, 180, 354, 'Up to 15 seconds of errors', 15, ALERT),
      );
    },
  ],
  [
    '',
    13.5,
    'Three servers, each 70% busy. One dies, and the other two would need 105%. So leave room: at 60% each, they reach 90% and survive.',
    (s) =>
      s < 6.8
        ? J(columns(s, 70), txt(180, 40, 'Each 70% busy', 18), fade(s, 4.3, 180, 346, 'Now these two fall as well', 16, ALERT))
        : J(columns(s - 6.8, 60), txt(180, 40, 'Each 60% busy', 18), fade(s, 11.1, 180, 346, 'Busy, but still standing', 16)),
  ],
  [
    '',
    8.5,
    `Want to update a server? First send it nothing new, and let it finish what it has. This is ${term('drain', 'connection draining')}.`,
    (s) => {
      const left = s < 1.4 ? 3 : s < 2.8 ? 2 : s < 4.2 ? 1 : 0;
      return (
        setup(s, spread(s, 0.6, 42, 0.17, [SX[0], SX[2]]), ['ok', left ? 'ok' : 'sleep', 'ok'], ['Server 1', left ? 'Draining' : '', 'Server 3']) +
        (left ? load(SX[1], left) : tag(s, 4.2, SX[1], 316, 'Safe to update', 13))
      );
    },
    'deploys',
  ],
  [
    '',
    11,
    `The balancer can fail too. A standby listens for its heartbeat. When that stops, the standby takes over the same ${term('vip', 'virtual IP')}, so users change nothing.`,
    (s) => {
      const down = s > 3.2;
      const k = ease(seg(s, 5, 6));
      const up = k === 1;
      const x = mix(92, 268, k);
      const from: Point = [up ? 268 : 92, 190];
      const beat = (s * 0.9) % 1;
      const flow = !down || up;
      return J(
        wire(U, [180, 84]),
        `<path d="M180 118L${x} 158" stroke="#d9578f" stroke-width="2.5"/>`,
        flow && SX.map((q) => wire(from, [q, 244])),
        `<path d="M150 174H210" stroke="var(--line)" stroke-width="1.6" stroke-dasharray="4 4"/>`,
        !down && dot(mix(152, 208, beat), 174, 6, '#8d76c4'),
        flow &&
          SX.map((q, i) => [
            rain(s, (up ? 6.4 : 0.4) + i * 0.15, up ? 40 : 4, 0.45, [180, 118], [up ? 268 : 92, 158], 0, 0.4),
            rain(s, (up ? 6.8 : 0.8) + i * 0.15, up ? 40 : 4, 0.45, from, [q, 244], 0, 0.5),
          ]).flat(),
        people(s),
        node(180, 100, '203.0.113.10', { c: 'butter', w: 130, h: 34 }),
        node(92, 174, down ? 'Down' : 'Active', { w: 112, h: 34, o: down ? 0.4 : 1 }),
        node(268, 174, up ? 'Active' : 'Standby', { c: up ? 'lav' : 'card', w: 112, h: 34 }),
        SX.map((q) => srv(q, 244 + bob(s, q) * 0, s, 'ok', '', 0.75)),
        during(s, 0.6, 3, txt(180, 200, 'heartbeat', 14)),
        s > 3.8 && during(s, 3.8, 5.8, txt(180, 200, 'silence', 14, ALERT)),
        fade(s, 6.4, 180, 338, 'Same address, new machine', 16),
      );
    },
    'leader',
  ],
  [
    'Recap',
    10,
    'In an interview, name the rule you would use and why, then say what happens when a server dies, and when the balancer dies.',
    recap([
      ['Start with', 'round robin'],
      ['Uneven work', 'least connections'],
      ['Logins', 'shared store, not sticky'],
      ['Route by path', 'layer 7, it opens requests'],
      ['Spare room', 'to lose one and survive'],
      ['The balancer', 'needs a standby too'],
    ]),
  ],
];

export const story: Story = {
  title: 'Load balancing',
  summary: 'Who gets which request',
  scenes: SCENES,
  more: [
    ['#lb-interview', 'Interview questions'],
    ['#scaling', 'Watch scaling first'],
  ],
};
