import { term } from '../../content/terms';
import { clamp, ease, mix, recap, tag, txt, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, J, left, range } from '../../stories/kit';
import { arc, ball, cell, cells, during, mark, spotX } from '../../stories/shapes';
import type { Page } from '..';

const WORD = [...'pineapple'];
const GAP = 37;
const x = (i: number) => spotX(i, 9, GAP);
const look = { w: 33, h: 44, z: 20 };
/** The frame around letters a to b. Both ends may lie between two letters while it moves. */
const frame = (a: number, b: number, y = 150) =>
  `<rect x="${x(a) - 20}" y="${y - 30}" width="${x(b) - x(a) + 40}" height="60" rx="14" fill="none" stroke="#d9578f" stroke-width="3.5"/>`;
/** Every move of the window: where it starts and ends afterwards. */
const MOVES: [a: number, b: number][] = [];
for (let a = 0, b = 0; b < WORD.length; b++) {
  MOVES.push([a, b]);
  while (WORD.slice(a, b).includes(WORD[b])) MOVES.push([++a, b]);
}
const repeats = ([a, b]: [number, number]) => WORD.slice(a, b).includes(WORD[b]);
/** Draws the window while it makes moves `from` to `to`, each taking `d` seconds. */
const run = (s: number, from: number, to: number, d: number) => {
  const t = Math.max(0, s - 0.1);
  const k = Math.min(to, from + Math.floor(t / d));
  const was = MOVES[Math.max(from, k - 1)];
  const now = MOVES[k];
  const q = ease(clamp((t - (k - from) * d) / 0.35));
  const bad = repeats(now);
  const pic = J(
    cells(
      150,
      WORD,
      (i) => ({ ...look, c: i < now[0] || i > now[1] ? 'card' : bad && WORD[i] === WORD[now[1]] ? 'alarm' : 'mint', o: i < now[0] ? 0.35 : 1 }),
      GAP,
    ),
    frame(mix(was[0], now[0], q), mix(was[1], now[1], q)),
  );
  return { pic, now, bad };
};
/** How far we get from each letter before one repeats. */
const REACH = WORD.map((_, a) => {
  let b = a;
  while (b + 1 < 9 && !WORD.slice(a, b + 1).includes(WORD[b + 1])) b++;
  return b;
});

/** With the last place of each letter noted, left can jump. `old` is where the letter was before, or -1. */
const JUMPS: { t: number; was: number; left: number; old: number }[] = [];
for (let i = 0, edge = 0, t = 0.3; i < 9; i++) {
  const old = WORD.slice(0, i).lastIndexOf(WORD[i]);
  const was = edge;
  edge = Math.max(edge, old + 1);
  JUMPS.push({ t, was, left: edge, old });
  t += old < 0 ? 0.7 : 2.7;
}
const HITS = [4, 2, 7, 1, 8, 3, 2];
/** The shortest run with a sum of at least 10. Each entry is one look at the window. */
const RUN = [3, 1, 4, 2, 6, 5];
const SHRINKS: { a: number; b: number; sum: number; best: number }[] = [];
for (let a = 0, b = 0, sum = 0, best = 0; b < 6; b++) {
  sum += RUN[b];
  if (sum >= 10) best = best ? Math.min(best, b - a + 1) : b - a + 1;
  SHRINKS.push({ a, b, sum, best });
  while (sum >= 10) {
    sum -= RUN[a++];
    if (sum >= 10) best = Math.min(best, b - a + 1);
    SHRINKS.push({ a, b, sum, best });
  }
}

