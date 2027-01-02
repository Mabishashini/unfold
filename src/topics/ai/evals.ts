import { term } from '../../content/terms';
import { mix, recap, show, tag, txt, type Scene } from '../../draw';
import { ALERT, bar, fade, grow, J, node, range, wire } from '../../stories/kit';
import { during, move, shape } from '../../stories/shapes';
import type { Page } from '..';

const PINK = '#d9578f';
const GREEN = '#3f9c76';
const tick = (x: number, y: number, z = 1, o = 1) => shape(`M${x - 7 * z} ${y}l${5 * z} ${6 * z}l${10 * z} ${-12 * z}`, 'none', { line: GREEN, w: 3.5, o });
const cross = (x: number, y: number, z = 1, o = 1) =>
  shape(`M${x - 6 * z} ${y - 6 * z}l${12 * z} ${12 * z}M${x + 6 * z} ${y - 6 * z}l${-12 * z} ${12 * z}`, 'none', { line: PINK, w: 3.5, o });
/** Fifty test questions. 12 fail before the change. After it, 9 of those pass, but 4 others break. */
const OLD_FAIL = [3, 7, 12, 16, 21, 24, 28, 33, 37, 40, 44, 48];
const FIXED = [3, 7, 12, 21, 24, 33, 37, 44, 48];
const BROKE = [9, 18, 30, 46];
const failsNew = (i: number) => BROKE.includes(i) || (OLD_FAIL.includes(i) && !FIXED.includes(i));
const spot = (i: number, x: number, y: number, gap: number): [number, number] => [x + (i % 10) * gap, y + Math.floor(i / 10) * gap];

