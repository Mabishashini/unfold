import { term } from '../../content/terms';
import { mix, recap, tag, txt, type Point, type Scene } from '../../draw';
import { ALERT, fade, grow, J, left, node, range } from '../../stories/kit';
import { arc, ball, cell, during, move, spotX } from '../../stories/shapes';
import type { Page } from '..';

const PINK = '#d9578f';
const fly = (inside: string, moving = true) => (moving ? `<g class="move">${inside}</g>` : inside);
/** A line that stops at the edge of both nodes. */
const line = (a: Point, b: Point, on = false, o = 1, r = 18) => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const [u, v] = [((b[0] - a[0]) / d) * r, ((b[1] - a[1]) / d) * r];
  return `<path class="wire" d="M${a[0] + u} ${a[1] + v}L${b[0] - u} ${b[1] - v}" stroke="${on ? PINK : 'var(--line)'}" stroke-width="${on ? 4 : 2}" opacity="${o}"/>`;
};

/** Every call made by fib(5), in the order it happens. `x` counts the leaves, `hidden` means a saved answer made it unnecessary. */
type Call = { n: number; x: number; deep: number; up: number; hidden: boolean; read: boolean };
const CALLS: Call[] = [];
/** With a notebook: the call that starts, or the answer that gets written, one by one. */
const NOTES: ({ call: number } | { save: number })[] = [];
{
  let leaf = 0;
  const saved = new Set<number>();
  const call = (n: number, deep: number, up: number, hidden: boolean): number => {
    const id = CALLS.length;
    const read = !hidden && n > 1 && saved.has(n);
    const me: Call = { n, x: 0, deep, up, hidden, read };
    CALLS.push(me);
    if (!hidden) NOTES.push({ call: id });
    if (n < 2) {
      me.x = leaf++;
      return me.x;
    }
    const a = call(n - 1, deep + 1, id, hidden || read);
    const b = call(n - 2, deep + 1, id, hidden || read);
    me.x = (a + b) / 2;
    if (!hidden && !read) {
      saved.add(n);
      NOTES.push({ save: n });
    }
    return me.x;
  };
  call(5, 0, -1, false);
}
const FIB = [0, 1, 1, 2, 3, 5, 8, 13];
const spot = (c: Call, top: number, step: number): Point => [26 + c.x * 44, top + c.deep * step];

/** Paying 6 with the fewest coins. For each amount: what each coin would give, the best, and the last coin used. */
const COINS = [1, 3, 4];
const BEST = [0];
const LAST = [0];
const TRIES: (number | null)[][] = [[]];
for (let a = 1; a <= 6; a++) {
  const tries = COINS.map((c) => (c <= a ? BEST[a - c] + 1 : null));
  TRIES.push(tries);
  BEST.push(Math.min(...tries.filter((t) => t !== null)));
  LAST.push(COINS[tries.indexOf(BEST[a])]);
}
const X = (i: number) => spotX(i, 7, 47);
const COLOR: Record<number, string> = { 1: 'peach', 3: 'butter', 4: 'sky' };
const coin = (x: number, y: number, n: number, r = 26) =>
  ball(x, y, n, { c: COLOR[n], r, z: Math.round(r * 0.8) }) +
  `<circle cx="${x}" cy="${y}" r="${r - 5}" fill="none" stroke="var(--line)" stroke-width="1.5" opacity=".6"/>`;

/** Turning one word into another. Box (r, c): the fewest edits from the first r letters to the first c letters. */
const FROM = 'cat';
const INTO = 'cost';
const EDITS: number[][] = range(4).map((r) => range(5).map((c) => (r ? (c ? 0 : r) : c)));
for (let r = 1; r < 4; r++)
  for (let c = 1; c < 5; c++)
    EDITS[r][c] = FROM[r - 1] === INTO[c - 1] ? EDITS[r - 1][c - 1] : 1 + Math.min(EDITS[r - 1][c - 1], EDITS[r - 1][c], EDITS[r][c - 1]);