const SCENES: Scene[] = [
  [
    'Counting again and again',
    10.5,
    'Find the longest run of letters with no letter twice. The slow way starts fresh at every letter, and reads the same letters again.',
    (s) =>
      J(
        cells(52, WORD, () => look, GAP),
        REACH.map((b, a) => {
          const t = clamp((s - 0.4 - a * 0.75) / 0.6);
          return t > 0 && bar(x(a) - 16, 92 + a * 23, ((b - a) * GAP + 32) * t, 16, a === 0 ? 'hot' : 'lav');
        }),
        fade(s, 7.6, 180, 332, 'Each bar reads letters again', 17),
      ),
  ],
  [
    'Grow the window',
    9.2,
    `Keep a ${term('sliding-window-def', 'window')} on the word instead. Move its right end, one letter at a time, while every letter is new.`,
    (s) => {
      const { pic, now } = run(s, 0, 4, 1.3);
      return J(
        pic,
        mark(x(now[1]), 186, 'right'),
        txt(180, 272, `${now[1] + 1}`, 34),
        txt(180, 300, 'letters, no repeats', 16),
        s > 6.6 && tag(s, 6.6, 180, 74, 'Best so far: 5', 20),
      );
    },
  ],
  [
    'A repeat: shrink it',
    9.6,
    'The next letter is a second p. Do not start again. Move the left end until the old p is out. The rest is still good.',
    (s) => {
      const k = s < 0.6 ? 4 : s < 4.2 ? 5 : 6;
      const [from, to] = MOVES[k];
      const a = ease(clamp((s - 4.2) / 0.6));
      return J(
        cells(150, WORD, (i) => ({ ...look, c: i < from || i > to ? 'card' : k === 5 && WORD[i] === 'p' ? 'alarm' : 'mint', o: i < from ? 0.35 : 1 }), GAP),
        frame(a, mix(4, 5, ease(clamp((s - 0.4) / 0.5)))),
        during(s, 1, 4, txt(180, 74, 'p is in there twice', 19, ALERT)),
        mark(x(0) + GAP * a, 186, 'left'),
        fade(s, 5.2, 180, 262, 'i, n, e, a are kept', 20),
        fade(s, 6.8, 180, 292, 'not read again', 17),
      );
    },
  ],
  [
    'To the end',
    12,
    `Another p comes. This time five letters must go before the old p is out. Then the window grows again. The best stays 5.`,
    (s) => {
      const { pic, now, bad } = run(s, 6, MOVES.length - 1, 1.15);
      return J(
        pic,
        mark(x(now[0]), 186, 'left'),
        txt(180, 74, bad ? 'repeat: shrink' : 'all new: grow', 19, bad ? ALERT : ''),
        txt(100, 276, `${now[1] - now[0] + 1}`, 32),
        txt(100, 304, 'letters now', 15),
        txt(260, 276, '5', 32),
        txt(260, 304, 'best', 15),
      );
    },
  ],
  [
    'Why it is O(n)',
    10.8,
    'Two loops, yet still O(n). Each letter enters the window once, and leaves at most once. The left end never goes back.',
    (s) => {
      const [a, b] = MOVES[Math.min(MOVES.length - 1, Math.floor(Math.max(0, s - 0.3) / 0.5))];
      const line = (y: number, n: number, c: string, name: string) =>
        J(
          left(24, y - 24, name, 16),
          range(9).map((i) => dot(x(i), y, 12, i < n ? c : '#ffffff', i < n ? 1 : 0.8)),
          `<text x="336" y="${y - 23}" text-anchor="end" style="font-size:20px;font-weight:600">${n}</text>`,
        );
      return J(
        cells(74, WORD, (i) => ({ ...look, c: i < a || i > b ? 'card' : 'mint', o: i < a ? 0.4 : 1 }), GAP),
        frame(a, b, 74),
        line(172, b + 1, '#7ccdaa', 'Letters in'),
        line(246, a, '#ec7fae', 'Letters out'),
        s > 8.2 && tag(s, 8.2, 180, 314, 'At most 2 × n moves', 20),
      );
    },
    'big-o',
  ],
  [
    'Jump, do not walk',
    14.5,
    'Faster still: note the last place of each letter. On a repeat, left jumps just past it. If that place is already outside, left stays.',
    (s) => {
      const i = JUMPS.filter((j) => s >= j.t).length - 1;
      const now = JUMPS[Math.max(0, i)];
      const seen = now.old >= 0;
      const late = s > now.t + 0.9;
      const a = mix(now.was, now.left, seen ? ease(clamp((s - now.t - 0.9) / 0.5)) : 1);
      const letters = [...new Set(WORD)];
      return J(
        cells(
          76,
          WORD,
          (n) => ({ ...look, c: n === i ? 'hot' : n < (late ? now.left : now.was) || n > i ? 'card' : 'mint', o: n < (late ? now.left : now.was) ? 0.35 : 1 }),
          GAP,
        ),
        WORD.map((_, n) => txt(x(n), 124, `${n}`, 14, 'fill:var(--dim)')),
        i >= 0 && frame(a, i, 76),
        txt(
          180,
          168,
          !seen
            ? 'a new letter'
            : now.old + 1 > now.was
              ? `${WORD[i]} was at ${now.old}: left jumps to ${now.left}`
              : `${WORD[i]} was at ${now.old}, already outside: stay`,
          18,
          seen ? ALERT : '',
        ),
        txt(180, 212, 'last place of each letter', 15),
        letters.map((c, n) => {
          const old = WORD.slice(0, Math.max(0, i)).lastIndexOf(c);
          const at = i >= 0 && WORD[i] === c && (late || !seen) ? i : old;
          const on = i >= 0 && WORD[i] === c;
          const X = spotX(n, 6, 54);
          return J(
            cell(X, 246, c, { w: 48, h: 40, z: 19, c: on ? 'hot' : 'lav' }),
            cell(X, 290, at < 0 ? '' : at, { w: 48, h: 40, z: 19, c: on ? 'butter' : 'card' }),
          );
        }),
        txt(180, 338, `best: ${i < 0 ? 0 : Math.max(...JUMPS.slice(0, i + 1).map((j, n) => n - j.left + 1))}`, 18),
      );
    },
    'hash-tables',
  ],
  [
    'A window of fixed size',
    13,
    'Requests each second: which 3 seconds in a row were the busiest? Add the one that enters, subtract the one that leaves. Never add all 3 again.',
    (s) => {
      const k = Math.min(4, Math.floor(Math.max(0, s - 0.3) / 2.1));
      const t = 0.3 + k * 2.1;
      const X = (i: number) => spotX(i, 7, 48);
      const a = k ? mix(k - 1, k, ease(clamp((s - t) / 0.6))) : 0;
      const sums = range(5).map((i) => HITS[i] + HITS[i + 1] + HITS[i + 2]);
      const end = s > 10.8;
      return J(
        cells(
          62,
          HITS,
          (i) => ({
            w: 42,
            h: 48,
            z: 19,
            c: k && i === k - 1 ? 'alarm' : i === k + 2 ? 'hot' : i >= k && i < k + 3 ? 'mint' : 'card',
            o: i < k - 1 ? 0.35 : 1,
          }),
          48,
        ),
        `<rect x="${X(a) - 25}" y="31" width="146" height="62" rx="14" fill="none" stroke="#d9578f" stroke-width="3.5"/>`,
        txt(180, 132, k ? `${sums[k - 1]} − ${HITS[k - 1]} + ${HITS[k + 2]} = ${sums[k]}` : `${HITS[0]} + ${HITS[1]} + ${HITS[2]} = 13`, 23),
        sums.map((v, i) => {
          if (i > k) return '';
          const tall = v * 7 * (i === k ? ease(clamp((s - t - 0.3) / 0.6)) : 1);
          return J(bar(X(i + 1) - 20, 306 - tall, 40, tall, end && v === 16 ? 'mint' : 'lav'), s > t + 0.9 && txt(X(i + 1), 298 - tall, `${v}`, 18));
        }),
        `<path d="M40 307H320" stroke="var(--line)" stroke-width="2"/>`,
        txt(180, 336, 'requests in 3 seconds', 16),
      );
    },
    'rate',
  ],
  [
    'The shortest, not the longest',
    14,
    'Now find the shortest run that adds up to 10 or more. Turn the rule around: while the sum is enough, save the length and shrink.',
    (s) => {
      const k = Math.min(SHRINKS.length - 1, Math.floor(Math.max(0, s - 0.3) / 1.1));
      const { a, b, sum, best } = SHRINKS[k];
      const was = SHRINKS[Math.max(0, k - 1)];
      const q = ease(clamp((s - 0.3 - k * 1.1) / 0.35));
      const X = (i: number) => spotX(i, 6, 54);
      const [l, r] = [mix(was.a, a, q), mix(was.b, b, q)];
      const end = s > 12.3;
      const total = end ? 11 : mix(was.sum, sum, q);
      const ok = end || sum >= 10;
      const mint = (i: number) => (end ? i === 4 || i === 5 : ok && i >= a && i <= b);
      return J(
        cells(92, RUN, (i) => ({ w: 48, h: 52, z: 21, c: mint(i) ? 'mint' : !end && i >= a && i <= b ? 'lav' : 'card', o: i < a && !end ? 0.35 : 1 }), 54),
        !end && `<rect x="${X(l) - 28}" y="59" width="${X(r) - X(l) + 56}" height="66" rx="15" fill="none" stroke="#d9578f" stroke-width="3.5"/>`,
        bar(40, 172, 280, 22, 'card'),
        bar(40, 172, (280 * total) / 14, 22, ok ? 'mint' : 'lav'),
        `<path d="M240 164V202" stroke="#d9578f" stroke-width="3"/>`,
        txt(240, 222, '10', 16, ALERT),
        txt(110, 226, `sum ${end ? 11 : sum}`, 20),
        !end && txt(180, 268, ok ? `enough: ${b - a + 1} long, so shrink` : 'too small: grow', 19, ok ? '' : ALERT),
        !end && txt(180, 312, best ? `shortest so far: ${best}` : 'shortest so far: none', 19),
        end && tag(s, 12.3, 180, 300, '6 + 5: only 2 long', 21),
      );
    },
  ],
  [
    'When it does not work',
    9,
    'A window works when growing always pushes one way. With negative numbers, a longer window can have a smaller sum. Then shrinking proves nothing.',
    (s) => {
      const k = Math.min(3, Math.max(0, Math.floor((s - 0.2) / 1.9)));
      const sums = [4, 7, 2, 8];
      const at = (i: number) => spotX(i, 4, 72);
      const h = mix(k ? sums[k - 1] : 0, sums[k], ease(clamp((s - 0.2 - k * 1.9) / 0.6)));
      return J(
        cells(66, [4, 3, '−5', 6], (i) => ({ w: 62, h: 56, z: 24, c: i > k ? 'card' : i === 2 ? 'alarm' : 'mint' }), 72),
        `<rect x="${at(0) - 37}" y="29" width="${at(k) - at(0) + 74}" height="74" rx="16" fill="none" stroke="#d9578f" stroke-width="3.5"/>`,
        sums.map((v, i) => {
          const tall = (i === k ? h : v) * 20;
          return i <= k && J(bar(at(i) - 24, 306 - tall, 48, tall, i === 2 ? 'alarm' : 'lav'), txt(at(i), 298 - tall, `${v}`, 20));
        }),
        `<path d="M40 307H320" stroke="var(--line)" stroke-width="2"/>`,
        txt(180, 336, 'sum of the window', 16),
      );
    },
  ],
  [
    'What to use instead',
    13,
    `Which run adds up to 1? Save the ${term('sliding-window-prefix', 'sum from the start')} at every gap. The sums 7 and 8 differ by 1, so what lies between them is 1.`,
    (s) => {
      const nums = [4, 3, -5, 6];
      const sums = [0, 4, 7, 2, 8];
      const k = Math.min(4, Math.floor(Math.max(0, s - 0.4) / 2));
      const at = (i: number) => 36 + i * 72;
      const end = k === 4 && s > 9.2;
      return J(
        cells(82, ['4', '3', '−5', '6'], (i) => ({ w: 60, h: 54, z: 23, c: end && i > 1 ? 'mint' : i < k ? 'lav' : 'card' }), 72),
        sums.map((v, i) => {
          const t = 0.4 + i * 2;
          if (i > k) return '';
          return J(
            `<path class="wire" d="M${at(i)} 50V160" stroke="var(--line)" stroke-width="1.6" stroke-dasharray="4 4"/>`,
            during(s, i ? t + 0.5 : 0, 99, ball(at(i), 180, v, { r: 22, z: 19, c: end && (i === 2 || i === 4) ? 'mint' : i === k ? 'hot' : 'butter' })),
            k === i && i > 0 && s < t + 0.7 && dot(mix(at(i - 1), at(i), ease(clamp((s - t) / 0.6))), 128, 7, '#d9578f'),
          );
        }),
        !k && txt(180, 250, 'nothing added yet: 0', 19),
        k > 0 &&
          J(
            txt(180, 256, `${sums[k - 1]} ${nums[k - 1] < 0 ? '−' : '+'} ${Math.abs(nums[k - 1])} = ${sums[k]}`, 22),
            s > 0.4 + k * 2 + 0.7 && txt(180, 290, k < 4 ? `is ${sums[k] - 1} saved? no` : 'is 7 saved? yes', 19, k < 4 ? ALERT : ''),
          ),
        end && J(arc([at(4), 206], [at(2), 206], -36), tag(s, 9.7, 180, 326, '−5 + 6 = 1', 21)),
      );
    },
    'hash-tables',
  ],
  [
    'Recap',
    9,
    'In an interview, hear “longest”, “shortest” or “at most k” about neighbours in a list. Then say why left never needs to go back.',
    recap([
      ['Longest', 'shrink while it is broken'],
      ['Shortest', 'shrink while it is good'],
      ['Fixed size', 'add one, subtract one'],
      ['Cost', 'O(n): in once, out once'],
      ['Memory', 'what the window holds'],
      ['Negative sums', 'use prefix sums instead'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Sliding window',
    summary: 'Keep what you already counted',
    scenes: SCENES,
    more: [
      ['#two-pointers', 'Two pointers'],
      ['#hash-tables', 'Hash tables'],
    ],
  },
  words: {
    'sliding-window-def': [
      'Window',
      'A part of the list with no gaps, from a left end to a right end. We store only the two ends, and a set of the letters inside.',
    ],
    'sliding-window-prefix': ['Prefix sums', 'Save the sum from the start up to each place. The sum of any part is then one subtraction.'],
  },
  questions: [
    [
      'Find the largest sum of k neighbours in a list.',
      [
        'Add up the first k numbers.',
        'For each move, add the new number and subtract the one that leaves.',
        'This is a window of fixed size: O(n) time and O(1) memory.',
        'Negative numbers are fine here, because the size never depends on the sum.',
      ],
    ],
    [
      'How do you count the runs that hold exactly k different letters?',
      [
        'Exactly k does not move one way: adding a letter can make it right, then wrong.',
        'At most k does. So count the runs with at most k, and subtract those with at most k − 1.',
        'For each right end, every start from left to right counts: add right − left + 1.',
        'Two passes, still O(n).',
      ],
    ],
    [
      'How do you show the largest number in every window of size k, in O(n)?',
      [
        'Subtracting does not work here: when the largest leaves, you need the next largest.',
        'Keep a double-ended queue of places, with their values going down.',
        'Before adding a number, drop smaller ones from the back. They can never be the largest again.',
        'Drop the front when it leaves the window. The front is always the largest.',
      ],
    ],
    [
      'Substring or subsequence: why does the difference matter?',
      [
        'A substring has no gaps. A subsequence may skip letters.',
        'A window can only describe something without gaps.',
        'For subsequences, think of dynamic programming or two pointers.',
      ],
    ],
  ],
};
