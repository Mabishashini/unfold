import { term } from '../../content/terms';
import { mix, recap, show, tag, txt, type Point, type Scene } from '../../draw';
import { ALERT, asks, bar, dot, fade, grow, J, left, node, path, pathTime, range, sums, whole, type Link, type Parts, type Step } from '../../stories/kit';
import { axes, move, person, plot, shape } from '../../stories/shapes';
import type { Page } from '..';

const PINK = '#d9578f';
const LINE = '#8d76c4';
const GREEN = '#3f9c76';
const PARTS: Parts = {
  app: [180, 30, 'App', 'mint', 80],
  home: [180, 92, 'Home service', 'sky', 116],
  cand: [62, 158, 'Candidates', 'lav', 100],
  rank: [180, 158, 'Ranking', 'hot', 84],
  rules: [286, 158, 'Final rules', 'peach', 92],
  songs: [62, 224, 'Song index', 'butter', 96],
  facts: [168, 224, 'Feature store', 'butter', 106],
  log: [292, 224, 'Event log', 'mint', 84],
  train: [292, 288, 'Training', 'lav', 84],
};
const LINKS: Link[] = [
  ['app', 'home'],
  ['home', 'cand'],
  ['cand', 'songs'],
  ['home', 'rank'],
  ['rank', 'facts'],
  ['home', 'rules'],
  [
    'app',
    'log',
    [
      [346, 30],
      [346, 224],
    ],
  ],
  ['log', 'train'],
  [
    'train',
    'rank',
    [
      [236, 288],
      [236, 190],
    ],
  ],
  ['train', 'facts', [[168, 288]]],
  ['train', 'songs', [[62, 288]]],
];
const SERVE: Step[] = [
  ['app', 'home', 'Asha opens the app'],
  ['home', 'cand', 'Ask for 500 candidates'],
  ['cand', 'songs', 'Nearest, popular and new songs'],
  ['home', 'rank', 'Score all 500'],
  ['rank', 'facts', 'Facts about Asha and the songs'],
  ['home', 'rules', 'Mix them, and keep ten'],
];
const LEARN: Step[] = [
  ['app', 'log', 'Plays and skips are written down'],
  ['log', 'train', 'Each night, learn from them'],
  ['train', 'rank', 'A better ranking model'],
  ['train', 'songs', 'New places for the songs'],
  ['train', 'facts', 'Fresh facts about tastes'],
];
/** A song as a small record: a disc with a label. */
const disc = (x: number, y: number, r: number, c: string, o = 1) =>
  `<g opacity="${o}">${dot(x, y, r, c.startsWith('#') ? c : `var(--${c})`)}${dot(x, y, r * 0.62, '#fff', 0.35)}${dot(x, y, r * 0.2, LINE)}</g>`;
const heart = (x: number, y: number, z = 1, o = 1) =>
  shape(
    `M${x} ${y + 9 * z}C${x - 18 * z} ${y - 3 * z} ${x - 8 * z} ${y - 14 * z} ${x} ${y - 5 * z}C${x + 8 * z} ${y - 14 * z} ${x + 18 * z} ${y - 3 * z} ${x} ${y + 9 * z}z`,
    PINK,
    { o },
  );
const COLORS = ['lav', 'hot', 'butter', 'mint', 'peach', 'sky'];

