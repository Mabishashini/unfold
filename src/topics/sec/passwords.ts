import { term } from '../../content/terms';
import { clamp, recap, tag, txt, type Point, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, J, left, node, range, trip, wire } from '../../stories/kit';
import { during, follow, move, person, shape } from '../../stories/shapes';
import type { Page } from '..';

const GREEN = '#3fa27f';
const PINK = '#d9578f';
const mono = (x: number, y: number, t: string, z = 15, at = 'start') =>
  `<text x="${x}" y="${y}" text-anchor="${at}" xml:space="preserve" style="font:500 ${z}px 'Geist Mono',monospace">${t}</text>`;
const tick = (x: number, y: number) => shape(`M${x - 9} ${y}l7 7l12 -14`, 'none', { line: GREEN, w: 4.5 });
const cross = (x: number, y: number) => shape(`M${x - 8} ${y - 8}l16 16M${x + 8} ${y - 8}l-16 16`, 'none', { line: PINK, w: 4.5 });
/** Rows of a user table: the name on the left, what is stored on the right. */
const table = (x: number, y: number, rows: [string, string][], c = 'card', w = 204) =>
  rows.map(([a, b], i) => bar(x, y + i * 36, w, 32, c) + left(x + 12, y + 21 + i * 36, a) + mono(x + w - 12, y + 21 + i * 36, b, 15, 'end')).join('');
const USERS: [string, string][] = [
  ['Asha', 'lotus-77'],
  ['Ravi', 'mango123'],
  ['Meena', 'mango123'],
];
/** Every hash here is the real start of a SHA-256 result. */
const GUESSES: [string, string][] = [
  ['123456', '8d969eef'],
  ['password', '5e884898'],
  ['qwerty', '65e84be3'],
  ['mango123', '02f4ac03'],
];
const noise = (s: number, n = 6) =>
  range(n)
    .map((i) => '0123456789abcdef'[(Math.floor(s * 14) * 7 + i * 5 + Math.floor(s * 14) * i) % 16])
    .join('');

