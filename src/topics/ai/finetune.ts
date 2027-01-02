import { term } from '../../content/terms';
import { mix, recap, show, txt, type Point, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, J, node, range, store, wire } from '../../stories/kit';
import { axes, ball, during, follow, move, shape } from '../../stories/shapes';
import type { Page } from '..';

const PINK = '#d9578f';
const LINE = '#8d76c4';
/** A tiny network. `k` changes how thick its lines are, which stands for its weights. */
const IN: Point[] = range(3).map((i) => [-46, -44 + i * 44]);
const MID: Point[] = range(4).map((i) => [0, -60 + i * 40]);
const OUT: Point[] = range(2).map((i) => [46, -24 + i * 48]);
const net = (x: number, y: number, k = 0, z = 1, color = LINE) => {
  const line = (a: Point, b: Point, n: number) =>
    `<path d="M${a}L${b}" stroke="${color}" stroke-width="${mix(1 + (n % 4), 1 + ((n * 3 + 2) % 5), k).toFixed(2)}" opacity=".7"/>`;
  return `<g transform="translate(${x} ${y}) scale(${z})">${IN.flatMap((a, i) => MID.map((b, j) => line(a, b, i * 3 + j))).join('')}${MID.flatMap((a, i) => OUT.map((b, j) => line(a, b, i * 2 + j + 1))).join('')}${[...IN, ...MID, ...OUT].map(([u, v]) => ball(u, v, '', { c: 'lav', r: 10 })).join('')}</g>`;
};