const SCENES: Scene[] = [
  [
    'What we are building',
    9.5,
    'Asha opens a music app. Out of 10 million songs, it must pick ten that fit this person, in the time it takes to draw the screen.',
    (s) =>
      J(
        range(54).map((i) => {
          const [x, y] = [28 + (i % 9) * 38, 30 + Math.floor(i / 9) * 32];
          const pick = [4, 11, 15, 22, 27, 34, 38, 43, 49, 52].indexOf(i);
          const a = 1.4 + pick * 0.35;
          const [u, v] = pick < 0 ? [x, y] : move(s, a, a + 0.9, [x, y], [60 + (pick % 5) * 60, 256 + Math.floor(pick / 5) * 48]);
          return disc(u, v, pick >= 0 ? mix(12, 18, grow(s, a, a + 0.9)) : 12, COLORS[i % 6], pick < 0 && s > 1.4 ? mix(1, 0.35, grow(s, 1.4, 4)) : 1);
        }),
        fade(s, 6, 180, 346, 'Ten for Asha', 17),
      ),
  ],
  [
    'Ask before you draw',
    8.4,
    'Ask about size and speed. Most of all, ask for the goal. “More clicks” and “people still happy next month” lead to different systems.',
    (s) =>
      asks(s, [
        ['How many songs?', '10 million'],
        ['How many people?', '50 million'],
        ['How quick?', '200 ms'],
        ['What is the goal?', 'They return'],
      ]),
  ],
  [
    'The numbers',
    8.4,
    'Why not score every song with our best model? At 0.01 milliseconds each, 10 million songs take 100 seconds. For 500 songs, it takes 5 milliseconds.',
    (s) =>
      sums(s, [
        ['Score one song', '0.01 ms'],
        ['Score 10 million', '100 seconds'],
        ['We have, in total', '200 ms'],
        ['Score only 500', '5 ms'],
      ]),
  ],
  [
    'Two stages',
    11,
    `So work in stages. First, cheap methods pick about 500 possible songs, the ${term('recs-candidates', 'candidates')}. Then a careful model puts those 500 in order.`,
    (s) =>
      J(
        shape('M24 64H336L250 168H110z', 'sky'),
        shape('M110 178H250L214 262H146z', 'lav'),
        range(60).map((i) => {
          // Every dot falls. Most stop at the first narrow part, a few at the second.
          const a = 0.3 + (i % 20) * 0.28;
          const far = i % 6 === 0 ? 2 : i % 3 === 0 ? 1 : 0;
          const x = 44 + ((i * 67) % 272);
          const k1 = grow(s, a, a + 1.3);
          const k2 = far > 0 ? grow(s, a + 1.4, a + 2.4) : 0;
          const k3 = far > 1 ? grow(s, a + 2.5, a + 3.3) : 0;
          const x1 = mix(x, 180 + (x - 180) * 0.45, k1);
          const x2 = mix(mix(x1, 180 + (x - 180) * 0.2, k2), 90 + (i / 6) * 20, k3);
          const y = 74 + 84 * k1 + 94 * k2 + 48 * k3;
          const gone = far === 0 ? grow(s, a + 1.3, a + 1.7) : far === 1 ? grow(s, a + 2.4, a + 2.8) : 0;
          return s > a && dot(x2, y, 6, far === 2 ? PINK : LINE, 1 - gone);
        }),
        txt(180, 46, '10 million songs', 18),
        fade(s, 2, 306, 178, '500', 22),
        fade(s, 2, 306, 200, 'candidates', 15),
        fade(s, 5, 180, 332, 'Ten songs', 20),
      ),
  ],
  [
    'People with similar taste',
    10.4,
    `Asha and Ravi like the same three songs. Ravi also likes a fourth, so suggest it to Asha. This is ${term('recs-collab', 'collaborative filtering')}. It knows nothing about music.`,
    (s) => {
      const LIKES = [
        [1, 0, 1, 1, 0],
        [1, 0, 1, 1, 1],
        [0, 1, 0, 0, 1],
      ];
      let n = 0;
      return J(
        range(5).map((c) => disc(118 + c * 50, 46, 17, COLORS[c])),
        ['Asha', 'Ravi', 'Meena'].map((t, r) =>
          J(
            left(18, 118 + r * 64, t, 17),
            range(5).map((c) => {
              const liked = LIKES[r][c];
              const a = liked ? 0.4 + n++ * 0.3 : 0;
              return J(
                bar(96 + c * 50, 90 + r * 64, 44, 46, s > 4 && r < 2 && LIKES[0][c] ? 'mint' : 'card'),
                liked === 1 && s > a && heart(118 + c * 50, 115 + r * 64, 1.1, show(s, a)),
              );
            }),
          ),
        ),
        s > 4 && `<rect x="10" y="82" width="340" height="126" rx="18" fill="none" stroke="${LINE}" stroke-width="2.5" opacity="${show(s, 4)}"/>`,
        s > 6 && shape(`M318 156V${mix(156, 122, grow(s, 6, 7))}`, 'none', { line: PINK, w: 4 }),
        s > 7 && `<rect x="296" y="90" width="44" height="46" rx="10" fill="var(--hot)" opacity="${show(s, 7)}"/>${txt(318, 120, '?', 22)}`,
        fade(s, 4.2, 180, 300, 'Same three likes', 18),
        fade(s, 7.4, 180, 330, 'So suggest Ravi’s extra song', 17, ALERT),
      );
    },
  ],
  [
    'Several sources',
    11.5,
    `One method misses things, so use several cheap ones. People and songs also get ${term('recs-embed', 'embeddings')}, and we fetch the songs nearest to Asha.`,
    (s) => {
      const SRC: [string, string, number, string][] = [
        ['Similar people', 'mint', 200, 'their favourites'],
        ['Nearest songs', 'lav', 200, 'by embedding'],
        ['Popular, new', 'butter', 100, 'a wider view'],
      ];
      const got = SRC.reduce((a, [, , n], i) => a + n * grow(s, 1 + i * 2.2, 2.8 + i * 2.2), 0);
      return J(
        SRC.map(([t, c, n, sub], i) => {
          const y = 66 + i * 92;
          const a = 1 + i * 2.2;
          return J(
            shape(`M150 ${y}L258 158`, 'none', { line: 'line', w: 1.8 }),
            range(n / 20).map((j) => {
              const b = a + j * 0.15;
              const k = grow(s, b, b + 0.7);
              return k > 0 && k < 1 && dot(mix(150, 250, k), mix(y, 158, k) + ((j % 3) - 1) * 6 * (1 - k), 5, PINK);
            }),
            node(84, y, t, { c, w: 136, h: 62, z: 16, sub, o: show(s, 0.2 + i * 0.3) }),
          );
        }),
        dot(286, 158, 54, 'var(--hot)'),
        txt(286, 160, `${Math.round(got / 10) * 10}`, 26),
        txt(286, 182, 'songs', 15),
        fade(s, 8, 180, 332, 'Remove repeats, and songs just played', 16.5),
      );
    },
    'vectordb',
  ],
  [
    'Putting them in order',
    12.5,
    'For each candidate, predict what Asha will do. Then add it up with weights that we choose. Here a save counts five times a full listen.',
    (s) => {
      const W = ['Finishes', 'Saves', 'Skips'];
      const V = [
        [0.6, 0.1, 0.3],
        [0.8, 0.02, 0.2],
      ];
      const M = ['× 1', '× 5', '× −1'];
      const win = s > 9;
      return J(
        [0, 1].map((c) => {
          const x = 102 + c * 168;
          const a = 0.4 + c * 3.8;
          return J(
            bar(x - 78, 26, 156, 246, win && c === 0 ? 'mint' : 'card'),
            disc(x - 46, 56, 18, c ? 'butter' : 'hot'),
            txt(x + 18, 62, `Song ${c ? 'B' : 'A'}`, 18),
            W.map((t, i) => {
              const b = a + i * 0.9;
              const y = 100 + i * 48;
              return J(
                left(x - 66, y, t, 15),
                `<text x="${x + 66}" y="${y}" text-anchor="end" style="font-size:15px;font-weight:500">${Math.round(V[c][i] * 100)}% ${M[i]}</text>`,
                bar(x - 66, y + 8, 132, 10, 'sky', 0.5),
                bar(x - 66, y + 8, 132 * V[c][i] * grow(s, b, b + 0.7), 10, i === 2 ? 'alarm' : 'lav'),
              );
            }),
            s > a + 3 && fade(s, a + 3, x, 252, c ? '0.8 + 0.1 − 0.2 = 0.7' : '0.6 + 0.5 − 0.3 = 0.8', 14.5),
          );
        }),
        s > 9 && tag(s, 9, 102, 300, 'First place', 18),
        fade(s, 10, 180, 342, 'Your weights decide what people see', 16),
      );
    },
  ],
  [
    'Nobody knows this song yet',
    11.5,
    `A new song has no plays, so similar taste cannot find it. This is the ${term('recs-cold', 'cold start')}. Use what we know: its sound, and a few trial plays.`,
    (s) => {
      const OLD: Point[] = [
        [74, 76],
        [112, 52],
        [124, 102],
        [250, 70],
        [290, 104],
        [262, 130],
      ];
      const at = move(s, 1.8, 3.6, [180, 236], [96, 92]);
      return J(
        bar(20, 20, 320, 150, 'card'),
        OLD.map(([x, y], i) => disc(x, y, 14, i < 3 ? 'mint' : 'butter')),
        txt(194, 54, 'by sound', 15.5),
        s > 3.8 && `<circle cx="100" cy="82" r="52" fill="none" stroke="${PINK}" stroke-width="2.5" opacity="${show(s, 3.8)}" stroke-dasharray="6 6"/>`,
        disc(at[0], at[1], 15, '#ec7fae'),
        s < 1.8 && txt(180, 276, 'New song: 0 plays', 17),
        s > 4.6 &&
          range(10).map((i) => {
            const a = 4.6 + i * 0.18;
            const trial = i === 6;
            return s > a && J(bar(22 + i * 32, 212, 28, 44, trial ? 'hot' : 'lav', show(s, a)), trial && disc(36 + i * 32, 234, 9, '#ec7fae'));
          }),
        fade(s, 6.6, 180, 286, 'One of ten places is for a trial', 17),
        fade(s, 8.6, 180, 330, 'New person? Ask for three favourite singers', 15.5),
      );
    },
    'embeddings',
  ],
  [
    'The loop that feeds itself',
    12,
    `People can only play what we show. Shown songs get plays, so they are shown more. Without care, a few songs win everything. So keep ${term('recs-explore', 'exploring')}.`,
    (s) => {
      const k = grow(s, 0.6, 5);
      const back = grow(s, 6.6, 9);
      const H = [60, 54, 57, 52, 56, 50].map((h, i) => {
        const bad = i === 0 ? 176 : h * 0.36;
        const good = [96, 62, 74, 48, 66, 54][i];
        return mix(mix(h, bad, k), good, back);
      });
      return J(
        shape('M24 236H336', 'none', { line: 'line', w: 2 }),
        H.map((h, i) => J(bar(36 + i * 50, 236 - h, 38, h, i === 0 ? 'hot' : 'lav'), disc(55 + i * 50, 256, 11, COLORS[i]))),
        txt(210, 44, s < 6.6 ? 'plays per song' : 'with some exploring', 16.5),
        s < 6.4
          ? J(
              txt(104, 306, 'shown more', 16),
              txt(256, 306, 'played more', 16),
              shape('M156 296Q180 284 204 296M204 312Q180 324 156 312', 'none', { line: PINK, w: 2.5 }),
              dot(...([180 + 22 * Math.cos(s * 3), 304 + 12 * Math.sin(s * 3)] as Point), 6, PINK),
            )
          : fade(s, 6.8, 180, 306, 'A few places go to less known songs', 17),
        fade(s, 9, 180, 336, 'The top place gets more taps, so log the place', 15.5),
      );
    },
  ],
  [
    'Did it get better?',
    12.5,
    `First test on old data: hide the last songs and see if we guess them. That is cheap, but only an ${term('recs-ab', 'A/B test')} shows what people really do.`,
    (s) =>
      J(
        txt(180, 32, 'Offline: guess the hidden song', 17),
        range(6).map((i) => {
          const hid = i === 5;
          return J(
            bar(28 + i * 52, 48, 44, 50, 'card'),
            hid && s > 1 && s < 3.4 ? txt(50 + i * 52, 81, '?', 24, ALERT) : disc(50 + i * 52, 73, 15, COLORS[i % 6]),
            hid && s > 3.4 && `<rect x="${25 + i * 52}" y="45" width="50" height="56" rx="13" fill="none" stroke="${GREEN}" stroke-width="3.5"/>`,
          );
        }),
        fade(s, 3.4, 180, 126, 'Guessed right', 15.5),
        s > 4.6 &&
          `<g opacity="${show(s, 4.6)}">${txt(180, 168, 'Online: half old, half new', 17)}${[0, 1]
            .map((c) => {
              const x = 46 + c * 166;
              return J(
                range(3).map((i) => person(x + i * 30 - 6, 184, '', c ? 'hot' : 'sky', 0.38)),
                axes(x - 20, 306, 124, 74),
                plot(x - 20, 306, 120, 74, (t) => (c ? 0.5 + 0.3 * t : 0.5 - 0.06 * t) + 0.035 * Math.sin(t * 22 + c), grow(s, 5.4, 8.6), c ? PINK : LINE),
                txt(x + 84, 208, c ? 'New' : 'Old', 16),
              );
            })
            .join('')}</g>`,
        fade(s, 8.8, 180, 338, 'Still listening after four weeks?', 16.5),
      ),
    'evals',
  ],
  [
    'The whole design',
    pathTime(SERVE),
    'Put it together. First, what happens when the app opens. All of this must fit in 200 milliseconds.',
    path(PARTS, LINKS, SERVE),
  ],
  [
    '',
    pathTime(LEARN),
    'Then the slow path. What people play and skip becomes the lesson for tomorrow. Nobody waits for this part.',
    path(PARTS, LINKS, LEARN),
  ],
  ['', 5, 'Here is all of it. If ranking fails, what could the app still show? Find the part that could answer.', whole(PARTS, LINKS, 4)],
  [
    'Recap',
    10,
    'In an interview, draw the two stages first. Then show that you know the traps: new songs, the feedback loop and a wrong goal.',
    recap([
      ['Candidates', 'millions to 500, cheaply'],
      ['Ranking', '500 to ten, carefully'],
      ['Goal', 'you choose the weights'],
      ['Cold start', 'content, popular, trials'],
      ['Feedback loop', 'keep some room to explore'],
      ['Testing', 'offline first, then A/B'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Recommendations',
    summary: 'Choose ten things out of millions',
    scenes: SCENES,
    more: [
      ['#embeddings', 'Embeddings'],
      ['#vectordb', 'Vector databases'],
    ],
  },
  words: {
    'recs-candidates': ['Candidates', 'Items that might be good enough. This stage only has to avoid missing good ones. The exact order comes later.'],
    'recs-collab': [
      'Collaborative filtering',
      'Suggesting things by comparing what many people liked. The same idea works for songs: two songs are similar if the same people like both.',
    ],
    'recs-embed': [
      'Embedding',
      'A list of numbers used as a position. Training puts a person close to the songs they play, so close songs are good guesses.',
      'embeddings',
    ],
    'recs-cold': ['Cold start', 'The problem of new items and new people: no history, so methods based on behaviour have nothing to work with.'],
    'recs-explore': [
      'Exploring',
      'Showing some items we are unsure about, to learn. Always showing today’s best guess is called exploiting. A good system does both.',
    ],
    'recs-ab': ['A/B test', 'People are split at random into two groups. Each group sees one version. The random split makes the comparison fair.'],
  },
  questions: [
    [
      'The new model wins offline but loses in the A/B test. Why?',
      [
        'Old data only holds reactions to songs the old system chose to show.',
        'The offline score may not match the real goal, for example clicks against long-term listening.',
        'The live system may see different or older facts than training did.',
        'It may be slower, and waiting alone makes people leave.',
      ],
    ],
    [
      'How do you avoid ten songs by the same singer?',
      [
        'Add a last step after ranking, with rules for the whole list.',
        'For example, at most two songs by one singer, and some room for new music.',
        'Or lower the score of a song when a similar one is already chosen.',
        'Measure it: a more varied list can lower clicks today and still keep people longer.',
      ],
    ],
    [
      'Asha skips three sad songs in a row. How fast should the system react?',
      [
        'Within the session. Send events to a stream and update a few recent facts in seconds.',
        'The model itself can be trained daily. Only its inputs must be fresh.',
        'Rank again when the next songs are loaded.',
        'Do not overreact: one skip says little.',
      ],
    ],
    [
      'The ranking service is down. What do you show?',
      [
        'Show the candidates in a simple order, such as most popular first.',
        'Or the last list saved for this person.',
        'Set a short time limit, so the screen never waits for a slow ranker.',
        'Mark these results in the log, so they do not confuse training.',
      ],
    ],
  ],
};