const SCENES: Scene[] = [
  [
    'The table leaks',
    6.5,
    'A website keeps passwords as plain text. One night, a thief copies its user table. What does the thief have now?',
    (s) => {
      return J(
        left(18, 32, 'The website’s table', 16),
        table(16, 44, USERS),
        person(290, 206, 'Thief', 'peach', 1),
        USERS.map((user, i) => {
          const t = 0.4 + i * 1;
          const y = move(s, t, t + 0.9, [0, 230 + i * 36], [0, 206 + i * 36])[1];
          return during(s, t, 99, table(16, y, [user], 'peach'));
        }),
        [0, 1, 2].map((i) => s > 0.4 + i && s < 1.3 + i && shape(`M8 ${46 + i * 36}v28`, 'none', { line: PINK, w: 4 })),
        s > 3.8 && tag(s, 3.8, 118, 334, 'Every password', 17),
      );
    },
  ],
  [
    '',
    8.5,
    `It gets worse. Ravi used the same password for his email. The thief tries it on other sites, and the email opens. This is called ${term('passwords-stuffing', 'credential stuffing')}.`,
    (s) =>
      J(
        person(180, 16, '', 'peach', 0.85),
        txt(244, 56, 'Thief', 15),
        node(180, 118, 'Ravi, mango123', { c: 'card', w: 164, h: 44 }),
        (
          [
            ['Shop', 'wrong', 'card'],
            ['Email', 'opened', 'alarm'],
            ['Bank', 'wrong', 'card'],
          ] as const
        ).map(([name, result, c], i) => {
          const x = 64 + i * 116;
          const a = 0.5 + i * 1.9;
          const done = s > a + 1.3;
          return J(
            wire([180, 142], [x, 254]),
            trip(
              s,
              a,
              [
                [180, 142],
                [x, 254],
              ],
              'mango123',
              1,
              1.2,
            ),
            node(x, 288, name, { c: done ? c : 'sky', w: 104, h: 66, z: 17, sub: done ? result : '' }),
          );
        }),
      ),
  ],
  [
    'Keep a hash',
    10.5,
    `Do not keep the password. Keep its ${term('passwords-hash', 'hash')}: a scramble that is always the same for the same input, and cannot be run backwards.`,
    (s) =>
      J(
        node(180, 142, '', { c: 'lav', w: 92, h: 224 }),
        txt(180, 62, 'SHA-256', 17),
        (
          [
            ['mango123', '02f4ac03', 94],
            ['mango123', '02f4ac03', 156],
            ['mango124', '6f8feefa', 218],
          ] as const
        ).map(([a, b, y], i) => {
          const t = 0.5 + i * 2.2;
          const [x] = move(s, t, t + 0.8, [118, y], [134, y]);
          return J(
            s > t - 0.4 && during(s, t - 0.4, 99, node(64, y, a, { c: 'card', w: 104, h: 44 })),
            s > t && s < t + 0.8 && dot(x, y, 6),
            s > t + 0.5 && s < t + 1.3 && mono(180, y + 5, noise(s), 15, 'middle'),
            s > t + 1.3 && during(s, t + 1.3, 99, node(296, y, b, { c: i === 2 ? 'butter' : 'mint', w: 108, h: 44 })),
          );
        }),
        s > 6.8 && shape(`M296 262V300H${296 - 116 * grow(s, 6.8, 7.8)}`, 'none', { line: PINK, w: 3 }),
        s > 7.8 && cross(166, 300),
        fade(s, 7.8, 84, 306, 'No way back', 17),
      ),
  ],
  [
    'Guess and compare',
    10,
    'A hash cannot be reversed, but it can be guessed. Hash a common password, compare, and repeat until one matches.',
    (s) =>
      J(
        txt(88, 51, 'Stolen hash', 17),
        node(236, 45, '02f4ac03', { c: 'peach', w: 130, h: 50, z: 17 }),
        GUESSES.map(([a, b], i) => {
          const y = 122 + i * 62;
          const t = 0.5 + i * 1.9;
          const hit = i === 3;
          return (
            s > t &&
            J(
              during(s, t, 99, node(74, y, a, { c: 'card', w: 116, h: 46, z: 16 })),
              wire([134, y], [134 + 34 * clamp((s - t) / 0.7), y], s > t + 0.3),
              s > t + 0.7 && during(s, t + 0.7, 99, node(236, y, b, { c: hit && s > t + 1.3 ? 'alarm' : 'lav', w: 130, h: 46, z: 16 })),
              s > t + 1.3 && (hit ? tick(330, y) : cross(330, y)),
            )
          );
        }),
      ),
  ],
  [
    'Too quick',
    10,
    'SHA-256 was made to be fast. One strong graphics card can try billions of guesses a second, so common passwords fall almost at once.',
    (s) => {
      const k = clamp((s - 0.5) / 6);
      return J(
        bar(50, 34, 260, 110, 'lav'),
        [118, 242].map((x) =>
          J(
            dot(x, 89, 42, '#fff'),
            range(6).map((i) => {
              const t = (i * Math.PI) / 3 + s * 5;
              return shape(`M${x} 89L${x + 34 * Math.cos(t)} ${89 + 34 * Math.sin(t)}`, 'none', { line: '#8d76c4', w: 7 });
            }),
            dot(x, 89, 9, '#8d76c4'),
          ),
        ),
        range(26).map((i) => {
          const q = (s * 1.5 + ((i * 7) % 26) / 26) % 1;
          return s < 6.5 && dot(70 + ((i * i * 31) % 221), 152 + q * 52, 4, '#ec7fae', 1 - q * 0.5);
        }),
        txt(180, 248, `${Math.round(20 * k)} billion guesses`, 27),
        bar(40, 276, 280, 22, 'card'),
        bar(40, 276, 280 * k, 22, 'hot'),
        txt(180, 326, 'One second, slowed down', 16),
      );
    },
  ],
  [
    'Ready-made lists',
    9,
    `Thieves can also do the work once and look up for ever. A ${term('passwords-rainbow', 'rainbow table')} stores such a list in little space.`,
    (s) => {
      const list: [string, string][] = [...GUESSES.slice(0, 3), ['abc123', '6ca13d52'], ['mango123', '02f4ac03'], ['iloveyou', 'e4ad93ca']];
      const at = Math.min(4, Math.floor((s - 0.5) / 0.8));
      const hit = s > 4.2;
      return J(
        left(14, 32, 'Made long ago', 16),
        list.map(([word, hash], i) => {
          const y = 44 + i * 50;
          return J(
            bar(12, y, 200, 42, i === at ? (hit ? 'alarm' : 'hot') : 'card'),
            mono(24, y + 27, hash),
            `<text x="202" y="${y + 27}" text-anchor="end" style="font-size:15px;font-weight:500">${word}</text>`,
          );
        }),
        txt(292, 32, 'Stolen', 16),
        ['Ravi', 'Meena'].map((name, i) => {
          const y = 130 + i * 130;
          const open = s > 5.4 + i * 1.3;
          return J(
            hit && wire([212, 265], [236, y + (i ? -8 : 34)], open),
            node(292, y, name, { c: open ? 'alarm' : 'lav', w: 112, h: 66, z: 17, sub: open ? 'mango123' : '02f4ac03' }),
          );
        }),
      );
    },
  ],
  [
    'Add salt',
    9.5,
    `Add random characters, a ${term('passwords-salt', 'salt')}, before hashing. Ravi and Meena share a password, but now their hashes differ. Ready-made lists fail.`,
    (s) =>
      J(
        (
          [
            ['Ravi', 'f3a9', 'cc581744', 92],
            ['Meena', '71c4', '7e3c0f40', 220],
          ] as const
        ).map(([name, salt, hash, y], i) => {
          const t = 0.5 + i * 3;
          const [, v] = move(s, t, t + 1.2, [0, y - 58], [0, y]);
          return J(
            left(88, y - 36, name, 16),
            node(138, y, 'mango123', { c: 'card', w: 104, h: 48 }),
            s > t && node(48, v, salt, { c: 'butter', w: 68, h: 48, z: 17, sub: 'salt' }),
            s > t + 1.3 && wire([194, y], [194 + 32 * clamp((s - t - 1.3) / 0.6), y], true),
            s > t + 1.9 && during(s, t + 1.9, 99, node(290, y, hash, { c: i ? 'sky' : 'mint', w: 116, h: 48, z: 17 })),
          );
        }),
        fade(s, 6.2, 180, 306, 'The salt is no secret.', 17),
        fade(s, 6.8, 180, 332, 'It is stored beside the hash.', 17),
      ),
  ],
  [
    'Make it slow',
    12,
    `Use a hash built to be slow and to need a lot of memory, such as ${term('passwords-argon', 'Argon2id')}. ${term('passwords-bcrypt', 'bcrypt')} is older, and still common.`,
    (s) => {
      const q = ((s - 0.4) % 3) / 2.6;
      return J(
        left(20, 44, 'SHA-256', 19),
        bar(20, 58, 320, 34, 'card'),
        range(8).map((i) => dot(34 + ((i * 36.5 + s * 260) % 292), 75, 7)),
        fade(s, 2.4, 180, 122, '1 billion tries: under a second', 17),
        left(20, 182, 'Argon2id', 19),
        `<text x="340" y="182" text-anchor="end" style="font-size:15px">memory for one try</text>`,
        range(36).map((i) => bar(20 + (i % 12) * 27, 196 + Math.floor(i / 12) * 27, 23, 23, s > 0.4 && i < q * 36 ? 'hot' : 'card')),
        fade(s, 5, 180, 308, '1 billion tries: about 3 years', 17, ALERT),
        fade(s, 5.8, 180, 334, 'one by one, at 0.1 seconds each', 15),
      );
    },
  ],
  [
    'Logging in',
    9,
    'At login, take the stored salt, hash what Ravi typed in the same way, and compare. The real password is never saved.',
    (s) => {
      const salt = move(s, 1, 2.6, [156, 302], [60, 64]);
      return J(
        txt(140, 28, 'Ravi types', 15),
        node(150, 64, 'mango123', { c: 'card', w: 110, h: 46 }),
        s > 2.8 && wire([208, 64], [240, 64], true),
        node(290, 64, 'Hash', { c: 'lav', w: 96, h: 56, z: 18 }),
        s > 3.6 && wire([290, 94], [290, 94 + 50 * clamp((s - 3.6) / 0.6)], true),
        s > 4.2 && during(s, 4.2, 99, node(282, 170, 'cc581744', { c: 'mint', w: 120, h: 46, z: 17 })),
        left(20, 268, 'Stored', 15),
        bar(12, 278, 336, 50, 'butter'),
        txt(58, 308, 'Ravi', 16),
        mono(156, 308, 'f3a9', 17, 'middle'),
        mono(282, 308, 'cc581744', 17, 'middle'),
        s > 1 && node(salt[0], salt[1], 'f3a9', { c: 'butter', w: 62, h: 46 }),
        s > 5.6 && txt(282, 246, '=', 38, ALERT),
        s > 6.6 && tag(s, 6.6, 120, 188, 'Logged in', 21),
      );
    },
    'jwt',
  ],
  [
    'Forgot it?',
    9.5,
    'A careful site cannot tell Ravi his password, because it does not know it. It emails him a link to set a new one.',
    (s) => {
      const A: Point = [100, 90];
      const B: Point = [242, 90];
      const [x, y] = follow(
        s,
        [2.2, 3.2, 4],
        [
          [242, 90],
          [180, 194],
          [70, 194],
        ],
      );
      const fresh = s > 7;
      return J(
        person(56, 44, 'Ravi', 'mint', 0.95),
        node(294, 84, 'Website', { c: 'sky', w: 100, h: 62 }),
        wire(A, B),
        trip(s, 0.5, [A, B], 'I forgot', 0, 1.3),
        s > 2.2 &&
          J(
            shape(`M${x - 44} ${y - 28}h88v56h-88z`, 'card', { line: 'line', w: 2 }),
            shape(`M${x - 44} ${y - 28}l44 32l44 -32`, 'none', { line: 'line', w: 2 }),
          ),
        fade(s, 4, 236, 199, 'Works once, for a short time', 15),
        trip(s, 5.3, [A, B], 'new one', 1, 1.4),
        left(20, 276, 'Stored', 15),
        bar(12, 286, 336, 50, fresh ? 'mint' : 'butter'),
        txt(58, 316, 'Ravi', 16),
        mono(156, 316, fresh ? '9c2e' : 'f3a9', 17, 'middle'),
        mono(282, 316, fresh ? 'bc99642d' : 'cc581744', 17, 'middle'),
      );
    },
  ],
  [
    'Recap',
    10,
    'In an interview, say “a salted, slow hash”. Then explain which attack each word stops. Never say “encrypt the passwords”.',
    recap([
      ['Store', 'a hash, not the password'],
      ['Salt', 'stops ready-made lists'],
      ['Slow hash', 'makes guessing costly'],
      ['Use', 'Argon2id or bcrypt'],
      ['Login', 'hash again and compare'],
      ['Forgotten', 'reset, never reveal'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Storing passwords',
    summary: 'Hashing, salt, and why never to keep the real one',
    scenes: SCENES,
    more: [
      ['#passkeys', 'Passkeys'],
      ['#jwt', 'How JWT works'],
    ],
  },
  words: {
    'passwords-stuffing': [
      'Credential stuffing',
      'Trying names and passwords leaked from one site on many other sites. It works because people repeat passwords.',
    ],
    'passwords-hash': [
      'Hash',
      'A fixed-length result worked out from any input. Change one letter and the result looks completely different. Here we show only its first 8 characters.',
      'hash-tables',
    ],
    'passwords-rainbow': [
      'Rainbow table',
      'Made in advance for one kind of hash. It saves space by keeping only parts of the list, and working out the rest when needed.',
    ],
    'passwords-salt': [
      'Salt',
      'A random value, different for each user. It is not a secret. Its job is to make every stored hash unique. Real ones are longer, often 16 bytes.',
    ],
    'passwords-argon': [
      'Argon2id',
      'A password hash that lets you set how much time and memory each try needs. That makes thousands of tries side by side expensive.',
    ],
    'passwords-bcrypt': [
      'bcrypt',
      'A slow password hash from 1999. It makes its own salt. Most versions ignore anything after the first 72 bytes of a password.',
    ],
  },
  questions: [
    [
      'Why not encrypt passwords instead of hashing them?',
      [
        'Encryption can be undone by anyone who has the key.',
        'If the table leaks, the key may leak too, and then every password is readable.',
        'A login check never needs the original, only a comparison.',
        'So choose something that cannot be run backwards.',
      ],
    ],
    [
      'The salt is stored next to the hash. If both leak, what is it still good for?',
      [
        'Ready-made tables do not work, because they were made without that salt.',
        'Equal passwords no longer show up as equal hashes.',
        'The thief must attack each user separately.',
        'It does not save a weak password. A slow hash and a good password do that.',
      ],
    ],
    [
      'How would you move an old table of plain SHA-256 hashes to Argon2id?',
      [
        'You cannot convert the hashes back into passwords.',
        'Wrap them at once: store Argon2id of the old hash, with a new salt.',
        'At the next login, hash the typed password directly and replace the wrapped one.',
        'Keep a field that says which method each row uses.',
      ],
    ],
    [
      'How slow should the hash be?',
      [
        'As slow as your login can bear, often a few tenths of a second or less.',
        'Measure on your own servers, and raise it as machines get faster.',
        'Too slow is also a risk: many logins at once can use up your servers.',
        'Add rate limiting on the login page too.',
      ],
    ],
  ],
};
