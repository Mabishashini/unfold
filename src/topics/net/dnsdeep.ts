import { term } from '../../content/terms';
import { clamp, mix, recap, show, tag, txt, type Point, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, J, left, node, range, wire } from '../../stories/kit';
import { cell, during, follow, move, person, shape } from '../../stories/shapes';
import type { Page } from '..';

const IP = '203.0.113.10';
/** A message that goes out and comes back with something else. */
const askAnswer = (s: number, a: number, from: Point, to: Point, q: string, r: string, c = 'mint') => {
  const there = s < a + 1.5;
  const [x, y] = there ? move(s, a, a + 1.2, from, to) : move(s, a + 1.9, a + 3.1, to, from);
  const t = there ? q : r;
  return (s > a && s < a + 1.25) || (s > a + 1.9 && s < a + 3.15) ? node(x, y, t, { c: there ? 'hot' : c, w: t.length * 8 + 22, h: 30, z: 14 }) : '';
};
const PHONE: Point = [62, 290];
const RES: Point = [62, 120];
const SERVERS: [string, number, string][] = [
  ['Root', 60, 'lav'],
  ['.com', 166, 'sky'],
  ['example.com', 272, 'butter'],
];
/** The resolver on the left and the three kinds of name servers on the right. `lit` is the one being asked. */
const chain = (lit: number) =>
  J(
    SERVERS.map(([, y]) => wire([110, 166], [236, y])),
    node(62, 166, 'Resolver', { c: 'mint', w: 96, h: 70, z: 16 }),
    SERVERS.map(([n, y, c], i) => node(290, y, n, { c, w: 112, h: 58, z: 16, o: i <= lit ? 1 : 0.35 })),
  );
/** A question that walks from the resolver to the server at height `y`, and back with what it learned. */
const walk = (s: number, a: number, y: number) => {
  const [u, v] = follow(
    s,
    [a, a + 1.3, a + 2, a + 3.3],
    [
      [110, 166],
      [236, y],
      [236, y],
      [110, 166],
    ],
  );
  return s > a && s < a + 3.3 && dot(u, v, 10, s < a + 1.7 ? '#d9578f' : '#5cc996');
};
const record = (y: number, name: string, type: string, value: string, { o = 1, c = 'butter', w = 82 } = {}) =>
  J(
    cell(20 + w / 2, y, name, { w, h: 40, z: 14, o }),
    cell(20 + w + 38, y, type, { w: 68, h: 40, z: 15, c, o }),
    cell((w + 96 + 344) / 2, y, value, { w: 340 - w - 96, h: 40, z: 14, o }),
  );

