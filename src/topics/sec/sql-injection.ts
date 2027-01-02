import { term } from '../../content/terms';
import { clamp, recap, tag, txt, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, J, left, node, wire } from '../../stories/kit';
import { during, follow, move, shape } from '../../stories/shapes';
import type { Page } from '..';

const GREEN = '#3fa27f';
const PINK = '#d9578f';
const CH = 9;
const mono = (x: number, y: number, t: string, z = 15, at = 'start') =>
  `<text x="${x}" y="${y}" text-anchor="${at}" xml:space="preserve" style="font:500 ${z}px 'Geist Mono',monospace">${t}</text>`;
const tick = (x: number, y: number) => shape(`M${x - 9} ${y}l7 7l12 -14`, 'none', { line: GREEN, w: 5 });
const cross = (x: number, y: number) => shape(`M${x - 8} ${y - 8}l16 16M${x + 8} ${y - 8}l-16 16`, 'none', { line: PINK, w: 5 });
/** Code on a coloured strip, so you can see which part it is. Returns the picture only. */
const code = (x: number, y: number, t: string, c: string) => bar(x - 2, y - 19, t.length * CH + 4, 28, c) + mono(x, y, t);
const TRICK = `' OR '1'='1`;
const NAMES = ['asha', 'ravi', 'meena'];

