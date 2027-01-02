import { term } from '../../content/terms';
import { mix, recap, show, tag, txt, type Scene } from '../../draw';
import { ALERT, dot, fade, grow, J, node, range } from '../../stories/kit';
import { arc, axes, ball, during, plot, shape } from '../../stories/shapes';
import type { Page } from '..';

const LINE = '#8d76c4';
const PINK = '#d9578f';
/** Three past deliveries: kilometres and minutes. The best weight is 5. */
const ORDERS: [number, number][] = [
  [2, 10],
  [4, 20],
  [6, 30],
];
/** The chart of deliveries: 0 to 8 km across, 0 to 40 minutes up. */
const X = (km: number) => 56 + km * 34;
const Y = (min: number) => 310 - min * 5.5;
const chart = axes(56, 310, 272, 220, 'kilometres', 'minutes');
const guessLine = (w: number) => {
  const km = Math.min(8, 40 / Math.max(w, 0.1));
  return shape(`M${X(0)} ${Y(0)}L${X(km)} ${Y(km * w)}`, 'none', { line: PINK, w: 4 });
};
const orders = () => ORDERS.map(([a, b]) => dot(X(a), Y(b), 9)).join('');

/** The mean squared error of a weight, on the three orders above. */
const loss = (w: number) => ((w - 5) ** 2 * 56) / 3;
/** The same loss as a curve: weight 0 to 10 across. */
const LX = (w: number) => 46 + w * 28;
const LY = (w: number) => 300 - 210 * ((w - 5) / 5) ** 2;
const curve = (k = 1) =>
  J(
    axes(46, 300, 280, 224, 'weight', 'loss'),
    plot(46, 300, 280, 210, (t) => (2 * t - 1) ** 2, k, LINE),
  );
/** Gradient descent from weight 1, with a step size of 0.01. */
const WALK = range(8).map((i) => 5 - 4 * (1 - 0.01 * (112 / 3)) ** i);

/** Small network for the scene about many weights. */
const LAYERS = [3, 4, 4, 1].map((n, l) => range(n).map((i): [number, number] => [56 + l * 84, 160 + (i - (n - 1) / 2) * 66]));

/** Overfitting: noisy points, and the only curve of degree 4 that hits all of them. */
const NOISY: [number, number][] = [
  [0.1, 0.24],
  [0.28, 0.24],
  [0.46, 0.56],
  [0.64, 0.5],
  [0.82, 0.84],
];
const through = (x: number) => NOISY.reduce((sum, [a, b], i) => sum + NOISY.reduce((p, [c], j) => (i === j ? p : (p * (x - c)) / (a - c)), b), 0);
const simple = (x: number) => 0.81 * x + 0.103;