const SCENES: Scene[] = [
  [
    'Nobody has the full list',
    8.5,
    'Asha types shop.example.com. Computers need a number, so someone must look it up. But no single computer knows every name. So names form a tree, with a keeper for each part.',
    (s) => {
      const pts: [string, number, number, string, number][] = [
        ['root', 180, 52, 'lav', 0.4],
        ['.in', 66, 134, 'card', 1.4],
        ['.com', 180, 134, 'sky', 1.4],
        ['.org', 294, 134, 'card', 1.4],
        ['example', 180, 216, 'butter', 2.9],
        ['news', 84, 216, 'card', 2.9],
        ['shop', 180, 298, 'hot', 4.4],
      ];
      const way = [0, 2, 4, 6];
      const edges = [
        [0, 1],
        [0, 2],
        [0, 3],
        [2, 4],
        [2, 5],
        [4, 6],
      ];
      return J(
        edges.map(([a, b]) => {
          const [p, q] = [pts[a], pts[b]];
          const k = grow(s, q[4] - 0.4, q[4]);
          return (
            k > 0 &&
            shape(`M${p[1]} ${p[2]}L${mix(p[1], q[1], k)} ${mix(p[2], q[2], k)}`, 'none', {
              line: way.includes(b) && s > 5.6 ? '#d9578f' : '#8d76c4',
              w: way.includes(b) && s > 5.6 ? 4 : 2,
            })
          );
        }),
        pts.map(([t, x, y, c, a]) => s > a && node(x, y, t, { c, w: 84, h: 42, z: 16, o: show(s, a) })),
        fade(s, 5.8, 288, 222, 'Read it from', 15),
        fade(s, 5.8, 288, 243, 'right to left', 15),
      );
    },
  ],
  [
    'The one who asks around',
    11,
    `Her phone does not search the tree itself. It asks a ${term('dnsdeep-resolver', 'resolver')}, run by her internet company or a public one such as 1.1.1.1.`,
    (s) =>
      J(
        wire(RES, PHONE),
        wire([110, 120], [300, 60]),
        wire([110, 120], [300, 120]),
        wire([110, 120], [300, 180]),
        s > 2.4 &&
          range(3).map((i) => {
            const a = 2.6 + i * 1.3;
            const [x, y] = follow(
              s,
              [a, a + 0.6, a + 1.2],
              [
                [110, 120],
                [272, 60 + i * 60],
                [110, 120],
              ],
            );
            return s > a && s < a + 1.2 && dot(x, y, 8, '#8d76c4');
          }),
        askAnswer(s, 0.5, [92, 244], [92, 172], 'shop.example.com?', ''),
        s > 6.8 && s < 8.6 && node(...move(s, 7, 8.2, [76, 176], [76, 244]), IP, { c: 'mint', w: 118, h: 30, z: 14 }),
        node(RES[0], RES[1], 'Resolver', { c: 'mint', w: 100, h: 70, z: 17 }),
        [60, 120, 180].map((y, i) => node(304, y, ['Root', '.com', 'example'][i], { c: ['lav', 'sky', 'butter'][i], w: 84, h: 44, z: 15 })),
        bar(PHONE[0] - 27, PHONE[1] - 32, 54, 84, 'peach'),
        txt(PHONE[0], PHONE[1] + 14, 'Phone', 14),
        fade(s, 3, 244, 256, 'It does the walking', 17),
        fade(s, 8.2, 244, 292, 'The phone asked once', 17),
      ),
    'request',
  ],
  [
    'First stop: the root',
    8.5,
    `The ${term('dnsdeep-root', 'root servers')} do not know the address. They know only who keeps each ending, such as .com or .in.`,
    (s) =>
      J(
        chain(s > 4.6 ? 1 : 0),
        walk(s, 0.5, 60),
        fade(s, 1.8, 290, 107, 'ask .com', 15, ALERT),
        s > 4 &&
          during(
            s,
            4,
            99,
            J(
              bar(16, 222, 156, 92, 'card'),
              txt(94, 246, 'The root’s list', 15),
              txt(50, 272, '.com', 15),
              txt(118, 272, 'ask these', 15),
              txt(50, 298, '.in', 15),
              txt(118, 298, 'ask those', 15),
            ),
          ),
        fade(s, 5.6, 180, 336, 'It points, it does not answer', 17),
      ),
  ],
  [
    'Next, then the owner',
    11.5,
    `The .com servers point to example.com’s own ${term('dnsdeep-auth', 'authoritative server')}. That one holds the real record, and gives the address.`,
    (s) =>
      J(
        chain(s > 4.2 ? 2 : 1),
        walk(s, 0.5, 166),
        fade(s, 1.8, 290, 213, 'ask example.com', 15, ALERT),
        walk(s, 4.4, 272),
        fade(s, 5.7, 290, 319, IP, 15, ALERT),
        s > 7.7 && node(62, 232, IP, { c: 'butter', w: 104, h: 32, z: 14, o: show(s, 7.7) }),
        during(s, 8.4, 99, txt(180, 346, 'Three questions, one address', 17)),
      ),
  ],
  [
    'Remember it',
    11.5,
    `The resolver keeps the answer for a while. The ${term('ttl', 'TTL')} says how long. Ravi asks a minute later, and nobody else is disturbed.`,
    (s) => {
      const t = Math.max(0, 300 - Math.floor(clamp((s - 0.5) / 8.5) * 204));
      const q = s > 2.6;
      return J(
        wire([66, 216], [150, 150]),
        q && s < 3.8 && node(...move(s, 2.6, 3.7, [84, 206], [150, 150]), '?', { c: 'hot', w: 34, h: 28 }),
        s > 4.2 && s < 5.5 && dot(...move(s, 4.2, 5.4, [140, 158], [84, 202]), 10, '#5cc996'),
        bar(122, 46, 168, 170, 'mint'),
        txt(206, 74, 'Resolver', 17),
        node(206, 112, 'shop.example.com', { c: 'card', w: 148, h: 34, z: 14 }),
        node(206, 152, IP, { c: 'card', w: 148, h: 34, z: 15 }),
        bar(132, 184, 148, 16, 'card'),
        bar(132, 184, (148 * t) / 300, 16, 'hot'),
        ['Root', '.com', 'owner'].map((n, i) => node(324, 72 + i * 58, n, { c: ['lav', 'sky', 'butter'][i], w: 56, h: 40, z: 14, o: 0.4 })),
        txt(206, 242, `${t} seconds left`, 16),
        person(52, 196, 'Ravi', 'peach', 0.85),
        s > 5.6 && tag(s, 5.6, 206, 290, 'No walk needed', 17),
        fade(s, 7.4, 206, 334, 'At zero, it asks again', 16),
      );
    },
    'caching',
  ],
  [
    'What the record says',
    10.5,
    `A name can have several ${term('dnsdeep-record', 'records')}. An A record gives an IPv4 address. An AAAA record gives an IPv6 address.`,
    (s) => {
      const on = s < 5.6 ? 0 : 1;
      const a = on ? 5.8 : 1.6;
      const [x] = follow(
        s,
        [a, a + 1.4],
        [
          [92, 0],
          [256, 0],
        ],
      );
      return J(
        txt(180, 40, 'Records of shop.example.com', 17),
        s > 0.3 && record(82, 'shop', 'A', IP, { o: show(s, 0.3), c: on === 0 && s > 1.2 ? 'hot' : 'butter' }),
        s > 0.9 && record(130, 'shop', 'AAAA', '2001:db8::10', { o: show(s, 0.9), c: on ? 'hot' : 'butter' }),
        wire([92, 240], [262, 240], s > a),
        bar(36, 198, 54, 84, 'peach'),
        txt(63, 244, 'Phone', 14),
        node(304, 240, 'Server', { c: 'sky', w: 84, h: 84, z: 16 }),
        s > a && s < a + 1.4 && dot(x, 240, 9, '#d9578f'),
        s > a && txt(176, 220, on ? 'over IPv6' : 'over IPv4', 15),
        fade(s, 7.6, 180, 328, 'Same server, two kinds of address', 16),
      );
    },
    'ip',
  ],
  [
    '',
    11.5,
    `A ${term('dnsdeep-cname', 'CNAME')} says: this name is another name, look there. An MX record says which server takes the mail.`,
    (s) => {
      const k = follow(
        s,
        [1.6, 2.8],
        [
          [250, 84],
          [55, 103],
        ],
      );
      const m = move(s, 7.4, 8.8, [70, 288], [252, 288]);
      return J(
        s > 0.3 && record(64, 'www', 'CNAME', 'shop.example.com', { o: show(s, 0.3), c: 'lav', w: 70 }),
        s > 0.9 && record(126, 'shop', 'A', IP, { o: show(s, 0.9), w: 70 }),
        s > 1.6 && s < 2.9 && dot(...k, 7, '#d9578f'),
        s > 2.8 && shape('M20 104h324v44h-324z', 'none', { line: '#d9578f', w: 2.5, o: show(s, 2.8) }),
        fade(s, 3, 180, 28, 'One more lookup', 15),
        s > 5.4 && J(shape('M20 172H340', 'none', { line: 'line', w: 1.5 }), record(212, '@', 'MX', 'mail.example.com', { o: show(s, 5.4), c: 'mint', w: 70 })),
        s > 6.2 &&
          J(
            `<g opacity="${show(s, 6.2)}">`,
            shape('M66 288H268', 'none', { line: 'line', w: 2 }),
            person(44, 252, '', 'mint', 0.8),
            node(304, 288, 'Mail', { c: 'sky', w: 84, h: 60, z: 16, sub: 'server' }),
            '</g>',
          ),
        s > 7.4 &&
          s < 8.8 &&
          J(
            shape(`M${m[0] - 15} ${m[1] - 11}h30v22h-30z`, 'butter', { line: '#8d76c4', w: 2 }),
            shape(`M${m[0] - 15} ${m[1] - 11}l15 12 15 -12`, 'none', { line: '#8d76c4', w: 2 }),
          ),
        fade(s, 6.6, 180, 340, 'asha@example.com', 16),
      );
    },
  ],
  [
    'Why changes look slow',
    12,
    'The site moves to a new server. The record changes at once, but each resolver keeps its old copy until its own time runs out.',
    (s) => {
      const t0 = 1.6;
      const until = [3.2, 7.6, 5, 8.4, 4, 6.2];
      const fresh = until.filter((u) => s > u).length;
      return J(
        node(180, 44, s > t0 ? 'new server' : 'old server', { c: s > t0 ? 'hot' : 'sky', w: 190, h: 50, z: 18, sub: 'the real record' }),
        until.map((u, i) => {
          const x = 66 + (i % 3) * 114;
          const y = 140 + Math.floor(i / 3) * 92;
          const on = s > u;
          return J(
            node(x, y, '', { c: on ? 'hot' : 'sky', w: 98, h: 72 }),
            txt(x, y - 6, on ? 'new' : 'old', 18),
            bar(x - 36, y + 12, 72, 10, 'card'),
            bar(x - 36, y + 12, 72 * (on ? Math.max(0, 1 - (s - u) / 12) : clamp((u - s) / 8.4)), 10, on ? 'mint' : 'butter'),
          );
        }),
        txt(180, 302, `${fresh} of 6 resolvers have it`, 17),
        fade(s, 3.6, 180, 334, 'Nothing is sent out, old copies expire', 15),
      );
    },
  ],
  [
    'Move without trouble',
    12,
    `So plan it. A day before, lower the TTL to ${term('dnsdeep-low', '60 seconds')}. Then switch, and keep the old server running until traffic stops.`,
    (s) => {
      const k = clamp((s - 0.5) / 8);
      const x = (t: number) => 34 + 292 * t;
      const old = (t: number) => (t < 0.62 ? 1 : Math.max(0, 1 - (t - 0.62) / 0.09));
      const area = (y: number, f: (t: number) => number, c: string) =>
        shape(
          `M${x(0)} ${y}${range(81)
            .map((i) => `L${x((i / 80) * k)} ${y - 58 * f((i / 80) * k)}`)
            .join('')}V${y}Z`,
          c,
        );
      const note = (t: number, a: string, b: string, y: number) =>
        k > t &&
        during(
          s,
          0.5 + t * 8,
          99,
          J(
            t > 0.5 && shape(`M${x(t)} 96V318`, 'none', { line: '#8d76c4', w: 2, more: 'stroke-dasharray="4 6"' }),
            dot(x(t), 90, 7, '#d9578f'),
            txt(x(t), y, a, 14),
            txt(x(t), y + 19, b, 14),
          ),
        );
      return J(
        note(0.1, 'TTL', '1 day to 60 s', 46),
        note(0.62, 'Change', 'the record', 46),
        note(0.92, 'Turn off', 'the old one', 46),
        shape('M34 90H326', 'none', { line: 'line', w: 2 }),
        left(34, 134, 'Visits to the old server', 15),
        area(206, old, 'sky'),
        shape('M34 206H326', 'none', { line: 'line', w: 2 }),
        left(34, 246, 'Visits to the new server', 15),
        area(318, (t) => 1 - old(t), 'hot'),
        shape('M34 318H326', 'none', { line: 'line', w: 2 }),
        fade(s, 9, 180, 346, 'Most visitors move within a minute', 16),
      );
    },
    'deploys',
  ],
  [
    'Recap',
    10,
    'In an interview, walk the path out loud: cache, root, .com, owner. Then mention TTL before they ask about changes.',
    recap([
      ['Resolver', 'asks around for you'],
      ['Root, then .com', 'point to the next one'],
      ['Authoritative', 'has the real record'],
      ['TTL', 'how long to remember'],
      ['CNAME', 'this name is another name'],
      ['Changes', 'wait for old copies to end'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'DNS in depth',
    summary: 'From a name to an address, step by step',
    scenes: SCENES,
    more: [
      ['#ip', 'IP addresses'],
      ['#cdn', 'CDN'],
    ],
  },
  words: {
    'dnsdeep-resolver': [
      'Resolver',
      'Also called a recursive resolver. It does the whole search and remembers the answers. Your browser and your device keep short-lived copies too.',
    ],
    'dnsdeep-root': [
      'Root servers',
      'There are 13 root server names, a.root-servers.net to m.root-servers.net. Behind them stand many machines in many countries.',
    ],
    'dnsdeep-auth': [
      'Authoritative server',
      'The server that holds the official records for a name. The owner of the name chooses it, often at a company that offers DNS.',
    ],
    'dnsdeep-record': ['Record', 'One line of DNS data: a name, a type, a value and a TTL. TXT is another common type, used to prove who owns a name.'],
    'dnsdeep-cname': [
      'CNAME',
      'Short for canonical name. It points to a name, never to an address. A plain name such as example.com cannot have one, so many DNS companies offer a special record for that.',
    ],
    'dnsdeep-low': ['Low TTL', 'A short TTL makes changes quick, but brings more questions and slightly slower first visits. Raise it again after the move.'],
  },
  questions: [
    [
      'You changed a DNS record an hour ago, and some users still see the old site. Why?',
      [
        'Resolvers, devices and browsers keep the old answer until the TTL ends.',
        'If the old TTL was one day, some may keep it for a day.',
        'Nothing spreads out by itself. Each cache asks again when its copy expires.',
        'Keep the old server running, and next time lower the TTL first.',
        'Check the authoritative server directly with a tool such as dig, to be sure the change is there.',
      ],
    ],
    [
      'Does DNS use UDP or TCP?',
      [
        'Mostly UDP on port 53: one small question, one small answer.',
        'TCP when the answer is too big, or to copy a whole set of records.',
        'Newer forms lock the question: DNS over HTTPS and DNS over TLS.',
      ],
    ],
    [
      'How can DNS spread traffic over servers?',
      [
        'Return several addresses, in a changing order.',
        'Return a different address by place, to send people to a near data centre.',
        'Caching makes it rough: one resolver may serve thousands of people.',
        'It reacts slowly when a server dies, so use a load balancer as well.',
      ],
    ],
    [
      'What happens if your DNS provider goes down?',
      [
        'Your servers are fine, but new visitors cannot find them.',
        'People with a cached answer keep working until the TTL ends.',
        'Use a second DNS provider with the same records.',
      ],
    ],
  ],
};
