import { term } from '../../content/terms';
import { mix, recap, show, txt, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, J, node, range, wire } from '../../stories/kit';
import { during, follow, move, person, shape } from '../../stories/shapes';
import type { Page } from '..';

const lock = (x: number, y: number, z = 1) =>
  `<g transform="translate(${x} ${y}) scale(${z})">${bar(-12, -2, 24, 19, 'hot')}${shape('M-7 -2v-6a7 7 0 0 1 14 0v6', 'none', { line: '#a83a74', w: 3 })}</g>`;
const wifi = (x: number, y: number) =>
  J(
    [10, 20, 30].map((r) => shape(`M${x - r * 0.8} ${y - r * 0.6}A${r} ${r} 0 0 1 ${x + r * 0.8} ${y - r * 0.6}`, 'none', { line: '#8d76c4', w: 3.5 })),
    dot(x, y, 4, '#8d76c4'),
  );
/** A packet: an address line that anyone on the way can read, and locked contents. */
const packet = (x: number, y: number, to: string, { w = 112, c = 'card' } = {}) =>
  J(node(x, y, '', { c, w, h: 64 }), txt(x, y - 9, to, 14), bar(x - w / 2 + 8, y + 2, w - 16, 23, 'lav'), lock(x, y + 9, 0.72));
/** A thick pipe between two points at the same height. */
const tunnel = (x1: number, x2: number, y: number, h = 84) =>
  J(
    shape(`M${x1} ${y - h / 2}H${x2}V${y + h / 2}H${x1}Z`, '#e6dafd'),
    shape(`M${x1} ${y - h / 2}H${x2}M${x1} ${y + h / 2}H${x2}`, 'none', { line: '#8d76c4', w: 3 }),
  );

