import { term } from '../../content/terms';
import { clamp, mix, recap, show, srv, tag, txt, type Draw, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, J, left, node, path, pathTime, range, store, wire, type Link, type Parts, type Step } from '../../stories/kit';
import { during, move, shape } from '../../stories/shapes';
import type { Page } from '..';

const minute = (m: number) => 20 + (m / 45) * 320;
/** The 45 minutes as a thin bar on top, with the part we are in. */
const strip = (from: number, to: number) =>
  J(bar(20, 12, 320, 10, 'card'), bar(minute(from), 12, minute(to) - minute(from), 10, 'hot'), txt(180, 44, `minutes ${from} to ${to}`, 14.5, ALERT));
const PHASES: [string, number, number, string][] = [
  ['Agree', 0, 5, 'hot'],
  ['Size', 5, 10, 'butter'],
  ['API, data', 10, 15, 'mint'],
  ['Sketch', 15, 25, 'sky'],
  ['Go deep', 25, 40, 'lav'],
  ['Break it', 40, 45, 'peach'],
];
/** A page of text. */
const paper = (x: number, y: number, c = 'card', z = 1) =>
  `<g transform="translate(${x} ${y}) scale(${z})"><rect x="-20" y="-26" width="40" height="52" rx="6" fill="var(--${c})"/><path d="M-11 -13h22M-11 -3h22M-11 7h13" stroke="#8d76c4" stroke-width="3" stroke-linecap="round"/></g>`;
const cross = (x: number, y: number, r = 9) =>
  shape(`M${x - r} ${y - r}l${2 * r} ${2 * r}M${x + r} ${y - r}l${-2 * r} ${2 * r}`, 'none', { line: '#d9578f', w: 4 });

const PARTS: Parts = {
  user: [180, 76, 'Browser', 'mint', 92],
  lb: [180, 140, 'Load balancer', 'lav', 120],
  app: [180, 206, 'Text service', 'peach', 112],
  db: [84, 282, 'Database', 'butter', 100],
  blob: [276, 282, 'Object storage', 'butter', 124],
};
const LINKS: Link[] = [
  ['user', 'lb'],
  ['lb', 'app'],
  ['app', 'blob'],
  ['app', 'db'],
];
const SAVE: Step[] = [
  ['user', 'lb', 'Ravi saves a text'],
  ['lb', 'app', 'Any free server takes it'],
  ['app', 'blob', 'First save the long text'],
  ['app', 'db', 'Then its id, end date and place'],
];
const sketch = path(PARTS, LINKS, SAVE);
const withTime =
  (from: number, to: number, draw: Draw): Draw =>
  (s) =>
    strip(from, to) + draw(s);

