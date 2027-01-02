import { term } from '../content/terms';
import { card, recap, show, tag, txt, type Point, type Scene, type Story } from '../draw';
import { ALERT, bar, dot, fade, grow, J, left, node, range, store, trip, wire } from './kit';
import { shape } from './shapes';

const PARTS: [name: string, text: string, color: string][] = [
  ['Header', 'eyJhbGciOi', 'hot'],
  ['Payload', 'eyJuYW1lIj', 'lav'],
  ['Signature', 'SflKxwRJSM', 'sky'],
];
const A: Point = [104, 110],
  B: Point = [252, 110];

const SCENES: Scene[] = [
  [
    'Who is asking?',
    8,
    'HTTP forgets. Every request arrives like a stranger, even one second after you logged in.',
    (s) =>
      J(
        node(58, 110, 'Asha', { c: 'mint', w: 92, h: 56 }),
        node(302, 110, 'Server', { c: 'sky', w: 92, h: 56 }),
        wire(A, [256, 110]),
        trip(s, 0.4, [A, B], 'log in', 1, 1),
        trip(s, 2, [A, B], 'my orders', 0, 1),
        trip(s, 4, [A, B], 'my orders', 0, 1),
        s > 3.1 && tag(s, 3.1, 180, 210, 'Who are you?', 20),
        fade(s, 5.2, 180, 268, 'Again?', 18, ALERT),
      ),
  ],
  [
    'One way: remember',
    9,
    `Simplest idea: the server keeps a list of who is logged in, called ${term('session', 'sessions')}. But then it must look at that list for every request.`,
    (s) =>
      J(
        node(54, 110, 'Asha', { c: 'mint', w: 80 }),
        node(180, 110, 'Server', { c: 'sky', w: 92, h: 54 }),
        store(304, 76, s, { v: 'x81', label: 'Sessions' }),
        wire([94, 110], [134, 110]),
        wire([226, 110], [264, 110]),
        range(3).map((i) =>
          trip(
            s,
            0.4 + i * 2.2,
            [
              [94, 110],
              [180, 110],
              [264, 110],
              [226, 110],
            ],
            'x81',
            i % 2,
            0.55,
          ),
        ),
        card(70, 210, 220, ['x81   Asha', 'x82   Ravi'], show(s, 1.4)),
        fade(s, 5, 180, 302, 'One more trip, every single time', 16, ALERT),
      ),
  ],
  [
    'Another way: a pass',
    9,
    `Or keep no list. Give Asha a signed pass, like a cinema ticket. She shows it with each request. That pass is a ${term('jwtdef', 'JWT')}.`,
    (s) =>
      J(
        node(58, 90, 'Asha', { c: 'mint', w: 92, h: 56 }),
        node(302, 90, 'Server', { c: 'sky', w: 92, h: 56 }),
        wire([104, 90], [256, 90]),
        trip(
          s,
          0.4,
          [
            [104, 90],
            [252, 90],
          ],
          'log in',
          0,
          1,
        ),
        trip(
          s,
          1.8,
          [
            [252, 90],
            [104, 90],
          ],
          'pass',
          1,
          1,
        ),
        s > 2.9 && node(58, 158, 'pass', { c: 'hot', w: 72, h: 36, o: show(s, 2.9) }),
        [3.8, 5.4].map((a) =>
          trip(
            s,
            a,
            [
              [104, 90],
              [252, 90],
            ],
            'orders + pass',
            1,
            1.1,
          ),
        ),
        card(40, 222, 280, ['GET /orders', 'Authorization: Bearer eyJhb...'], show(s, 4)),
      ),
    'oauth',
  ],
  [
    'What is inside?',
    9,
    'It is one long string in three parts, with dots between them. What it is, what it says, and proof that it is real.',
    (s) =>
      J(
        PARTS.map(([name, text, c], i) => {
          const y = 76 + i * 92,
            a = 0.4 + i * 1.6;
          return (
            s > a &&
            `<g opacity="${show(s, a)}">${bar(20, y - 32, 320, 64, c)}${left(38, y + 6, name, 17)}<text x="322" y="${y + 6}" text-anchor="end" style="font:500 15px 'Geist Mono',monospace">${text}${i < 2 ? '.' : ''}</text></g>`
          );
        }),
        fade(s, 5.4, 180, 332, 'header.payload.signature', 16),
      ),
  ],
  [
    'Anyone can read it',
    9,
    `The middle part is only written in another alphabet, ${term('base64', 'Base64')}. It is not locked, and anyone can read it. Never put a password inside.`,
    (s) =>
      J(
        node(180, 54, 'eyJuYW1lIjoiQXNoYSIs...', { w: 280, h: 52 }),
        wire([180, 82], [180, 128], s > 1),
        s > 1.2 && txt(260, 110, 'decode', 15),
        card(60, 138, 240, ['{', '  "name": "Asha",', '  "role": "user",', '  "exp": 1900000000', '}'], show(s, 1.8), 'mint'),
        s > 4 && tag(s, 4, 180, 292, 'No key needed', 18),
      ),
  ],
  [
    'Proof that it is real',
    9.5,
    `So why trust it? The server mixes the first two parts with a secret key. The result is the ${term('signature', 'signature')}. Without the key, nobody can make it.`,
    (s) =>
      J(
        node(74, 64, 'Header', { c: 'hot', w: 108 }),
        node(74, 130, 'Payload', { w: 108 }),
        node(74, 196, 'Secret', { c: 'butter', w: 108, sub: 'never leaves', h: 54 }),
        [64, 130, 196].map((y, i) => J(wire([128, y], [196, 130], s > 1 + i * 0.6))),
        node(238, 130, 'Mix', { c: 'card', w: 84, h: 84, z: 18, o: show(s, 1) }),
        s > 3 && wire([238, 174], [238, 228], true),
        s > 3.2 && node(238, 254, 'Signature', { c: 'sky', w: 140, h: 52, z: 17, o: show(s, 3.2) }),
        fade(s, 5, 180, 328, 'No secret, no valid signature', 16),
      ),
  ],
  [
    'Try to cheat',
    10,
    'Ravi changes “user” to “admin”. Now the signature does not match what it was made from, so the server refuses.',
    (s) =>
      J(
        card(30, 36, 300, [`"name": "Ravi",`, `"role": "${s > 2 ? 'admin' : 'user'}"`], 1, s > 2 ? 'peach' : 'mint'),
        s > 2 && s < 4 && tag(s, 2, 272, 112, 'changed', 15),
        s > 3.6 &&
          J(
            txt(96, 160, 'On the pass', 15),
            node(96, 192, 'Sfl...5c', { c: 'sky', w: 130, o: show(s, 3.6) }),
            txt(264, 160, 'What it should be', 15),
            node(264, 192, '9Qk...a2', { c: 'butter', w: 130, o: show(s, 4.6) }),
          ),
        s > 5.8 && txt(180, 199, '≠', 26, ALERT),
        s > 6.6 && tag(s, 6.6, 180, 276, '401, refused', 20),
      ),
  ],
  [
    'Why people like it',
    9,
    `Many services? Use a ${term('keypair', 'key pair')}: one key signs, the other only checks. The login service keeps the first. Everyone else gets the second.`,
    (s) =>
      J(
        node(180, 50, 'Asha + pass', { c: 'hot', w: 140, h: 48 }),
        ['Orders', 'Photos', 'Chat'].map((t, i) => {
          const x = 64 + i * 116,
            a = 0.5 + i * 0.7;
          return J(
            wire([180, 74], [x, 158]),
            trip(
              s,
              a,
              [
                [180, 74],
                [x, 158],
              ],
              'pass',
              1,
              1,
            ),
            node(x, 184, t, { c: s > a + 1.1 ? 'mint' : 'sky', w: 104, h: 54, sub: s > a + 1.1 ? 'checked' : '' }),
          );
        }),
        fade(s, 4, 180, 272, 'No shared secret, no extra trip', 17),
      ),
    'public-key',
  ],
  [
    'The catch',
    9.5,
    'A pass is hard to take back, because nobody keeps a list. A stolen one works until it expires. So keep its life short, such as 15 minutes.',
    (s) => {
      const k = grow(s, 0.8, 6.4);
      return J(
        node(90, 70, 'Thief', { c: 'peach', w: 110, h: 52 }),
        node(270, 70, 'Server', { c: 'sky', w: 110, h: 52 }),
        wire([145, 70], [215, 70]),
        range(4).map((i) =>
          trip(
            s,
            0.8 + i * 1.5,
            [
              [145, 70],
              [215, 70],
            ],
            'pass',
            1,
            0.8,
          ),
        ),
        txt(180, 160, s < 6.4 ? `${Math.ceil(15 * (1 - k))} minutes left` : 'Expired', 20),
        bar(30, 180, 300, 24, 'card'),
        bar(30, 180, 300 * (1 - k), 24, 'hot'),
        s > 6.6 && tag(s, 6.6, 180, 262, 'Useless now', 20),
      );
    },
  ],
  [
    'Staying logged in',
    10,
    `Nobody wants to log in every 15 minutes. So a second, longer ${term('refresh', 'refresh token')} gets new passes, and that one can be cancelled.`,
    (s) =>
      J(
        node(58, 90, 'Asha', { c: 'mint', w: 88, h: 54 }),
        node(290, 90, 'Login service', { c: 'sky', w: 120, h: 54 }),
        wire([102, 90], [230, 90]),
        trip(
          s,
          0.5,
          [
            [102, 90],
            [230, 90],
          ],
          'refresh',
          0,
          1.1,
        ),
        trip(
          s,
          2,
          [
            [230, 90],
            [102, 90],
          ],
          'new pass',
          1,
          1.1,
        ),
        s > 3.4 && node(100, 190, 'Pass', { c: 'hot', w: 130, h: 60, sub: '15 minutes', z: 17, o: show(s, 3.4) }),
        s > 4.2 && node(256, 190, 'Refresh token', { c: 'butter', w: 156, h: 60, sub: '30 days, on a list', z: 16, o: show(s, 4.2) }),
        fade(s, 5.8, 180, 274, 'Lost your phone? Remove it from the list.', 15.5),
      ),
  ],
  [
    'Where to keep it',
    11,
    `Any script on the page can read local storage and steal the pass. It cannot read an ${term('httponly', 'HttpOnly cookie')}, which only the browser sends.`,
    (s) => {
      const pass = (x: number, y: number) => node(x, y, 'pass', { c: 'hot', w: 58, h: 28, z: 14 });
      return J(
        `<rect x="14" y="14" width="332" height="216" rx="18" fill="var(--card)"/><path d="M14 46H346" stroke="var(--line)" stroke-width="1.6"/>`,
        [0, 1, 2].map((i) => dot(34 + i * 16, 30, 4.5, ['#f7a8c8', '#ffe6a6', '#c9f0df'][i])),
        txt(180, 35, 'The page', 14),
        node(180, 82, 'Bad script', { c: 'peach', w: 120, h: 44 }),
        wire([146, 106], [100, 142], s > 0.5),
        s < 4.2 && wire([214, 106], [260, 142]),
        s >= 4.2 && J(wire([214, 106], [236, 123], true), shape('M232 122l18 18m0 -18l-18 18', 'none', { line: '#a83a74', w: 4 })),
        bar(28, 144, 138, 74, 'butter'),
        txt(97, 164, 'Local storage', 14),
        bar(194, 144, 138, 74, 'mint'),
        txt(263, 164, 'HttpOnly cookie', 14),
        pass(97, 194),
        pass(263, 194),
        wire([97, 218], [97, 284], s > 1.6),
        wire([263, 218], [263, 284], s > 7),
        node(97, 308, 'Thief', { c: s > 2.8 ? 'hot' : 'card', w: 130, h: 48, sub: s > 2.8 ? 'has the pass' : '' }),
        node(263, 308, 'Your server', { c: 'sky', w: 130, h: 48, sub: s > 8.2 ? 'knows Asha' : '' }),
        s > 1.6 && s < 2.8 && pass(97, 232 + 46 * grow(s, 1.6, 2.7)),
        fade(s, 4.6, 180, 252, 'Cannot read it', 14, ALERT),
        s > 7 && s < 8.2 && pass(263, 232 + 46 * grow(s, 7, 8.1)),
      );
    },
    'xss',
  ],
  [
    'Recap',
    10,
    'In an interview, give both sides: easy to check anywhere, hard to take back. Then say how you handle that.',
    recap([
      ['Anyone can', 'read it, so no secrets'],
      ['Nobody can', 'change it unnoticed'],
      ['Good for', 'many services, no lookup'],
      ['Hard part', 'taking a pass back'],
      ['So give', '15 minutes, then refresh'],
      ['Keep it in', 'an HttpOnly cookie'],
    ]),
  ],
];

export const story: Story = {
  title: 'How JWT works',
  summary: 'The signed pass behind most logins',
  scenes: SCENES,
  more: [
    ['#jwt-interview', 'Interview questions'],
    ['#gateway', 'Watch API gateway'],
  ],
};