const SCENES: Scene[] = [
  [
    'It looks better',
    9.5,
    'Ravi changes the prompt of a support assistant and tries two questions. Both answers are better. Some questions nobody tried got worse.',
    (s) => {
      const open = grow(s, 4, 6);
      const bad = [1, 4, 7, 10, 13, 18];
      return J(
        range(20).map((i) => {
          const [x, y] = [56 + (i % 5) * 62, 74 + Math.floor(i / 5) * 58];
          const tried = i === 11 || i === 12;
          const o = tried ? show(s, i === 11 ? 1 : 2.2) : open;
          return J(
            bar(x - 24, y - 21, 48, 42, o > 0.5 ? (bad.includes(i) ? 'alarm' : 'mint') : 'card'),
            o > 0 && (bad.includes(i) ? shape(`M${x - 7} ${y - 7}l14 14M${x + 7} ${y - 7}l-14 14`, 'none', { line: '#fff', w: 4, o }) : tick(x, y, 1, o)),
          );
        }),
        s > 0.5 && `<rect x="${89}" y="${166}" width="120" height="48" rx="16" fill="none" stroke="${PINK}" stroke-width="3.5" opacity="${show(s, 0.5)}"/>`,
        txt(180, 32, s < 4 ? 'Two tries: looks good' : 'All twenty: six are wrong', 18, s < 4 ? '' : ALERT),
        fade(s, 6.6, 180, 312, 'Two tries cannot show this', 17),
      );
    },
  ],
  [
    'Build a test set',
    10.5,
    `Collect real questions and write down what a good answer needs. Add hard ones, past failures, and ones it should refuse. This is your ${term('evals-set', 'test set')}.`,
    (s) =>
      J(
        (
          [
            ['Common', 'sky', 20],
            ['Hard', 'butter', 12],
            ['Failed before', 'peach', 10],
            ['Should refuse', 'hot', 8],
          ] as [string, string, number][]
        ).map(([t, c, n], i) => {
          const a = 0.3 + i * 1.7;
          const from = [0, 20, 32, 42][i];
          return J(
            s > a &&
              J(
                bar(28 + (i % 2) * 166, 262 + Math.floor(i / 2) * 34, 20, 20, c),
                `<text x="${56 + (i % 2) * 166}" y="${278 + Math.floor(i / 2) * 34}" style="font-size:16px;font-weight:500">${t}, ${n}</text>`,
              ),
            range(n).map((j) => {
              const b = a + j * 0.06;
              const [x, y] = spot(from + j, 45, 46, 30);
              const [u, v] = move(s, b, b + 0.5, [x, 236], [x, y]);
              return s > b && bar(u - 12, v - 12, 24, 24, c);
            }),
          );
        }),
        fade(s, 7.8, 180, 222, 'Fifty is a fine start', 18),
      ),
  ],
  [
    'Who gives the marks?',
    11,
    `Use plain code where the answer is exact, such as an amount. Use people for tone and judgement. Use ${term('evals-judge', 'a model as judge')} for volume.`,
    (s) =>
      J(
        node(180, 42, 'Answer: refund of ₹500', { c: 'mint', w: 240, h: 48, z: 17 }),
        (
          [
            ['Code', 'sky', 'exact, cheap', 'amount = 500'],
            ['People', 'peach', 'best, slow', 'kind tone?'],
            ['A model', 'lav', 'quick, rough', 'is it clear?'],
          ] as [string, string, string, string][]
        ).map(([t, c, note, ask], i) => {
          const a = 0.5 + i * 2.3;
          const x = 64 + i * 116;
          const k = grow(s, a, a + 0.8);
          return J(
            k > 0 && shape(`M${180 + (x - 180) * 0.5} 68L${mix(180 + (x - 180) * 0.5, x, k)} ${mix(68, 124, k)}`, 'none', { line: PINK, w: 2.5 }),
            s > a + 0.6 && node(x, 152, t, { c, w: 104, h: 54, z: 18, o: show(s, a + 0.6) }),
            fade(s, a + 1, x, 206, ask, 15),
            s > a + 1.6 && tick(x, 234, 1.5, show(s, a + 1.6)),
            fade(s, a + 1.6, x, 284, note, 15.5),
          );
        }),
        fade(s, 8, 180, 332, 'Mix them: none is enough alone', 17),
      ),
  ],
  [
    'Before and after',
    11.5,
    'Run the old and the new version on the same questions. The total went from 38 to 43. Also look at the four that used to pass.',
    (s) => {
      const n = Math.floor(Math.max(0, s - 0.4) * 13);
      const m = Math.floor(Math.max(0, s - 4.4) * 13);
      const score = (c: number, upto: number) => range(Math.min(50, upto)).filter((i) => !(c ? failsNew(i) : OLD_FAIL.includes(i))).length;
      return J(
        [0, 1].map((c) => {
          const y = 54 + c * 148;
          const upto = c ? m : n;
          return J(
            `<text x="24" y="${y - 20}" style="font-size:17px;font-weight:500">${c ? 'New prompt' : 'Old prompt'}</text>`,
            `<text x="336" y="${y - 18}" text-anchor="end" style="font-size:21px;font-weight:600">${score(c, upto)} of 50</text>`,
            range(50).map((i) => {
              const [x, v] = [36 + (i % 10) * 32, y + Math.floor(i / 10) * 21];
              const fail = c ? failsNew(i) : OLD_FAIL.includes(i);
              const mark = c === 1 && BROKE.includes(i) && s > 8.6;
              return J(
                bar(x - 12, v - 7, 24, 15, i >= upto ? 'card' : fail ? 'alarm' : 'mint'),
                mark && `<rect x="${x - 15}" y="${v - 10}" width="30" height="21" rx="9" fill="none" stroke="${PINK}" stroke-width="3"/>`,
              );
            }),
          );
        }),
        fade(s, 8.6, 180, 334, '9 fixed, 4 newly broken', 18, ALERT),
      );
    },
  ],
  [
    'A model as judge',
    10,
    'Another model can score thousands of answers. Give it a clear checklist, not “is this good?”. Then check that it agrees with people.',
    (s) =>
      J(
        node(76, 66, 'Answer', { c: 'mint', w: 120, h: 54, z: 17 }),
        node(76, 178, 'Checklist', { c: 'butter', w: 120, h: 54, z: 17 }),
        wire([140, 74], [204, 104], s > 0.8),
        wire([140, 170], [204, 138], s > 1.4),
        node(264, 120, 'Judge', { w: 116, h: 70, z: 20 }),
        ['Explains why?', 'Names the rule?', 'Easy to follow?'].map((t, i) => {
          const a = 2 + i * 1.2;
          return (
            s > a &&
            J(
              bar(16, 232 + i * 36, 176, 30, 'card', show(s, a)),
              fade(s, a, 88, 252 + i * 36, t, 15),
              i === 1 ? cross(172, 247 + i * 36, 0.9, show(s, a + 0.5)) : tick(172, 247 + i * 36, 0.9, show(s, a + 0.5)),
            )
          );
        }),
        s > 5.8 &&
          J(
            node(276, 262, '45 of 50', { c: 'hot', w: 130, h: 50, z: 20, o: show(s, 5.8) }),
            fade(s, 5.8, 276, 308, 'same mark as people', 15),
            fade(s, 7, 276, 332, '90% agreement', 16),
          ),
      ),
    'llm',
  ],
  [
    'The judge has habits',
    12,
    `Judges can prefer the answer shown first, or the longer one. So show the pair in both orders. If the winner changes, call it a tie.`,
    (s) => {
      const k = grow(s, 4, 5.4);
      const first = s > 2 && s < 3.9;
      const second = s > 6.2;
      // The two cards swap places along an arc.
      const a = [mix(94, 266, k), 132 - 26 * Math.sin(Math.PI * k)];
      const b = [mix(266, 94, k), 132 + 26 * Math.sin(Math.PI * k)];
      return J(
        txt(94, 40, 'Shown first', 16),
        txt(266, 40, 'Shown second', 16),
        [a, b].map(([x, y], i) =>
          J(
            bar(x - 68, y - 58, 136, 116, i ? 'butter' : 'sky'),
            txt(x, y - 28, i ? 'Answer B' : 'Answer A', 17),
            range(3).map((j) => bar(x - 50, y - 8 + j * 18, [100, 84, 64][j], 7, 'card')),
          ),
        ),
        (first || second) && `<rect x="20" y="66" width="148" height="128" rx="16" fill="none" stroke="${PINK}" stroke-width="4"/>`,
        during(s, 2, 4, txt(94, 226, 'Winner: A', 18, ALERT)),
        s > 6.2 && fade(s, 6.2, 94, 226, 'Winner: B', 18, ALERT),
        s > 7.8 && tag(s, 7.8, 180, 278, 'It only liked the first place', 18),
        fade(s, 9, 180, 324, 'Count this pair as a tie', 17),
      );
    },
  ],
  [
    'Recap',
    10,
    'Every failure you meet in real use goes into the test set. In an interview, mention this loop: it is how quality grows.',
    recap([
      ['Test set', 'real, hard and refusals'],
      ['Code checks', 'when the answer is exact'],
      ['Compare', 'old and new, side by side'],
      ['Look inside', 'find what newly broke'],
      ['Judge model', 'compare it with people'],
      ['After launch', 'add each new failure'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Testing AI',
    summary: 'How to know it got better',
    scenes: SCENES,
    more: [
      ['#finetune', 'Prompt, RAG or fine-tune'],
      ['#rag', 'RAG'],
    ],
  },
  words: {
    'evals-set': [
      'Test set',
      'Saved questions with what a good answer must contain. Tests like these are often called evals. Do not put them in the prompt or in training, or the score means nothing.',
    ],
    'evals-judge': [
      'Model as judge',
      'A model that scores the output of another. It is cheaper than people, but it has biases, and it may favour text written in its own style.',
    ],
  },
  questions: [
    [
      'Version B scores 43 of 50 and version A 38. Is B better?',
      [
        'Perhaps. Only 13 results changed: 9 got better and 4 got worse. Luck alone can make a gap of this size.',
        'Run each question several times, because answers vary.',
        'Look at which questions changed. One broken serious case can matter more than nine small wins.',
        'Add more questions, then release to a small share of users first.',
      ],
    ],
    [
      'How do you test an assistant before you have any users?',
      [
        'Write 20 to 50 questions yourself, with people who know the subject.',
        'Use old emails, tickets or search logs if you are allowed to.',
        'A model can suggest more, but a person should check them.',
        'Replace them with real questions as soon as they arrive.',
      ],
    ],
    [
      'How would you test an agent and not only a chat answer?',
      [
        'Check the final state: was the right ticket booked, once?',
        'Check the path: wrong tools, needless steps, cost and time.',
        'Use a copy of the systems, so tests cannot pay or send anything.',
        'Run each task many times, since paths differ.',
      ],
    ],
  ],
};