const SCENES: Scene[] = [
  [
    'A common start',
    11,
    '“Design a site for sharing text.” Ravi draws boxes at once. Twenty minutes later he hears: texts must expire. His drawing has no place for that.',
    (s) => {
      const min = Math.round(20 * clamp((s - 0.4) / 5));
      const boxes: [number, number, string, number, string][] = [
        [90, 76, 'Gateway', 92, 'lav'],
        [250, 76, 'Kafka', 84, 'mint'],
        [76, 146, 'Redis', 80, 'peach'],
        [180, 146, '12 services', 104, 'sky'],
        [286, 146, 'Redis 2', 80, 'peach'],
        [110, 212, 'Shard 1', 86, 'butter'],
        [240, 212, 'Shard 2', 86, 'butter'],
      ];
      return J(
        bar(18, 34, 324, 230, 'card'),
        `<g opacity="${mix(1, 0.4, grow(s, 6.4, 6.9))}">`,
        boxes.map(([x, y], i) => i > 0 && s > 0.6 + i * 0.7 && wire([boxes[i - 1][0], boxes[i - 1][1]], [x, y])),
        boxes.map(([x, y, t, w, c], i) => s > 0.4 + i * 0.7 && node(x, y, t, { w, h: 38, c, o: show(s, 0.4 + i * 0.7) })),
        '</g>',
        txt(64, 292, `${min} min`, 24),
        s > 5.8 && node(...move(s, 5.8, 6.8, [252, 292], [206, 292]), 'Texts must expire', { c: 'hot', w: 180, h: 46, z: 17 }),
        s > 7.8 && tag(s, 7.8, 180, 338, 'Too late to ask', 19),
      );
    },
  ],
  [
    'A plan for 45 minutes',
    11.5,
    'So use a plan. Agree, size, define the requests, sketch, go deep, then break it. Going deep gets the most minutes. The times are only a guide.',
    (s) =>
      J(
        PHASES.map(([t, a, b, c], i) => {
          const y = 44 + i * 44;
          const x = (m: number) => 104 + (m / 45) * 240;
          return J(
            fade(s, 0.3 + i * 1.2, 52, y + 6, t, 16.5),
            bar(104, y - 15, 240, 30, 'card', 0.5),
            s > 0.4 + i * 1.2 && bar(x(a), y - 15, (x(b) - x(a)) * grow(s, 0.4 + i * 1.2, 1.3 + i * 1.2), 30, c),
          );
        }),
        [0, 15, 30, 45].map((m) => txt(104 + (m / 45) * 240 - (m === 45 ? 6 : 0), 312, `${m}`, 15)),
        txt(224, 338, 'minutes', 15),
      ),
  ],
  [
    'Agree first',
    12.5,
    `Ask what it must do, and what to leave out. Then ask how well: how fast, how many people, what must never be lost. These are ${term('requirements', 'requirements')}.`,
    (s) => {
      const items: [string, boolean][] = [
        ['Share by link', true],
        ['Accounts', false],
        ['Texts expire', true],
        ['Edit later', false],
        ['Link not guessable', true],
      ];
      let [a, b] = [0, 0];
      return J(
        strip(0, 5),
        bar(12, 66, 190, 190, 'mint', 0.6),
        bar(212, 66, 136, 190, 'card', 0.6),
        txt(107, 90, 'We build', 16),
        txt(280, 90, 'Not today', 16),
        items.map(([t, yes], i) => {
          const at = 0.4 + i * 1.3;
          const to: [number, number] = yes ? [107, 122 + a++ * 46] : [280, 122 + b++ * 46];
          return s > at && node(...move(s, at, at + 0.9, [180, 300], to), t, { c: yes ? 'hot' : 'lav', w: yes ? 168 : 112, h: 36, z: 15 });
        }),
        fade(s, 7.4, 180, 292, 'Opens in under 0.2 seconds', 17),
        fade(s, 8.6, 180, 322, 'A saved text is never lost', 17),
      );
    },
  ],
  [
    'Size it',
    12,
    'Say 1 million new texts a day, each read 10 times. A day is about 100,000 seconds: so 10 writes and 100 reads a second, more at peak.',
    (s) => {
      const flow = (y: number, n: number, c: string, from: number) =>
        s > from && range(n).map((i) => dot(20 + (((s - from) * 0.28 + i / n) % 1) * 216, y + (((i * 7) % 5) - 2) * (n > 5 ? 5 : 2), 5, c));
      return J(
        strip(5, 10),
        bar(14, 76, 226, 22, 'mint', 0.7),
        flow(87, 3, '#3f9c75', 0.5),
        left(18, 70, '10 writes a second', 15.5),
        bar(14, 136, 226, 44, 'sky', 0.8),
        flow(158, 30, '#7b9fe0', 2),
        left(18, 130, '100 reads a second', 15.5),
        store(294, 92, s, { label: 'one is enough' }),
        during(
          s,
          4.4,
          99,
          J(
            bar(14, 206, 332, 46, 'card'),
            left(28, 235, '1 million × 10 KB', 16),
            `<text x="332" y="235" text-anchor="end" style="font-size:17px;font-weight:600">10 GB a day</text>`,
          ),
        ),
        during(
          s,
          5.8,
          99,
          J(
            bar(14, 260, 332, 46, 'butter'),
            left(28, 289, 'In five years', 16),
            `<text x="332" y="289" text-anchor="end" style="font-size:19px;font-weight:600">18 TB</text>`,
          ),
        ),
        fade(s, 7.6, 180, 336, 'So: no sharding, but plan for storage', 16.5, ALERT),
      );
    },
    'estimate',
  ],
  [
    'Requests and data',
    12,
    'Write down the few requests your system gets, and what each must save. This is a promise, an API. The rest of the design must keep it.',
    (s) => {
      const rows: [string, string][] = [
        ['id', 'k7Qx2mPa9T'],
        ['ends_at', '9 Jan, 10:00'],
        ['place', 'texts/k7Q…'],
      ];
      return J(
        strip(10, 15),
        node(92, 82, 'POST /texts', { c: 'mint', w: 152, h: 40, z: 16 }),
        node(92, 132, 'GET /texts/{id}', { c: 'sky', w: 152, h: 40, z: 16 }),
        paper(292, 104, 'card', 1.35),
        txt(218, 110, '10 KB of text', 14.5),
        bar(16, 190, 328, 128, 'card'),
        txt(180, 214, 'Table: texts', 15.5),
        rows.map(([k, v], i) => {
          const a = 1.4 + i * 1.4;
          const y = 242 + i * 28;
          return J(
            s > a && s < a + 0.9 && dot(...move(s, a, a + 0.9, i < 2 ? [92, 104] : [292, 142], [180, y - 5]), 7, '#d9578f'),
            s > a + 0.8 &&
              `<g opacity="${show(s, a + 0.8)}">${left(40, y, k, 16)}<text x="306" y="${y}" text-anchor="end" style="font:500 15px 'Geist Mono',monospace">${v}</text></g>`,
          );
        }),
        s > 6.4 && shape(`M322 118Q${mix(330, 356, grow(s, 6.4, 7.4))} 210 314 290`, 'none', { line: '#d9578f', w: 2.5, o: grow(s, 6.4, 7.4) }),
        fade(s, 7, 180, 342, 'Long text stays out of the table', 16.5, ALERT),
      );
    },
    'api',
  ],
  [
    'The simplest sketch',
    pathTime(SAVE),
    'Draw the smallest design that works. Then follow one request through it, aloud. Every box must do a job from your list.',
    withTime(15, 25, sketch),
    'blob',
  ],
  [
    'Go deep: guessing',
    12.5,
    'Now choose a hard part to go deep. First: nobody should guess a link. With 1, 2, 3, anyone can read the next person’s text. So use long random codes.',
    (s) => {
      const good = s > 5.6;
      const step = Math.min(2, Math.floor(Math.max(0, s - 0.6) / 1.3));
      return J(
        strip(25, 32),
        !good &&
          J(
            [0, 1, 2].map((i) =>
              J(
                paper(70 + i * 110, 142, i === 0 ? 'mint' : s > 0.6 + i * 1.3 ? 'alarm' : 'card', 1.5),
                txt(70 + i * 110, 210, ['mine', 'Asha’s', 'Meena’s'][i], 16),
              ),
            ),
            node(180, 272, `/texts/${1041 + step}`, { c: 'hot', w: 160, h: 46, z: 18 }),
            dot(70 + Math.min(2, step) * 110, 86, 8, '#d9578f'),
            fade(s, 3.6, 180, 334, 'Just add one', 18, ALERT),
          ),
        good &&
          J(
            node(180, 92, '/texts/k7Qx2mPa9T', { c: 'mint', w: 210, h: 46, z: 18 }),
            fade(s, 6, 180, 142, '10 random characters, 62 choices each', 16),
            range(72).map((i) => dot(28 + (i % 18) * 18, 172 + Math.floor(i / 18) * 20, 4, i === 43 && s > 8 ? '#3f9c75' : '#cfc0ee')),
            s > 6.4 && range(5).map((i) => cross(28 + ((i * 7 + 2) % 18) * 18, 172 + (i % 4) * 20, 5)),
            fade(s, 7.4, 180, 284, 'After five years, a guess finds', 17),
            fade(s, 7.9, 180, 312, 'a text 1 time in 460 million', 19),
            fade(s, 9, 180, 342, 'Plus a limit on requests', 15.5, ALERT),
          ),
      );
    },
    'unique-ids',
  ],
  [
    'Go deep: one famous text',
    12,
    'Say a star shares one link: 50,000 reads a second. Now a cache has a reason. Add a box only when a number asks for it, and say that number.',
    (s) => {
      const cache = s > 4.4;
      const bad = s > 2.2 && s < 5;
      const n = Math.round(50 * clamp((s - 0.5) / 2));
      return J(
        strip(32, 40),
        range(44).map((i) => {
          const a = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
          const b = Math.abs(Math.sin(i * 78.233) * 24634.6345) % 1;
          const k = (s * 0.9 + b) % 1;
          const end = cache ? 152 : 250;
          return (
            s > 0.4 + b &&
            dot(mix(24 + a * 312, 180 + (a - 0.5) * (cache ? 110 : 44), k), mix(62, end, k), 5, i % 3 ? '#9d82e0' : '#ec7fae', k > 0.92 ? 0.4 : 1)
          );
        }),
        cache && s > 5.6 && dot(180, mix(206, 246, (s * 0.5) % 1), 6, '#d9578f'),
        cache && node(180, 180, 'CDN and cache', { c: 'mint', w: 170, h: 50, z: 17, o: show(s, 4.4) }),
        store(180, 246, s, { mood: bad ? 'stress' : 'ok' }),
        txt(72, 284, `${n ? `${n},000` : 0}`, 20),
        txt(72, 306, 'a second', 15),
        during(s, 2.2, 4.4, txt(290, 290, 'overloaded', 16, ALERT)),
        during(s, 6, 99, J(txt(290, 284, 'nearly', 15.5), txt(290, 306, 'nothing', 15.5))),
        fade(s, 7.4, 180, 348, 'But no copy may outlive its text', 16.5, ALERT),
      );
    },
    'caching',
  ],
  [
    'Say both sides',
    12.5,
    `How do texts expire? If a job deletes them only at night, some live too long. So also check the date on each read. Say what each choice ${term('design-answer-trade', 'costs')}.`,
    (s) => {
      const x = (h: number) => 40 + h * 23.3;
      const now = clamp((s - 0.5) / 7.5) * 12;
      const expired = now > 4;
      const cleaned = now > 10;
      return J(
        strip(32, 40),
        paper(180, 112, cleaned ? 'card' : expired ? 'alarm' : 'mint', 1.5).replace(
          '<g ',
          `<g opacity="${cleaned ? Math.max(0.12, 1 - (now - 10) * 1.2) : 1}" `,
        ),
        txt(180, 176, cleaned ? 'deleted' : expired ? 'still on disk, but hidden' : 'readable', 16.5),
        shape(`M${x(0)} 240H${x(12)}`, 'none', { line: 'line', w: 3 }),
        bar(x(0), 230, Math.min(now, 4) * 23.3, 20, 'mint'),
        expired && bar(x(4), 230, (Math.min(now, 10) - 4) * 23.3, 20, 'hot'),
        txt(x(4), 274, 'end date', 15),
        txt(x(10), 274, 'nightly job', 15),
        dot(x(4), 240, 6, '#a83a74'),
        dot(x(10), 240, 6, '#a83a74'),
        [2, 7].map(
          (h, i) =>
            now > h && J(shape(`M${x(h)} 214v10`, 'none', { line: '#8d76c4', w: 3 }), txt(x(h), 208, i ? 'read: 404' : 'read: yes', 15, i ? ALERT : '')),
        ),
        fade(s, 7.8, 180, 314, 'Cost: one small check on each read', 16.5),
        fade(s, 8.8, 180, 340, 'and a few hours of extra storage', 16.5),
      );
    },
  ],
  [
    'Break it yourself',
    12.5,
    `Next, attack your own drawing. Point at each box and ask: what if this dies? A box with no answer is a ${term('spof', 'single point of failure')}.`,
    (s) => {
      const d1 = s > 1;
      const d2 = s > 5;
      const up = s > 6.6;
      const t = (s * 1.1) % 1;
      const to: [number, number] = d1 ? [254, 146] : Math.floor(s * 1.1) % 2 ? [254, 146] : [106, 146];
      return J(
        strip(40, 45),
        node(180, 84, 'Load balancers', { c: 'lav', w: 136, h: 40 }),
        wire([150, 106], [106, 144]),
        wire([210, 106], [254, 144]),
        srv(106, 146, s, d1 ? 'dead' : 'ok', '', 0.75),
        srv(254, 146, s, 'ok', '', 0.75),
        d1 && cross(106, 178, 13),
        dot(...move(t, 0, 0.9, [180 + Math.sign(to[0] - 180) * 24, 106], to), 6),
        during(s, 1.6, 99, txt(254, 138 + 94, 'takes all', 15)),
        store(106, 242, s, { label: 'Main', mood: d2 ? 'dead' : 'ok' }),
        store(254, 242, s, { label: up ? 'now the main' : 'Copy', color: up ? 'butter' : 'lav' }),
        wire([146, 276], [214, 276]),
        !d2 && dot(mix(150, 210, (s * 0.8) % 1), 276, 5, '#9d82e0'),
        d2 && cross(106, 280, 13),
        fade(s, 8, 180, 349, 'And say what you would do next', 16, ALERT),
      );
    },
    'repl',
  ],
  [
    'Keep your promise',
    12.5,
    'You said: a saved text is never lost. But a copy is always a little behind. So say “saved” only when the copy has the text too.',
    (s) => {
      const safe = s > 6;
      const t = safe ? s - 6.2 : s;
      const main: [number, number] = [84, 196];
      const copy: [number, number] = [276, 196];
      const dead = safe ? t > 4 : t > 2.9;
      const copied = safe && t > 1.9;
      const told = safe ? t > 2.9 : t > 1.9;
      const page = (a: number, b: number, p: [number, number], q: [number, number]) => t > a && t < b && paper(...move(t, a, b - 0.05, p, q), 'hot', 0.55);
      return J(
        strip(40, 45),
        node(180, 92, 'Text service', { c: 'peach', w: 130, h: 44 }),
        wire([150, 116], [100, 196]),
        wire([124, 226], [236, 226]),
        store(...main, s, { label: 'Main', mood: dead ? 'dead' : 'ok' }),
        store(...copy, s, { label: dead ? 'now the main' : 'Copy', color: dead ? 'butter' : 'lav' }),
        page(0.3, 1.1, [150, 116], [94, 196]),
        safe && page(1.2, 2, [126, 226], [234, 226]),
        !safe && t > 2 && t < 3.6 && paper(...move(t, 2, 2.9, [126, 226], [176, 226]), 'hot', 0.55),
        !safe && t > 3 && t < 3.6 && cross(176, 226, 16),
        t > 1.1 && !dead && paper(84, 232, 'hot', 0.55),
        copied && paper(276, 232, 'hot', 0.55),
        safe && t > 2 && t < 2.8 && dot(...move(t, 2, 2.7, [100, 190], [156, 116]), 7, '#3f9c75'),
        told && node(292, 92, 'saved', { c: 'mint', w: 74, h: 38, o: show(t, safe ? 2.9 : 1.9) }),
        dead && cross(84, 236, 14),
        !safe && t > 3.8 && txt(180, 318, 'We said “saved”, and it is gone', 18, ALERT),
        safe && t > 3.2 && txt(180, 318, 'The text survives', 18),
        safe && fade(t, 4.4, 180, 344, 'The cost: each save waits for the copy', 16),
      );
    },
    'repl',
  ],
  [
    'Now ten times more',
    12.5,
    `“And with ten times the users?” Do not draw everything again. Multiply each number, and find the ${term('design-answer-bottleneck', 'first part')} that is too small.`,
    (s) => {
      const k = grow(s, 2, 4.2);
      const rows: [string, number, string, string, string][] = [
        ['Database reads', 8, '100 a second', '1,000 a second', 'mint'],
        ['Object storage', 14, '18 TB', '180 TB', 'mint'],
        ['Table of texts', 30, '0.2 TB', '2 TB', 'butter'],
      ];
      const split = grow(s, 7.6, 8.6);
      return J(
        strip(40, 45),
        txt(180, 76, k > 0.5 ? '10 million texts a day' : '1 million texts a day', 18),
        shape('M214 96V300', 'none', { line: '#a83a74', w: 2, more: 'stroke-dasharray="6 6"' }),
        rows.map(([name, w, one, ten, c], i) => {
          const y = 122 + i * 66;
          const wide = w * mix(1, 10, k);
          const over = i === 2 && k > 0.8;
          return J(
            left(18, y, name, 16),
            `<text x="342" y="${y}" text-anchor="end" style="font-size:16px;font-weight:600">${k > 0.5 ? ten : one}</text>`,
            i === 2 && split > 0
              ? range(4).map((j) => bar(18, y + 9 + j * 8.5, mix(300, 75, split), 7, split > 0.5 ? 'mint' : 'alarm'))
              : bar(18, y + 10, wide, 28, over ? 'alarm' : c),
          );
        }),
        txt(214, 318, 'comfortable limit', 15, ALERT),
        during(s, 4.8, 7.4, txt(180, 346, 'The table breaks first', 17, ALERT)),
        during(s, 8.4, 99, txt(180, 346, 'Split it by text id, over 4 machines', 17)),
      );
    },
    'shard',
  ],
  [
    'Recap',
    11,
    'Keep talking while you think. The interviewer cannot mark what you do not say, and a hint from them is help, so follow it.',
    recap([
      ['Agree', 'what it does, what it skips'],
      ['Size', 'numbers that decide things'],
      ['API and data', 'then the smallest sketch'],
      ['Go deep', 'two hard parts, with costs'],
      ['Break it', 'what if each box dies?'],
      ['Ten times more', 'which part is full first?'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'How to answer a design question',
    summary: 'Forty-five minutes, step by step',
    scenes: SCENES,
    more: [
      ['#url', 'URL shortener'],
      ['#estimate', 'Latency and estimates'],
    ],
  },
  words: {
    'design-answer-bottleneck': [
      'Bottleneck',
      'The part that reaches its limit first. Making any other part bigger does not help until this one is fixed. Here: 18 billion rows of about 100 bytes are 1.8 TB. One machine can hold that, but backups, copies and index changes get slow.',
    ],
    'design-answer-trade': [
      'Trade-off',
      'Every choice gives something and takes something. A good sentence is: “I choose A, because we need this. It costs us that. If this number changed, I would choose B.”',
    ],
  },
  questions: [
    [
      'The interviewer says only: “Design YouTube.” What are your first three questions?',
      [
        'Which part? Uploading and watching, or also search, comments and live video?',
        'How many people, and how much more watching than uploading?',
        'What matters most: quick start, low cost, or never losing a video?',
        'Then write a short list and ask: shall we go with this?',
      ],
    ],
    [
      'You do not know a tool the interviewer mentions. What do you do?',
      [
        'Say so, in one sentence. Guessing is worse.',
        'Say what you need from such a tool, for example “keep messages in order and survive a crash”.',
        'Go on with that need, or with a tool you do know.',
      ],
    ],
    [
      'What do people lose marks for most often?',
      [
        'Starting to draw before asking anything.',
        'Adding big tools with no number that calls for them.',
        'Staying wide for 45 minutes and never going deep.',
        'Giving one choice as the only truth, with no cost.',
        'Going silent, or not hearing a hint.',
      ],
    ],
    [
      'It works for 1 million texts a day. Now it is 1 billion. What changes?',
      [
        'Do the sums again: 10,000 writes and 100,000 reads a second, and 10 TB a day.',
        'The table no longer fits well on one machine. Shard it by text id, which is random, so the load is even.',
        'The long texts are already in object storage, so that part only grows.',
        'Most reads should end at the CDN.',
      ],
    ],
  ],
};
