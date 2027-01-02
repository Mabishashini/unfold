import { term } from '../../content/terms';
import { mix, recap, show, tag, txt, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, J, left, node, range, wire } from '../../stories/kit';
import { move, shape } from '../../stories/shapes';
import type { Page } from '..';

const PINK = '#d9578f';
/** A sheet of paper with a folded corner and grey lines. */
const paper = (x: number, y: number, w: number, h: number, rows: number, c = 'card') =>
  shape(`M${x + 8} ${y}H${x + w - 18}L${x + w} ${y + 18}V${y + h - 8}q0 8 -8 8H${x + 8}q-8 0 -8 -8V${y + 8}q0 -8 8 -8z`, c) +
  range(rows)
    .map((i) => bar(x + 12, y + 24 + i * 16, (w - 24) * [0.9, 0.7, 1, 0.6][i % 4], 5, 'lav'))
    .join('');
/** A speech bubble. `side` is where its tail points. */
const bubble = (x: number, y: number, w: number, t: string, c: string, side: 'l' | 'r', o = 1) => {
  const e = side === 'l' ? x - w / 2 : x + w / 2;
  const d = side === 'l' ? 1 : -1;
  return `<g opacity="${o}">${shape(`M${e + 18 * d} ${y + 18}l${-14 * d} 18l${34 * d} -14z`, c)}${node(x, y, t, { c, w, h: 46, z: 16.5 })}</g>`;
};
const tick = (x: number, y: number) => shape(`M${x - 8} ${y}l6 7l11 -14`, 'none', { line: '#3f9c76', w: 4 });
const cross = (x: number, y: number) => shape(`M${x - 7} ${y - 7}l14 14M${x + 7} ${y - 7}l-14 14`, 'none', { line: PINK, w: 4 });

