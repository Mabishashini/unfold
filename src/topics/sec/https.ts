import { term } from '../../content/terms';
import { clamp, recap, tag, txt, type Point, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, J, left, node, range, trip, wire } from '../../stories/kit';
import { ball, during, follow, shape } from '../../stories/shapes';
import type { Page } from '..';

const GREEN = '#3fa27f';
const PINK = '#d9578f';
const GOLD = '#d99a2b';
const mono = (x: number, y: number, t: string, z = 14, at = 'start') =>
  `<text x="${x}" y="${y}" text-anchor="${at}" xml:space="preserve" style="font:500 ${z}px 'Geist Mono',monospace">${t}</text>`;
const tick = (x: number, y: number) => shape(`M${x - 9} ${y}l7 7l12 -14`, 'none', { line: GREEN, w: 5 });
const cross = (x: number, y: number) => shape(`M${x - 8} ${y - 8}l16 16M${x + 8} ${y - 8}l-16 16`, 'none', { line: PINK, w: 5 });
const key = (x: number, y: number, color = PINK, z = 1) =>
  `<g transform="translate(${x} ${y}) scale(${z})">${shape('M-30 0a10 10 0 1 0 20 0a10 10 0 1 0 -20 0M-10 0H30M20 0V10M29 0V9', 'none', { line: color, w: 6 })}</g>`;
const lock = (x: number, y: number, color = GOLD, open = false, z = 1) =>
  `<g transform="translate(${x} ${y}) scale(${z})">${shape(open ? 'M-13 -14V-28a13 13 0 0 1 25 -5' : 'M-13 -14V-24a13 13 0 0 1 26 0V-14', 'none', { line: color, w: 6 })}${shape('M-16 -15h32q6 0 6 6v22q0 6 -6 6h-32q-6 0 -6 -6v-22q0 -6 6 -6z', color)}<circle r="4.5" cy="2" fill="#fff"/></g>`;
const eye = (x: number, y: number) => shape(`M${x - 22} ${y}q22 -26 44 0q-22 26 -44 0z`, 'card', { line: PINK, w: 2.5 }) + dot(x, y, 7, PINK);
/** A certificate: a page with a seal. */
const cert = (x: number, y: number, z = 1) =>
  `<g transform="translate(${x} ${y}) scale(${z})">${shape('M-30 -22h60v44h-60z', 'butter', { line: GOLD, w: 2 })}${shape('M-20 -10h28M-20 0h18', 'none', { line: GOLD, w: 3 })}<circle cx="16" cy="10" r="8" fill="${PINK}"/></g>`;

