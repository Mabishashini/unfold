import { term } from '../../content/terms';
import { clamp, recap, tag, txt, type Scene } from '../../draw';
import { ALERT, bar, fade, J, left, node, range, wire } from '../../stories/kit';
import { ball, during, follow, move, person, shape } from '../../stories/shapes';
import type { Page } from '..';

const GREEN = '#3fa27f';
const PINK = '#d9578f';
const GOLD = '#d99a2b';
const mono = (x: number, y: number, t: string, z = 14, at = 'middle') =>
  `<text x="${x}" y="${y}" text-anchor="${at}" xml:space="preserve" style="font:500 ${z}px 'Geist Mono',monospace">${t}</text>`;
const cross = (x: number, y: number) => shape(`M${x - 8} ${y - 8}l16 16M${x + 8} ${y - 8}l-16 16`, 'none', { line: PINK, w: 5 });
/** Pink is private, green is public, gold is one shared secret key. */
const key = (x: number, y: number, color = PINK, z = 1) =>
  `<g transform="translate(${x} ${y}) scale(${z})">${shape('M-30 0a10 10 0 1 0 20 0a10 10 0 1 0 -20 0M-10 0H30M20 0V10M29 0V9', 'none', { line: color, w: 6 })}</g>`;
/** A padlock, centred on its body. */
const lock = (x: number, y: number, color = GOLD, open = false, z = 1) =>
  `<g transform="translate(${x} ${y}) scale(${z})">${shape(open ? 'M-13 -14V-28a13 13 0 0 1 25 -5' : 'M-13 -14V-24a13 13 0 0 1 26 0V-14', 'none', { line: color, w: 6 })}${shape('M-16 -15h32q6 0 6 6v22q0 6 -6 6h-32q-6 0 -6 -6v-22q0 -6 6 -6z', color)}<circle r="4.5" cy="2" fill="#fff"/></g>`;
/** A real 2,048-bit RSA number, made for this story. Its two prime factors were thrown away. */
const RSA =
  '179357691739747306385502492103279372725074705837870015033224797106528451703617842878687679247432546970961108843983447452' +
  '748041147080908772620964310085571366127105899488375140714392174481512937868314034291750919164574002787272480785606355426' +
  '902064927042421832694169476651101497983571111044571315981912781069653566677516027731295773754339634036875007491180543809' +
  '888604046428452376304694847700974727423358264511988034130563883136597010774931152397171623891216692105479227646698093142' +
  '247314154230386141401117937782149126900143345180749864738258060470530664836281589118740342228673131862349148342074683793' +
  '86011570080774401';
const digits = (row: number) => RSA.slice(row * 36, row * 36 + 36);