const SCENES: Scene[] = [
  [
    'Sure, and wrong',
    9,
    `Asha asks an assistant how long a small shop accepts returns. The answer sounds certain. The sign in the shop says something else.`,
    (s) =>
      J(
        bubble(212, 48, 262, 'Returns at Kavi Books?', 'mint', 'r', show(s, 0.2)),
        s > 1.6 && bubble(148, 128, 262, `You have ${s > 2.4 ? '30 days.' : ''}`, 'lav', 'l', show(s, 1.6)),
        s > 4 &&
          `<g opacity="${show(s, 4)}">${shape('M180 190L120 222M180 190L240 222', 'none', { line: 'line', w: 2 })}${dot(180, 190, 5, '#8d76c4')}${node(180, 264, 'Returns: 10 days', { c: 'butter', w: 220, h: 84, z: 21 })}</g>`,
        s > 5.6 && cross(302, 128),
        fade(s, 5.8, 180, 338, 'The real rule', 16),
      ),
  ],
  [
    'It fills in the likely word',
    9.4,
    `The model never saw this shop’s rule. It saw many other shops, and “30” often follows words like these. So it picks 30.`,
    (s) =>
      J(
        txt(180, 40, 'You can return it within ... days', 18),
        range(10).map((i) => {
          const a = 0.5 + i * 0.42;
          const [x, y] = move(s, a, a + 1, [26 + i * 34, 330], [126 + (i % 5) * 20, [98, 98, 158, 98, 218][i % 5] + 11]);
          return (
            s > a &&
            s < a + 1 &&
            `<g class="move">${shape(`M${x - 10} ${y - 13}h20v26h-20z`, 'card')}${bar(x - 6, y - 6, 12, 3, 'lav')}${bar(x - 6, y, 9, 3, 'lav')}</g>`
          );
        }),
        (
          [
            ['30', 0.58],
            ['14', 0.24],
            ['10', 0.06],
          ] as [string, number][]
        ).map(([t, p], i) => {
          const k = grow(s, 1.2, 5.4);
          const y = 84 + i * 60;
          return J(
            left(40, y + 27, t, 22),
            bar(84, y, 360 * p * k, 38, i === 0 && s > 6 ? 'hot' : 'lav'),
            left(94 + 360 * p * k, y + 26, `${Math.round(100 * p * k)}%`, 16),
          );
        }),
        fade(s, 6.2, 180, 300, 'Likely in general, wrong here', 18, ALERT),
      ),
    'llm',
  ],
  [
    'Guessing scores points',
    11,
    `Many tests used to compare models give a point for a right answer and nothing for “I don’t know”. So training can ${term('hallucination-reward', 'reward guessing')}.`,
    (s) => {
      const n = Math.max(0, Math.min(10, Math.floor((s - 0.6) / 0.65)));
      const lucky = [3, 8];
      return J(
        [0, 1].map((c) => {
          const x = 96 + c * 168;
          const points = c ? 0 : lucky.filter((i) => i < n).length;
          return J(
            txt(x, 44, c ? 'Says “I don’t know”' : 'Always guesses', 16),
            bar(x - 74, 62, 148, 190, 'card'),
            range(10).map((i) => {
              const [u, v] = [x - 42 + (i % 2) * 84, 88 + Math.floor(i / 2) * 34];
              if (i >= n) return dot(u, v, 5, '#d5c4fb');
              return c ? bar(u - 9, v - 2, 18, 5, 'line') : lucky.includes(i) ? tick(u, v) : cross(u, v);
            }),
            node(x, 284, `Score ${points}`, { c: c ? 'lav' : 'butter', w: 126, h: 46, z: 18 }),
          );
        }),
        fade(s, 7.6, 180, 340, 'The eight wrong answers cost nothing', 16, ALERT),
      );
    },
    'evals',
  ],
  [
    'The tone proves nothing',
    10.4,
    `${term('hallucination-def', 'Made-up answers')} read as smoothly as right ones. Asking “Are you sure?” is no proof either. It may just change its guess.`,
    (s) =>
      J(
        bubble(140, 42, 200, '30 days.', 'lav', 'l', show(s, 0.3)),
        s > 1.8 && bubble(230, 110, 190, 'Are you sure?', 'mint', 'r', show(s, 1.8)),
        s > 3.2 && bubble(140, 178, 240, 'Sorry, it is 14 days.', 'lav', 'l', show(s, 3.2)),
        s > 4.8 && bubble(230, 246, 190, 'Are you sure?', 'mint', 'r', show(s, 4.8)),
        s > 6.2 && bubble(140, 314, 240, 'Yes, 14 days.', 'lav', 'l', show(s, 6.2)),
        s > 7.6 && J(cross(272, 42), cross(292, 178), cross(292, 314)),
      ),
  ],
  [
    'Give it the page',
    10,
    `The biggest help: put the real text in front of it and ask it to answer from that. Now the right words are there to copy.`,
    (s) => {
      const [x, y] = move(s, 0.5, 2.4, [180, 300], [84, 128]);
      return J(
        wire([158, 128], [214, 128], s > 2.6),
        wire([272, 166], [272, 216], s > 4),
        `<g transform="translate(${x - 66} ${y - 76})">${paper(0, 0, 132, 152, 0)}${txt(62, 32, 'Kavi Books', 15)}${bar(14, 48, 100, 6, 'lav')}${bar(14, 64, 78, 6, 'lav')}${bar(8, 82, 116, 30, s > 4.2 ? 'butter' : 'card')}${txt(66, 103, 'Returns: 10 days', 14)}${bar(14, 126, 90, 6, 'lav')}</g>`,
        node(272, 128, 'Model', { c: 'lav', w: 112, h: 72, z: 19 }),
        s > 4.6 && node(262, 244, '“10 days”', { c: 'mint', w: 150, h: 52, z: 20, o: show(s, 4.6) }),
        s > 6 && shape(`M186 246C120 244 84 236 84 ${mix(246, 208, grow(s, 6, 7))}`, 'none', { line: PINK, w: 2.5, more: 'stroke-dasharray="6 6"' }),
        fade(s, 7, 180, 314, 'And it can show where it read this', 17),
      );
    },
    'rag',
  ],
  [
    'Less, never zero',
    11,
    'It can still misread a page or add to it. So allow “I don’t know”, and check every claim against the source. Code can check sums and names.',
    (s) => {
      const claims = ['10 days', '₹50 fee', 'ID needed'];
      return J(
        node(250, 52, 'Kavi Books page', { c: 'butter', w: 170, h: 46, z: 16 }),
        claims.map((t, i) => {
          const a = 0.5 + i * 2.5;
          const [x, y] = move(s, a, a + 1, [84, 110 + i * 70], [84, 110 + i * 70]);
          const ok = i !== 1;
          const k = grow(s, a, a + 1.1);
          return J(
            shape(`M152 ${y}H${mix(152, 236, k)}`, 'none', { line: ok ? 'line' : PINK, w: 2.5, more: 'stroke-dasharray="6 6"' }),
            node(x, y, t, { c: s > a + 1.2 ? (ok ? 'mint' : 'alarm') : 'card', w: 130, h: 46, z: 17 }),
            s > a + 1.2 && J(ok ? tick(256, y) : cross(256, y), fade(s, a + 1.2, 308, y + 6, ok ? 'found' : 'not there', 15.5, ok ? '' : ALERT)),
          );
        }),
        s > 8.2 && tag(s, 8.2, 180, 322, 'Remove the ₹50 fee', 18),
      );
    },
  ],
  [
    'Recap',
    9,
    'In daily use: trust it less for small, rare or new facts, names, numbers and quotes. Those are the ones to check.',
    recap([
      ['Cause one', 'it writes what is likely'],
      ['Cause two', 'guessing was rewarded'],
      ['Not proof', 'a confident tone'],
      ['Helps most', 'real text in the prompt'],
      ['Also helps', 'links, checks, “not sure”'],
      ['Remember', 'fewer mistakes, not none'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Why AI makes things up',
    summary: 'Likely is not the same as true',
    scenes: SCENES,
    more: [
      ['#rag', 'RAG'],
      ['#evals', 'Testing AI'],
    ],
  },
  words: {
    'hallucination-def': [
      'Hallucination',
      'The common name for an answer that sounds right but is false or has no source. The model is not lying. It has no separate step that checks facts.',
      'llm',
    ],
    'hallucination-reward': [
      'Rewarded guessing',
      'If a blank answer and a wrong answer both score zero, guessing can only help. Tests that take points away for wrong answers push models towards honest doubt.',
      'evals',
    ],
  },
  questions: [
    [
      'How would you reduce made-up answers in a support assistant?',
      [
        'Find the right documents and put them in the prompt.',
        'Ask it to answer only from them, name the source, and say when the answer is missing.',
        'Check the output with code where you can: does this order number exist?',
        'Measure it: include questions that have no answer, and count how often it admits that.',
        'Send risky cases, such as money or health, to a person.',
      ],
    ],
    [
      'Does setting temperature to zero stop it?',
      [
        'No. It makes the answer steadier, not truer.',
        'If the most likely words are wrong, you get the same wrong answer every time.',
        'It is useful for repeatable output, such as sorting messages into groups.',
      ],
    ],
    [
      'Is “do not make things up” in the prompt enough?',
      [
        'It can help a little, but the model often cannot tell which of its facts are wrong.',
        'Giving it a way out works better: “If the text does not say, answer: not found”.',
        'Real text and checks outside the model matter more.',
      ],
    ],
  ],
};
