import { term } from '../../content/terms';
import { clamp, mix, recap, tag, txt, type Point, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, J, node, range, wire } from '../../stories/kit';
import { arc, ball, cell, during } from '../../stories/shapes';
import type { Page } from '..';

const SIZE = 66;
const px = (col: number) => 180 + (col - 1.5) * SIZE;
const py = (row: number) => 50 + row * SIZE;
/** Can any placed queen attack this square? `queens` holds one column for each row. */
const hit = (queens: number[], row: number, col: number) => queens.some((c, r) => c === col || Math.abs(c - col) === row - r);
const queen = (row: number, col: number, c = 'hot') =>
  `<g transform="translate(${px(col)} ${py(row)}) scale(1.25)"><path d="M-14 9L-18 -11L-7 -2L0 -16L7 -2L18 -11L14 9Z" fill="var(--${c})" stroke="#a83a74" stroke-width="1.8" stroke-linejoin="round"/><path d="M-13 14H13" stroke="#a83a74" stroke-width="3" stroke-linecap="round"/></g>`;
/** The board. With `next`, it marks the squares of the next row that are under attack. */
const board = (queens: number[], next = false, c = 'hot') =>
  J(
    range(16).map((i) => {
      const [r, col] = [i >> 2, i % 4];
      const [x, y] = [px(col), py(r)];
      return (
        `<rect x="${x - 32}" y="${y - 32}" width="64" height="64" rx="9" fill="var(--${(r + col) % 2 ? 'lav' : 'card'})"/>` +
        (next && r === queens.length && hit(queens, r, col)
          ? `<path d="M${x - 9} ${y - 9}l18 18m0 -18l-18 18" stroke="#d9578f" stroke-width="3.5" stroke-linecap="round"/>`
          : '')
      );
    }),
    queens.map((col, r) => queen(r, col, c)),
  );
/** Plays a list of boards, each with its own line of text. */
const play = (s: number, d: number, steps: [queens: number[], next: boolean, text: string, bad?: boolean][]) => {
  const [queens, next, text, bad] = steps[Math.min(steps.length - 1, Math.floor((s + d - 0.6) / d))] ?? steps[0];
  return board(queens, next, queens.length === 4 ? 'mint' : 'hot') + txt(180, 334, text, 19, bad ? ALERT : '');
};

/** A small sudoku: each row, column and 2 × 2 block holds 1 to 4. Zero is an empty square. */
const GIVEN = [1, 0, 0, 0, 0, 0, 0, 2, 0, 1, 4, 0, 4, 0, 0, 0];
const fits = (g: number[], i: number) => {
  const [r, c] = [i >> 2, i % 4];
  const near = range(16).filter((j) => j >> 2 === r || j % 4 === c || (j >> 3 === i >> 3 && (j % 4) >> 1 === c >> 1));
  return [1, 2, 3, 4].filter((n) => !near.some((j) => g[j] === n));
};
/** Always fill a square where only one number fits. Each entry is the grid before that step, and the square. */
const SOLVE: { g: number[]; at: number }[] = [];
for (let g = GIVEN; ;) {
  const at = range(16).find((i) => !g[i] && fits(g, i).length === 1);
  if (at === undefined) {
    SOLVE.push({ g, at: -1 });
    break;
  }
  SOLVE.push({ g, at });
  g = g.map((n, i) => (i === at ? fits(g, i)[0] : n));
}

/** Every subset of 1 and 2: the shared list after each step, and how many answers have been saved by then. */
const SHARED: { path: number[]; saved: number[][] }[] = [];
{
  const path: number[] = [];
  const saved: number[][] = [];
  const log = () => SHARED.push({ path: [...path], saved: saved.map((a) => [...a]) });
  const add = (from: number) => {
    saved.push([...path]);
    log();
    for (let n = from; n <= 2; n++) {
      path.push(n);
      log();
      add(n + 1);
      path.pop();
      log();
    }
  };
  add(1);
}
const listed = (a: number[]) => (a.length ? a.join(', ') : 'empty');

