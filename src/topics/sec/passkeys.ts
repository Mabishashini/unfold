import { term } from '../../content/terms';
import { clamp, recap, tag, txt, type Point, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, J, left, node, range, wire } from '../../stories/kit';
import { during, follow, move, person, shape } from '../../stories/shapes';
import type { Page } from '..';

const GREEN = '#3fa27f';
const PINK = '#d9578f';
const mono = (x: number, y: number, t: string, z = 14, at = 'start') =>
  `<text x="${x}" y="${y}" text-anchor="${at}" xml:space="preserve" style="font:500 ${z}px 'Geist Mono',monospace">${t}</text>`;
const tick = (x: number, y: number) => shape(`M${x - 9} ${y}l7 7l12 -14`, 'none', { line: GREEN, w: 4.5 });
const cross = (x: number, y: number, z = 8) =>
  shape(`M${x - z} ${y - z}l${2 * z} ${2 * z}M${x + z} ${y - z}l${-2 * z} ${2 * z}`, 'none', { line: PINK, w: 4.5 });
/** Pink is the private key, green the public one. */
const key = (x: number, y: number, color = PINK, z = 1) =>
  `<g transform="translate(${x} ${y}) scale(${z})">${shape('M-30 0a10 10 0 1 0 20 0a10 10 0 1 0 -20 0M-10 0H30M20 0V10M29 0V9', 'none', { line: color, w: 6 })}</g>`;
const phone = (x: number, y: number, w = 120, h = 210) =>
  J(
    shape(`M${x - w / 2 + 20} ${y}h${w - 40}q20 0 20 20v${h - 40}q0 20 -20 20h${40 - w}q-20 0 -20 -20v${40 - h}q0 -20 20 -20z`, 'mint'),
    shape(`M${x - 12} ${y + 13}h24`, 'none', { line: '#8d76c4', w: 3.5 }),
  );
const browser = (x: number, y: number, w: number, h: number, url: string, c = 'lav') =>
  J(
    shape(`M${x + 14} ${y}h${w - 28}q14 0 14 14v${h - 28}q0 14 -14 14h${28 - w}q-14 0 -14 -14v${28 - h}q0 -14 14 -14z`, 'card', { line: 'line', w: 2 }),
    bar(x + 10, y + 10, w - 20, 28, c),
    mono(x + 16, y + 29, url, w < 200 ? 13 : 15),
  );
/** A fingerprint made of curved lines. `k` is how much has been read. */
const finger = (x: number, y: number, k: number) =>
  range(4)
    .map((i) => {
      const r = 6 + i * 6;
      return shape(`M${x - r} ${y + 12}V${y}a${r} ${r} 0 0 1 ${2 * r} 0V${y + 12}`, 'none', { line: k * 4 > i ? PINK : '#8d76c4', w: 2.5 });
    })
    .join('');

