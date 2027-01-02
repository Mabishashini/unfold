import { term } from '../../content/terms';
import { clamp, recap, show, txt, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, J, node, range, wire } from '../../stories/kit';
import { ball, during, follow, move, person, shape } from '../../stories/shapes';
import type { Page } from '..';

/** A server with its lights. */
const server = (x: number, y: number, label: string, c = 'sky', w = 84) =>
  J(
    node(x, y, '', { c, w, h: 62 }),
    shape(`M${x - w / 2 + 14} ${y - 17}h20`, 'none', { line: '#8d76c4', w: 2 }),
    dot(x + w / 2 - 16, y - 17, 3.5, '#d9578f'),
    txt(x, y + 14, label, 15),
  );
/** The thing in the middle: a tall gate. */
const proxy = (x: number, c = 'hot', label = 'Proxy') =>
  J(
    bar(x - 34, 66, 68, 212, c),
    shape(`M${x - 14} 104h28m-7 -6l7 6 -7 6M${x + 14} 240h-28m7 -6l-7 6 7 6`, 'none', { line: '#a83a74', w: 2.5 }),
    txt(x, 178, label, 17),
  );
const FACES = ['mint', 'peach', 'lav'];
const Y = [72, 166, 260];
const team = () => Y.map((y, i) => person(44, y - 30, '', FACES[i], 0.78));
/** A finished page: a sheet with lines of text. */
const sheet = (x: number, y: number) =>
  J(bar(x - 12, y - 16, 24, 32, 'butter'), shape(`M${x - 6} ${y - 7}h12M${x - 6} ${y}h12M${x - 6} ${y + 7}h7`, 'none', { line: '#8d76c4', w: 2 }));
const label = (x: number, y: number, t: string, c = 'card', w = 92) => node(x, y, t, { c, w, h: 30, z: 14 });