const SCENES: Scene[] = [
  [
    'Four queens',
    8.3,
    'Place 4 queens on this board so that none can attack another. In chess, a queen attacks along its row, its column and both diagonals.',
    (s) => {
      const from: Point = [px(1), py(1)];
      const ends = [
        [3, 1],
        [1, 3],
        [3, 3],
        [0, 1],
        [1, 0],
        [0, 0],
        [2, 0],
        [0, 2],
      ];
      return J(
        board([]),
        ends.map(([c, r], i) => arc(from, [px(c), py(r)], 0, { k: clamp((s - 0.4 - i * 0.55) / 0.5) })),
        queen(1, 1),
        fade(s, 5.6, 180, 334, 'One queen reaches 11 other squares', 17),
      );
    },
  ],
  [
    'Try, until stuck',
    9,
    'Fill one row at a time. Put a queen on the first safe square, then go on. Here row 3 has no safe square left.',
    (s) =>
      play(s, 2, [
        [[], false, 'Start with row 1'],
        [[0], false, 'Row 1: first square'],
        [[0], true, 'Row 2: two are attacked'],
        [[0, 2], false, 'Row 2: third square'],
        [[0, 2], true, 'Row 3: no safe square', true],
      ]),
  ],
  [
    'Undo, try the next',
    14,
    `Go back one row, lift that queen, and try its next square. If nothing is left there, go back further. This is ${term('backtracking-def', 'backtracking')}.`,
    (s) =>
      play(s, 1.4, [
        [[0, 2], true, 'Stuck in row 3', true],
        [[0], false, 'Undo row 2'],
        [[0, 3], false, 'Row 2: next square'],
        [[0, 3, 1], false, 'Row 3: second square'],
        [[0, 3, 1], true, 'Row 4: stuck again', true],
        [[], false, 'Undo back to row 1'],
        [[1], false, 'Row 1: next square'],
        [[1, 3], false, 'Row 2: only one is safe'],
        [[1, 3, 0], false, 'Row 3: first square'],
        [[1, 3, 0, 2], false, 'Row 4: solved'],
      ]),
  ],
  [
    'Cut early',
    9.8,
    `One queen in each row gives 256 possible boards. We put down a queen only 8 times. A dead end cuts off every board below it: ${term('backtracking-prune', 'pruning')}.`,
    (s) => {
      // Column of the queen, place in the picture, the choice above it, and its colour.
      const T: [label: string, x: number, y: number, parent: number, c: string][] = [
        ['1', 104, 110, -1, 'lav'],
        ['3', 58, 180, 0, 'alarm'],
        ['4', 150, 180, 0, 'lav'],
        ['2', 150, 250, 2, 'alarm'],
        ['2', 252, 110, -1, 'lav'],
        ['4', 252, 180, 4, 'lav'],
        ['1', 252, 250, 5, 'lav'],
        ['3', 252, 320, 6, 'mint'],
      ];
      const k = Math.min(8, Math.floor((s - 0.2) / 1) + 1);
      return J(
        T.map(([, x, y, p], i) => i < k && wire(p < 0 ? [180, 40] : [T[p][1], T[p][2]], [x, y])),
        ball(180, 40, '', { r: 9, c: 'line' }),
        T.map(([t, x, y, , c], i) => i < k && ball(x, y, t, { r: 22, z: 18, c })),
        txt(278, 45, 'number = column', 14, 'fill:var(--dim)'),
        range(4).map((r) => txt(326, 115 + r * 70, `row ${r + 1}`, 14, 'fill:var(--dim)')),
        fade(s, 1.4, 58, 222, 'dead end', 14, ALERT),
        fade(s, 3.4, 150, 292, 'dead end', 14, ALERT),
        txt(62, 322, `${Math.max(0, k)}`, 28),
        txt(70, 346, 'queens put down', 14),
      );
    },
  ],
  [
    'Is it safe? Ask fast',
    13,
    `On one diagonal, row + column is always the same. On the other, row − column is. Three ${term('backtracking-set', 'sets')} of used numbers answer at once.`,
    (s) => {
      // Rows and columns count from 1 here, as in the scenes before.
      const Q: [number, number] = [0, 2];
      const sum = s < 5;
      const val = (r: number, c: number) => (sum ? r + c + 2 : r - c);
      const key = val(...Q);
      const hits = range(16).filter((i) => val(i >> 2, i % 4) === key);
      const t = sum ? 1.6 : 6.2;
      const size = 60;
      const at = (r: number, c: number): Point => [90 + c * size, 42 + r * size];
      const show = (n: number) => `${n}`.replace('-', '−');
      const [qx, qy] = at(...Q);
      return J(
        range(16).map((i) => {
          const [r, c] = [i >> 2, i % 4];
          const on = hits.includes(i) && s > t + hits.indexOf(i) * 0.5;
          const isQ = r === Q[0] && c === Q[1];
          return cell(...at(r, c), isQ ? '' : show(val(r, c)), { w: 56, h: 56, z: 20, c: on ? 'butter' : (r + c) % 2 ? 'lav' : 'card' });
        }),
        `<g transform="translate(${qx} ${qy - 8})"><path d="M-14 9L-18 -11L-7 -2L0 -16L7 -2L18 -11L14 9Z" fill="var(--hot)" stroke="#a83a74" stroke-width="1.8" stroke-linejoin="round"/></g>${txt(qx, qy + 22, show(key), 17)}`,
        txt(180, 280, sum ? 'each number: row + column' : 'each number: row − column', 18),
        during(s, 0.6, 99, node(66, 324, 'column 3', { c: 'sky', w: 100, h: 42, z: 16 })),
        during(s, 3.2, 99, node(176, 324, 'sum 4', { c: 'butter', w: 90, h: 42, z: 16 })),
        during(s, 7.8, 99, node(288, 324, 'minus −2', { c: 'butter', w: 102, h: 42, z: 16 })),
      );
    },
    'hash-tables',
  ],
  [
    'The pattern',
    10.2,
    'Nearly every such problem has this shape: choose, explore, undo. The undo matters, because all the calls share one list.',
    (s) => {
      const rows = [
        'def place(row):',
        '  if row == 4: return save(queens[:])',
        '  for col in range(4):',
        '    if safe(row, col):',
        '      queens.append(col)',
        '      place(row + 1)',
        '      queens.pop()',
      ];
      const k = Math.min(2, Math.max(0, Math.floor((s - 0.4) / 2.6)));
      const t = s - 0.4 - k * 2.6;
      const lift = k === 0 ? 40 * (1 - clamp(t / 0.6)) : k === 2 ? 40 * clamp(t / 0.9) : 0;
      const o = k === 0 ? clamp(t / 0.3) : k === 2 ? 1 - clamp((t - 0.5) / 0.6) : 1;
      const c = ['mint', 'butter', 'hot'][k];
      return J(
        bar(12, 14, 336, 204, 'card'),
        bar(20, 23 + (4 + k) * 27, 320, 26, c),
        rows.map((r, i) => `<text x="26" y="${41 + i * 27}" xml:space="preserve" style="font:500 13.5px 'Geist Mono',monospace">${r}</text>`),
        txt(296, 41 + (4 + k) * 27, ['choose', 'explore', 'undo'][k], 15),
        txt(62, 286, 'queens', 17),
        txt(62, 308, 'count from 0', 14, 'fill:var(--dim)'),
        range(4).map((i) => cell(136 + i * 54, 288, '', { w: 48, h: 48, o: 0.5 })),
        cell(136, 288, 1, { w: 48, h: 48, z: 20, c: 'lav' }),
        o > 0 && cell(190, 288 - lift, 3, { w: 48, h: 48, z: 20, c, o }),
        fade(s, 7.4, 180, 342, 'Clean again for the next square', 17),
      );
    },
    'recursion',
  ],
  [
    'Save a copy',
    12,
    'Here we list all groups of 1 and 2. Saving the list itself is a bug: every answer points to one list, and the last undo empties it.',
    (s) => {
      const T = 0.85;
      const i = Math.max(0, Math.min(SHARED.length - 1, Math.floor((s - 0.4) / T)));
      const { path, saved } = SHARED[i];
      const end = s > 0.4 + (SHARED.length - 1) * T + 0.6;
      const t = 0.4 + (SHARED.length - 1) * T;
      const X = (j: number) => 54 + j * 84;
      return J(
        txt(180, 26, 'the one list', 16),
        node(180, 62, listed(path), { c: 'hot', w: 120, h: 48, z: 20 }),
        saved.map((_, j) => arc([X(j), 138], [mix(150, 210, j / 3), 90], 0, { color: 'var(--line)', w: 2 })),
        range(4).map((j) =>
          cell(X(j), 162, j < saved.length ? listed(path) : '', { w: 76, h: 46, z: 17, c: j < saved.length ? (end ? 'alarm' : 'lav') : 'card' }),
        ),
        txt(180, 212, end ? 'saved the list: 4 empty answers' : 'saved the list', 17, end ? ALERT : ''),
        range(4).map((j) => cell(X(j), 270, j < saved.length ? listed(saved[j]) : '', { w: 76, h: 46, z: 17, c: j < saved.length ? 'mint' : 'card' })),
        txt(180, 320, 'saved a copy', 17),
        end && fade(s, t + 1, 180, 346, 'path[:] in Python', 15),
      );
    },
  ],
  [
    'It can still explode',
    9.2,
    'List every choice of 3 items: each item is in or out. Every new item doubles the work. For n items that is 2ⁿ subsets.',
    (s) => {
      const names = ['tea?', 'rice?', 'milk?'];
      const X = (d: number, i: number) => 66 + ((i + 0.5) / 2 ** d) * 236;
      const Y = (d: number) => 46 + d * 78;
      const on = (d: number) => d === 0 || s > 0.4 + (d - 1) * 2;
      return J(
        range(3).map(
          (n) =>
            on(n + 1) &&
            range(2 ** (n + 1))
              .map((i) => wire([X(n, i >> 1), Y(n)], [X(n + 1, i), Y(n + 1)]))
              .join(''),
        ),
        range(4).map(
          (d) =>
            on(d) &&
            range(2 ** d)
              .map((i) => ball(X(d, i), Y(d), d === 0 ? '' : i % 2 ? '+' : '−', { r: 13, z: 17, c: d === 0 ? 'lav' : i % 2 ? 'mint' : 'card' }))
              .join(''),
        ),
        names.map((t, n) => on(n + 1) && txt(32, Y(n + 1) + 6, t, 16)),
        range(4).map((d) => on(d) && txt(332, Y(d) + 7, `${2 ** d}`, 20, ALERT)),
        s > 6.6 && tag(s, 6.6, 180, 330, '20 items: over a million', 18),
      );
    },
    'dynamic-programming',
  ],
  [
    'Skip the twins',
    12,
    'With 1, 2, 2, some groups would come twice. So sort first. Among choices at one level, skip a number equal to the one before.',
    (s) => {
      // Number, place, the choice above it, and the group it makes. No group means: skipped.
      const T: [n: number, x: number, y: number, up: number, group: string][] = [
        [1, 110, 122, -1, '1'],
        [2, 78, 210, 0, '1, 2'],
        [2, 78, 298, 1, '1, 2, 2'],
        [2, 158, 210, 0, ''],
        [2, 244, 122, -1, '2'],
        [2, 244, 210, 4, '2, 2'],
        [2, 322, 122, -1, ''],
      ];
      const k = Math.floor((s - 0.4) / 1.25) + 1;
      const found = 1 + T.filter(([, , , , g], i) => g && i < k).length;
      return J(
        T.map(([, x, y, p], i) => i < k && wire(p < 0 ? [180, 36] : [T[p][1], T[p][2]], [x, y])),
        ball(180, 36, '', { r: 12, c: 'line' }),
        T.map(
          ([n, x, y, , g], i) =>
            i < k &&
            J(ball(x, y, n, { r: 22, z: 19, c: g ? 'mint' : 'alarm', o: g ? 1 : 0.75 }), g ? txt(x - 47, y + 6, g, 15) : txt(x, y + 40, 'skip', 15, ALERT)),
        ),
        txt(232, 298, `${found} group${found > 1 ? 's' : ''}`, 22),
        txt(232, 324, 'with the empty one', 15),
        fade(s, 9, 232, 346, 'without the rule: 8', 15, ALERT),
      );
    },
    'sorting',
  ],
  [
    'Tightest choice first',
    14,
    'In this 4 by 4 sudoku, each dot is a number that still fits. Fill the square with the fewest dots first. Here, that means no guessing.',
    (s) => {
      const T = 0.8;
      const i = s < 2.6 ? 0 : Math.min(SOLVE.length - 1, Math.floor((s - 2.6) / T));
      const { g, at } = SOLVE[i];
      const size = 66;
      const end = at < 0;
      const P = (j: number): Point => [180 + ((j % 4) - 1.5) * size + ((j % 4) >> 1 ? 3 : -3), 46 + (j >> 2) * size + (j >> 3 ? 6 : 0)];
      return J(
        range(16).map((j) => {
          const [x, y] = P(j);
          const n = g[j] ? 0 : fits(g, j).length;
          return J(
            cell(x, y, g[j] || '', { w: 62, h: 62, z: 28, c: GIVEN[j] ? 'lav' : g[j] ? 'mint' : n === 1 && s > 1 ? 'hot' : 'card', ring: j === at && s > 2.6 }),
            s > 0.3 &&
              range(n)
                .map((d) => dot(x + (d - (n - 1) / 2) * 14, y, 5, n === 1 ? '#a83a74' : '#8d76c4'))
                .join(''),
          );
        }),
        !end && txt(180, 324, s < 2.6 ? 'pink: only one number fits' : 'fill it, then count again', 18),
        end && tag(s, 2.6 + (SOLVE.length - 1) * T, 180, 324, `${SOLVE.length - 1} squares, 0 wrong guesses`, 19),
      );
    },
  ],
  [
    'Recap',
    10,
    'In an interview, name three things: the choice at each step, the rule that stops a bad path, and when an answer is complete.',
    recap([
      ['Each step', 'choose, explore, undo'],
      ['Be fast', 'cut early, check with sets'],
      ['Try first', 'the tightest choice'],
      ['Common bug', 'saving without a copy'],
      ['Time', 'often O(2ⁿ) or O(n!)'],
      ['Only a count?', 'try dynamic programming'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Backtracking',
    summary: 'Try, undo, try again',
    scenes: SCENES,
    more: [
      ['#recursion', 'Recursion'],
      ['#dynamic-programming', 'Dynamic programming'],
    ],
  },
  words: {
    'backtracking-set': [
      'Set',
      'A group of values with no repeats. Asking “is 4 in it?” takes one step, because a set is a hash table without values.',
      'hash-tables',
    ],

    'backtracking-def': ['Backtracking', 'Build an answer one choice at a time. When it cannot work, undo the last choice and try the next one.'],
    'backtracking-prune': ['Pruning', 'Stopping early on a path that cannot lead to an answer, so everything below it is skipped.'],
  },
  questions: [
    [
      'How much does cutting early really save? Use 8 queens.',
      [
        'One queen per row on any square gives 8⁸ = 16,777,216 boards.',
        'With checks at every row, we put down a queen only 2,056 times to find all 92 answers.',
        'The worst case is still exponential. Pruning makes the tree thinner, not a different shape.',
      ],
    ],
    [
      'Where is backtracking used in real tools, and how can it hurt?',
      [
        'Sudoku and puzzle solvers, and package managers that search for versions that fit together.',
        'Many regular expression engines backtrack, such as the ones in Python and JavaScript.',
        'A pattern like (a+)+$ on a long text that does not match can take exponential time.',
        'Attackers can use this to block a server. It is called ReDoS.',
      ],
    ],

    [
      'You collect all subsets, but every saved answer is empty. What happened?',
      [
        'You saved the same list each time, not a copy.',
        'Later undo steps emptied that one list.',
        'Save a copy: in Python, result.append(path[:]).',
        'The copy costs O(n), so all subsets take O(n × 2ⁿ).',
      ],
    ],
    [
      'The input has repeated numbers. How do you avoid repeated subsets?',
      [
        'Sort first, so equal numbers sit together.',
        'At one level of the loop, skip a number that equals the one before it.',
        'It is still allowed deeper down, where it means “take a second one”.',
      ],
    ],
    [
      'When should you use dynamic programming instead?',
      [
        'When you need only a count or the best value, not every answer.',
        'And when different paths reach the same smaller problem.',
        'If you must list every answer, you cannot be quicker than the number of answers.',
      ],
    ],
  ],
};