/** The way back from the last box, through the boxes that gave each answer. */
const WAY: [number, number][] = [[3, 4]];
while (WAY[0][0] || WAY[0][1]) {
  const [r, c] = WAY[0];
  const same = r > 0 && c > 0 && FROM[r - 1] === INTO[c - 1];
  if (r && c && EDITS[r][c] === EDITS[r - 1][c - 1] + (same ? 0 : 1)) WAY.unshift([r - 1, c - 1]);
  else if (c && EDITS[r][c] === EDITS[r][c - 1] + 1) WAY.unshift([r, c - 1]);
  else WAY.unshift([r - 1, c]);
}

const SCENES: Scene[] = [
  [
    'One sum, many calls',
    10,
    `In the ${term('dynamic-programming-fib', 'Fibonacci')} list, each number is the sum of the two before it. So fib(5) asks for fib(4) and fib(3), and they ask again.`,
    (s) => {
      const n = Math.floor((s - 0.4) / 0.45);
      return J(
        CALLS.map((c, i) => i > 0 && i <= n && line(spot(CALLS[c.up], 44, 62), spot(c, 44, 62))),
        CALLS.map((c, i) => i <= n && ball(...spot(c, 44, 62), c.n, { r: 18, z: 17, c: i === n ? 'hot' : 'lav' })),
        n >= 0 && txt(74, 52, 'fib(5)', 18),
        txt(180, 340, `${Math.max(0, Math.min(15, n + 1))} calls`, 20),
      );
    },
    'recursion',
  ],
  [
    'The same work, again',
    10,
    'Look closely: fib(3) is worked out twice, and fib(2) three times. For fib(50), this way makes about 40 billion calls.',
    (s) => {
      const hit = (n: number) =>
        CALLS.filter((c, i) => c.n === n && s > (n === 3 ? 0.6 : 3.2) + CALLS.slice(0, i).filter((d) => d.n === n).length * 0.7).length;
      const color = (c: Call, i: number) => {
        const before = CALLS.slice(0, i).filter((d) => d.n === c.n).length;
        return c.n === 3 && hit(3) > before ? 'hot' : c.n === 2 && hit(2) > before ? 'butter' : 'lav';
      };
      return J(
        CALLS.map((c, i) => i > 0 && line(spot(CALLS[c.up], 44, 62), spot(c, 44, 62))),
        CALLS.map((c, i) => ball(...spot(c, 44, 62), c.n, { r: 18, z: 17, c: color(c, i) })),
        during(s, 0.8, 6.6, txt(110, 340, `fib(3): ${hit(3)}×`, 18)),
        during(s, 3.3, 6.6, txt(262, 340, `fib(2): ${hit(2)}×`, 18)),
        fade(s, 7.1, 180, 340, 'fib(50): about 40,000,000,000 calls', 18, ALERT),
      );
    },
  ],
  [
    'Write it down once',
    14,
    `The fix: save each answer the first time. When it is needed again, read it. This is called ${term('dynamic-programming-memo', 'memoization')}.`,
    (s) => {
      const T = 0.82;
      const n = Math.floor((s - 0.4) / T);
      const done = NOTES.slice(0, Math.max(0, n + 1));
      const open = done.flatMap((e) => ('call' in e ? [e.call] : []));
      const have = [0, 1, ...done.flatMap((e) => ('save' in e ? [e.save] : []))];
      const now = NOTES[n];
      return J(
        CALLS.map(
          (c, i) => i > 0 && (open.includes(i) || (c.hidden && s > 11.6)) && line(spot(CALLS[c.up], 34, 52), spot(c, 34, 52), false, c.hidden ? 0.25 : 1, 17),
        ),
        CALLS.map((c, i) => {
          if (c.hidden) return s > 11.6 && ball(...spot(c, 34, 52), '', { r: 15, c: 'card', o: 0.5 });
          if (!open.includes(i)) return '';
          const active = !!now && 'call' in now && now.call === i;
          return ball(...spot(c, 34, 52), c.n, { r: 17, z: 17, c: c.read ? 'mint' : active ? 'hot' : 'lav' });
        }),
        during(s, 0.2, 11.4, txt(300, 40, 'green: just read', 15)),
        fade(s, 11.7, 294, 40, '9 calls, not 15', 17),
        txt(38, 318, 'saved', 16),
        range(6).map((i) =>
          J(
            txt(94 + i * 48, 290, `${i}`, 14, 'fill:var(--dim)'),
            cell(94 + i * 48, 318, have.includes(i) ? FIB[i] : '', {
              w: 44,
              h: 42,
              z: 19,
              c: have.includes(i) ? 'mint' : 'card',
              ring: !!now && 'save' in now && now.save === i,
            }),
          ),
        ),
      );
    },
  ],
  [
    'Or start small',
    11,
    `We can also go the other way. Start with 0 and 1, and fill a table. Each box adds the two before it. This is ${term('dynamic-programming-table', 'tabulation')}.`,
    (s) => {
      const P = (i: number) => spotX(i, 8, 42);
      const T = 1.35;
      const i = Math.min(7, 2 + Math.floor((s - 0.6) / T));
      const t = 0.6 + (i - 2) * T;
      return J(
        range(8).map((j) => txt(P(j), 222, `${j}`, 14, 'fill:var(--dim)')),
        range(8).map((j) =>
          cell(P(j), 180, j < 2 || j < i || (j === i && s > t + 0.6) ? FIB[j] : '', {
            w: 39,
            h: 50,
            z: 20,
            c: j === i && s > 0.6 && s < 9 ? 'hot' : j < i || j < 2 || s >= 9 ? 'lav' : 'card',
          }),
        ),
        s > 0.6 &&
          s < 9 &&
          J(arc([P(i - 2), 150], [P(i) - 6, 150], -74, { k: grow(s, t, t + 0.5) }), arc([P(i - 1), 150], [P(i) + 4, 150], -34, { k: grow(s, t, t + 0.5) })),
        s > 0.6 && s < 9 && txt(180, 284, `${FIB[i - 1]} + ${FIB[i - 2]} = ${FIB[i]}`, 24),
        s >= 9 && txt(180, 284, 'one addition per box: O(n)', 19),
      );
    },
  ],
  [
    'Keep only what you need',
    10,
    'Each step reads only the last two boxes. So keep just those two numbers. The memory falls from O(n) to O(1).',
    (s) => {
      const T = 1.5;
      const i = Math.max(0, Math.min(4, Math.floor((s - 0.5) / T)));
      const t = 0.5 + i * T;
      const k = s < 0.5 || i === 4 ? 0 : grow(s, t + 0.9, t + 1.4);
      const [a, b, c] = [FIB[i], FIB[i + 1], FIB[i + 2]];
      const look = { w: 86, h: 86, z: 32 };
      return J(
        txt(92, 84, 'two before', 16),
        txt(206, 84, 'one before', 16),
        fly(cell(mix(92, -10, k), 150, a, { ...look, c: 'lav', o: 1 - k })),
        cell(mix(206, 92, k), 150, b, { ...look, c: 'lav' }),
        s > t + 0.3 && cell(mix(320, 206, k), 150, c, { ...look, w: mix(64, 86, k), c: k > 0 ? 'lav' : 'hot', o: grow(s, t + 0.3, t + 0.6) }),
        txt(149, 161, '+', 26),
        txt(263, 161, '=', 26),
        txt(180, 254, `fib(${i + 2}) = ${c}`, 22),
        fade(s, 6.6, 180, 310, 'two numbers, even for fib(1,000)', 17),
      );
    },
  ],
  [
    'A real problem',
    10,
    'A machine has coins of 1, 3 and 4. Pay 6 with the fewest coins. Taking the biggest coin first gives three. Two is possible.',
    (s) => {
      const land = (t: number, x: number, y: number, n: number) => s > t && coin(...move(s, t, t + 0.8, [180, 150], [x, y]), n, 30);
      const sum = (at: [number, number][]) => at.filter(([t]) => s > t + 0.8).reduce((a, [, n]) => a + n, 0);
      return J(
        txt(96, 42, 'biggest first', 17),
        txt(264, 42, 'best', 17),
        `<path d="M52 70V286H140V70M220 70V286H308V70" fill="none" stroke="var(--line)" stroke-width="2"/>`,
        land(0.4, 96, 250, 4),
        land(1.6, 96, 184, 1),
        land(2.8, 96, 118, 1),
        land(5, 264, 250, 3),
        land(6.2, 264, 184, 3),
        txt(
          96,
          312,
          `sum ${sum([
            [0.4, 4],
            [1.6, 1],
            [2.8, 1],
          ])}`,
          18,
        ),
        txt(
          264,
          312,
          `sum ${sum([
            [5, 3],
            [6.2, 3],
          ])}`,
          18,
        ),
        fade(s, 3.9, 96, 344, '3 coins', 19, ALERT),
        fade(s, 7.3, 264, 344, '2 coins', 19, ALERT),
      );
    },
    'greedy',
  ],
  [
    'Ask a smaller question',
    12,
    'The last coin is 1, 3 or 4. So before it, we had paid 5, 3 or 2. Take the best of those, and add one coin.',
    (s) =>
      J(
        COINS.map((_, i) => s > 0.8 + i * 1.3 && line([180, 52], [66 + i * 114, 176], s > 8.6 && i === 1, 1, 34)),
        ball(180, 52, 6, { r: 32, z: 26, c: 'hot' }),
        COINS.map((c, i) => {
          const t = 0.8 + i * 1.3;
          const x = 66 + i * 114;
          const win = s > 8.6 && i === 1;
          return J(
            s > t && coin(mix(180, x, 0.52), mix(52, 176, 0.52), c, 17),
            during(s, t + 0.4, 99, ball(x, 176, 6 - c, { r: 30, z: 24, c: win ? 'mint' : 'lav' })),
            during(s, 4.6 + i * 0.4, 99, txt(x, 234, `best: ${BEST[6 - c]}`, 17)),
            during(s, 6.2 + i * 0.6, 99, node(x, 274, `${BEST[6 - c]} + 1 = ${BEST[6 - c] + 1}`, { w: 104, h: 44, z: 18, c: win ? 'mint' : 'card' })),
          );
        }),
        s > 8.8 && tag(s, 8.8, 180, 330, 'Smallest: 2 coins', 19),
      ),
  ],
  [
    'Fill the table',
    16,
    'Amount 0 needs 0 coins. Then go up one by one. Each amount looks back by 1, 3 and 4, and keeps the smallest answer.',
    (s) => {
      const T = 2.2;
      const i = Math.max(0, Math.min(6, Math.floor((s - 0.6) / T) + 1));
      const t = 0.6 + (i - 1) * T;
      const going = s >= 0.6;
      const end = s > 0.6 + 6 * T;
      const a = going ? i : 0;
      return J(
        txt(180, 32, 'amount', 15),
        range(7).map((j) => txt(X(j), 60, `${j}`, 16, 'fill:var(--dim)')),
        range(7).map((j) =>
          cell(X(j), 94, j < a || j === 0 || (j === a && s > t + 1.5) ? BEST[j] : '', {
            w: 43,
            h: 46,
            z: 21,
            c: j === a && a > 0 && !end ? 'hot' : j <= a ? (end && j === 6 ? 'mint' : 'lav') : 'card',
          }),
        ),
        a > 0 &&
          !end &&
          COINS.map((c, j) => {
            const at = t + 0.15 + j * 0.4;
            const v = TRIES[a][j];
            const best = s > t + 1.5 && j === TRIES[a].indexOf(BEST[a]);
            return J(
              c <= a && arc([X(a) - j * 6, 122], [X(a - c), 122], -16 - c * 14, { k: grow(s, at, at + 0.35) }),
              coin(70, 226 + j * 46, c, 18),
              s > at + 0.3 && left(104, 232 + j * 46, v === null ? 'too big' : `${BEST[a - c]} + 1 = ${v}`, 19, v === null ? 'fill:var(--dim)' : ''),
              best && node(266, 226 + j * 46, 'smallest', { c: 'mint', w: 98, h: 34, z: 16 }),
            );
          }),
        end && tag(s, 0.6 + 6 * T, 180, 220, '6 needs 2 coins', 22),
      );
    },
  ],
  [
    'Which coins?',
    10,
    'The table says how many, but not which. So also save the last coin used for each amount, then walk back from 6.',
    (s) => {
      const hop = (i: number) => grow(s, 3 + i * 2, 4 + i * 2);
      return J(
        left(16, 42, 'coins needed', 15),
        range(7).map((j) => cell(X(j), 74, BEST[j], { w: 43, h: 42, z: 19, c: 'lav' })),
        left(16, 126, 'last coin', 15),
        range(7).map(
          (j) =>
            s > 0.4 + j * 0.3 &&
            cell(X(j), 158, j ? LAST[j] : '–', {
              w: 43,
              h: 42,
              z: 19,
              c: (j === 6 && s > 2.8) || (j === 3 && s > 4.8) ? 'hot' : j === 0 && s > 6 ? 'mint' : 'card',
            }),
        ),
        s > 3 && arc([X(6), 184], [X(3) + 6, 184], -56, { k: hop(0) }),
        s > 5 && arc([X(3) - 6, 184], [X(0), 184], -56, { k: hop(1) }),
        s > 3.4 && coin(...move(s, 3.4, 4.4, [(X(6) + X(3)) / 2, 212], [214, 282]), 3, 28),
        s > 5.4 && coin(...move(s, 5.4, 6.4, [(X(3) + X(0)) / 2, 212], [146, 282]), 3, 28),
        fade(s, 7, 180, 340, '6 = 3 + 3', 22),
      );
    },
  ],
  [
    'What it costs',
    10,
    'Each amount tries each coin once: O(amount × coins) time. Without the table, trying every order of coins to pay 100 could take thousands of years.',
    (s) => {
      const n = Math.floor((s - 0.4) / 0.2);
      return J(
        txt(58, 34, 'coin', 15),
        range(6).map((a) => txt(106 + a * 44, 34, `${a + 1}`, 16, 'fill:var(--dim)')),
        COINS.map((c, r) =>
          J(
            coin(58, 72 + r * 48, c, 18),
            range(6).map((a) => cell(106 + a * 44, 72 + r * 48, '', { w: 40, h: 42, c: a * 3 + r <= n ? 'mint' : 'card' })),
          ),
        ),
        txt(216, 222, `${Math.max(0, Math.min(18, n + 1))} checks`, 19),
        fade(s, 4.8, 180, 262, 'To pay 100', 17),
        during(s, 5.4, 99, node(94, 312, '300 checks', { c: 'mint', w: 160, h: 62, sub: 'with the table', z: 18 })),
        during(s, 6.8, 99, node(266, 312, 'over 10²⁰ orders', { c: 'hot', w: 160, h: 62, sub: 'without it', z: 18 })),
      );
    },
    'big-o',
  ],
  [
    'Two words, one box',
    12,
    `How many edits turn “cat” into “cost”? First ask about “ca” and “co”. Replace, remove or add one letter, and keep the cheapest.`,
    (s) => {
      const B: Record<string, Point> = { swap: [132, 128], drop: [272, 128], add: [132, 256], now: [272, 256] };
      const look = { w: 76, h: 70, z: 30 };
      const way = (t: number, from: Point, to: Point, label: string, at: Point, on: boolean) =>
        s > t &&
        J(
          arc(from, to, 0, { k: grow(s, t, t + 0.6), w: on ? 5 : 3, color: on ? '#d9578f' : 'var(--line)' }),
          s > t + 0.4 && txt(...at, label, 15, on ? ALERT : ''),
        );
      const end = s > 7.4;
      return J(
        txt(132, 58, '“c”', 20),
        txt(272, 58, '“co”', 20),
        txt(46, 135, '“c”', 20),
        txt(46, 263, '“ca”', 20),
        txt(46, 58, 'to →', 15, 'fill:var(--dim)'),
        way(1.2, [172, 165], [232, 219], 'replace', [176, 206], end),
        way(3, [272, 165], [272, 218], 'remove', [306, 196], false),
        way(4.8, [172, 256], [231, 256], 'add', [200, 282], false),
        cell(...B.swap, EDITS[1][1], { ...look, c: end ? 'mint' : s > 1.2 ? 'butter' : 'lav' }),
        cell(...B.drop, EDITS[1][2], { ...look, c: s > 3 && !end ? 'butter' : 'lav' }),
        cell(...B.add, EDITS[2][1], { ...look, c: s > 4.8 && !end ? 'butter' : 'lav' }),
        cell(...B.now, s > 7.4 ? EDITS[2][2] : '?', { ...look, c: 'hot' }),
        during(s, 1.6, 2.9, txt(180, 330, `${EDITS[1][1]} + 1 = ${EDITS[1][1] + 1}`, 20)),
        during(s, 3.4, 4.7, txt(180, 330, `${EDITS[1][2]} + 1 = ${EDITS[1][2] + 1}`, 20)),
        during(s, 5.2, 7, txt(180, 330, `${EDITS[2][1]} + 1 = ${EDITS[2][1] + 1}`, 20)),
        s > 7.6 && tag(s, 7.6, 180, 330, 'Replace a by o: 1 edit', 19),
      );
    },
  ],
  [
    'Fill the grid',
    15,
    `Equal letters are free: copy the box diagonally above. The last box is the ${term('dynamic-programming-edit', 'edit distance')}. Git uses it to guess a mistyped command.`,
    (s) => {
      const P = (r: number, c: number): Point => [110 + c * 54, 74 + r * 58];
      const T = 0.72;
      const n = Math.min(12, Math.floor((s - 0.5) / T));
      const end = s > 0.5 + 12 * T + 0.3;
      const back = end ? Math.floor((s - (0.5 + 12 * T + 0.3)) / 0.45) : -1;
      return J(
        ['–', ...INTO].map((l, c) => txt(P(0, c)[0], 34, l, 20)),
        ['–', ...FROM].map((l, r) => txt(56, P(r, 0)[1] + 7, l, 20)),
        range(20).map((i) => {
          const [r, c] = [Math.floor(i / 5), i % 5];
          const turn = (r - 1) * 4 + c - 1;
          const given = r === 0 || c === 0;
          const known = given || turn < n || (turn === n && s > 0.5 + n * T + 0.35);
          const equal = !given && FROM[r - 1] === INTO[c - 1];
          const j = WAY.findIndex(([y, x]) => y === r && x === c);
          const on = j >= 0 && WAY.length - 1 - j <= back;
          return cell(...P(r, c), known ? EDITS[r][c] : '', {
            w: 48,
            h: 50,
            z: 21,
            c: on ? 'hot' : !given && turn === n && !end ? 'butter' : known && equal ? 'mint' : known ? 'lav' : 'card',
          });
        }),
        !end &&
          s > 0.5 &&
          n < 12 &&
          (() => {
            const [r, c] = [Math.floor(n / 4) + 1, (n % 4) + 1];
            const q = P(r, c);
            const equal = FROM[r - 1] === INTO[c - 1];
            const k = grow(s, 0.5 + n * T, 0.5 + n * T + 0.3);
            return J(
              arc([q[0] - 42, q[1] - 44], [q[0] - 20, q[1] - 20], 0, { k }),
              !equal && arc([q[0], q[1] - 44], [q[0], q[1] - 20], 0, { k }),
              !equal && arc([q[0] - 42, q[1]], [q[0] - 18, q[1]], 0, { k }),
            );
          })(),
        !end && txt(180, 306, 'green: equal letters, free', 17),
        s > 11.4 && tag(s, 11.4, 180, 306, '2 edits: a to o, add s', 20),
        fade(s, 12, 180, 344, '3 × 4 boxes: O(n × m)', 17),
      );
    },
  ],
  [
    'Recap',
    10,
    'In an interview, hear “fewest”, “most” or “how many ways”. First say in words what one box means. Only then write the rule.',
    recap([
      ['Use it when', 'small questions repeat'],
      ['Say first', 'what one box holds'],
      ['Then the rule', 'box from earlier boxes'],
      ['Start with', 'answers you know, like 0'],
      ['Time', 'boxes × work per box'],
      ['Two inputs', 'a grid: O(n × m)'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Dynamic programming',
    summary: 'Solve each small part once',
    scenes: SCENES,
    more: [
      ['#recursion', 'Recursion'],
      ['#greedy', 'Greedy'],
    ],
  },
  words: {
    'dynamic-programming-edit': [
      'Edit distance',
      'The fewest letters to add, remove or replace to turn one word into another. Also called Levenshtein distance. Spell checkers use it too.',
    ],

    'dynamic-programming-fib': ['Fibonacci numbers', '0, 1, 1, 2, 3, 5, 8, 13 and so on. We count from place 0, so fib(5) is 5.'],
    'dynamic-programming-memo': [
      'Memoization',
      'From “memo”, a note to yourself. Keep the normal recursion, but look in a table of saved answers first. Also called top-down.',
      'recursion',
    ],
    'dynamic-programming-table': [
      'Tabulation',
      'Fill the table from the smallest question up, with a loop. Also called bottom-up. There is no deep recursion, so the stack cannot overflow.',
    ],
  },
  questions: [
    [
      'Count the ways to pay an amount. Why does the order of the two loops matter?',
      [
        'Coins in the outer loop: each set of coins is counted once, so 1 + 3 and 3 + 1 are the same way.',
        'Amounts in the outer loop: each order counts as its own way.',
        'With coins 1, 3 and 4, amount 4 has 3 sets: 4, 1 + 3, and four 1s. It has 4 orders.',
        'So first ask whether order matters.',
      ],
    ],
    [
      'The edit distance grid is too big for memory. What can you do?',
      [
        'Each box reads only its own row and the row above.',
        'So keep two rows: memory falls from O(n × m) to the length of the shorter word.',
        'The price: you lose the way back, so you know how many edits but not which.',
      ],
    ],

    [
      'How do you start on a dynamic programming problem?',
      [
        'Say what one box holds, such as “fewest coins to pay amount a”.',
        'Say how a box comes from earlier boxes.',
        'Give the first boxes that you know without work.',
        'Choose an order, so that earlier boxes are ready.',
        'Cost = number of boxes × work for each box.',
      ],
    ],
    [
      'Memoization or a table: which would you choose?',
      [
        'Both do each small question once, so the big O is the same.',
        'Memoization is often easier to write, and skips questions that are never asked.',
        'A table avoids deep recursion, and makes it easy to drop old boxes.',
      ],
    ],
    [
      'What if the coins cannot make the amount, for example 7 from coins of 2 and 4?',
      [
        'Start every box except 0 as “impossible”, often written as infinity.',
        'Infinity plus one is still infinity, so it never wins.',
        'If the last box is still infinity, return -1.',
      ],
    ],
    [
      'When does dynamic programming not help?',
      [
        'When the small questions never repeat. Merge sort splits into parts that are all different.',
        'When the best whole answer is not built from best smaller answers.',
        'When there are too many different small questions to store.',
      ],
    ],
  ],
};
