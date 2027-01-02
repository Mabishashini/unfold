import { term } from '../../content/terms';
import { clamp, recap, show, txt, type Point, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, J, left, node, range, wire } from '../../stories/kit';
import { cell, during, follow, shape } from '../../stories/shapes';
import type { Page } from '..';

/** A phone with its name below. */
const phone = (x: number, y: number, label = '', c = 'mint') =>
  J(bar(x - 22, y - 38, 44, 76, c), shape(`M${x - 6} ${y + 30}h12`, 'none', { line: '#8d76c4', w: 2.5 }), label && txt(x, y + 58, label, 14));
/** A home router: a flat box with two aerials. */
const router = (x: number, y: number, label = '', c = 'lav') =>
  J(
    shape(`M${x - 20} ${y - 14}V${y - 42}M${x + 20} ${y - 14}V${y - 42}`, 'none', { line: '#8d76c4', w: 3 }),
    node(x, y, '', { c, w: 76, h: 32 }),
    [-18, 0, 18].map((d) => dot(x + d, y, 3.5, '#a83a74')),
    label && txt(x, y + 38, label, 14),
  );
/** A packet with the two addresses written on it. */
const packet = (x: number, y: number, from: string, to: string, hot = '', w = 168) =>
  J(
    node(x, y, '', { c: 'card', w, h: 58 }),
    hot && bar(x - w / 2 + 5, y + (hot === 'from' ? -24 : 1), w - 10, 23, 'hot'),
    left(x - w / 2 + 12, y - 7, `from ${from}`, 14),
    left(x - w / 2 + 12, y + 18, `to ${to}`, 14),
  );

