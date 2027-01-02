import { term } from '../../content/terms';
import { card, clamp, recap, show, tag, txt, type Point, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, J, left, node, range, trip, wire } from '../../stories/kit';
import { during, follow, move, person, shape } from '../../stories/shapes';
import type { Page } from '..';

const GREEN = '#3fa27f';
const PINK = '#d9578f';
const mono = (x: number, y: number, t: string, z = 14, at = 'start') =>
  `<text x="${x}" y="${y}" text-anchor="${at}" xml:space="preserve" style="font:500 ${z}px 'Geist Mono',monospace">${t}</text>`;
const tick = (x: number, y: number) => shape(`M${x - 9} ${y}l7 7l12 -14`, 'none', { line: GREEN, w: 4.5 });
const cross = (x: number, y: number) => shape(`M${x - 8} ${y - 8}l16 16M${x + 8} ${y - 8}l-16 16`, 'none', { line: PINK, w: 4.5 });
const key = (x: number, y: number, color = PINK, z = 1) =>
  `<g transform="translate(${x} ${y}) scale(${z})">${shape('M-30 0a10 10 0 1 0 20 0a10 10 0 1 0 -20 0M-10 0H30M20 0V10M29 0V9', 'none', { line: color, w: 6 })}</g>`;
/** A browser window with its address. */
const browser = (x: number, y: number, w: number, h: number, url: string) =>
  J(
    shape(`M${x + 14} ${y}h${w - 28}q14 0 14 14v${h - 28}q0 14 -14 14h${28 - w}q-14 0 -14 -14v${28 - h}q0 -14 14 -14z`, 'card', { line: 'line', w: 2 }),
    bar(x + 10, y + 10, w - 20, 28, 'lav'),
    mono(x + 22, y + 29, url),
  );

