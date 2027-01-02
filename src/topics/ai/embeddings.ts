import { term } from '../../content/terms';
import { mix, recap, show, tag, txt, type Point, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, head, J, node, wire } from '../../stories/kit';
import { during, move, shape } from '../../stories/shapes';
import type { Page } from '..';

const PINK = '#d9578f';
/** Three help articles, and made-up embeddings of eight numbers each. The question gets one too. */
const ARTICLES = ['Reset your login', 'Change your address', 'Track a parcel'];
const QUESTION = 'I forgot my password';
const LISTS = [
  [0.8, 0.3, 0.9, 0.2, 0.6, 0.1, 0.7, 0.4],
  [0.3, 0.8, 0.4, 0.7, 0.2, 0.5, 0.3, 0.9],
  [0.1, 0.6, 0.2, 0.9, 0.3, 0.9, 0.1, 0.5],
];
const ASKED = [0.9, 0.2, 0.8, 0.3, 0.7, 0.2, 0.7, 0.3];
/** A list of numbers as small upright bars, starting at x, standing on y. */
const list = (x: number, y: number, v: number[], k: number, c: string, h = 44, gap = 15) =>
  v.map((n, i) => bar(x + i * gap, y - h * n * k, gap - 4, h * n * k, c)).join('');

/** An arrow from the corner of the map at an angle. */
const O: Point = [70, 290];
const ray = (deg: number, long: number, color: string, k = 1) => {
  const t = (deg * Math.PI) / 180;
  const end: Point = [O[0] + long * k * Math.cos(t), O[1] - long * k * Math.sin(t)];
  return k <= 0 ? '' : shape(`M${O}L${end}`, 'none', { line: color, w: 5 }) + head(O, end, color, 15);
};

const PULL: [string, string, Point, Point, Point, Point][] = [
  ['forgot password', 'mint', [130, 50], [92, 110], [130, 190], [92, 160]],
  ['order late', 'butter', [230, 110], [268, 206], [230, 252], [268, 256]],
];