const SCENES: Scene[] = [
  [
    'The key problem',
    9,
    'Asha sends Ravi a locked message. He needs the key too. But whoever carries the key can copy it.',
    (s) => {
      const box = move(s, 0.5, 2.5, [64, 158], [308, 158]);
      const k = move(s, 3, 5, [64, 158], [240, 158]);
      const open = s > 6;
      return J(
        person(52, 20, 'Asha', 'mint', 0.9),
        person(308, 20, 'Ravi', 'sky', 0.9),
        shape('M84 172H276', 'none', { line: 'line', w: 1.5, more: 'stroke-dasharray="3 7"' }),
        lock(box[0], box[1], GOLD, false, 0.95),
        s > 1.5 && lock(...move(s, 1.5, 2.6, [180, 158], [134, 282]), open ? PINK : GOLD, open, 1),
        s > 3 && key(k[0], k[1] - 2, GOLD, 1),
        s > 4 && key(...move(s, 4, 5.2, [180, 158], [216, 282]), GOLD, 1),
        txt(180, 218, 'Someone in the middle', 15),
        s > 6.2 && tag(s, 6.2, 180, 330, 'Reads everything', 20),
      );
    },
  ],
  [
    'Two keys',
    11.5,
    `So Ravi makes a pair. His ${term('public-key-public', 'public key')} can go to everyone. What it locks, only his ${term('public-key-private', 'private key')} can open.`,
    (s) => {
      const box = move(s, 4.2, 6.4, [64, 170], [290, 170]);
      const shut = s > 3.4;
      const opened = s > 8;
      return J(
        person(52, 16, 'Asha', 'mint', 0.85),
        person(308, 16, 'Ravi', 'sky', 0.85),
        key(
          ...follow(
            s,
            [0.5, 2.3, 2.8, 3.4],
            [
              [294, 120],
              [70, 120],
              [70, 120],
              [70, 126],
            ],
          ),
          GREEN,
          1,
        ),
        key(...move(s, 0.9, 2.7, [294, 120], [84, 284]), GREEN, 1),
        s > 2.4 && lock(box[0], box[1] + 24, GREEN, !shut || opened, 1),
        key(...move(s, 7, 7.9, [300, 284], [290, 256]), PINK, 1.1),
        fade(s, 0.6, 300, 318, 'never leaves', 15),
        s > 5.2 && lock(150, 284, GREEN, false, 0.9),
        txt(118, 332, 'Someone else', 15),
        s > 9 && cross(200, 282),
      );
    },
  ],
  [
    'With small numbers',
    13.5,
    'Asha’s message is 4. She uses Ravi’s public numbers, 3 and 33, and sends only a remainder. His private number, 7, brings the 4 back.',
    (s) => {
      const step = (a: number, x: number, y: number, t: string, sub: string, c: string) =>
        s > a && during(s, a, 99, node(x, y, t, { c, w: 156, h: 58, z: 17, sub }));
      const [x, y] = move(s, 5, 6.8, [92, 306], [268, 306]);
      return J(
        txt(92, 28, 'Asha locks', 16),
        txt(268, 28, 'Ravi opens', 16),
        ball(92, 66, 4, { c: 'mint', r: 24, z: 22 }),
        wire([92, 92], [92, 116], s > 0.8),
        step(0.8, 92, 148, '4 × 4 × 4 = 64', 'three 4s, multiplied', 'butter'),
        wire([92, 180], [92, 202], s > 2.6),
        step(2.6, 92, 234, '64 = 33 + 31', 'remainder by 33', 'butter'),
        s > 4.2 && ball(x, y, 31, { c: 'hot', r: 24, z: 20 }),
        s > 7 && wire([268, 280], [268, 266], true),
        step(7, 268, 234, '31 × 31 × 31 ...', 'seven 31s, multiplied', 'lav'),
        s > 9 && wire([268, 202], [268, 180], true),
        step(9, 268, 148, '27,512,614,111', 'remainder by 33', 'lav'),
        s > 10.8 && wire([268, 116], [268, 94], true),
        s > 10.8 && during(s, 10.8, 99, ball(268, 66, 4, { c: 'mint', r: 24, z: 22 })),
      );
    },
  ],
  [
    'Why thieves cannot',
    11,
    `To find the 7, a thief must split 33 into 3 × 11. Easy. A real ${term('public-key-rsa', 'RSA')} number often has 617 digits. No known computer can split it.`,
    (s) => {
      const k = clamp((s - 0.5) / 1.2);
      const shown = clamp((s - 2.6) / 2.6) * 18;
      return J(
        k < 1 && ball(180, 44, k > 0 ? '' : 33, { c: 'butter', r: 26, z: 20 }),
        k > 0 &&
          J(ball(180 - 56 * k, 44, k > 0.5 ? 3 : '', { c: 'mint', r: 24, z: 20 }), ball(180 + 56 * k, 44, k > 0.5 ? 11 : '', { c: 'mint', r: 24, z: 20 })),
        k >= 1 && txt(180, 51, '×', 22),
        s > 2.6 && during(s, 2.6, 99, bar(20, 84, 320, 228, 'card')),
        range(18).map((i) => i < shown && mono(39, 103 + i * 12, digits(i), 13, 'start')),
        s > 5.4 && s < 8.6 && shape(`M${40 + 280 * ((s * 0.9) % 1)} 90V306`, 'none', { line: PINK, w: 3 }),
        fade(s, 6, 180, 340, '617 digits. Split it?', 17, ALERT),
      );
    },
  ],
  [
    'Signing',
    11,
    `Now the other way round. Ravi ${term('public-key-sign', 'signs')} with his private key. Anyone can check with the public one: it is from Ravi, and nothing was changed.`,
    (s) => {
      const fake = s > 7;
      const signed = s > 2;
      return J(
        shape('M74 30h212q14 0 14 14v140q0 14 -14 14h-212q-14 0 -14 -14v-140q0 -14 14 -14z', 'card', { line: 'line', w: 2 }),
        left(82, 70, 'Pay Meena', 19),
        fake && bar(78, 86, 98, 36, 'alarm'),
        left(84, 111, fake ? '₹5,000' : '₹500', 21),
        signed && shape('M206 160c8 -26 14 -26 12 0s10 -22 14 -4s8 -10 14 -2s10 0 22 -4', 'none', { line: PINK, w: 3.5 }),
        signed && txt(122, 168, 'Signed, Ravi', 15),
        s < 3.6 &&
          key(
            ...follow(
              s,
              [0.4, 1.8, 2.4, 3.4],
              [
                [180, 300],
                [236, 180],
                [236, 180],
                [180, 300],
              ],
            ),
            PINK,
            1.2,
          ),
        s < 3.6 && txt(84, 306, 'Ravi’s private', 15),
        s > 3.8 && during(s, 3.8, 99, J(key(106, 262, GREEN, 1.3), txt(106, 306, 'Ravi’s public', 15))),
        s > 4.4 && wire([158, 262], [158 + 50 * clamp((s - 4.4) / 0.7), 262], true),
        s > 5.2 &&
          during(
            s,
            5.2,
            99,
            node(274, 262, fake && s > 8 ? 'no match' : fake ? 'check again' : 'match', { c: fake && s > 8 ? 'alarm' : 'mint', w: 116, h: 54, z: 17 }),
          ),
        s > 8.4 && txt(180, 342, 'Changed after signing', 16, ALERT),
      );
    },
    'passkeys',
  ],
  [
    'Best of both',
    12.5,
    `Public key maths is slow, and fits only tiny messages. So use it once, to share a fast ${term('public-key-sym', 'symmetric key')}. That key locks everything else.`,
    (s) => {
      const [x, y] = move(s, 1.6, 3.6, [70, 176], [290, 176]);
      const both = s > 4.6;
      return J(
        person(52, 16, 'Asha', 'mint', 0.8),
        person(308, 16, 'Ravi', 'sky', 0.8),
        txt(180, 60, 'Slow, once', 18),
        s < 4.6 ? J(bar(x - 50, y - 30, 100, 60, 'mint'), key(x, y, GOLD, 1.1), s > 1 && lock(x + 48, y - 20, GREEN, false, 0.62)) : '',
        both && key(290, 176, GOLD, 1.2),
        s > 1.6 && key(70, 176, GOLD, 1.2),
        fade(s, 5, 180, 182, 'same key', 16),
        bar(20, 240, 320, 62, 'card'),
        s > 5.6 &&
          range(7).map((i) => {
            const q = (s - 5.6 - i * 0.24) / 1.5;
            const at = q % 1.12;
            return q > 0 && at < 1 && bar(28 + at * 264, 250, 40, 42, 'butter', Math.min(1, at * 6, (1 - at) * 6));
          }),
        fade(s, 5.8, 180, 332, 'Fast, for all the data', 18),
      );
    },
    'https',
  ],
  [
    'Recap',
    9.5,
    'In an interview, keep the directions clear: lock with the other person’s public key, sign with your own private key.',
    recap([
      ['Public key', 'give it to everyone'],
      ['Private key', 'never share it'],
      ['To send a secret', 'lock with their public key'],
      ['To sign', 'use your private key'],
      ['Strong because', 'splitting is very hard'],
      ['In real life', 'mixed with a fast key'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Public key encryption',
    summary: 'Two keys that undo each other',
    scenes: SCENES,
    more: [
      ['#https', 'HTTPS'],
      ['#passkeys', 'Passkeys'],
    ],
  },
  words: {
    'public-key-public': ['Public key', 'The half you share. Others use it to lock messages for you, and to check your signatures.'],
    'public-key-private': ['Private key', 'The half you keep. It opens what the public key locked, and it makes your signatures.'],
    'public-key-rsa': [
      'RSA',
      'A public key system from 1977. With 2,048 bits, its number has 617 digits. Real use also mixes in random padding. Large quantum computers could break it one day, so new methods are being added.',
    ],
    'public-key-sign': ['Sign', 'In practice, the message is hashed first, and the private key is used on that short hash.', 'passwords'],
    'public-key-sym': [
      'Symmetric key',
      'One secret key that both locks and opens. AES is the best-known kind. It is very fast, but both sides must already share the key.',
      'https',
    ],
  },
  questions: [
    [
      'Why not use public key encryption for everything?',
      [
        'It is far slower than a symmetric method such as AES.',
        'RSA can only lock a message smaller than its own number.',
        'So systems share or agree on a symmetric key first, then use that for the data.',
        'This is called hybrid encryption. HTTPS and chat apps use the idea.',
      ],
    ],
    [
      'How do you know that a public key really belongs to Ravi?',
      [
        'The maths alone cannot tell you. Someone could hand you their own key and say it is his.',
        'Check it another way, such as comparing a code in person.',
        'Or trust someone who signed it. On the web, that is a certificate.',
      ],
    ],
    [
      'Is signing the same as encrypting?',
      [
        'No. A signed message can still be read by everyone.',
        'A signature shows who made it and that it was not changed.',
        'To keep it secret as well, sign it and encrypt it.',
      ],
    ],
  ],
};