const SCENES: Scene[] = [
  [
    'Where should it go?',
    11,
    `Asha’s phone asks a website for a page. Each ${term('packet', 'packet')} carries two addresses: who it is for, and who sent it.`,
    (s) => {
      const hop: Point[] = [
        [50, 190],
        [122, 130],
        [194, 190],
        [310, 190],
      ];
      const there = follow(s, [0.8, 1.8, 2.8, 4], hop);
      const back = follow(s, [5.6, 6.6, 7.6, 8.6], [...hop].reverse());
      return J(
        wire(hop[0], hop[1]),
        wire(hop[1], hop[2]),
        wire(hop[2], hop[3]),
        wire(hop[1], [194, 70]),
        wire([194, 70], [310, 190]),
        phone(50, 190, 'Phone'),
        [hop[1], hop[2], [194, 70] as Point].map(([x, y]) =>
          J(
            dot(x, y, 20, '#d5c4fb'),
            shape(s < 5.2 ? `M${x - 9} ${y}h18M${x + 4} ${y - 5}l5 5 -5 5` : `M${x + 9} ${y}h-18M${x - 4} ${y - 5}l-5 5 5 5`, 'none', {
              line: '#8d76c4',
              w: 2,
            }),
          ),
        ),
        node(310, 190, '', { c: 'sky', w: 64, h: 84 }),
        txt(310, 250, 'Website', 14),
        s < 5 ? dot(...there, 10, '#d9578f') : dot(...back, 10, '#d9578f'),
        txt(160, 36, 'Routers pass it on', 15),
        s > 0.3 && s < 5.2 && packet(180, 308, '198.51.100.7', '203.0.113.10'),
        s >= 5.2 && packet(180, 308, '203.0.113.10', '198.51.100.7'),
      );
    },
    'request',
  ],
  [
    'Four numbers',
    10,
    `An ${term('ip-v4', 'IPv4')} address is 32 bits, each 0 or 1. We write it as four numbers, from 0 to 255, so people can read it.`,
    (s) => {
      const parts = [192, 168, 1, 23];
      return J(
        parts.map((n, i) => {
          const bits = n.toString(2).padStart(8, '0');
          const a = 0.5 + i * 1.5;
          return J(
            left(28, 79 + i * 62, `${i + 1}`, 15),
            [...bits].map((b, j) => s > a + j * 0.1 && cell(66 + j * 25, 74 + i * 62, b, { w: 22, h: 38, z: 15, c: b === '1' ? 'hot' : 'card' })),
            s > a + 0.9 &&
              J(
                shape(`M258 ${74 + i * 62}h18m-6 -5l6 5 -6 5`, 'none', { line: '#8d76c4', w: 2.5 }),
                node(314, 74 + i * 62, `${n}`, { c: 'butter', w: 64, h: 42, z: 20 }),
              ),
          );
        }),
        txt(154, 38, '8 bits', 15),
        during(s, 7, 99, txt(180, 326, '192.168.1.23', 25)),
      );
    },
    'binary-numbers',
  ],
  [
    'Which network, which device',
    10.5,
    `A router cannot know every device on Earth. So the first part names the network, the rest the device. A ${term('ip-subnet', 'subnet')} of /24 means: the first 24 bits are the network.`,
    (s) => {
      const k = Math.round(24 * grow(s, 0.6, 3));
      return J(
        range(32).map((i) => bar(18 + i * 9.6 + Math.floor(i / 8) * 5.5, 60, 8, 46, i < k ? 'lav' : s > 3.4 ? 'hot' : 'card')),
        txt(180, 40, `${k} bits`, 17),
        during(s, 3.4, 99, J(txt(116, 138, 'Network', 17), txt(300, 138, 'Device', 17, ALERT))),
        during(
          s,
          4.4,
          99,
          J(
            node(124, 182, '192.168.1', { c: 'lav', w: 176, h: 52, z: 23 }),
            txt(224, 192, '.', 26),
            node(286, 182, `${23 + Math.floor(clamp((s - 5) / 3) * 17)}`, { c: 'hot', w: 104, h: 52, z: 23 }),
          ),
        ),
        range(6).map((i) => during(s, 5.6 + i * 0.3, 99, phone(46 + i * 53.6, 270, '', i === 5 ? 'butter' : 'mint'))),
        fade(s, 7.8, 180, 336, 'Room for 254 devices', 17),
      );
    },
  ],
  [
    'Near or far?',
    12,
    'The phone compares. Same network part? Send it straight there. Different? Hand it to the router, which knows the way out.',
    (s) => {
      const first = s < 5.6;
      const near = follow(
        s,
        [2.4, 3.2, 4.2],
        [
          [60, 218],
          [180, 290],
          [262, 290],
        ],
      );
      const far = follow(
        s,
        [8, 9, 10],
        [
          [60, 218],
          [180, 178],
          [262, 178],
        ],
      );
      return J(
        left(24, 50, 'me', 15),
        node(140, 44, '192.168.1', { c: 'lav', w: 112, h: 36, z: 17 }),
        node(232, 44, '.23', { c: 'card', w: 56, h: 36, z: 17 }),
        left(24, 98, 'to', 15),
        first
          ? J(node(140, 92, '192.168.1', { c: s > 1.4 ? 'lav' : 'card', w: 112, h: 36, z: 17 }), node(232, 92, '.40', { c: 'card', w: 56, h: 36, z: 17 }))
          : J(node(140, 92, '203.0.113', { c: s > 7 ? 'alarm' : 'card', w: 112, h: 36, z: 17 }), node(232, 92, '.10', { c: 'card', w: 56, h: 36, z: 17 })),
        s > 1.4 && first && txt(304, 76, 'same', 17),
        s > 7 && txt(304, 76, 'different', 17, ALERT),
        wire([60, 218], [180, 178], s > 7.4),
        wire([180, 178], [300, 178], s > 7.4),
        wire([60, 218], [180, 290], s > 2 && first),
        wire([180, 290], [270, 290], s > 2 && first),
        phone(50, 218, 'Phone'),
        router(180, 178, 'Router'),
        dot(180, 290, 7, '#8d76c4'),
        node(310, 178, 'Internet', { c: 'sky', w: 80, h: 54 }),
        node(310, 290, 'Printer', { c: 'butter', w: 80, h: 54 }),
        s > 2.4 && s < 4.3 && dot(...near, 9, '#d9578f'),
        s > 8 && s < 10.1 && dot(...far, 9, '#d9578f'),
      );
    },
  ],
  [
    'Private addresses',
    8.5,
    `Addresses like 192.168.1.23 are ${term('ip-private', 'private')}. Millions of homes use the same ones. So routers on the internet refuse them.`,
    (s) => {
      const home = (x: number, name: string) =>
        J(
          shape(`M${x - 72} 236V160L${x} 104L${x + 72} 160V236Z`, 'card'),
          txt(x, 262, name, 16),
          [-32, 32].map((d, i) => J(bar(x + d - 14, 158, 28, 48, i ? 'peach' : 'mint'), txt(x + d, 226, `.1.2${3 + i}`, 15))),
        );
      const [u, v] = follow(
        s,
        [3, 4, 4.7],
        [
          [96, 130],
          [132, 66],
          [128, 80],
        ],
      );
      return J(
        bar(110, 22, 140, 52, 'sky'),
        txt(180, 54, 'Internet', 17),
        home(92, 'Asha’s home'),
        home(268, 'Ravi’s home'),
        s > 0.5 &&
          s < 2.8 &&
          J(
            shape('M43 210h34v24h-34z', 'none', { line: '#d9578f', w: 3, o: show(s, 0.5) }),
            shape('M219 210h34v24h-34z', 'none', { line: '#d9578f', w: 3, o: show(s, 0.5) }),
          ),
        s > 3 && dot(u, v, 9, s > 4 ? '#a83a74' : '#d9578f'),
        fade(s, 4.2, 66, 66, 'refused', 16, ALERT),
        fade(s, 1, 180, 304, 'Both have 192.168.1.23', 17),
        fade(s, 5.6, 180, 334, 'Which one would it mean?', 17),
      );
    },
  ],
  [
    'One address for the whole home',
    9.5,
    `So how does Asha reach a website? Her router puts its own public address on the packet, and remembers who asked. This is ${term('ip-nat', 'NAT')}.`,
    (s) => {
      const out = s > 4;
      const [x, y] = follow(
        s,
        [0.8, 2.2, 5.6, 7],
        [
          [100, 90],
          [180, 90],
          [180, 90],
          [260, 90],
        ],
      );
      return J(
        shape('M50 176H310', 'none', { line: 'line', w: 2 }),
        phone(50, 176, 'Phone'),
        router(180, 176, 'Router'),
        node(310, 176, 'Website', { c: 'sky', w: 80, h: 62 }),
        packet(x, y, out ? '198.51.100.7' : '192.168.1.23', '203.0.113.10', s > 2.4 ? 'from' : ''),
        during(s, 2.6, 5.6, txt(180, 42, out ? 'now: public' : 'private', 16, ALERT)),
        during(s, 4.6, 99, J(bar(30, 248, 300, 84, 'butter'), txt(180, 272, 'The router’s list', 15), txt(180, 304, '192.168.1.23 asked 203.0.113.10', 15.5))),
      );
    },
  ],
  [
    'Whose answer is it?',
    12.5,
    `Two phones, one public address. The router gives each conversation its own ${term('ip-port', 'port')} number, and uses it to sort the answers.`,
    (s) => {
      const first = s > 3.8;
      const a = follow(
        s,
        [3.8, 5, 5.3, 6.5],
        [
          [330, 84],
          [180, 116],
          [180, 116],
          [62, 76],
        ],
      );
      const b = follow(
        s,
        [7.2, 8.4, 8.7, 9.9],
        [
          [330, 84],
          [180, 116],
          [180, 116],
          [62, 196],
        ],
      );
      const rowOn = s > 5 && s < 6.9 ? 0 : s > 8.4 ? 1 : -1;
      return J(
        wire([52, 76], [180, 116]),
        wire([52, 196], [180, 116]),
        wire([180, 116], [330, 84]),
        phone(42, 76, '.1.23'),
        phone(42, 196, '.1.24', 'peach'),
        router(180, 116),
        txt(180, 58, '198.51.100.7', 14),
        txt(306, 64, 'from outside', 14),
        bar(112, 196, 236, 120, 'butter'),
        txt(230, 220, 'The router’s list', 15),
        [
          ['port 40001', '.1.23'],
          ['port 40002', '.1.24'],
        ].map(
          ([p, d], i) =>
            s > 0.6 + i * 1.4 &&
            `<g opacity="${show(s, 0.6 + i * 1.4)}">${bar(122, 232 + i * 39, 216, 33, rowOn === i ? 'hot' : 'card')}${txt(178, 254 + i * 39, p, 15)}${txt(292, 254 + i * 39, d, 16)}</g>`,
        ),
        first && s < 6.6 && node(a[0], a[1] - 4, '40001', { c: 'mint', w: 62, h: 28, z: 14 }),
        s > 7.2 && s < 10 && node(b[0], b[1] - 4, '40002', { c: 'peach', w: 62, h: 28, z: 14 }),
      );
    },
  ],
  [
    'Knocking from outside',
    10.5,
    'A stranger sends a packet first. No row in the list matches, so the router drops it. Useful, but you still want a real firewall.',
    (s) => {
      const c = s < 5 ? s : s - 4.4;
      const [x, y] = follow(
        c,
        [0.6, 2, 2.5],
        [
          [306, 74],
          [214, 104],
          [256, 158],
        ],
      );
      const port = s < 5 ? '50999' : '61234';
      return J(
        wire([60, 110], [180, 110]),
        wire([180, 110], [312, 66]),
        phone(50, 110, 'Phone'),
        router(180, 110, 'Router'),
        node(312, 50, 'Stranger', { c: 'peach', w: 72, h: 36, z: 14 }),
        node(x, y, port, { c: 'alarm', w: 62, h: 28, z: 14, o: 1 - clamp((c - 2.6) / 0.6) }),
        bar(62, 200, 236, 108, 'butter'),
        [
          ['port 40001', '.1.23'],
          ['port 40002', '.1.24'],
        ].map(([p, d], i) => J(bar(72, 212 + i * 46, 216, 38, 'card'), txt(132, 236 + i * 46, p, 15), txt(244, 236 + i * 46, d, 16))),
        c > 1.8 && c < 3.4 && shape(`M68 ${208 + (c > 2.6 ? 46 : 0)}h224v46h-224z`, 'none', { line: '#a83a74', w: 3 }),
        fade(s, 3.2, 180, 338, 'No match, so it is dropped', 17, ALERT),
      );
    },
    'vpn',
  ],
  [
    'Running out',
    11,
    `32 bits give about 4.3 billion addresses, fewer than the people on Earth. ${term('ip-v6', 'IPv6')} uses 128 bits, enough for every device to have its own.`,
    (s) => {
      const k = Math.floor(128 * grow(s, 3.2, 6.6));
      return J(
        left(28, 44, 'IPv4: 32 bits', 17),
        range(32).map((i) => i < s * 24 && bar(28 + i * 9.5, 56, 7.5, 24, 'lav')),
        s > 1.6 && left(28, 104, 'about 4,300,000,000', 16, `opacity:${show(s, 1.6)}`),
        s > 3 && left(28, 158, 'IPv6: 128 bits', 17),
        range(k).map((i) => bar(28 + (i % 32) * 9.5, 170 + Math.floor(i / 32) * 30, 7.5, 24, 'hot')),
        s > 6.8 && left(28, 314, '34 followed by 37 zeros', 17, `opacity:${show(s, 6.8)}`),
        s > 8.2 && left(28, 342, '2001:db8::17', 17, `opacity:${show(s, 8.2)}`),
      );
    },
  ],
  [
    'Recap',
    10,
    'In an interview, explain NAT with the router’s list: private address and port on one side, public on the other.',
    recap([
      ['IPv4', '32 bits, four numbers'],
      ['/24', '24 bits name the network'],
      ['Private', 'only works inside'],
      ['NAT', 'many share one public'],
      ['Port', 'which conversation'],
      ['IPv6', '128 bits, no sharing needed'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'IP addresses',
    summary: 'Addresses, subnets and NAT',
    scenes: SCENES,
    more: [
      ['#dnsdeep', 'DNS in depth'],
      ['#tcpudp', 'TCP and UDP'],
    ],
  },
  words: {
    'ip-v4': ['IPv4', 'Version 4 of the Internet Protocol, from 1981. It is still used almost everywhere.'],
    'ip-subnet': [
      'Subnet',
      'A group of addresses that share the same first bits. A /24 has 256 addresses. Two are normally reserved: the first names the network, and the last reaches everyone in it.',
    ],
    'ip-private': ['Private address', 'Three ranges are kept for use inside homes and companies: 10.x.x.x, 172.16.x.x to 172.31.x.x, and 192.168.x.x.'],
    'ip-nat': ['NAT', 'Network address translation. Mobile companies often do it again in their own network, so many customers share one public address.'],
    'ip-port': ['Port', 'A number from 0 to 65535 that says which program or conversation a packet belongs to. Websites with HTTPS normally listen on 443.'],
    'ip-v6': [
      'IPv6',
      'Written as groups of hexadecimal digits, where :: stands for a run of zeros. In April 2026, Google saw half of its users arrive over IPv6 for the first time.',
    ],
  },
  questions: [
    [
      'How many usable addresses does 10.0.0.0/26 have?',
      [
        '32 minus 26 leaves 6 bits for devices.',
        'Two to the power of 6 is 64 addresses.',
        'Two are normally reserved, so 62 are left. Cloud providers may reserve a few more.',
        'A bigger number after the slash means a smaller network.',
      ],
    ],
    [
      'Is NAT a security feature?',
      [
        'Not by design. It was made so that many devices can share an address.',
        'It does drop packets that match no row, which blocks strangers as a side effect.',
        'It does nothing about harm that a device inside starts itself.',
        'Use a firewall with clear rules, also for IPv6, where NAT is usually not used.',
      ],
    ],
    [
      'How do two phones behind different routers call each other directly?',
      [
        'Each asks a public server which address and port it seems to come from. This helper protocol is called STUN.',
        'They swap those details, and both send at about the same time, so each router makes a row.',
        'If that fails, a relay server passes the data between them. This is called TURN.',
        'WebRTC, used for video calls in browsers, does all of this.',
      ],
    ],
    [
      'Why has IPv6 not replaced IPv4 yet?',
      [
        'The two cannot talk to each other directly, so networks must run both for a long time.',
        'NAT made the shortage less painful.',
        'Old equipment, software and skills take time and money to change.',
        'Most systems support both, and browsers try both and use the one that connects first, usually with a small head start for IPv6.',
      ],
    ],
  ],
};