const SCENES: Scene[] = [
  [
    'A search box',
    7.5,
    `A website looks up users by name. It glues the typed text into an ${term('sql-injection-sql', 'SQL')} command, and sends that to the database.`,
    (s) => {
      const [x, y] = follow(
        s,
        [1, 1.8, 2.3, 2.8],
        [
          [162, 66],
          [264, 104],
          [264, 166],
          [54 + 14 * CH, 166],
        ],
      );
      const sent = s > 3.6;
      return J(
        txt(180, 32, 'Asha types', 16),
        bar(110, 44, 140, 36, 'card'),
        s > 2.1 && during(s, 2.1, 99, mono(162, 66, 'asha')),
        bar(20, 106, 320, 84, 'lav'),
        mono(54, 136, 'SELECT * FROM users'),
        mono(54, 166, `WHERE name = '`),
        s > 2.8 && mono(54 + 18 * CH, 166, `'`),
        code(x, y, 'asha', 'hot'),
        sent && wire([180, 194], [180, 194 + 30 * clamp((s - 3.6) / 0.6)], true),
        NAMES.map((n, i) => {
          const hit = s > 5 && i === 0;
          return bar(70, 230 + i * 40, 220, 34, hit ? 'mint' : 'card') + left(88, 253 + i * 40, n, 16) + (hit ? tick(264, 247) : '');
        }),
      );
    },
    'sql',
  ],
  [
    'Input turns into code',
    9.5,
    'Ravi types a quote mark and a bit more. His quote ends the name early. The database reads the rest as part of the command.',
    (s) => {
      const [x, y] = follow(
        s,
        [1, 1.8, 2.3, 2.8],
        [
          [130, 66],
          [236, 112],
          [236, 188],
          [34 + 14 * CH, 188],
        ],
      );
      const split = s > 4.6;
      const end = 34 + 14 * CH;
      return J(
        txt(180, 32, 'Ravi types', 16),
        bar(110, 44, 140, 36, 'card'),
        s > 2.1 && during(s, 2.1, 99, mono(130, 66, TRICK)),
        bar(16, 122, 328, 92, 'lav'),
        mono(34, 156, 'SELECT * FROM users'),
        !split && J(mono(34, 188, `WHERE name = '`), s > 2.8 && mono(end + 11 * CH, 188, `'`), code(x, y, TRICK, 'hot')),
        split && J(mono(34, 188, 'WHERE name ='), code(34 + 13 * CH, 188, `''`, 'butter'), code(34 + 16 * CH, 188, `OR '1'='1'`, 'alarm')),
        split && during(s, 5, 99, J(wire([160, 206], [110, 252], true), node(100, 280, 'empty name', { c: 'butter', w: 130, h: 50, z: 17 }))),
        s > 6.6 && during(s, 6.6, 99, J(wire([222, 206], [256, 252], true), node(256, 280, 'new rule', { c: 'alarm', w: 130, h: 50, z: 17 }))),
      );
    },
    'prompt-injection',
  ],
  [
    'Always true',
    8.5,
    'Now every row passes, because 1 always equals 1. The site hands over the whole table. Other tricks can change or delete data.',
    (s) =>
      J(
        code(30, 50, `name = ''`, 'butter'),
        txt(176, 50, 'or', 17),
        code(240, 50, `'1' = '1'`, 'alarm'),
        NAMES.map((n, i) => {
          const y = 112 + i * 62;
          const a = 0.6 + i * 1.7;
          return J(
            bar(16, y - 25, 328, 50, s > a + 1.2 ? 'peach' : 'card'),
            left(150, y + 6, n, 17),
            s > a && during(s, a, 99, cross(70, y)),
            s > a + 0.6 && during(s, a + 0.6, 99, tick(281, y)),
          );
        }),
        s > 6 && tag(s, 6, 180, 304, 'All rows given away', 21),
      ),
  ],
  [
    'The fix',
    9,
    `Send the command and the input apart. With ${term('sql-injection-param', 'parameters')}, the database settles the command first, with a gap. Input can only fill the gap.`,
    (s) => {
      const gap = 52 + 13 * CH;
      const v = follow(
        s,
        [4, 5.2, 5.8],
        [
          [232, 124],
          [236, 254],
          [gap, 254],
        ],
      );
      return J(
        wire([70, 92], [70, 142]),
        node(70, 60, 'Website', { c: 'sky', w: 108, h: 62, z: 17 }),
        fade(s, 0.3, 238, 52, '1. Send the command', 16),
        fade(s, 2.9, 238, 80, '2. Send the value', 16),
        bar(8, 144, 344, 208, 'butter'),
        txt(180, 170, 'Database', 16),
        s > 0.5 && s < 1.5 && dot(...move(s, 0.5, 1.4, [70, 92], [70, 142]), 8),
        s > 1.5 && during(s, 1.5, 99, J(bar(20, 186, 320, 92, 'lav'), mono(52, 224, 'SELECT * FROM users'), mono(52, 254, 'WHERE name ='))),
        s > 1.5 && s < 5.5 && during(s, 1.5, 99, bar(gap - 2, 235, 104, 28, 'card') + mono(gap + 50, 254, '$1', 15, 'middle')),
        s > 2.4 && during(s, 2.4, 99, J(lockLine(s), txt(180, 306, 'Command is fixed now', 16))),
        s > 2.9 && during(s, 2.9, 99, code(v[0], v[1], TRICK, 'hot')),
        s > 6.2 && during(s, 6.2, 99, txt(180, 334, 'The quote is just a character', 16, ALERT)),
      );
    },
  ],
  [
    '',
    7.5,
    'The same trick now does nothing. The database looks for a person whose name really is that odd text, and finds nobody.',
    (s) => {
      return J(
        txt(180, 40, 'Is the name exactly', 17),
        code(180 - (TRICK.length * CH) / 2, 78, TRICK, 'hot'),
        NAMES.map((n, i) => {
          const y = 138 + i * 58;
          const a = 0.6 + i * 1.3;
          return J(
            bar(50, y - 23, 260, 46, 'card'),
            left(74, y + 6, n, 17),
            s > a && s < a + 1.3 && `<rect x="50" y="${y - 23}" width="260" height="46" rx="10" fill="none" stroke="${PINK}" stroke-width="3"/>`,
            s > a + 0.7 && during(s, a + 0.7, 99, cross(280, y)),
          );
        }),
        s > 4.8 && tag(s, 4.8, 180, 318, '0 rows', 24),
      );
    },
  ],
  [
    'What is left',
    9.5,
    `A parameter holds a value, not a column name. For sorting, choose from a fixed list. And give the app’s ${term('sql-injection-least', 'database account')} few rights, to limit damage.`,
    (s) =>
      J(
        txt(76, 36, 'Sort by', 16),
        ['name', 'city', 'price'].map((t, i) => node(76, 74 + i * 48, t, { c: s > 1.6 && i === 1 ? 'mint' : 'card', w: 112, h: 40, z: 16 })),
        s > 0.5 && node(...move(s, 0.5, 1.6, [290, 74], [186, 122]), 'city', { c: 'hot', w: 72, h: 38, z: 16 }),
        s > 2.4 && node(...move(s, 2.4, 3.6, [290, 190], [196, 170]), 'x; ...', { c: 'hot', w: 72, h: 38, z: 16 }),
        s > 3.8 && cross(262, 168),
        shape('M16 214H344', 'none', { line: 'line', w: 1.5, more: 'stroke-dasharray="4 7"' }),
        txt(180, 242, 'App’s account', 16),
        (
          [
            ['read', true],
            ['add', true],
            ['drop table', false],
          ] as const
        ).map(([t, ok], i) => {
          const a = 5 + i * 1;
          const x = 64 + i * 116;
          return s > a && during(s, a, 99, J(node(x, 280, t, { c: ok ? 'mint' : 'alarm', w: 104, h: 44, z: 16 }), ok ? tick(x, 326) : cross(x, 326)));
        }),
      ),
  ],
  [
    'Recap',
    9.5,
    'In an interview, say “parameterised queries” first. Removing quote marks by hand is easy to get wrong, so never rely on it.',
    recap([
      ['Cause', 'input joined to a command'],
      ['Fix', 'parameters, every time'],
      ['Column names', 'pick from a fixed list'],
      ['Account', 'only the rights it needs'],
      ['Same idea', 'shell, HTML, AI prompts'],
    ]),
  ],
];

