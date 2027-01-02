import { term } from '../../content/terms';
import { clamp, recap, txt, type Point, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, J, left, node, store, trip, wire } from '../../stories/kit';
import { during, follow, move, shape } from '../../stories/shapes';
import type { Page } from '..';

const GREEN = '#3fa27f';
const PINK = '#d9578f';
const mono = (x: number, y: number, t: string, z = 15, at = 'start') =>
  `<text x="${x}" y="${y}" text-anchor="${at}" xml:space="preserve" style="font:500 ${z}px 'Geist Mono',monospace">${t}</text>`;
const tick = (x: number, y: number) => shape(`M${x - 9} ${y}l7 7l12 -14`, 'none', { line: GREEN, w: 5 });
const cross = (x: number, y: number) => shape(`M${x - 8} ${y - 8}l16 16M${x + 8} ${y - 8}l-16 16`, 'none', { line: PINK, w: 5 });
const browser = (x: number, y: number, w: number, h: number, url: string) =>
  J(
    shape(`M${x + 14} ${y}h${w - 28}q14 0 14 14v${h - 28}q0 14 -14 14h${28 - w}q-14 0 -14 -14v${28 - h}q0 -14 14 -14z`, 'card', { line: 'line', w: 2 }),
    bar(x + 10, y + 10, w - 20, 26, 'lav'),
    mono(x + 20, y + 28, url, 14),
  );
/** A cog that turns: code that is running. */
const cog = (x: number, y: number, s: number, c = PINK) =>
  J(
    `<g transform="translate(${x} ${y}) rotate(${(s * 90) % 360})">${shape('M0 -19V19M-19 0H19M-13.5 -13.5L13.5 13.5M13.5 -13.5L-13.5 13.5', 'none', { line: c, w: 7 })}</g>`,
    dot(x, y, 13, c),
    dot(x, y, 5, '#fff'),
  );
const OPEN = '&lt;script&gt;';
const CLOSE = '&lt;/script&gt;';