const SCENES: Scene[] = [
  [
    'Strange Wi-Fi',
    8.5,
    `Asha uses Wi-Fi at a café. ${term('vpn-https', 'HTTPS')} locks what she reads and types. But the Wi-Fi owner can still see which sites she visits.`,
    (s) => {
      const [x] = follow(
        s,
        [0.5, 2, 5, 6.6],
        [
          [70, 0],
          [180, 0],
          [180, 0],
          [290, 0],
        ],
      );
      return J(
        wire([60, 130], [310, 130]),
        person(44, 96, 'Asha', 'mint', 0.9),
        wifi(180, 74),
        txt(180, 28, 'Café Wi-Fi', 16),
        node(316, 130, 'Bank', { c: 'sky', w: 68, h: 74, z: 17 }),
        x < 276 && packet(x, 130, 'to: bank', { w: 96 }),
        during(s, 2.4, 99, J(bar(50, 212, 260, 118, 'card'), txt(180, 238, 'The Wi-Fi owner sees', 16))),
        during(s, 3, 99, node(180, 266, 'bank, 9:41 pm', { c: 'butter', w: 220, h: 32, z: 16 })),
        during(s, 4, 99, J(node(180, 306, '', { c: 'lav', w: 220, h: 32 }), lock(180, 302, 0.9))),
      );
    },
    'https',
  ],
  [
    'A packet inside a packet',
    10.5,
    `A ${term('vpn-vpn', 'VPN')} app locks each whole packet, address too, and puts it inside a new one. The new one goes to the VPN server.`,
    (at) => {
      const s = at + 1.5;
      const k = grow(s, 2.2, 3.4);
      const open = s > 7.6;
      const [x] = follow(
        s,
        [4.4, 6.6, 7.6, 9],
        [
          [92, 0],
          [268, 0],
          [268, 0],
          [268, 0],
        ],
      );
      const y = mix(150, 282, grow(s, 8.2, 9.2));
      return J(
        txt(92, 42, 'Phone', 16),
        txt(268, 42, 'VPN server', 16),
        bar(12, 56, 160, 184, 'mint'),
        bar(188, 56, 160, 184, 'sky'),
        s > 2.2 && !open && J(node(x, 150, '', { c: 'hot', w: 112 + 24 * k, h: 64 + 62 * k, o: k }), k > 0.9 && txt(x, 112, 'to: VPN', 15)),
        s < 3.4 || open ? packet(open ? 268 : 92, open ? y : 150 + 16 * k, 'to: bank', { w: 96 }) : J(bar(x - 52, 126, 104, 72, 'lav'), lock(x, 158, 1.3)),
        open && s < 8.6 && shape('M200 87h136v126h-136z', 'none', { line: '#d9578f', w: 2.5, more: 'stroke-dasharray="7 7"', o: 1 - grow(s, 7.8, 8.6) }),
        fade(s, 3.5, 92, 274, 'Locked inside', 16),
        fade(s, 9.2, 262, 338, 'Unpacked, then sent on', 16),
      );
    },
    'public-key',
  ],
  [
    'What each one sees now',
    11.5,
    `This is the tunnel. The Wi-Fi owner sees only the VPN. The website sees the VPN’s ${term('vpn-ip', 'address')}, not Asha’s.`,
    (s) => {
      const one = (a: number) => {
        const x = mix(66, 300, grow(s, a, a + 2.6));
        return s > a && s < a + 2.6 && dot(x, 130, 9, x < 216 ? '#8d76c4' : '#d9578f');
      };
      return J(
        tunnel(70, 198, 130, 52),
        wire([236, 130], [300, 130]),
        range(5).map((i) => one(0.5 + i * 1.5)),
        person(38, 96, 'Asha', 'mint', 0.85),
        wifi(134, 80),
        txt(134, 42, 'Wi-Fi', 15),
        node(222, 130, 'VPN', { c: 'hot', w: 58, h: 84, z: 17 }),
        node(322, 130, 'Bank', { c: 'sky', w: 60, h: 66, z: 16 }),
        during(s, 2, 99, J(bar(16, 222, 156, 84, 'card'), txt(94, 248, 'Wi-Fi sees', 15), node(94, 278, 'to: VPN', { c: 'butter', w: 132, h: 34, z: 15 }))),
        during(
          s,
          4.4,
          99,
          J(bar(188, 222, 156, 84, 'card'), txt(266, 248, 'Bank sees', 15), node(266, 278, 'from: VPN', { c: 'butter', w: 132, h: 34, z: 15 })),
        ),
        fade(s, 6.4, 180, 340, 'Neither sees both ends', 17),
      );
    },
    'proxies',
  ],
  [
    'What it does not hide',
    12,
    'The VPN company now sees what the Wi-Fi owner saw. And if you log in, or carry cookies, the website still knows it is you.',
    (s) =>
      J(
        tunnel(66, 142, 120, 46),
        wire([218, 120], [300, 120]),
        range(5).map((i) => {
          const a = 0.4 + i * 1.7;
          const x = mix(60, 300, grow(s, a, a + 2.4));
          return s > a && s < a + 2.4 && dot(x, 120, 8, x < 180 ? '#8d76c4' : '#d9578f');
        }),
        person(38, 88, '', 'mint', 0.85),
        node(180, 120, 'VPN', { c: 'hot', w: 78, h: 78, z: 17 }),
        node(316, 120, 'Shop', { c: 'sky', w: 68, h: 78, z: 17 }),
        during(s, 1.6, 99, J(shape('M150 64Q180 38 210 64Q180 90 150 64Z', 'card', { line: '#8d76c4', w: 2.5 }), dot(180, 64, 8, '#a83a74'))),
        during(
          s,
          2.4,
          99,
          J(
            bar(108, 176, 124, 126, 'card'),
            txt(170, 200, 'Can see', 15),
            ['bank', 'shop', 'news'].map(
              (t, i) => s > 2.8 + i * 0.7 && node(170, 222 + i * 30, t, { c: 'butter', w: 100, h: 26, z: 14, o: show(s, 2.8 + i * 0.7) }),
            ),
          ),
        ),
        during(s, 5.4, 99, J(bar(244, 176, 106, 126, 'card'), txt(297, 200, 'Login', 15), person(297, 212, '', 'mint', 0.66), txt(297, 288, 'Asha', 16))),
        fade(s, 7.6, 180, 338, 'You move your trust, not remove it', 17),
      ),
  ],
  [
    'A way into work',
    10,
    `Companies use VPNs for another reason. Ravi is at home, but the tunnel puts him inside the office network, near servers the internet cannot reach.`,
    (s) => {
      const turned = follow(
        s,
        [0.5, 1.5, 2.1],
        [
          [74, 76],
          [150, 76],
          [112, 100],
        ],
      );
      const inside = follow(
        s,
        [4.2, 5.6, 6.8],
        [
          [70, 226],
          [190, 226],
          [266, 174],
        ],
      );
      return J(
        bar(168, 30, 176, 276, 'card'),
        txt(256, 54, 'Office network', 16),
        shape('M168 40V296', 'none', { line: '#8d76c4', w: 7 }),
        s > 3 &&
          J(
            shape('M62 204H196V248H62Z', '#e6dafd', { o: show(s, 3) }),
            shape(`M62 204H${mix(62, 196, grow(s, 3, 4))}M62 248H${mix(62, 196, grow(s, 3, 4))}`, 'none', { line: '#8d76c4', w: 3 }),
          ),
        person(38, 46, '', 'alarm', 0.8),
        txt(80, 130, 'Stranger: no entry', 15, ALERT),
        s > 0.5 && s < 2.4 && dot(...turned, 9, '#a83a74'),
        person(38, 196, 'Ravi', 'peach', 0.8),
        wire([198, 226], [266, 172], s > 5),
        wire([226, 236], [251, 250], s > 5),
        s > 4.2 && s < 6.8 && dot(...inside, 9, '#d9578f'),
        node(198, 226, 'VPN', { c: 'hot', w: 58, h: 50 }),
        node(292, 138, 'Payroll', { c: 'butter', w: 88, h: 66, sub: '10.0.0.8' }),
        node(296, 262, 'Files', { c: 'butter', w: 86, h: 56, sub: '10.0.0.9' }),
        fade(s, 7.2, 180, 338, 'As if his laptop were on that network', 16),
      );
    },
    'ip',
  ],
  [
    'Guarded doors',
    12,
    `A ${term('vpn-firewall', 'firewall')} decides which traffic may enter. Rules name the ${term('vpn-port', 'port')} and who may use it. Anything not allowed is dropped.`,
    (s) => {
      const ports = [
        ['443', 'web', 'open to all', 'mint'],
        ['22', 'admin', 'VPN only', 'butter'],
        ['5432', 'database', 'closed', 'alarm'],
      ];
      const shots = range(9);
      return J(
        shots.map((i) => {
          const p = i % 3;
          const a = 0.4 + i * 1;
          const y = 92 + p * 88;
          // Port 22 lets in the second visitor, who comes from the VPN.
          const ok = p === 0 || (p === 1 && i === 4);
          const [x, v] = ok
            ? move(s, a, a + 1.5, [20, y], [276, y])
            : follow(
                s,
                [a, a + 0.9, a + 1.5],
                [
                  [20, y],
                  [122, y],
                  [84, y + 26],
                ],
              );
          return s > a && s < a + 1.5 && dot(x, v, 9, i === 4 ? '#8d76c4' : ok ? '#5cc996' : '#a83a74', !ok && s > a + 1 ? 1 - (s - a - 1) * 1.6 : 1);
        }),
        bar(136, 26, 76, 288, 'hot'),
        txt(174, 52, 'Firewall', 15),
        ports.map(([n, , , c], i) => node(174, 92 + i * 88, n, { c, w: 64, h: 42, z: 17 })),
        ports.map(([, name], i) => node(310, 92 + i * 88, name, { c: 'sky', w: 80, h: 48, z: 15 })),
        ports.map(([, , rule], i) => txt(64, 128 + i * 88, rule, 15, i === 2 ? ALERT : '')),
        txt(310, 52, 'One server', 15),
        during(s, 4.4, 7.4, txt(64, 158, 'from the VPN', 15)),
        fade(s, 6, 180, 342, 'Closed unless a rule opens it', 17),
      );
    },
  ],
  [
    'Recap',
    9.5,
    'In real life: on strange Wi-Fi, a VPN hides where you go. It does not make you anonymous, and it does not stop viruses.',
    recap([
      ['Tunnel', 'a locked packet in another'],
      ['Wi-Fi sees', 'only the VPN'],
      ['Website sees', 'the VPN’s address'],
      ['VPN company sees', 'where you go'],
      ['Work VPN', 'a way into a private network'],
      ['Firewall', 'closed unless allowed'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'VPNs and firewalls',
    summary: 'Private tunnels and guarded ports',
    scenes: SCENES,
    more: [
      ['#https', 'HTTPS'],
      ['#proxies', 'Proxies'],
    ],
  },
  words: {
    'vpn-https': [
      'HTTPS',
      'The locked version of the web. It hides the page and what you type, but not which server you connect to, and usually not its name.',
      'https',
    ],
    'vpn-vpn': ['VPN', 'Virtual private network. Common kinds are WireGuard, OpenVPN and IPsec.'],
    'vpn-ip': ['IP address', 'The number that says where to send data. It also gives a rough idea of where you are.', 'ip'],
    'vpn-firewall': [
      'Firewall',
      'It can be a program on one machine, a box at the edge of a network, or a setting in the cloud, often called a security group.',
    ],
    'vpn-port': ['Port', 'A number that says which program on a machine the traffic is for. 443 is HTTPS, 22 is SSH (remote login), 5432 is PostgreSQL.', 'ip'],
  },
  questions: [
    [
      'Does a VPN make you anonymous?',
      [
        'No. It hides your address from websites, and your sites from the local network.',
        'The VPN company can see which sites you connect to.',
        'Logins, cookies and the details of your browser can still identify you.',
        'So choose who you trust more: the local network, or the VPN company.',
      ],
    ],
    [
      'You cannot connect to your database server from your laptop. How do you find out why?',
      [
        'Check that the program is running and listening on the right address, not only on localhost.',
        'A timeout often means a firewall silently dropped the packets.',
        '“Connection refused” often means you reached the machine, but nothing listens on that port.',
        'Check the rules on the server and in the cloud. Maybe only the VPN is allowed.',
        'Do not fix it by opening the database to the whole internet.',
      ],
    ],
    [
      'Why do some companies move away from the office VPN?',
      [
        'Once inside, a stolen laptop may reach many systems.',
        'The newer idea is called zero trust: check the person and the device for every app, every time.',
        'Each person reaches only what they need.',
        'Many companies use both while they change.',
      ],
    ],
  ],
};