const SCENES: Scene[] = [
  [
    'Fifty computers, one virus',
    8,
    'An office has 50 computers. One of them opens a bad website, and the virus spreads. Must we put the same rules on all 50, one by one?',
    (s) =>
      J(
        node(180, 42, 'bad website', { c: s > 1 ? 'alarm' : 'peach', w: 140, h: 42, z: 17 }),
        s > 0.8 && wire([180, 64], [180, 122], true),
        range(50).map((i) => {
          const x = 54 + (i % 10) * 28;
          const y = 136 + Math.floor(i / 10) * 32;
          const far = Math.hypot((i % 10) - 4.5, Math.floor(i / 10));
          return bar(x - 11, y - 11, 22, 22, s > 1.6 + far * 0.55 ? 'alarm' : 'sky');
        }),
        fade(s, 5.2, 180, 322, '50 computers, 50 times the work', 18, ALERT),
      ),
  ],
  [
    'Someone in the middle',
    11,
    `So send all traffic through one server in the middle, a ${term('proxies-proxy', 'proxy')}. It takes your request, asks the website itself, and passes the answer back.`,
    (s) => {
      const a = move(s, 0.5, 2, [84, 128], [129, 128]);
      const b = move(s, 2.6, 4, [231, 128], [255, 128]);
      const c = move(s, 4.8, 6.2, [258, 218], [228, 218]);
      const d = move(s, 6.8, 8.2, [132, 218], [84, 218]);
      return J(
        wire([66, 128], [300, 128]),
        wire([66, 218], [300, 218]),
        s > 0.5 && s < 2.1 && ball(...a, '?', { c: 'mint', r: 16 }),
        s > 2.6 && s < 4.1 && ball(...b, '?', { c: 'hot', r: 16 }),
        s > 4.8 && s < 6.3 && sheet(...c),
        s > 6.8 && s < 8.3 && sheet(...d),
        person(40, 112, 'Asha', 'mint', 0.95),
        proxy(180),
        node(312, 172, 'Website', { c: 'sky', w: 80, h: 128 }),
        fade(s, 4.2, 286, 88, 'sees only the proxy', 14),
        fade(s, 8.2, 180, 322, 'Two requests, not one', 17),
      );
    },
  ],
  [
    'In front of the users',
    11.5,
    `A ${term('proxies-forward', 'forward proxy')} works for the users. In an office, traffic goes out through it. By address alone, a website cannot tell Asha from Ravi.`,
    (s) =>
      J(
        bar(10, 30, 226, 274, 'card'),
        txt(66, 328, 'Office', 16),
        Y.map((y) => wire([72, y], [180, 172])),
        wire([180, 172], [312, 172]),
        range(7).map((i) => {
          const at = 0.5 + i * 1.1;
          const [x, y] = follow(
            s,
            [at, at + 1.1, at + 1.3, at + 2.3],
            [
              [72, Y[i % 3]],
              [170, 172],
              [190, 172],
              [278, 172],
            ],
          );
          return s > at && s < at + 2.3 && dot(x, y, 8, x < 190 ? ['#7fd3aa', '#f0a878', '#a58be6'][i % 3] : '#d9578f');
        }),
        team(),
        proxy(196),
        server(308, 172, 'Website', 'sky', 84),
        fade(s, 3.4, 300, 92, 'One visitor?', 15),
        fade(s, 5.4, 224, 328, 'The proxy hides the users', 16),
      ),
  ],
  [
    'Why companies use one',
    8.5,
    'One way out means one place for rules. It can block a dangerous site, and keep a record of who visited which site.',
    (s) => {
      const list = [
        ['docs.example', true],
        ['bad.example', false],
        ['mail.example', true],
      ] as const;
      return J(
        Y.map((y) => wire([72, y], [162, y])),
        list.map(([, good], i) => {
          const a = 0.5 + i * 1.5;
          const [x, y] = good
            ? follow(
                s,
                [a, a + 1, a + 1.2, a + 2],
                [
                  [90, Y[i]],
                  [180, Y[i]],
                  [180, Y[i]],
                  [330, Y[i]],
                ],
              )
            : follow(
                s,
                [a, a + 1, a + 1.6],
                [
                  [90, Y[i]],
                  [150, Y[i]],
                  [104, Y[i] + 34],
                ],
              );
          return s > a && (good ? x < 322 : true) && dot(x, y, 9, good ? '#5cc996' : '#a83a74', good ? 1 : clamp((a + 2.6 - s) / 0.6));
        }),
        team(),
        proxy(196),
        list.map(([name, good], i) =>
          during(
            s,
            1.6 + i * 1.5,
            99,
            J(
              label(294, Y[i], name, good ? 'mint' : 'alarm', 112),
              !good && shape(`M232 ${Y[i] - 16}v32`, 'none', { line: '#a83a74', w: 5 }),
              txt(294, Y[i] + 34, good ? 'allowed' : 'blocked', 14, good ? '' : ALERT),
            ),
          ),
        ),
        bar(16, 308, 328, 42, 'card'),
        txt(58, 334, 'Record', 15),
        ['docs', 'bad', 'mail'].map((t, i) => s > 2.4 + i * 1.5 && node(138 + i * 82, 329, t, { c: FACES[i], w: 74, h: 28, z: 14, o: show(s, 2.4 + i * 1.5) })),
      );
    },
    'vpn',
  ],
  [
    'In front of the servers',
    11.5,
    `A ${term('proxies-reverse', 'reverse proxy')} works for the website. Visitors see one address. They do not see how many servers stand behind it.`,
    (s) =>
      J(
        bar(128, 30, 222, 274, 'card'),
        txt(240, 328, 'The website’s side', 16),
        Y.map((y) => wire([72, y], [166, 172])),
        Y.map((y) => wire([166, 172], [272, y])),
        range(7).map((i) => {
          const at = 0.5 + i * 1.1;
          const [x, y] = follow(
            s,
            [at, at + 1.1, at + 1.3, at + 2.3],
            [
              [72, Y[(i * 2) % 3]],
              [160, 172],
              [176, 172],
              [262, Y[i % 3]],
            ],
          );
          return s > at && s < at + 2.3 && dot(x, y, 8, '#d9578f');
        }),
        team(),
        proxy(166),
        Y.map((y, i) => server(300, y, `App ${i + 1}`, 'sky', 78)),
        fade(s, 3, 64, 328, 'One address', 15),
      ),
    'lb',
  ],
  [
    'What it does for them',
    12,
    `While it is there, it does shared jobs: it handles ${term('proxies-tls', 'HTTPS')}, answers from a cache, and spreads the load. Nginx is a well-known one.`,
    (s) => {
      const lane = (i: number) => 0.5 + i * 3.2;
      const lock = (x: number, y: number) =>
        J(bar(x - 11, y - 4, 22, 18, 'hot'), shape(`M${x - 6} ${y - 4}v-5a6 6 0 0 1 12 0v5`, 'none', { line: '#a83a74', w: 2.5 }));
      const a = follow(
        s,
        [lane(0), lane(0) + 1, lane(0) + 1.3, lane(0) + 2.3],
        [
          [20, 76],
          [120, 76],
          [180, 76],
          [270, 76],
        ],
      );
      const b = follow(
        s,
        [lane(1), lane(1) + 1, lane(1) + 1.4, lane(1) + 2.4],
        [
          [20, 172],
          [120, 172],
          [120, 172],
          [20, 172],
        ],
      );
      return J(
        [76, 172].map((y) => wire([16, y], [120, y])),
        wire([16, 268], [120, 268]),
        wire([230, 76], [290, 76]),
        [238, 298].map((y) => wire([230, 268], [290, y])),
        s > lane(0) && s < lane(0) + 2.3 && (a[0] < 130 ? lock(a[0], a[1]) : dot(a[0], a[1], 8, '#d9578f')),
        s > lane(1) && s < lane(1) + 2.4 && dot(b[0], b[1], 8, s > lane(1) + 1.2 ? '#5cc996' : '#d9578f'),
        range(5).map((i) => {
          const at = lane(2) + i * 0.5;
          const [x, y] = follow(
            s,
            [at, at + 0.8, at + 0.9, at + 1.6],
            [
              [20, 268],
              [120, 268],
              [230, 268],
              [290, i % 2 ? 298 : 238],
            ],
          );
          return s > at && s < at + 1.6 && dot(x, y, 7, '#d9578f');
        }),
        bar(112, 24, 132, 296, 'card'),
        ['Opens the lock', 'Cached answer', 'Shares the work'].map((t, i) =>
          node(178, 76 + i * 96, t, { c: s > lane(i) ? ['hot', 'mint', 'butter'][i] : 'lav', w: 120, h: 58, z: 14 }),
        ),
        server(312, 76, 'App', 'sky', 64),
        during(s, lane(1) + 1.4, 99, txt(304, 164, 'App not', 15) + txt(304, 184, 'needed', 15)),
        [238, 298].map((y) => node(312, y, 'App', { c: 'sky', w: 64, h: 46 })),
        fade(s, lane(0), 178, 344, 'The reverse proxy', 15),
      );
    },
    'gateway',
  ],
  [
    'Who is really asking?',
    11.5,
    `Behind a proxy, every visitor seems to have the proxy’s address. So it adds a header, ${term('proxies-xff', 'X-Forwarded-For')}, with the real one.`,
    (s) => {
      const note = s > 5;
      const [x] = follow(
        s,
        [0.5, 1.8, 2.4, 3.6],
        [
          [80, 0],
          [180, 0],
          [180, 0],
          [276, 0],
        ],
      );
      const [u] = follow(
        s,
        [5.2, 6.4, 7, 8.2],
        [
          [80, 0],
          [180, 0],
          [180, 0],
          [276, 0],
        ],
      );
      return J(
        shape('M60 92H300', 'none', { line: 'line', w: 2 }),
        person(44, 58, '', 'mint', 0.85),
        txt(50, 150, '198.51.100.7', 14),
        txt(180, 150, '10.0.0.5', 14),
        server(312, 92, 'App', 'sky', 76),
        !note && s > 0.5 && s < 3.7 && dot(x, 92, 9, '#a83a74'),
        note && s < 8.3 && J(dot(u, 92, 9, '#a83a74'), u > 200 && shape(`M${u - 8} 62h18v18h-18z`, 'butter', { line: '#a83a74', w: 1.5 })),
        node(180, 92, 'Proxy', { c: 'hot', w: 92, h: 70, z: 17 }),
        bar(36, 180, 288, 118, 'card'),
        txt(180, 204, 'What the app sees', 15),
        during(s, 3.6, 99, node(180, 232, 'from 10.0.0.5', { c: 'peach', w: 260, h: 34, z: 16 })),
        during(s, 8.2, 99, node(180, 272, 'X-Forwarded-For: 198.51.100.7', { c: 'butter', w: 260, h: 34, z: 15 })),
        during(s, 3.8, 5.2, txt(180, 332, 'The same for everyone', 17, ALERT)),
        fade(s, 8.6, 180, 332, 'Now it knows', 17),
      );
    },
    'rate',
  ],
  [
    'Recap',
    9.5,
    'Mixed up? Ask who the proxy works for. For the users, it is forward. For the servers, it is reverse.',
    recap([
      ['Proxy', 'asks on your behalf'],
      ['Forward', 'hides the users'],
      ['Reverse', 'hides the servers'],
      ['Forward is for', 'rules, records, privacy'],
      ['Reverse is for', 'HTTPS, cache, sharing load'],
      ['Real address', 'in a header, can be faked'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Proxies',
    summary: 'Forward and reverse, and who each one hides',
    scenes: SCENES,
    more: [
      ['#gateway', 'API gateway'],
      ['#cdn', 'CDN'],
    ],
  },
  words: {
    'proxies-proxy': ['Proxy', 'The word means someone who acts for another. Here, a server that sends requests on behalf of someone else.'],
    'proxies-forward': [
      'Forward proxy',
      'Chosen on the user’s side, by a person or a company. With HTTPS it normally sees the name of the site, not the page, unless the company also installs its own certificate on the computers.',
    ],
    'proxies-reverse': ['Reverse proxy', 'Chosen by the owner of the website. Load balancers, API gateways and CDNs are kinds of reverse proxy.', 'gateway'],
    'proxies-tls': [
      'TLS termination',
      'The proxy decrypts HTTPS, so app servers do not have to. Many teams encrypt again between the proxy and the app.',
      'https',
    ],
    'proxies-xff': [
      'X-Forwarded-For',
      'A header that lists the addresses a request came through. Anyone can write one, so trust only the part added by your own proxies.',
    ],
  },
  questions: [
    [
      'What is the difference between a forward and a reverse proxy?',
      [
        'A forward proxy acts for the users, and hides them from websites.',
        'A reverse proxy acts for the servers, and hides them from users.',
        'Forward: blocking, records, privacy. Reverse: HTTPS, caching, load balancing, protection.',
        'The software can be the same. What matters is whose side it is on.',
      ],
    ],
    [
      'After you add a reverse proxy, your rate limiter blocks everybody. Why?',
      [
        'The app now sees one address for all visitors: the proxy’s.',
        'So everyone shares one limit and it runs out quickly.',
        'Read the real address from X-Forwarded-For.',
        'Trust only what your own proxy added, or an attacker can write any address there.',
      ],
    ],
    [
      'Is the reverse proxy a single point of failure?',
      [
        'Yes, if there is only one.',
        'Run at least two, with health checks.',
        'Use a shared address that moves to the healthy one, or DNS with several addresses.',
        'Cloud load balancers do this for you.',
      ],
    ],
  ],
};