const SCENES: Scene[] = [
  [
    'A comment',
    7,
    'Ravi writes a comment on a recipe. The site saves it, and puts it into the page of everyone who visits.',
    (s) =>
      J(
        wire([118, 66], [226, 66]),
        wire([270, 124], [270, 160]),
        node(66, 66, 'Ravi', { c: 'mint', w: 100, h: 56, z: 17 }),
        store(270, 34, s, { color: 'butter', v: s > 2 ? 'saved' : '' }),
        trip(
          s,
          0.5,
          [
            [118, 66],
            [230, 66],
          ],
          'So good',
          1,
          1.4,
        ),
        browser(20, 166, 320, 172, 'recipes.example'),
        txt(180, 234, 'Lemon rice', 21),
        txt(90, 138, 'Asha’s browser', 15),
        s > 2.8 && node(...move(s, 2.8, 4.4, [270, 110], [126, 286]), 'Ravi: So good', { c: 'mint', w: 152, h: 44, z: 16 }),
      ),
  ],
  [
    'Text becomes code',
    11.5,
    `Then someone posts a comment that is really a ${term('xss-script', 'script')}. The browser cannot tell it from the site’s own code. So it runs it.`,
    (s) => {
      const runs = s > 5;
      const at = clamp((s - 2.6) / 2.2);
      return J(
        browser(20, 16, 320, 328, 'recipes.example'),
        txt(180, 82, 'Lemon rice', 20),
        bar(40, 104, 280, 44, 'mint'),
        left(56, 132, 'Ravi: So good', 16),
        s > 0.5 &&
          during(
            s,
            0.5,
            99,
            J(
              `<g transform="translate(${30 * (1 - clamp((s - 0.5) / 0.7))} 0)">${bar(40, 162, 280, 84, runs ? 'alarm' : 'peach')}${mono(56, 188, OPEN, 16)}${mono(76, 211, 'badCode()', 16)}${mono(56, 234, CLOSE, 16)}</g>`,
            ),
          ),
        s > 2.6 && s < 5 && shape(`M32 ${112 + 126 * at}l-10 -7v14z`, PINK) + shape(`M36 ${112 + 126 * at}H324`, 'none', { line: PINK, w: 2 }),
        runs && during(s, 5, 99, J(cog(96, 294, s), txt(216, 300, 'It is running', 19, ALERT))),
      );
    },
  ],
  [
    'In Asha’s name',
    11.5,
    `That is ${term('xss-def', 'cross-site scripting')}, or XSS. The script acts as Asha: it can read her page, send requests, and read ordinary cookies.`,
    (s) => {
      const things: [string, Point, number, string][] = [
        ['Her messages', [88, 66], 0.6, 'read'],
        ['Her cookie', [272, 66], 2.5, 'copied'],
        ['Send as Asha', [88, 300], 4.4, 'sent'],
        ['Change the page', [272, 300], 6.3, 'done'],
      ];
      return J(
        things.map(([t, [x, y], a, done]) => {
          const on = s > a + 1;
          const from: Point = [180 + (x < 180 ? -32 : 32), y < 180 ? 152 : 212];
          const to: Point = [x, y < 180 ? 102 : 264];
          const p = move(s, a, a + 1, from, to);
          return J(
            wire(from, to, on),
            s > a && !on && dot(p[0], p[1], 7),
            node(x, y, t, { c: on ? 'alarm' : 'card', w: 146, h: 66, z: 17, sub: on ? done : '' }),
          );
        }),
        dot(180, 182, 44, '#ffd9bf'),
        cog(180, 182, s),
      );
    },
  ],
  [
    'Escape it',
    9.5,
    `The main fix is ${term('xss-escape', 'escaping')}. When printing text, swap special characters for safe codes. The browser shows the signs, but runs nothing.`,
    (s) => {
      const parts = ['&lt;', 'script', '&gt;'];
      const safe = ['&amp;lt;', 'script', '&amp;gt;'];
      const X = [76, 180, 284];
      return J(
        txt(180, 32, 'What was typed', 16),
        parts.map((t, i) => node(X[i], 70, t, { c: i === 1 ? 'card' : 'hot', w: 92, h: 52, z: 22 })),
        X.map((x, i) => wire([x, 98], [x, 98 + 32 * clamp((s - 0.6 - i * 1.2) / 0.6)], s > 0.6 + i * 1.2)),
        safe.map((t, i) => s > 1.2 + i * 1.2 && during(s, 1.2 + i * 1.2, 99, node(X[i], 160, t, { c: i === 1 ? 'card' : 'mint', w: 92, h: 52, z: 22 }))),
        fade(s, 4, 180, 208, 'What the page receives', 16),
        browser(36, 224, 288, 122, 'recipes.example'),
        s > 5.4 && during(s, 5.4, 99, J(bar(52, 272, 256, 56, 'mint'), mono(66, 306, `${OPEN} badCode()`, 15))),
        s > 6.6 && during(s, 6.6, 99, tick(292, 300)),
      );
    },
    'sql-injection',
  ],
  [
    'A second wall',
    11.5,
    `People forget to escape. So the server also sends a ${term('xss-csp', 'Content Security Policy')}: run only scripts that carry this page’s random mark.`,
    (s) => {
      const good = follow(
        s,
        [1.6, 3],
        [
          [92, 142],
          [92, 246],
        ],
      );
      const bad = follow(
        s,
        [4.6, 5.8],
        [
          [268, 142],
          [268, 180],
        ],
      );
      return J(
        node(180, 42, 'Allowed mark: r7Kp', { c: 'butter', w: 236, h: 52, z: 18 }),
        bar(12, 214, 336, 12, 'lav'),
        s > 3.2 ? '' : s > 2 ? bar(46, 212, 92, 16, 'mint') : '',
        node(good[0], good[1] + (s > 3 ? 14 : 0), 'Site’s script', { c: 'mint', w: 136, h: 62, z: 16, sub: 'mark: r7Kp' }),
        node(bad[0], bad[1], 'Comment', { c: s > 5.8 ? 'alarm' : 'peach', w: 136, h: 62, z: 16, sub: 'no mark' }),
        s > 3.4 && during(s, 3.4, 99, J(cog(60, 324, s, GREEN), txt(116, 330, 'runs', 17))),
        s > 6 && during(s, 6, 99, J(cross(228, 270), txt(286, 276, 'blocked', 17, ALERT))),
      );
    },
  ],
  [
    'Hide the cookie',
    11.5,
    `Mark the login cookie ${term('xss-httponly', 'HttpOnly')}. The browser still sends it, but scripts cannot read it. That limits the harm. It does not stop XSS.`,
    (s) =>
      J(
        wire([180, 102], [180, 66]),
        node(180, 40, 'Site’s server', { c: 'sky', w: 150, h: 50, z: 17, sub: s > 2 ? 'knows it is Asha' : '' }),
        shape('M32 112h296q14 0 14 14v124q0 14 -14 14h-296q-14 0 -14 -14v-124q0 -14 14 -14z', 'card', { line: 'line', w: 2 }),
        txt(66, 138, 'Browser', 15),
        node(238, 192, 'Login cookie', { c: 'butter', w: 156, h: 74, z: 17, sub: 'HttpOnly' }),
        s > 0.5 &&
          s < 1.9 &&
          dot(
            ...follow(
              s,
              [0.5, 1, 1.9],
              [
                [238, 156],
                [180, 130],
                [180, 68],
              ],
            ),
            8,
          ),
        cog(72, 192, s),
        s > 3 && shape(`M98 192H${98 + 50 * clamp((s - 3) / 0.7)}`, 'none', { line: PINK, w: 3 }),
        s > 3.7 && cross(126, 160),
        fade(s, 3.9, 134, 246, 'cannot read', 15, ALERT),
        s > 5.6 && shape(`M72 220V296H${72 + 50 * clamp((s - 5.6) / 0.8)}`, 'none', { line: PINK, w: 3 }),
        s > 6.4 && during(s, 6.4, 99, node(224, 302, 'Order, as Asha', { c: 'alarm', w: 196, h: 62, z: 17, sub: 'still possible while open' })),
      ),
    'jwt',
  ],
  [
    'Recap',
    9.5,
    'React and similar tools escape text for you. In an interview, name the ways around it, such as dangerouslySetInnerHTML.',
    recap([
      ['Cause', 'text treated as code'],
      ['Main fix', 'escape when printing'],
      ['Must allow HTML?', 'clean it with a library'],
      ['Second wall', 'Content Security Policy'],
      ['HttpOnly', 'scripts cannot read it'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Cross-site scripting',
    summary: 'Someone else’s code on your page',
    scenes: SCENES,
    more: [
      ['#sql-injection', 'SQL injection'],
      ['#browser', 'How a browser draws a page'],
    ],
  },
  words: {
    'xss-script': ['Script', 'Program code inside a web page, written in JavaScript. The browser runs it while it builds the page.', 'browser'],
    'xss-def': ['XSS', 'Short for cross-site scripting. The X stands for “cross”, because CSS was already the name of something else.'],
    'xss-escape': [
      'Escaping',
      'Writing a special character in a form that means “show this sign”. In HTML, the less-than sign becomes &amp;lt; and a quote mark can become &amp;quot;.',
    ],
    'xss-csp': [
      'Content Security Policy',
      'A header sent with the page that lists what may load and run. The random mark is called a nonce, and it must be new for every page load.',
    ],
    'xss-httponly': ['HttpOnly', 'A flag on a cookie that hides it from scripts. Use it with Secure and SameSite.', 'jwt'],
  },
  questions: [
    [
      'What are the three kinds of XSS?',
      [
        'Stored: the bad text is saved, such as in a comment, and shown to others.',
        'Reflected: it comes in a link, and the server prints it straight back.',
        'DOM-based: code in the page itself puts unsafe text into the page.',
        'The cause is the same each time: untrusted text treated as code.',
      ],
    ],
    [
      'Should we clean text when it is saved, or when it is shown?',
      [
        'Escape when showing, because the right way depends on the place: HTML, a link, or a script.',
        'Keep the original text in the database.',
        'If users may write some HTML, clean it with a tested library such as DOMPurify.',
        'Do not write your own filter.',
      ],
    ],
    [
      'How is XSS different from CSRF?',
      [
        'XSS runs the attacker’s code inside your site.',
        'CSRF makes the browser send a request to your site from another one.',
        'SameSite cookies and CSRF tokens help against CSRF.',
        'XSS can get around those, because it already runs inside your page.',
      ],
    ],
  ],
};