const SCENES: Scene[] = [
  [
    'Three different problems',
    8.6,
    'Meena’s shop has an assistant with three faults. It writes too much, it does not know the prices, and it labels messages differently each day.',
    (s) =>
      J(
        [0, 1, 2].map((i) => {
          const a = 0.3 + i * 2.2;
          const y = 64 + i * 104;
          return (
            s > a &&
            J(
              bar(16, y - 44, 328, 92, 'card', show(s, a)),
              i === 0 &&
                range(5)
                  .map((n) => bar(34, y - 28 + n * 13, [180, 200, 170, 194, 120][n] * grow(s, a + 0.2 + n * 0.2, a + 0.7 + n * 0.2), 6, 'lav'))
                  .join(''),
              i === 1 &&
                J(
                  node(92, y + 2, 'Tea price?', { c: 'mint', w: 116, h: 42 }),
                  node(196, y + 2, '₹ ?', { c: 'peach', w: 64, h: 42, z: 17, o: show(s, a + 0.7) }),
                ),
              i === 2 &&
                J(
                  node(80, y + 2, 'Mon: issue', { c: 'butter', w: 104, h: 42, o: show(s, a + 0.4) }),
                  node(200, y + 2, 'Tue: complaint', { c: 'peach', w: 124, h: 42, o: show(s, a + 0.9) }),
                ),
              fade(s, a + 1, 294, y + 7, ['Style', 'Facts', 'Habit'][i], 18, ALERT),
            )
          );
        }),
      ),
  ],
  [
    'First, the prompt',
    8.4,
    `Change the instructions and show a few examples. This is ${term('finetune-prompt', 'prompting')}. It takes minutes, and the model itself does not change.`,
    (s) => {
      const k = grow(s, 3.4, 4.6);
      return J(
        bar(16, 24, 150, 244, 'card'),
        txt(91, 52, 'Prompt', 17),
        ['You help a shop', 'Two lines at most', 'Good example 1', 'Good example 2'].map((t, i) => {
          const a = [0, 1, 1.9, 2.6][i];
          const [x, y] = i ? move(s, a, a + 0.6, [91, 310], [91, 86 + i * 48]) : [91, 86];
          return s >= a && node(x, y, t, { c: i ? 'butter' : 'lav', w: 134, h: 38, z: 14 });
        }),
        wire([168, 118], [206, 118], s > 3.2),
        net(262, 118, 0, 0.9),
        txt(262, 206, 'Same weights', 15),
        bar(186, 226, 158, mix(116, 52, k), 'mint'),
        range(6).map((i) => bar(200, 242 + i * 16, [126, 112, 130, 104, 122, 70][i], 6, 'card', i < 2 ? 1 : 1 - k)),
        fade(s, 5, 265, 310, 'Shorter at once', 17),
      );
    },
  ],
  [
    'For facts, search',
    11,
    'Prices live in a database. Look the price up when someone asks, and put it in the prompt. Change the price, and the next answer is right.',
    (s) => {
      const late = s > 5;
      const t = late ? s - 5.4 : s;
      const at = follow(
        t,
        [0.5, 1.4, 1.8, 2.8],
        [
          [284, 148],
          [284, 200],
          [232, 228],
          [200, 228],
        ],
      );
      return J(
        store(284, 64, s, { v: late ? '₹150' : '₹120', color: 'butter' }),
        txt(284, 48, 'Prices', 16),
        wire([284, 136], [284, 202], t > 0.5),
        wire([236, 228], [194, 228], t > 1.4),
        node(284, 228, 'Prompt', { c: 'card', w: 92, h: 48, z: 16 }),
        node(128, 228, 'Model', { w: 128, h: 60, z: 19 }),
        wire([128, 196], [128, 146], t > 2.8),
        ((t > 0.4 && t < 1.4) || (t > 1.8 && t < 2.8)) && dot(at[0], at[1], 9, PINK),
        node(112, 64, 'Tea price?', { c: 'mint', w: 150, h: 44, z: 17 }),
        t > 3.2 && node(112, 120, late ? 'It is ₹150' : 'It is ₹120', { c: late ? 'hot' : 'peach', w: 150, h: 46, z: 18, o: show(t, 3.2) }),
        late ? fade(s, 5, 180, 312, 'The price changed today', 18, ALERT) : '',
      );
    },
    'rag',
  ],
  [
    'For habits, train',
    11,
    `But a style is not a fact you can look up. So train it. ${term('finetune-ft', 'Fine-tuning')} shows the model your own examples, often hundreds or more. The habit stays without long instructions.`,
    (s) => {
      const k = grow(s, 0.8, 7);
      return J(
        range(14).map((i) => {
          const a = 0.3 + i * 0.45;
          const [x, y] = move(s, a, a + 1.1, [-20, 96 + ((i * 37) % 5) * 28], [126, 150]);
          return (
            s > a &&
            s < a + 1.1 &&
            `<g class="move">${bar(x - 24, y - 15, 48, 30, 'butter')}${bar(x - 15, y - 6, 30, 4, 'card')}${bar(x - 15, y + 3, 20, 4, 'card')}</g>`
          );
        }),
        net(190, 150, k, 1.35, k > 0.05 && k < 0.98 ? PINK : LINE),
        txt(190, 34, 'The weights change', 17),
        ['complaint', 'complaint', 'complaint'].map(
          (t, i) => s > 7 + i * 0.4 && node(68 + i * 112, 284, t, { c: 'mint', w: 102, h: 42, o: show(s, 7 + i * 0.4) }),
        ),
        fade(s, 8.2, 180, 338, 'Now the labels match', 17),
      );
    },
    'training',
  ],
  [
    'The common mistake',
    10.4,
    'People fine-tune to teach facts. But facts change, and trained facts are hard to update or trace. The model keeps saying the old price.',
    (s) => {
      const k = grow(s, 0.4, 5.6);
      const X = (v: number) => 44 + v * 280;
      const real = (v: number) => (v < 0.45 ? 210 : v < 0.75 ? 160 : 116);
      return J(
        axes(44, 270, 290, 206, 'months', 'tea price'),
        shape(`M${X(0)} 210H${X(Math.min(k, 0.45))}${k > 0.45 ? `V160H${X(Math.min(k, 0.75))}` : ''}${k > 0.75 ? `V116H${X(k)}` : ''}`, 'none', {
          line: '#58b98f',
          w: 5,
        }),
        shape(`M${X(0)} 216H${X(k)}`, 'none', { line: PINK, w: 4, more: 'stroke-dasharray="8 7"' }),
        dot(X(k), real(k), 9, '#58b98f'),
        fade(s, 0.8, 92, 190, 'training day', 15),
        fade(s, 5.8, 262, 92, 'real: ₹150', 17),
        fade(s, 5.8, 250, 246, 'model says ₹120', 17, ALERT),
        fade(s, 7.6, 180, 336, 'Use search for facts, training for form', 16),
      );
    },
  ],
  [
    'How to choose',
    10.4,
    'Start with the prompt and measure. Missing facts? Add search. Knows enough but keeps behaving wrong? Then fine-tune. Many products combine them.',
    (s) => {
      const at = follow(
        s,
        [0.4, 1.4, 2.2, 3.4, 3.9, 5.2, 5.5, 6.6],
        [
          [180, 20],
          [180, 42],
          [180, 86],
          [180, 118],
          [132, 162],
          [90, 212],
          [228, 162],
          [270, 212],
        ],
      );
      const end = s > 5.3;
      return J(
        wire([180, 74], [180, 116], s > 2.2),
        wire([140, 166], [90, 222], s > 3.9),
        wire([220, 166], [270, 222], end),
        node(180, 50, 'Better prompt', { c: 'butter', w: 170, h: 50, z: 17 }),
        node(180, 142, 'Still wrong. Why?', { c: 'card', w: 190, h: 50, z: 17 }),
        txt(70, 196, 'Facts', 16),
        txt(292, 196, 'Habit', 16),
        node(90, 252, 'RAG', { c: s > 5 ? 'hot' : 'lav', w: 140, h: 58, z: 18, sub: 'look it up' }),
        node(270, 252, 'Fine-tune', { c: s > 6.6 ? 'hot' : 'lav', w: 140, h: 58, z: 18, sub: 'train on examples' }),
        ((s > 2.2 && s < 3.4) || (s > 3.9 && s < 5.1) || (s > 5.5 && s < 6.6)) && dot(at[0], at[1], 9, PINK),
        during(s, 7.4, 99, txt(180, 326, 'Measure after each step', 17)),
      );
    },
    'evals',
  ],
  [
    'Recap',
    9.5,
    'In an interview, give the order and the reason: the cheapest change first, and training last, because it takes the most work to do and to repeat.',
    recap([
      ['Prompt', 'the first thing to change'],
      ['RAG', 'brings facts that change'],
      ['Fine-tune', 'builds a steady habit'],
      ['Mistake', 'training to store facts'],
      ['Needs', 'good examples and a test'],
      ['Together', 'tuned style, fresh facts'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Prompt, RAG or fine-tune',
    summary: 'Three ways to change what a model does',
    scenes: SCENES,
    more: [
      ['#rag', 'RAG'],
      ['#evals', 'Testing AI'],
    ],
  },
  words: {
    'finetune-prompt': [
      'Prompt',
      'All the text the model is given: instructions, examples, documents and the question. Giving examples in it is called few-shot prompting.',
    ],
    'finetune-ft': [
      'Fine-tuning',
      'More training on a smaller set of examples. Methods such as LoRA keep the big model as it is and train a small set of extra weights, which is much cheaper.',
      'training',
    ],
  },
  questions: [
    [
      'When is fine-tuning worth it?',
      [
        'You have one narrow task, many good examples and a clear way to score it.',
        'A better prompt with examples was tried and measured first.',
        'You want a smaller, cheaper, faster model to do what a big one does now.',
        'You accept the upkeep: new data and a new round of training when the base model changes.',
      ],
    ],
    [
      'The assistant must answer from rules that change each week. Your choice?',
      [
        'RAG: update the document, and the next answer uses it.',
        'It can also show the source, which training cannot do reliably.',
        'Fine-tune only if the tone or format stays wrong after that.',
      ],
    ],
    [
      'After fine-tuning, the model got worse at other things. Why?',
      [
        'The weights moved towards your examples and away from older skills. This is called catastrophic forgetting.',
        'Use fewer rounds, a lower learning rate, or a method such as LoRA.',
        'Mix in some general examples.',
        'Test old skills as well as the new one before releasing it.',
      ],
    ],
  ],
};