const SCENES: Scene[] = [
  [
    'The old way',
    8,
    'Planner, a small app, wants to read Asha’s calendar. She could give it her Google password. But that opens everything.',
    (s) => {
      const A: Point = [180, 92];
      const P: Point = [70, 176];
      const G: Point = [284, 176];
      return J(
        person(180, 16, '', 'mint', 0.85),
        txt(240, 56, 'Asha', 15),
        wire(A, [70, 154]),
        wire([116, 180], [240, 180]),
        trip(s, 0.5, [A, [80, 150]], 'password', 1, 1.4),
        trip(
          s,
          2.3,
          [
            [116, 180],
            [240, 180],
          ],
          'password',
          1,
          1.4,
        ),
        node(P[0], 180, 'Planner', { c: 'butter', w: 92, h: 52 }),
        node(G[0], 180, 'Google', { c: 'sky', w: 88, h: 52 }),
        ['Calendar', 'Mail', 'Files'].map((t, i) => {
          const x = 64 + i * 116;
          const a = 4 + i * 0.9;
          const on = s > a;
          return J(wire([284, 206], [x, 274], on), node(x, 302, t, { c: on ? (i ? 'alarm' : 'mint') : 'card', w: 104, h: 56, z: 16, sub: on ? 'open' : '' }));
        }),
      );
    },
  ],
  [
    'A limited key',
    12,
    `With ${term('oauth-def', 'OAuth')}, Google gives Planner a separate key, an ${term('oauth-token', 'access token')}. It opens only what Asha allowed, and she can cancel it.`,
    (s) => {
      const home: Point = [74, 236];
      const [x, y] = follow(s, [0.5, 2, 3, 4.5, 5.5, 7, 7.9, 9.2], [home, [196, 86], [196, 86], home, home, [196, 262], [196, 262], home]);
      const dead = s > 8.6;
      return J(
        node(74, 174, 'Planner', { c: 'butter', w: 112, h: 62, z: 17 }),
        (
          [
            ['Calendar', 86],
            ['Mail', 262],
          ] as const
        ).map(([t, v], i) => {
          const on = i ? s > 7 : s > 2 && s < 9.4;
          return J(node(290, v, t, { c: on ? (i ? 'alarm' : 'mint') : 'card', w: 116, h: 92, z: 18, sub: on ? (i ? 'refused' : 'open') : 'locked' }));
        }),
        key(x, y, dead ? '#b9a9c9' : PINK, 1.15),
        dead && cross(74, 236),
        s > 9.4 && tag(s, 9.4, 88, 310, 'Cancelled', 18),
      );
    },
  ],
  [
    'Step 1: go to Google',
    9,
    'Asha taps “Continue with Google”. Planner sends her browser to Google, with a note: which app is asking, and for what.',
    (s) => {
      const there = s > 3.2;
      const [x] = move(s, 1.8, 3.2, [112, 52], [240, 52]);
      return J(
        wire([116, 52], [240, 52]),
        node(66, 52, 'Planner', { c: 'butter', w: 100, h: 54, z: 16 }),
        node(292, 52, 'Google', { c: 'sky', w: 100, h: 54, z: 16 }),
        s > 1.8 && s < 3.2 && dot(x, 52, 8),
        browser(24, 112, 312, 230, there ? 'accounts.google.com' : 'planner.example'),
        !there && node(180, 244, 'Continue with Google', { c: s > 1.2 ? 'hot' : 'sky', w: 212, h: 54, z: 17 }),
        there &&
          (
            [
              ['client_id', 'planner'],
              ['scope', 'calendar.readonly'],
              ['redirect_uri', 'planner.example/back'],
              ['state', 'k29x'],
            ] as const
          ).map(([a, b], i) => during(s, 3.5 + i * 0.9, 99, J(mono(42, 190 + i * 36, a, 13), mono(318, 190 + i * 36, b, 13, 'end')))),
        there && fade(s, 3.5, 180, 328, 'Sent in the web address', 15, ALERT),
      );
    },
  ],
  [
    'Step 2: log in, agree',
    10,
    `She types her password only on Google’s own page. Then she sees the ${term('oauth-scope', 'scopes')}: exactly what Planner may do.`,
    (s) => {
      const second = s > 3.4;
      const pressed = s > 7;
      return J(
        browser(44, 14, 272, 332, 'accounts.google.com'),
        !second &&
          J(
            txt(180, 104, 'Password', 18),
            bar(74, 128, 212, 50, 'sky'),
            range(8).map((i) => s > 0.5 + i * 0.24 && dot(98 + i * 24, 153, 6, '#4b2340')),
            node(180, 226, 'Next', { c: s > 2.8 ? 'hot' : 'lav', w: 110, h: 46 }),
          ),
        second &&
          J(
            txt(180, 92, 'Planner wants to:', 18),
            during(s, 3.8, 99, J(bar(64, 116, 232, 54, 'mint'), left(106, 148, 'See your calendar', 16), tick(86, 143))),
            during(s, 5, 99, J(txt(180, 212, 'No mail, no files', 16))),
            node(112, 292, 'Cancel', { c: 'sky', w: 96, h: 48, z: 16 }),
            node(234, 292, 'Allow', { c: pressed ? 'hot' : 'lav', w: 120, h: 48, z: 17 }),
            s > 7 &&
              s < 7.6 &&
              `<circle cx="234" cy="292" r="${20 + (s - 7) * 60}" fill="none" stroke="${PINK}" stroke-width="3" opacity="${1 - (s - 7) / 0.6}"/>`,
          ),
      );
    },
  ],
  [
    'Step 3: a code',
    8,
    `Google sends her browser back to Planner with a short ${term('oauth-code', 'code')}. This is not the key yet. It works once, for a few minutes.`,
    (s) =>
      J(
        wire([284, 82], [284, 158]),
        wire([250, 188], [110, 188]),
        node(284, 54, 'Google', { c: 'sky', w: 116, h: 58, z: 17 }),
        node(284, 188, 'Asha’s browser', { c: 'mint', w: 132, h: 60, z: 16 }),
        node(64, 188, 'Planner', { c: s > 4 ? 'hot' : 'butter', w: 96, h: 60, z: 16, sub: s > 4 ? 'has a code' : '' }),
        trip(
          s,
          0.5,
          [
            [284, 82],
            [284, 160],
          ],
          'code',
          1,
          1.3,
        ),
        trip(
          s,
          2.4,
          [
            [218, 188],
            [112, 188],
          ],
          'code',
          1,
          1.5,
        ),
        during(s, 2, 99, browser(20, 262, 320, 76, 'planner.example/back')),
        during(s, 2.4, 99, mono(42, 322, '?code=4x7Kq&amp;state=k29x')),
        fade(s, 5, 96, 58, 'Same “state” as sent?', 16),
        fade(s, 5.5, 96, 84, 'Then it is our login', 15),
      ),
  ],
  [
    'Step 4: swap it',
    8.5,
    'Planner’s server sends the code straight to Google and gets the access token. The token never passes through the browser.',
    (s) =>
      J(
        wire([190, 88], [190, 262]),
        wire([278, 88], [278, 262]),
        node(234, 56, 'Google', { c: 'sky', w: 200, h: 62, z: 18 }),
        node(234, 296, 'Planner’s server', { c: 'butter', w: 200, h: 66, z: 17 }),
        node(62, 176, 'Browser', { c: 'mint', w: 100, h: 68, z: 16, sub: 'sees nothing', o: 0.55 }),
        trip(
          s,
          0.5,
          [
            [190, 262],
            [190, 88],
          ],
          'code + app secret',
          0,
          2.2,
        ),
        trip(
          s,
          3.6,
          [
            [278, 88],
            [278, 262],
          ],
          'access token',
          1,
          2.2,
        ),
        s > 6 && during(s, 6, 99, key(84, 296, PINK, 1.3)),
      ),
  ],
  [
    'A stolen code',
    9.5,
    'But on a phone, a bad app may manage to catch the code. It asks Google for the token. How can Google tell them apart?',
    (s) =>
      J(
        wire([150, 84], [84, 232]),
        wire([210, 84], [276, 232]),
        node(180, 54, 'Google', { c: 'sky', w: 130, h: 60, z: 18 }),
        node(78, 268, 'Planner', { c: 'butter', w: 116, h: 72, z: 17, sub: s > 2.3 ? 'has the code' : '' }),
        node(282, 268, 'Bad app', { c: 'peach', w: 116, h: 72, z: 17, sub: s > 4 ? 'has the code too' : '' }),
        trip(
          s,
          0.5,
          [
            [150, 84],
            [84, 232],
          ],
          'code',
          1,
          1.6,
        ),
        s > 2.5 && shape(`M138 268H${138 + 84 * clamp((s - 2.5) / 1.3)}`, 'none', { line: PINK, w: 3, more: 'stroke-dasharray="2 8"' }),
        trip(
          s,
          5,
          [
            [84, 232],
            [150, 84],
          ],
          'code',
          1,
          1.6,
        ),
        trip(
          s,
          5,
          [
            [276, 232],
            [210, 84],
          ],
          'code',
          1,
          1.6,
        ),
        s > 7 && txt(180, 190, '?', 64, ALERT),
      ),
  ],
  [
    'PKCE fixes it',
    12.5,
    `With ${term('oauth-pkce', 'PKCE')}, Planner first makes a random secret and shows Google only its hash. Later it must send the secret itself. The bad app does not have it.`,
    (s) =>
      J(
        wire([140, 92], [84, 222]),
        wire([220, 92], [276, 222]),
        node(180, 54, 'Google', { c: 'sky', w: 200, h: 72, z: 18, sub: s > 2.5 ? 'keeps the hash' : '' }),
        node(78, 256, 'Planner', { c: s > 10.2 ? 'mint' : 'butter', w: 130, h: 66, z: 17, sub: s > 10.2 ? 'gets the token' : 'knows the secret' }),
        node(282, 256, 'Bad app', { c: s > 6.3 ? 'alarm' : 'peach', w: 130, h: 66, z: 17, sub: s > 6.3 ? 'refused' : 'has only the code' }),
        trip(
          s,
          0.6,
          [
            [84, 222],
            [140, 92],
          ],
          'hash',
          0,
          1.8,
        ),
        trip(
          s,
          3.6,
          [
            [276, 222],
            [220, 92],
          ],
          'code',
          1,
          1.8,
        ),
        trip(
          s,
          7.2,
          [
            [84, 222],
            [140, 92],
          ],
          'code + secret',
          1,
          1.9,
        ),
        s > 5.8 && s < 7.2 && cross(300, 54),
        s > 9.4 && tick(302, 54),
        fade(s, 9.4, 180, 330, 'hash of the secret = kept hash', 16),
      ),
    'passwords',
  ],
  [
    'The token runs out',
    13,
    `Planner sends the token with each request. It soon expires, often after an hour. A ${term('oauth-refresh', 'refresh token')} gets a new one without asking Asha again.`,
    (s) => {
      const k = s < 6 ? clamp((s - 0.5) / 4.6) : s < 9.1 ? 1 : 0;
      const C: Point[] = [
        [122, 70],
        [234, 70],
      ];
      return J(
        wire(C[0], C[1]),
        node(66, 70, 'Planner', { c: 'butter', w: 108, h: 62, z: 17 }),
        node(294, 70, 'Calendar', {
          c: s > 5.9 && s < 10.5 ? 'alarm' : 'sky',
          w: 116,
          h: 62,
          z: 17,
          sub: s > 5.9 && s < 10.5 ? '401, expired' : s > 1.7 ? '200, here it is' : '',
        }),
        [0.5, 2.5, 4.8, 9.4].map((a) => trip(s, a, C, 'token', 1, 1.1)),
        txt(218, 148, k >= 1 ? 'Access token: expired' : `Access token: ${Math.max(1, Math.ceil(60 * (1 - k)))} minutes left`, 17),
        bar(88, 164, 260, 28, 'card'),
        bar(88, 164, 260 * (1 - k), 28, 'hot'),
        shape('M44 104V290H218', 'none', { line: s > 6.2 ? PINK : 'line', w: s > 6.2 ? 2.5 : 1.6, more: 'class="wire"' }),
        node(284, 290, 'Google login', { c: 'sky', w: 128, h: 62, z: 16 }),
        s > 6.2 && s < 6.9 && dot(...move(s, 6.2, 6.9, [44, 104], [44, 290]), 7),
        trip(
          s,
          6.9,
          [
            [44, 290],
            [218, 290],
          ],
          'refresh',
          0,
          1.1,
        ),
        trip(
          s,
          8.1,
          [
            [218, 290],
            [44, 290],
          ],
          'new token',
          1,
          1,
        ),
      );
    },
    'jwt',
  ],
  [
    'But who is she?',
    9.5,
    `OAuth says what an app may do, not who the user is. ${term('oauth-oidc', 'OpenID Connect')} adds that: a signed ID token about Asha.`,
    (s) =>
      J(
        left(20, 40, 'Access token', 18),
        during(s, 0.4, 99, J(key(62, 84, PINK, 1.25), wire([112, 84], [112 + 104 * clamp((s - 0.8) / 1), 84], true))),
        node(286, 84, 'Calendar', { c: s > 1.8 ? 'mint' : 'sky', w: 120, h: 62, z: 17, sub: s > 1.8 ? 'you may read' : '' }),
        shape('M20 142H340', 'none', { line: 'line', w: 1.5, more: 'stroke-dasharray="4 7"' }),
        left(20, 176, 'ID token', 18),
        s > 3.4 && card(20, 192, 210, ['"iss": "accounts...",', '"sub": "10872",', '"name": "Asha",', '"email": "asha@..."'], show(s, 3.4), 'butter'),
        s > 4.8 && wire([234, 238], [234 + 26 * clamp((s - 4.8) / 0.6), 238], true),
        during(s, 5.4, 99, node(306, 238, 'Planner', { c: 'mint', w: 84, h: 62, z: 16, sub: 'Hello Asha' })),
        fade(s, 6.6, 180, 330, 'Planner asks for both', 17),
      ),
    'jwt',
  ],
  [
    'Recap',
    10,
    'In an interview, draw three boxes: browser, app server, Google. Say what passes through the browser, and why the token does not.',
    recap([
      ['OAuth', 'access without a password'],
      ['Scope', 'exactly what is allowed'],
      ['Code', 'via browser, used once'],
      ['Token', 'server to server'],
      ['PKCE', 'a stolen code is useless'],
      ['OpenID Connect', 'says who the user is'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Sign in with Google (OAuth)',
    summary: 'Let an app in without giving it your password',
    scenes: SCENES,
    more: [
      ['#jwt', 'How JWT works'],
      ['#passkeys', 'Passkeys'],
    ],
  },
  words: {
    'oauth-def': [
      'OAuth 2.0',
      'A standard way for a person to give an app limited access to an account somewhere else. Google, GitHub and many others use it.',
    ],
    'oauth-token': [
      'Access token',
      'A string the app sends with each request. Whoever holds it can use it, so it must stay secret and live only a short time.',
      'jwt',
    ],
    'oauth-scope': ['Scope', 'The name of one permission, such as “read the calendar”. An app should ask for as few as possible.'],
    'oauth-code': [
      'Authorization code',
      'A short-lived proof that the user agreed. Web addresses end up in history and logs, so a code is safer there than a token.',
    ],
    'oauth-pkce': [
      'PKCE',
      'Proof Key for Code Exchange, said “pixy”. The secret is the code verifier, and its SHA-256 hash is the code challenge. Needed for phone and browser apps, and advised for all.',
      'passwords',
    ],
    'oauth-refresh': ['Refresh token', 'A longer-lived token, sent only to the login service. It can be cancelled, so keep it well protected.'],
    'oauth-oidc': ['OpenID Connect', 'A layer on top of OAuth for logging in. Its ID token is a JWT that says who logged in, when, and for which app.', 'jwt'],
  },
  questions: [
    [
      'Why does Google return a code first, and not the token at once?',
      [
        'The first answer travels through the browser’s address bar.',
        'Addresses can leak through history, logs and other apps.',
        'The code is short-lived, works once, and needs PKCE, an app secret, or both to swap.',
        'The token then goes directly from server to server.',
      ],
    ],
    [
      'What is the difference between OAuth and OpenID Connect?',
      [
        'OAuth is about permission: what may this app do?',
        'OpenID Connect is about identity: who just logged in?',
        'The access token is for the API. The app should not read it to learn who the user is.',
        'The ID token is for the app. It must check the signature, the issuer, the audience and the expiry.',
      ],
    ],
    [
      'What is the “state” value for?',
      [
        'The app makes a random value and ties it to this browser before sending the user away.',
        'Google returns the same value along with the code.',
        'If it does not match, the app stops, because someone else may have started this login.',
        'This stops cross-site request forgery. PKCE, used well, helps here too.',
      ],
    ],
    [
      'Does a single-page app have a client secret?',
      [
        'No. Anyone can read the code that runs in a browser or a phone app.',
        'So it is called a public client.',
        'PKCE protects it instead, with a new secret for every login.',
        'Register the exact return address, so codes cannot be sent elsewhere.',
      ],
    ],
  ],
};