/** The line around the command, drawn as it becomes fixed. */
function lockLine(s: number) {
  const k = clamp((s - 2.4) / 0.8);
  return `<rect x="20" y="186" width="320" height="92" rx="10" fill="none" stroke="${GREEN}" stroke-width="3.5" stroke-dasharray="${(824 * k).toFixed(0)} 824"/>`;
}

export const page: Page = {
  story: {
    title: 'SQL injection',
    summary: 'When input becomes a command',
    scenes: SCENES,
    more: [
      ['#xss', 'Cross-site scripting'],
      ['#sql', 'SQL and NoSQL'],
    ],
  },
  words: {
    'sql-injection-sql': ['SQL', 'The language most databases use. SELECT asks for rows, FROM names the table, and WHERE says which rows.', 'sql'],
    'sql-injection-param': [
      'Parameterised query',
      'Also called a prepared statement. The command has marks such as $1 or ? where values go, and the values travel separately. Every common database library supports it.',
    ],
    'sql-injection-least': ['Least privilege', 'Give each program only the rights it needs. Then one mistake does less harm.'],
  },
  questions: [
    [
      'How do you prevent SQL injection?',
      [
        'Use parameterised queries everywhere, so input is never read as SQL.',
        'For table or column names, choose from a fixed list in the code.',
        'Use a database account with few rights.',
        'Checking input is a helpful extra, but not the main defence.',
      ],
    ],
    [
      'We use an ORM. Are we safe?',
      [
        'Mostly. ORMs, libraries that write the SQL for you, use parameters for normal queries.',
        'Most also allow raw SQL. Gluing text there brings the problem back.',
        'Search the code for raw queries built by joining strings.',
      ],
    ],
    [
      'The text comes from our own database. Can it still be dangerous?',
      [
        'Yes. A user may have saved it earlier, and a later query glues it in.',
        'This is called second-order injection.',
        'Use parameters for every value, wherever it came from.',
      ],
    ],
  ],
};