const SCENES: Scene[] = [
  [
    'No words in common',
    9,
    'Asha asks for help in her own words. The right article exists, but it shares no word with the question. Word search finds nothing.',
    (s) =>
      J(
        node(180, 50, QUESTION, { c: 'hot', w: 230, h: 50, z: 18 }),
        ARTICLES.map((t, i) => {
          const a = 1 + i * 1.5;
          const y = 142 + i * 66;
          return J(
            bar(20, y - 25, 220, 50, 'card'),
            s > a && s < a + 1.2 && `<rect x="20" y="${y - 25}" width="${220 * grow(s, a, a + 1)}" height="50" rx="16" fill="var(--hot)" opacity=".35"/>`,
            txt(130, y + 6, t, 17),
            fade(s, a + 1, 298, y + 6, '0 words', 17, ALERT),
          );
        }),
        fade(s, 6.2, 130, 338, 'The first one was right', 16),
      ),
  ],
  [
    'Meaning as numbers',
    11,
    `An ${term('embeddings-model', 'embedding model')} reads a text and returns a fixed-length list of numbers. Similar meanings get similar lists.`,
    (s) =>
      J(
        [QUESTION, ARTICLES[0], ARTICLES[2]].map((t, i) => {
          const a = 0.4 + i * 2.2;
          const y = 62 + i * 92;
          return J(
            node(104, y, t, { c: i ? 'card' : 'hot', w: 180, h: 46, z: 15.5, o: show(s, a) }),
            s > a + 0.4 && wire([196, y], [mix(196, 222, grow(s, a + 0.4, a + 0.9)), y], true),
            s > a + 0.8 && list(230, y + 24, [ASKED, LISTS[0], LISTS[2]][i], grow(s, a + 0.8, a + 1.8), i === 2 ? 'peach' : 'lav', 50),
          );
        }),
        s > 7 && tag(s, 7, 180, 318, 'The first two look alike', 18),
      ),
  ],
  [
    'A place on a map',
    9.8,
    'Treat each list as a position. The question lands beside the article about logins, although they share no words.',
    (s) => {
      const spots: Point[] = [
        [104, 112],
        [240, 96],
        [262, 214],
      ];
      const q = move(s, 3.6, 5.4, [180, 322], [150, 158]);
      return J(
        `<rect x="20" y="20" width="320" height="250" rx="20" fill="var(--card)"/>`,
        ['Reset your login', 'Change address', 'Track a parcel'].map((t, i) =>
          J(
            s > 0.4 + i * 0.9 && dot(spots[i][0], spots[i][1], 9 * show(s, 0.4 + i * 0.9), '#8d76c4'),
            fade(s, 0.5 + i * 0.9, spots[i][0], spots[i][1] - 18, t, 15.5),
          ),
        ),
        s > 5.6 && shape(`M${q}L${spots[0]}`, 'none', { line: PINK, w: 3, o: show(s, 5.6), more: 'stroke-dasharray="6 6"' }),
        s > 3.4 && dot(q[0], q[1], 11, PINK),
        fade(s, 5.6, 122, 190, 'The question', 16, ALERT),
        fade(s, 6.6, 180, 306, 'Nearest: reset your login', 18),
      );
    },
    'vectordb',
  ],
  [
    'How close is close?',
    11.5,
    `How do we measure “close”? Draw each list as an arrow and compare directions. ${term('embeddings-cosine', 'Cosine similarity')} is 1 for the same direction and 0 at a right angle.`,
    (s) => {
      const deg = s < 5 ? mix(25, 90, grow(s, 1.4, 4.4)) : mix(90, 12, grow(s, 5.4, 8));
      const k = grow(s, 0.2, 1.1);
      const t = (deg * Math.PI) / 180;
      // Both arrows turn together around the lower one, which lies flat.
      const arcPath = `M${O[0] + 60} ${O[1]}A60 60 0 0 0 ${O[0] + 60 * Math.cos(t)} ${O[1] - 60 * Math.sin(t)}`;
      return J(
        shape(arcPath, 'none', { line: 'line', w: 2 }),
        ray(0, 230, '#8d76c4', k),
        ray(deg, 165, PINK, k),
        txt(212, 322, 'Question', 16),
        fade(s, 0.9, O[0] + 196 * Math.cos(t) + 4, O[1] - 188 * Math.sin(t) + 4, 'Article', 16),
        during(s, 4, 5.6, txt(214, 190, 'Unrelated', 17)),
        during(s, 7.8, 99, txt(212, 206, 'Nearly the same', 17)),
        node(242, 64, `similarity ${Math.abs(Math.cos(t)).toFixed(2)}`, { c: 'butter', w: 180, h: 50, z: 19 }),
      );
    },
  ],
  [
    'How it learns',
    10.5,
    `It trains on pairs that belong together, like a question and its answer. ${term('embeddings-contrast', 'Pairs are pulled closer')}, others are pushed apart.`,
    (s) => {
      const k = grow(s, 1.4, 6.5);
      const at = (p: Point, q: Point): Point => [mix(p[0], q[0], k), mix(p[1], q[1], k)];
      return J(
        PULL.map(([, , p, p2, q, q2]) => {
          const [a, b] = [at(p, p2), at(q, q2)];
          return shape(`M${a}L${b}`, 'none', {
            line: PINK,
            w: 3,
            more: `stroke-dasharray="${s > 6.5 ? 'none' : '7 6'}" stroke-dashoffset="${(-s * 14).toFixed(1)}"`,
          });
        }),
        PULL.map(([t, c, p, p2, q, q2], i) => {
          const [a, b] = [at(p, p2), at(q, q2)];
          return J(node(a[0], a[1], t, { c, w: 140, h: 42, z: 15 }), node(b[0], b[1], i ? 'track parcel' : 'reset login', { c, w: 120, h: 42, z: 15 }));
        }),
        fade(s, 7, 180, 336, 'Two groups of meaning', 17),
      );
    },
    'training',
  ],
  [
    'Near is not equal',
    9,
    'Close means “about the same subject”. Opposites and nearly equal codes can sit close too. For exact codes, also use word search.',
    (s) =>
      J(
        (
          [
            ['Refund allowed', 'Refund not allowed', 'Opposite answers'],
            ['Order 4512', 'Order 4513', 'Different orders'],
          ] as [string, string, string][]
        ).map(([a, b, c], i) => {
          const t = 0.4 + i * 3.6;
          const y = 40 + i * 166;
          const gap = mix(70, 6, grow(s, t + 0.6, t + 2));
          return (
            s > t &&
            `<g opacity="${show(s, t)}">${bar(16, y - 20, 328, 148, 'card')}${node(92 + 38 - gap / 2, y + 22, a, { c: 'lav', w: 146, h: 44, z: 15 })}${node(268 - 40 + gap / 2 + 16, y + 69, b, { c: 'lav', w: 168, h: 44, z: 15 })}${fade(s, t + 2, 180, y + 114, c, 17, ALERT)}</g>`
          );
        }),
      ),
    'rag',
  ],
  [
    'Recap',
    9,
    'In an interview, add one practical point: use the same model for questions and documents, or the numbers cannot be compared.',
    recap([
      ['Embedding', 'meaning as many numbers'],
      ['Near', 'about the same subject'],
      ['Cosine', 'compares directions'],
      ['Good for', 'search and suggestions'],
      ['Weak at', 'codes, names, “not”'],
      ['New model', 'embed everything again'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Embeddings',
    summary: 'Meaning as a place on a map',
    scenes: SCENES,
    more: [
      ['#vectordb', 'Vector databases'],
      ['#rag', 'RAG'],
    ],
  },
  words: {
    'embeddings-model': [
      'Embedding model',
      'A model that turns text, images or sound into a list of numbers, often hundreds or thousands long. It does not write answers.',
    ],
    'embeddings-cosine': [
      'Cosine similarity',
      'The cosine of the angle between two lists of numbers. It ignores how long the arrows are. It can go down to −1, for opposite directions. In practice even unrelated texts often score above 0, so compare scores with each other.',
    ],
    'embeddings-contrast': [
      'Contrastive learning',
      'Training with matching and non-matching pairs. The model learns to score the true pair higher than the others. No person writes the numbers by hand.',
    ],
  },
  questions: [
    [
      'How would you find duplicate support tickets?',
      [
        'Embed each ticket, and look for its nearest earlier tickets.',
        'Choose the cut-off score from labelled examples. There is no score that works everywhere.',
        'Also compare exact facts such as the order number, because near is not equal.',
        'Let a person confirm before closing anything.',
      ],
    ],
    [
      'You switch to a better embedding model. What must change?',
      [
        'Every stored document must be embedded again. Lists from two models cannot be compared.',
        'Build the new index beside the old one, test it, then switch over.',
        'The list may have another length, so storage and the index change too.',
        'Keep the original text, or you have nothing to embed again.',
      ],
    ],
    [
      'What does one number in the list mean?',
      [
        'Usually nothing a person can name. Meaning is spread over all of them.',
        'Only comparing whole lists from the same model is useful.',
        'A map with two directions is a picture to help us. The real space has many more.',
      ],
    ],
  ],
};