const SCENES: Scene[] = [
  [
    'Who can read it?',
    10,
    'Asha pays a shop on café Wi-Fi. Her message passes through many machines. With plain HTTP, each of them can read it.',
    (s) => {
      const stops: Point[] = [
        [66, 292],
        [66, 130],
        [294, 130],
        [294, 292],
      ];
      return J(
        wire([66, 262], [66, 158]),
        wire([126, 130], [234, 130]),
        wire([294, 158], [294, 262]),
        trip(
          s,
          0.5,
          [
            [66, 262],
            [66, 156],
          ],
          'card number',
          1,
          1.5,
        ),
        trip(
          s,
          3,
          [
            [124, 130],
            [236, 130],
          ],
          'card number',
          1,
          1.5,
        ),
        trip(
          s,
          5.5,
          [
            [294, 156],
            [294, 262],
          ],
          'card number',
          1,
          1.5,
        ),
        node(...stops[0], 'Phone', { c: 'mint', w: 108, h: 56, z: 17 }),
        node(...stops[1], 'Café Wi-Fi', { c: s > 2.1 ? 'alarm' : 'lav', w: 116, h: 54, z: 16, sub: s > 2.1 ? 'can read it' : '' }),
        node(...stops[2], 'Provider', { c: s > 4.6 ? 'alarm' : 'lav', w: 116, h: 54, z: 16, sub: s > 4.6 ? 'can read it' : '' }),
        node(...stops[3], 'Shop', { c: 'sky', w: 108, h: 56, z: 17 }),
        s > 2.1 && during(s, 2.1, 99, eye(66, 72)),
        s > 4.6 && during(s, 4.6, 99, eye(294, 72)),
        fade(s, 7.4, 180, 222, 'So lock it', 22, ALERT),
      );
    },
  ],
  [
    'A secret in the open',
    12,
    'They need a shared secret, but everyone is listening. So each picks a secret number, mixes it with two public numbers, and sends only the result.',
    (s) => {
      const a = follow(
        s,
        [6.8, 7.4, 9.2],
        [
          [70, 266],
          [70, 272],
          [290, 272],
        ],
      );
      const b = follow(
        s,
        [6.8, 7.4, 9.2],
        [
          [290, 266],
          [290, 328],
          [70, 328],
        ],
      );
      const side = (x: number, name: string, c: string, secret: number, t: number) =>
        J(
          node(x, 38, name, { c, w: 112, h: 48, z: 17 }),
          s > 0.5 && during(s, 0.5, 99, J(ball(x, 112, secret, { c: 'hot', r: 25, z: 20 }))),
          wire([x, 140], [x, 162], s > t),
          s > t && during(s, t, 99, node(x, 192, `5<tspan dy="-7" font-size="13">${secret}</tspan>`, { c: 'butter', w: 124, h: 56, z: 20 })),
          s > t && during(s, t, 99, txt(x, 236, 'remainder by 23', 14)),
        );
      return J(
        side(70, 'Phone', 'mint', 6, 2.4),
        side(290, 'Shop', 'sky', 15, 3.6),
        fade(s, 0.7, 180, 118, 'secret', 16, ALERT),
        s > 1.5 && during(s, 1.5, 99, node(180, 176, '5 and 23', { c: 'card', w: 88, h: 60, z: 16, sub: 'public' })),
        s > 5.2 && J(ball(a[0], a[1], 8, { c: 'mint', r: 21, z: 19 }), ball(b[0], b[1], 19, { c: 'sky', r: 21, z: 19 })),
        fade(s, 9.4, 180, 305, 'swapped', 16),
      );
    },
  ],
  [
    '',
    8.5,
    `Now each mixes its secret with what arrived. Both reach the same number, 2. A listener sees 8 and 19, but not 2. This is ${term('https-dh', 'Diffie–Hellman')}.`,
    (s) => {
      const side = (x: number, name: string, c: string, got: number, secret: number, t: number) =>
        J(
          node(x, 38, name, { c, w: 112, h: 48, z: 17 }),
          ball(x - 28, 106, got, { c: 'card', r: 22, z: 18 }),
          ball(x + 28, 106, secret, { c: 'hot', r: 22, z: 18 }),
          wire([x, 132], [x, 158], s > t),
          s > t && during(s, t, 99, node(x, 188, `${got}<tspan dy="-7" font-size="13">${secret}</tspan>`, { c: 'butter', w: 130, h: 56, z: 21 })),
          s > t && during(s, t, 99, txt(x, 232, 'remainder by 23', 14)),
          s > t + 1.6 && during(s, t + 1.6, 99, ball(x, 270, 2, { c: 'mint', r: 27, z: 24, ring: true })),
        );
      return J(
        side(76, 'Phone', 'mint', 19, 6, 0.6),
        side(284, 'Shop', 'sky', 8, 15, 2.6),
        s > 4.8 && txt(180, 280, '=', 32, ALERT),
        s > 6 && during(s, 6, 99, J(eye(104, 330), txt(212, 335, 'saw 8, 19. Needs 6 or 15', 14))),
      );
    },
  ],
  [
    'But with whom?',
    10.5,
    'There is a hole. A thief in the middle could do this with both sides: one secret with the phone, another with the shop.',
    (s) => {
      const x = follow(
        s,
        [3.4, 4.8, 6.6, 8],
        [
          [56, 0],
          [180, 0],
          [180, 0],
          [304, 0],
        ],
      )[0];
      const inside = s > 4.8 && s < 6.9;
      return J(
        wire([104, 92], [128, 92], s > 0.5),
        wire([232, 92], [256, 92], s > 1.5),
        node(56, 92, 'Phone', { c: 'mint', w: 92, h: 66, z: 17 }),
        node(180, 92, 'Thief', { c: 'peach', w: 100, h: 90, z: 19 }),
        node(304, 92, 'Shop', { c: 'sky', w: 92, h: 66, z: 17 }),
        s > 0.5 && during(s, 0.5, 99, J(key(56, 32, GOLD, 0.95), key(144, 32, GOLD, 0.95))),
        s > 1.7 && during(s, 1.7, 99, J(key(224, 32, GREEN, 0.95), key(304, 32, GREEN, 0.95))),
        bar(20, 170, 320, 92, 'card'),
        s > 2.8 && (inside ? txt(x, 222, 'card number', 17, ALERT) : lock(x, 222, s < 5 ? GOLD : GREEN, false, 1.15)),
        fade(s, 5, 180, 302, 'Opened, read, locked again', 18, ALERT),
        fade(s, 8, 180, 332, 'The shop notices nothing', 16),
      );
    },
  ],
  [
    'The certificate',
    10.5,
    `So the shop needs proof of its name: a ${term('https-cert', 'certificate')}. An authority tests that it controls the address, then signs its name and public key.`,
    (s) =>
      J(
        wire([114, 64], [232, 64]),
        node(64, 64, 'Shop', { c: 'sky', w: 96, h: 64, z: 17, sub: s > 4 ? 'file is up' : '' }),
        node(290, 64, 'Authority', { c: 'butter', w: 112, h: 64, z: 17, sub: s > 5.6 ? 'test passed' : '' }),
        trip(
          s,
          0.5,
          [
            [114, 64],
            [232, 64],
          ],
          'my key',
          0,
          1.3,
        ),
        trip(
          s,
          2.2,
          [
            [232, 64],
            [114, 64],
          ],
          'put this up',
          0,
          1.4,
        ),
        trip(
          s,
          4.2,
          [
            [232, 64],
            [114, 64],
          ],
          'look',
          0,
          1.2,
        ),
        s > 0.3 &&
          during(
            s,
            0.3,
            99,
            J(
              shape('M40 126h280q12 0 12 12v180q0 12 -12 12h-280q-12 0 -12 -12v-180q0 -12 12 -12z', 'card', { line: GOLD, w: 3 }),
              left(48, 166, 'Name', 15),
              mono(312, 166, 'shop.example', 15, 'end'),
              left(48, 210, 'Public key', 15),
              key(278, 205, GREEN, 1),
              left(48, 254, 'Valid until', 15),
              s > 6 && `<text x="312" y="254" text-anchor="end" style="font-size:15px">a fixed date</text>`,
              s < 7.6 && left(48, 302, 'Not signed yet', 15),
            ),
          ),
        s > 7.6 && during(s, 7.6, 99, J(left(48, 302, 'Signed by the authority', 15), dot(288, 296, 20, '#f7a8c8'), tick(287, 297))),
      ),
    'public-key',
  ],
  [
    '',
    9,
    'A certificate is public, so a thief could copy it. That is why the shop also signs this very conversation with its private key.',
    (s) =>
      J(
        node(180, 48, 'Phone: “sign this”', { c: 'mint', w: 200, h: 60, z: 17 }),
        wire([150, 80], [90, 132], s > 0.6),
        wire([210, 80], [270, 132], s > 0.6),
        (
          [
            ['Shop', 90, 'sky'],
            ['Thief', 270, 'peach'],
          ] as const
        ).map(([name, x, c], i) =>
          J(
            bar(x - 78, 136, 156, 148, c),
            txt(x, 162, name, 17),
            cert(x, 196, 0.95),
            i === 0 ? key(x, 250, PINK, 1.2) : during(s, 2, 99, txt(x, 256, 'no private key', 15)),
          ),
        ),
        s > 3.4 && during(s, 3.4, 99, J(node(90, 318, 'signed', { c: 'hot', w: 104, h: 42, z: 16 }), s > 4.4 && tick(162, 318))),
        s > 5.6 && during(s, 5.6, 99, J(node(262, 318, 'cannot', { c: 'alarm', w: 104, h: 42, z: 16 }), s > 6.4 && cross(334, 318))),
      ),
  ],
  [
    'A chain of trust',
    9,
    `Who vouches for the authority? Your phone comes with a list of trusted ${term('https-root', 'roots')}. It checks each signature, up to a root it knows.`,
    (s) => {
      const rows = [
        ['shop.example', 292, 'sky'],
        ['Intermediate', 180, 'lav'],
        ['Root', 68, 'butter'],
      ] as const;
      return J(
        rows.map(([t, y, c], i) => J(node(120, y, t, { c, w: 168, h: 66, z: 18 }), s > 0.6 + i * 1.9 && i < 2 && wire([120, y - 36], [120, y - 76], true))),
        fade(s, 0.9, 174, 242, 'signed by', 15),
        fade(s, 2.8, 174, 130, 'signed by', 15),
        s > 1.8 && tick(226, 292),
        s > 3.7 && tick(226, 180),
        bar(246, 28, 102, 158, 'mint'),
        txt(297, 52, 'In the phone', 14),
        range(3).map((i) => bar(258, 64 + i * 38, 78, 30, i === 0 && s > 5.4 ? 'butter' : 'card')),
        txt(297, 84, 'Root', 15),
        txt(297, 122, '...', 15),
        txt(297, 160, '...', 15),
        s > 5 && wire([206, 68], [206 + 48 * clamp((s - 5) / 0.7), 74], true),
        s > 6.4 && tag(s, 6.4, 292, 244, 'Trusted', 19),
      );
    },
  ],
  [
    'One round trip',
    11.5,
    `In ${term('https-tls', 'TLS 1.3')} all of this takes one trip there and back. The first real request leaves right after it.`,
    (s) => {
      const line = (a: number, y: number, right: boolean, color = PINK) => {
        const k = clamp((s - a) / 1.3);
        const [p, q] = right ? [60, 300] : [300, 60];
        return s > a && J(shape(`M${p} ${y}L${p + (q - p) * k} ${y + 34 * k}`, 'none', { line: color, w: 3 }), dot(p + (q - p) * k, y + 34 * k, 7, color));
      };
      return J(
        shape('M52 62V346M308 62V346', 'none', { line: 'line', w: 2 }),
        node(56, 38, 'Phone', { c: 'mint', w: 92, h: 48, z: 17 }),
        node(304, 38, 'Shop', { c: 'sky', w: 92, h: 48, z: 17 }),
        fade(s, 0.4, 180, 92, 'hello + my mixed number', 15),
        line(0.5, 100, true),
        fade(s, 3, 180, 166, 'my mixed number', 15),
        s > 3 && fade(s, 3.4, 180, 186, 'certificate + signature', 15),
        line(3.8, 194, false),
        during(s, 5.6, 99, J(lock(52, 262, GOLD, false, 0.72), lock(308, 262, GOLD, false, 0.72))),
        fade(s, 6.8, 180, 272, 'first request, locked', 15),
        line(7.2, 286, true, GOLD),
        s > 9 && tag(s, 9, 180, 340, 'Ready', 15),
      );
    },
    'tcpudp',
  ],
  [
    'Locked, and checked',
    10.5,
    `From now on, both use fast ${term('https-sym', 'symmetric keys')} made from the shared secret. If anyone changes one byte on the way, the receiver refuses it.`,
    (s) => {
      const one = follow(
        s,
        [0.6, 2.8],
        [
          [70, 110],
          [290, 110],
        ],
      );
      const two = follow(
        s,
        [4.4, 5.6, 6.4, 7.6],
        [
          [70, 240],
          [180, 240],
          [180, 240],
          [290, 240],
        ],
      );
      const bad = s > 6;
      return J(
        node(62, 34, 'Phone', { c: 'mint', w: 100, h: 44, z: 17 }),
        node(298, 34, 'Shop', { c: 'sky', w: 100, h: 44, z: 17 }),
        bar(16, 72, 328, 76, 'card'),
        bar(16, 202, 328, 76, 'card'),
        node(one[0], one[1], s > 3 ? 'pay ₹500' : s > 0.6 ? 'x9#qL2' : 'pay ₹500', { c: s > 3 ? 'mint' : s > 0.6 ? 'butter' : 'lav', w: 88, h: 46, z: 16 }),
        s > 3.2 && tick(218, 110),
        node(two[0], two[1], s > 4.4 ? (bad ? 'x9#qZ2' : 'x9#qL2') : 'pay ₹500', { c: s > 7.6 ? 'alarm' : s > 4.4 ? 'butter' : 'lav', w: 88, h: 46, z: 16 }),
        fade(s, 5.6, 180, 190, 'one letter changed', 15, ALERT),
        s > 7.8 && cross(218, 240),
        s > 8 && tag(s, 8, 180, 318, 'Thrown away', 20),
      );
    },
  ],
  [
    'What the lock means',
    8,
    'The line is private, and the name is real. It does not mean the owner is honest. A fake shop can have a certificate too.',
    (s) =>
      J(
        shape('M36 20h288q14 0 14 14v200q0 14 -14 14h-288q-14 0 -14 -14v-200q0 -14 14 -14z', 'card', { line: 'line', w: 2 }),
        bar(34, 32, 292, 38, 'lav'),
        lock(56, 56, GREEN, false, 0.55),
        mono(78, 57, 'big-sale-shop.example', 15),
        (
          [
            ['Private line', 0.6],
            ['Real name', 2],
            ['Honest owner', 3.8],
          ] as const
        ).map(([t, a], i) => s > a && during(s, a, 99, J(left(104, 116 + i * 46, t, 19), i < 2 ? tick(72, 110 + i * 46) : txt(72, 216, '?', 28, ALERT)))),
        s > 5.4 &&
          during(s, 5.4, 99, J(eye(50, 300), left(88, 296, 'Others can often see which site', 16), left(88, 320, 'you visit, not what you do there', 16))),
      ),
  ],
  [
    'Recap',
    10,
    'In an interview, give the order: agree on a secret, prove the name, then switch to fast symmetric keys.',
    recap([
      ['Key exchange', 'a shared secret, in public'],
      ['Certificate', 'ties a name to a key'],
      ['Chain', 'leads to a root you trust'],
      ['Then', 'fast symmetric keys'],
      ['TLS 1.3', 'one round trip'],
      ['The lock', 'private, not honest'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'HTTPS',
    summary: 'How two strangers agree on a secret',
    scenes: SCENES,
    more: [
      ['#public-key', 'Public key encryption'],
      ['#request', 'Life of a request'],
    ],
  },
  words: {
    'https-dh': [
      'Diffie–Hellman',
      'A way to agree on a secret in public. Here the numbers are tiny. Real ones are so large that nobody can work back to the secrets. Today it is mostly done on an elliptic curve, such as X25519. Newer browsers add a second method, meant to hold against quantum computers.',
      'public-key',
    ],
    'https-cert': ['Certificate', 'A signed file that ties a name, such as shop.example, to a public key. Let’s Encrypt gives them out free.'],
    'https-root': [
      'Root certificate',
      'An authority that your device or browser trusts from the start. Roots stay offline where possible, and let intermediates do the daily signing.',
    ],
    'https-tls': [
      'TLS',
      'Transport Layer Security. HTTPS is normal HTTP sent inside it. Version 1.3 came out in 2018. Version 1.2 usually needed two round trips. Over TCP, connecting takes one more trip before this.',
    ],
    'https-sym': ['Symmetric key', 'One key that both locks and opens. It is much faster than a key pair. Common methods are AES-GCM and ChaCha20-Poly1305.'],
  },
  questions: [
    [
      'What happens in a TLS 1.3 handshake?',
      [
        'The client sends hello, the methods it knows, and its key share.',
        'The server replies with its key share. Both can now work out the shared secret.',
        'The server sends its certificate and a signature over the conversation, already encrypted.',
        'The client checks them, sends Finished, and then its first request.',
        'That is one round trip, after the one TCP needs to connect.',
      ],
    ],
    [
      'If someone records the traffic today and steals the server’s private key next year, can they read it?',
      [
        'Not with TLS 1.3. The private key only signs. It does not lock the session key.',
        'The secrets of the key exchange are new each time, and are then thrown away.',
        'This is called forward secrecy.',
        'Old RSA key exchange did not have it, and TLS 1.3 removed it.',
      ],
    ],
    [
      'Can your network see which sites you visit over HTTPS?',
      [
        'It can see the IP address, and usually the site’s name, sent in the first hello.',
        'It cannot see the page, the full address, the form data or the cookies.',
        'A newer addition, Encrypted Client Hello, can hide the name too.',
      ],
    ],
    [
      'The browser warns that a certificate is not valid. What may be wrong?',
      [
        'It has expired, or your device’s clock is wrong.',
        'The name does not match the address.',
        'It was signed by nobody your device trusts, or an intermediate is missing.',
        'Or someone really is in the middle. Do not click through on a site that matters.',
      ],
    ],
  ],
};