const SCENES: Scene[] = [
  [
    'A fake page',
    9,
    `This looks like Asha’s bank, but look at the address. She types her password, and a thief has it. This is ${term('passkeys-phishing', 'phishing')}.`,
    (s) => {
      const [x, y] = move(s, 4, 5.8, [180, 169], [164, 284]);
      return J(
        browser(36, 14, 288, 196, 'mybank-help.example', s > 6.4 ? 'alarm' : 'lav'),
        txt(180, 86, 'My Bank', 22),
        txt(180, 120, 'Password', 15),
        bar(84, 144, 192, 50, 'sky'),
        range(8).map((i) => s > 0.5 + i * 0.35 && s < 4 && dot(103 + i * 22, 169, 6, '#4b2340')),
        wire([164, 212], [164, 256], s > 4),
        person(64, 246, '', 'peach', 1),
        txt(64, 342, 'Thief', 15),
        s > 4 && node(x, y, 'lotus-77', { c: 'hot', w: 100, h: 46, z: 17 }),
        fade(s, 6.4, 292, 282, 'Real address:', 15),
        fade(s, 6.4, 292, 308, 'mybank.example', 15),
      );
    },
  ],
  [
    'A pair of keys',
    8,
    'With a passkey, Asha’s phone makes two matching keys for this one site. The public key goes to the bank. The private key never does.',
    (s) => {
      const pub = follow(
        s,
        [0.5, 1.5, 3, 5],
        [
          [98, 150],
          [98, 110],
          [98, 110],
          [290, 158],
        ],
      );
      const pri = move(s, 0.5, 1.5, [98, 150], [98, 200]);
      return J(
        wire([164, 158], [226, 158], s > 5),
        phone(98, 40, 132, 250),
        txt(98, 318, 'Asha’s phone', 16),
        node(290, 158, '', { c: 'sky', w: 120, h: 118 }),
        txt(290, 242, 'mybank.example', 15),
        s > 0.5 && J(key(pri[0], pri[1], PINK, 1.35), key(pub[0], pub[1], GREEN, 1.35)),
        fade(s, 1.8, 98, 240, 'private', 16),
        fade(s, 5.2, 290, 196, 'public', 16),
        fade(s, 2, 98, 84, 'for My Bank', 15),
      );
    },
    'public-key',
  ],
  [
    'Prove it',
    12,
    `To log in, the bank sends a new random number. Asha’s finger unlocks the key, the phone ${term('passkeys-sign', 'signs')} the number, and the bank checks it.`,
    (s) => {
      const P: Point = [144, 92];
      const B: Point = [236, 92];
      return J(
        wire(P, B),
        wire([144, 236], [236, 236]),
        phone(80, 30, 128, 260),
        txt(80, 318, 'Phone', 16),
        bar(232, 30, 116, 260, 'sky'),
        txt(290, 318, 'Bank', 16),
        during(s, 0.3, 99, txt(290, 98, '84 193', 20)),
        s > 0.8 && s < 2.4 && dot(...move(s, 0.8, 2.3, B, P), 7),
        during(s, 2.4, 99, txt(80, 98, '84 193', 20)),
        finger(80, 146, clamp((s - 3.2) / 1.4)),
        s > 4.8 && during(s, 4.8, 99, key(80, 196, PINK, 1.1)),
        s > 5.6 && during(s, 5.6, 99, node(80, 240, 'signature', { c: 'hot', w: 98, h: 40 })),
        s > 6.2 && s < 7.7 && dot(...move(s, 6.2, 7.6, [144, 236], [236, 236]), 7),
        s > 7.7 && during(s, 7.7, 99, node(290, 240, 'signature', { c: 'hot', w: 98, h: 40 })),
        key(290, 160, GREEN, 1.1),
        s > 8.8 && tick(290, 198),
        s > 9.2 && tag(s, 9.2, 185, 338, 'Logged in', 17),
      );
    },
  ],
  [
    'The fake page again',
    10,
    'The browser tells the phone the real address of the page. There is no passkey for the fake one, so there is nothing to sign.',
    (s) =>
      J(
        (
          [
            ['mybank.example', 20, 0.5],
            ['mybank-help.example', 196, 4.2],
          ] as const
        ).map(([url, y, a], i) => {
          const back = s > a + 2.3;
          return J(
            wire([196, y + 78], [248, y + 78], s > a + 1.2),
            browser(10, y, 188, 130, url),
            txt(104, y + 78, 'My Bank', 19),
            phone(296, y - 6, 92, 142),
            s > a && s < a + 1.2 && dot(...move(s, a, a + 1.2, [200, y + 78], [248, y + 78]), 7),
            back && (i ? J(cross(296, y + 62, 13), txt(296, y + 108, 'no key', 15)) : J(key(296, y + 62, PINK, 1.05), txt(296, y + 108, 'found', 15))),
            s > a + 3 && during(s, a + 3, 99, node(104, y + 106, i ? 'nothing to steal' : 'logged in', { c: i ? 'peach' : 'mint', w: 138, h: 32 })),
          );
        }),
      ),
  ],
  [
    'If the bank leaks',
    8.5,
    'Thieves who copy the bank’s table get only public keys. A public key can check a signature, but it cannot make one.',
    (s) =>
      J(
        txt(90, 34, 'Bank’s table', 16),
        ['Asha', 'Ravi', 'Meena'].map((n, i) => {
          const a = 0.5 + i * 0.7;
          const [x, y] = move(s, a, a + 1.5, [118, 70 + i * 52], [270, 70 + i * 52]);
          return J(bar(14, 48 + i * 52, 154, 44, 'butter'), left(28, 75 + i * 52, n, 16), key(122, 70 + i * 52, GREEN, 0.95), s > a && key(x, y, GREEN, 0.95));
        }),
        person(292, 204, 'Thief', 'peach', 0.95),
        s > 3.6 && wire([240, 250], [240 - 52 * clamp((s - 3.6) / 0.8), 250], true),
        node(106, 250, 'Log in as Asha', { c: s > 5 ? 'alarm' : 'sky', w: 156, h: 76, z: 17, sub: s > 5 ? 'refused' : 'sign this number' }),
        s > 5 && cross(210, 218),
        fade(s, 5.8, 106, 322, 'Needs the private key', 16, ALERT),
      ),
  ],
  [
    'A lost phone',
    9.5,
    `Many passkeys are copied, encrypted, to your other devices by a ${term('passkeys-manager', 'password manager')}. So that account, and how you recover it, must be well protected.`,
    (s) => {
      const up = clamp((s - 0.6) / 1.4);
      const down = clamp((s - 5) / 1.5);
      const lost = s > 3.6;
      return J(
        shape('M118 112a30 30 0 0 1 8 -58a46 46 0 0 1 86 -6a34 34 0 0 1 34 64z', 'lav'),
        wire([92, 180], [140, 118]),
        wire([268, 180], [220, 118]),
        `<g opacity="${lost ? 0.35 : 1}">${phone(72, 186, 92, 138)}${key(72, 252, PINK, 1)}</g>`,
        phone(288, 186, 92, 138),
        s > 0.6 && key(72 + 108 * up, 252 - 166 * up, PINK, 1),
        s > 5 && key(180 + 108 * down, 86 + 166 * down, PINK, 1),
        lost && cross(72, 252, 20),
        txt(72, 346, lost ? 'Lost' : 'Old phone', 15),
        txt(288, 346, 'New phone', 15),
        fade(s, 2.2, 304, 62, 'Encrypted', 16),
        fade(s, 2.2, 304, 84, 'copy', 16),
        s > 7 && during(s, 7, 99, node(180, 222, 'Recovery', { c: 'butter', w: 104, h: 58, z: 16, sub: 'the weak spot' })),
      );
    },
  ],
  [
    'Recap',
    9.5,
    'If a site offers passkeys, set one up, on two devices if you can. In an interview, stress “tied to the address”.',
    recap([
      ['Private key', 'never goes to the site'],
      ['Public key', 'the site keeps it'],
      ['Each login', 'signs a new number'],
      ['Fake site', 'no key, so no login'],
      ['Watch out for', 'account recovery'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Passkeys',
    summary: 'Logging in with nothing to steal',
    scenes: SCENES,
    more: [
      ['#public-key', 'Public key encryption'],
      ['#passwords', 'Storing passwords'],
    ],
  },
  words: {
    'passkeys-phishing': ['Phishing', 'Tricking someone into giving a secret to a fake page or message that looks real.'],
    'passkeys-sign': ['Sign', 'Work out a value from the message and the private key. Anyone with the public key can check it, but not make it.', 'public-key'],
    'passkeys-manager': [
      'Password manager',
      'Such as the ones from Apple or Google, or a separate app. Some passkeys stay in one device instead, such as a hardware security key.',
    ],
  },
  questions: [
    [
      'Why do passkeys stop phishing when one-time codes by SMS do not?',
      [
        'A person can read a code aloud, or type it into a fake page, which passes it on quickly.',
        'A passkey belongs to one domain, and the browser checks the real one.',
        'There is nothing for the person to type or to give away.',
      ],
    ],
    [
      'Does the bank receive Asha’s fingerprint?',
      [
        'No. The fingerprint is checked on the phone only.',
        'It just unlocks the private key. A PIN does the same job.',
        'The bank sees a signature and a note that the user was checked.',
      ],
    ],
    [
      'Why must the number be new and random at each login?',
      [
        'Otherwise someone could record an old answer and send it again. That is a replay attack.',
        'The server remembers the number it sent, for a short time.',
        'It accepts only a signature over that exact number.',
      ],
    ],
  ],
};