const SCENES: Scene[] = [
  [
    'A guess to make',
    8,
    'How long will a delivery take? Ravi has three past orders, each with its distance and its time. Can a machine learn the rule?',
    (s) =>
      J(
        chart,
        ORDERS.map(([a, b], i) => {
          const t = 0.3 + i * 1.3;
          const k = grow(s, t, t + 0.8);
          return (
            s > t &&
            J(
              shape(`M${X(a)} ${Y(0)}V${Y(b * k)}`, 'none', { line: 'line', w: 1.5, more: 'stroke-dasharray="4 5"' }),
              dot(X(a), Y(b * k), 9),
              fade(s, t + 0.8, X(a) - 2, Y(b) - 18, `${a} km, ${b} min`, 14.5),
            )
          );
        }),
        s > 5 &&
          J(shape(`M${X(7.4)} ${Y(0)}V${Y(40)}`, 'none', { line: PINK, w: 2, more: 'stroke-dasharray="6 6"' }), fade(s, 5, 300, 64, '7.4 km?', 19, ALERT)),
      ),
  ],
  [
    'One number to adjust',
    9.5,
    `The smallest possible model: minutes = weight × km. The weight is a number we can change. Changing it changes every guess.`,
    (s) => {
      const w = s < 4 ? mix(1, 8, grow(s, 0.5, 3.6)) : mix(8, 1, grow(s, 4, 7.2));
      return J(chart, guessLine(w), orders(), node(206, 42, `minutes = ${w.toFixed(1)} × km`, { c: 'butter', w: 226, h: 46, z: 18 }));
    },
  ],
  [
    'How wrong is it?',
    12,
    `Start with a random weight, say 1. Measure each miss, square it, and take the average. This score is the ${term('training-loss', 'loss')}. Lower is better.`,
    (s) =>
      J(
        chart,
        guessLine(1),
        ORDERS.map(([a, b], i) => {
          const t = 0.5 + i * 1.3;
          return (
            s > t &&
            J(
              shape(`M${X(a)} ${Y(a)}V${mix(Y(a), Y(b), grow(s, t, t + 0.9))}`, 'none', { line: 'alarm', w: 6 }),
              fade(s, t + 0.9, X(a) + 20, (Y(a) + Y(b)) / 2 + 6, `${b - a}`, 18, ALERT),
            )
          );
        }),
        orders(),
        fade(s, 4.8, 180, 30, '8² + 16² + 24² = 896', 18),
        s > 7 && tag(s, 7, 222, 62, '896 ÷ 3 = loss 299', 18),
      ),
  ],
  [
    'Every weight has a score',
    10.5,
    'Try each weight and write down its loss. The scores draw a valley. The best weight sits at the bottom.',
    (s) => {
      const k = grow(s, 0.4, 7);
      const w = 10 * k;
      const mini = (km: number, min: number) => `${146 + km * 11} ${176 - min * 2}`;
      const km = Math.min(8, 40 / Math.max(w, 0.1));
      return J(
        curve(k),
        `<rect x="136" y="86" width="108" height="100" rx="14" fill="var(--card)"/>`,
        shape(`M${mini(0, 0)}L${mini(km, km * w)}`, 'none', { line: PINK, w: 3 }),
        ORDERS.map(([a, b]) => dot(146 + a * 11, 176 - b * 2, 4.5)),
        dot(LX(w), LY(w), 10, PINK),
        txt(190, 66, `weight ${w.toFixed(1)}`, 17),
        s > 7.6 && J(dot(LX(5), LY(5), 10, '#58b98f'), fade(s, 7.6, LX(5), 272, 'best: 5', 18)),
      );
    },
  ],
  [
    'Feel the slope',
    11,
    'Real models have many weights, and nobody can try them all. So feel the ground: measure the slope where you stand, the gradient, and step downhill.',
    (s) => {
      const w = mix(1, WALK[1], grow(s, 5.2, 7));
      const slope = (210 * 2 * (1 - 5)) / 25 / 28;
      const d = 42 * grow(s, 0.6, 1.8);
      return J(
        curve(),
        during(
          s,
          0.5,
          5,
          shape(`M${LX(1) - d} ${LY(1) + slope * d}L${LX(1) + d} ${LY(1) - slope * d}`, 'none', { line: PINK, w: 4 }) +
            fade(s, 1.8, 206, 130, 'Steep, falling right', 16),
        ),
        s > 3.2 && arc([LX(1) + 12, LY(1) - 10], [LX(WALK[1]) + 4, LY(WALK[1]) - 14], -24, { k: grow(s, 3.2, 4.6) }),
        dot(LX(w), LY(w), 12),
        fade(s, 7.2, 206, 130, 'So the weight goes up', 17),
        fade(s, 7.8, 206, 158, `1 becomes ${WALK[1].toFixed(1)}`, 17),
      );
    },
  ],
  [
    'Many small steps',
    11.5,
    `Repeat. Each step uses the new slope, so steps shrink near the bottom. This is ${term('training-descent', 'gradient descent')}.`,
    (s) => {
      const t = Math.min(7, Math.max(0, (s - 0.5) / 1.1));
      const i = Math.min(6, Math.floor(t));
      const w = mix(WALK[i], WALK[i + 1], grow(t - i, 0, 0.7));
      const n = i + (t - i > 0.6 ? 1 : 0);
      return J(
        curve(),
        WALK.slice(0, n + 1).map((v) => dot(LX(v), LY(v), 6, '#ec7fae', 0.35)),
        dot(LX(w), LY(w), 11, PINK),
        txt(190, 106, `Step ${n}`, 20),
        txt(190, 140, `weight ${WALK[n].toFixed(2)}`, 17),
        txt(190, 168, `loss ${loss(WALK[n]).toFixed(1)}`, 17),
        fade(s, 8.8, 200, 40, `7.4 km: about ${Math.round(7.4 * WALK[7])} minutes`, 18, ALERT),
      );
    },
  ],
  [
    'The size of a step',
    11,
    `The learning rate sets how far each step goes. Too small takes forever. Too big jumps over the valley and climbs out.`,
    (s) =>
      J(
        (
          [
            ['Too small', 0.0012, 'Hardly moves'],
            ['Too big', 0.0551, 'Gets worse'],
          ] as [string, number, string][]
        ).map(([name, rate, note], c) => {
          const a = 0.5 + c * 4;
          const x = 14 + c * 166;
          const at = (i: number) => 5 - 4 * (1 - (rate * 112) / 3) ** i;
          const t = Math.min(5, Math.max(0, (s - a) / 0.75));
          const i = Math.min(4, Math.floor(t));
          const px = (v: number) => x + v * 15.4;
          const py = (v: number) => 270 - 170 * ((v - 5) / 5) ** 2;
          const k = grow(t - i, 0, 0.75);
          const w = mix(at(i), at(i + 1), k);
          // A big jump flies across the valley. A small one follows the curve.
          const y = c ? mix(py(at(i)), py(at(i + 1)), k) : py(w);
          return J(
            txt(x + 77, 52, name, 18),
            plot(x, 270, 154, 170, (q) => (2 * q - 1) ** 2, 1, LINE),
            c === 1 &&
              range(i + 1)
                .slice(1)
                .map((n) => shape(`M${px(at(n - 1))} ${py(at(n - 1))}L${px(at(n))} ${py(at(n))}`, 'none', { line: '#ec7fae', w: 2, o: 0.5 }))
                .join(''),
            dot(px(w), y, 10, PINK),
            fade(s, a + 3.9, x + 77, 312, note, 16, c ? ALERT : ''),
          );
        }),
      ),
  ],
  [
    'Billions of weights',
    12,
    `A real network has a weight on every connection. ${term('training-backprop', 'Backpropagation')} walks back from the error and finds the slope for each one.`,
    (s) => {
      const fwd = grow(s, 0.5, 3.2) * 3;
      const back = s < 4.6 ? -1 : grow(s, 4.6, 8) * 3;
      return J(
        range(3).map((l) =>
          LAYERS[l]
            .map((p, i) =>
              LAYERS[l + 1]
                .map((q, j) => {
                  const base = 1.2 + ((i * 7 + j * 5 + l * 3) % 5) * 0.7;
                  const next = 1.2 + ((i * 3 + j * 11 + l * 5) % 6) * 0.8;
                  const done = Math.max(0, Math.min(1, back - (2 - l)));
                  return `<path d="M${p}L${q}" stroke="${done > 0 ? '#ec7fae' : LINE}" stroke-width="${mix(base, next, done).toFixed(2)}" opacity=".75"/>`;
                })
                .join(''),
            )
            .join(''),
        ),
        LAYERS.map((list, l) =>
          list.map(([x, y]) => ball(x, y, '', { c: l === 3 ? (s > 3.4 ? 'hot' : 'card') : fwd >= l ? 'butter' : 'card', r: 15 })).join(''),
        ),
        during(s, 0.5, 4.3, txt(180, 318, 'The guess goes forward', 17)),
        fade(s, 3.4, 308, 128, 'error', 16, ALERT),
        fade(s, 4.8, 180, 318, 'The blame goes back', 17),
      );
    },
    'llm',
  ],
  [
    'Learning by heart',
    11,
    `Real data is noisy. A very flexible model can bend through every old point and then miss the next one. That is ${term('training-overfit', 'overfitting')}.`,
    (s) => {
      const px = (x: number) => 50 + x * 280;
      const py = (y: number) => 300 - y * 230;
      const at = 0.19;
      const real = simple(at) + 0.03;
      return J(
        axes(50, 300, 280, 230, 'kilometres', 'minutes'),
        s > 0.5 && plot(px(0.1), 300, 0.72 * 280, 230, (t) => through(0.1 + 0.72 * t), grow(s, 0.5, 3.5)),
        s > 4 && plot(px(0), 300, 0.95 * 280, 230, (t) => simple(0.95 * t), grow(s, 4, 5.4), '#58b98f'),
        NOISY.map(([a, b]) => dot(px(a), py(b), 8, LINE)),
        during(s, 3.2, 6, txt(210, 34, 'Hits all five old orders', 17)),
        s > 6.4 &&
          J(
            shape(`M${px(at)} ${py(real)}V${py(through(at))}`, 'none', { line: 'alarm', w: 5 }),
            `<circle cx="${px(at)}" cy="${py(real)}" r="9" fill="var(--card)" stroke="${PINK}" stroke-width="3"/>`,
            fade(s, 6.4, 210, 34, 'A new order: the curve misses', 17, ALERT),
            fade(s, 7.8, 274, 222, 'The plain line', 15.5),
            fade(s, 7.8, 274, 242, 'is close', 15.5),
          ),
      );
    },
  ],
  [
    'Keep some back',
    10,
    `So hide part of the data and never train on it. When the loss on this ${term('training-validation', 'validation set')} starts to rise, stop.`,
    (s) => {
      const k = grow(s, 0.5, 6);
      const train = (t: number) => 0.08 + 0.84 * Math.exp(-4.2 * t);
      const val = (t: number) => 0.16 + 0.78 * Math.exp(-5 * t) + 0.5 * Math.max(0, t - 0.3) ** 1.5;
      const best = 46 + 0.495 * 285;
      return J(
        axes(46, 296, 290, 220, 'training steps', 'loss'),
        plot(46, 296, 285, 220, train, k, LINE),
        plot(46, 296, 285, 220, val, k),
        fade(s, 5.2, 282, 176, 'hidden data', 16, ALERT),
        fade(s, 5.2, 276, 258, 'training data', 16),
        s > 6.8 &&
          J(
            shape(`M${best} 296V112`, 'none', { line: '#58b98f', w: 3, o: show(s, 6.8), more: 'stroke-dasharray="7 6"' }),
            tag(s, 6.8, best, 94, 'Stop here', 18),
          ),
      );
    },
    'evals',
  ],
  [
    'Recap',
    10,
    'In an interview, say the loop in order: guess, measure the loss, find the gradient, step. Then mention the hidden data.',
    recap([
      ['Weights', 'numbers we can change'],
      ['Loss', 'one score for how wrong'],
      ['Gradient', 'the slope, so go downhill'],
      ['Learning rate', 'how big each step is'],
      ['Overfitting', 'good on old, bad on new'],
      ['Validation', 'data it never trained on'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'How a model learns',
    summary: 'Guess, measure, adjust, repeat',
    scenes: SCENES,
    more: [
      ['#llm', 'How AI chat models work'],
      ['#finetune', 'Prompt, RAG or fine-tune'],
    ],
  },
  words: {
    'training-loss': [
      'Loss',
      'One number for how wrong the guesses are. Squaring makes big misses count much more. Language models use another formula, based on the chance given to the right word.',
    ],
    'training-descent': [
      'Gradient descent',
      'Follow the slope down in small steps. In practice each step looks at a small random group of examples, called a batch, because using all the data every time is slow.',
    ],
    'training-backprop': [
      'Backpropagation',
      'Uses the chain rule from calculus to get all the slopes in one pass back through the network. Testing the weights one by one would need a pass for each of them.',
    ],
    'training-overfit': ['Overfitting', 'Learning the noise in the examples instead of the pattern. More data, a simpler model or stopping earlier can help.'],
    'training-validation': [
      'Validation set',
      'Examples kept out of training, used to choose settings. A third part, the test set, is saved for the final check.',
    ],
  },
  questions: [
    [
      'Training loss keeps falling, but users say the model got worse. What happened?',
      [
        'It is probably overfitting: compare the loss on training and validation data.',
        'If validation loss rises while training loss falls, stop earlier or use more varied data.',
        'Or real users ask different things from your data. Then validation may look fine too.',
        'Check for leaks: the same example in both sets makes the score look too good.',
      ],
    ],
    [
      'Why not use all the data for every step?',
      [
        'One step would need a full pass over the data, which is slow.',
        'A small random batch gives a rough slope, and many rough steps usually beat a few exact ones.',
        'One batch also fits in the memory of the machine.',
        'One full pass over all the data is called an epoch.',
      ],
    ],
    [
      'The loss suddenly shoots up during training. What do you check first?',
      [
        'The learning rate: if it is too high, steps jump over the valley. Lower it, or start low and raise it slowly.',
        'Bad examples or broken labels in the last batches.',
        'Very large gradients: limit their size, which is called gradient clipping.',
        'Go back to the last saved checkpoint instead of starting again.',
      ],
    ],
  ],
};
