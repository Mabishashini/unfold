import { term } from '../../content/terms';
import { mix, recap, show, txt, type Point, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, J, node, range, store, wire } from '../../stories/kit';
import { arc, during, move, shape } from '../../stories/shapes';
import type { Page } from '..';

const PINK = '#d9578f';
const QUESTION = 'How many leave days carry over?';
/** A sheet of paper with a folded corner. Grey lines stand for text. */
const paper = (x: number, y: number, w: number, h: number, rows: number, c = 'card', o = 1) =>
  `<g opacity="${o}">${shape(`M${x + 8} ${y}H${x + w - 16}L${x + w} ${y + 16}V${y + h - 8}q0 8 -8 8H${x + 8}q-8 0 -8 -8V${y + 8}q0 -8 8 -8z`, c)}${range(rows)
    .map((i) => bar(x + 12, y + 22 + i * 15, (w - 28) * [0.95, 0.75, 1, 0.6][i % 4], 5, c === 'card' ? 'lav' : 'card'))
    .join('')}</g>`;
/** One chunk of text, centred: a card with two lines, or with words. */
const chunk = (x: number, y: number, c = 'card', label = '', w = 96, o = 1) =>
  label
    ? node(x, y, label, { c, w, h: 38, z: 14.5, o })
    : `<g opacity="${o}">${bar(x - w / 2, y - 19, w, 38, c)}${bar(x - w / 2 + 12, y - 8, w - 26, 5, c === 'card' ? 'lav' : 'card')}${bar(x - w / 2 + 12, y + 3, w - 44, 5, c === 'card' ? 'lav' : 'card')}</g>`;
/** The small list of numbers that stands for an embedding. */
const numbers = (x: number, y: number, k: number, seed: number) =>
  range(6)
    .map((i) => {
      const h = (8 + ((i * 7 + seed * 5) % 11) * 2) * k;
      return bar(x + i * 11, y + 15 - h, 8, h, 'hot');
    })
    .join('');

const SCENES: Scene[] = [
  [
    'It never read your handbook',
    10.5,
    'Ravi asks about a rule at work. The model learned mostly from public text, up to a certain date. It never saw the company handbook.',
    (s) =>
      J(
        node(180, 40, QUESTION, { c: 'mint', w: 280, h: 48, z: 16.5 }),
        wire([180, 64], [180, 116], s > 0.8),
        node(180, 146, 'Model', { w: 150, h: 60, z: 20 }),
        s > 2 && J(wire([180, 176], [180, 218], true), node(180, 244, 'Usually five days', { c: 'peach', w: 176, h: 50, z: 17, o: show(s, 2) })),
        fade(s, 3.2, 180, 292, 'A guess', 17, ALERT),
        s > 4.6 && paper(284, 190, 62, 92, 4, 'butter', show(s, 4.6)),
        fade(s, 4.8, 306, 306, 'Handbook', 15),
        s > 5.6 && shape('M315 186C315 150 290 146 258 146', 'none', { line: PINK, w: 2.5, o: show(s, 5.6), more: 'stroke-dasharray="6 7"' }),
        s > 5.6 && shape('M293 142l14 14M307 142l-14 14', 'none', { line: PINK, w: 4, o: show(s, 5.6) }),
        fade(s, 7, 180, 342, 'Looking it up first is called RAG', 17),
      ),
  ],
  [
    'Cut it into pieces',
    10,
    `The handbook is too long to send each time. So cut it into ${term('rag-chunk', 'chunks')} of a few paragraphs. A small overlap helps when a thought crosses a cut.`,
    (s) => {
      const k = grow(s, 1, 4);
      return J(
        during(s, 0, 1.4, paper(110, 40, 140, 260, 15)),
        s > 1 &&
          range(4).map((i) => {
            const y = mix(74 + i * 60, 62 + i * 74, k);
            return J(
              bar(mix(110, 60, k), y - 34, mix(140, 240, k), 66, 'card', k),
              range(3).map((j) => bar(mix(122, 78, k), y - 18 + j * 15, [190, 150, 204][j] * mix(0.55, 1, k), 6, 'lav', k)),
            );
          }),
        s > 4.6 &&
          // The last line of one chunk is also the first line of the next.
          range(3).map((i) => {
            const [y, a] = [62 + i * 74, 4.6 + i * 0.7];
            return J(
              [y + 12, y + 56].map((v, j) => s > a + j * 0.4 && J(bar(76, v - 1, 208, 8, 'card'), bar(78, v - 1, 204, 8, 'hot', show(s, a + j * 0.4)))),
              arc([304, y + 15], [304, y + 59], -18, { k: grow(s, a, a + 0.6) }),
            );
          }),
        fade(s, 7, 180, 342, 'The end of one starts the next', 17),
      );
    },
  ],
  [
    'How big is a piece?',
    9.5,
    'Too big, and the one useful line drowns in other text. Too small, and “up to 8 days” no longer says days of what.',
    (s) =>
      J(
        (
          [
            ['Too big', 200, 0.4],
            ['Too small', 46, 3.2],
            ['About right', 104, 6],
          ] as [string, number, number][]
        ).map(([t, h, a], i) => {
          const x = 64 + i * 116;
          const rows = i === 0 ? 12 : i === 1 ? 1 : 5;
          const y = 180 - h / 2;
          return (
            s > a &&
            `<g opacity="${show(s, a)}">${txt(x, 46, t, 16)}${bar(x - 54, y, 108, h, 'card')}${range(rows)
              .map((j) => {
                const useful = i === 0 ? j === 7 : i === 1 || j === 2;
                const v = y + (i === 1 ? 13 : 12 + j * 15.5);
                return useful
                  ? i === 0
                    ? bar(x - 44, v, 60, 6, 'hot')
                    : node(x, v + 10, 'up to 8 days', { c: 'hot', w: 100, h: 24, z: 14 })
                  : i === 2 && j === 0
                    ? txt(x, v + 10, 'Annual leave', 15)
                    : i === 2 && (j === 1 || j === 3)
                      ? ''
                      : bar(x - 44, v + (i === 2 ? 8 : 0), 88 * [1, 0.8, 0.95, 0.6][j % 4], 6, 'lav');
              })
              .join('')}${txt(x, 312, ['Hard to find', 'Days of what?', 'Makes sense'][i], 15, i < 2 ? 'fill:var(--hotink)' : '')}</g>`
          );
        }),
      ),
  ],
  [
    'Prepare once',
    10.5,
    `Prepare once: turn every chunk into an ${term('rag-embed', 'embedding')}, numbers that hold its meaning. Save both, with the page they came from. This is the index.`,
    (s) =>
      J(
        node(180, 150, 'Embedding model', { w: 160, h: 54, z: 16.5 }),
        wire([180, 86], [180, 122], true),
        wire([180, 178], [180, 232], true),
        range(4).map((i) => {
          const a = 0.3 + i * 1.7;
          const [x, y] = s < a + 0.7 ? move(s, a, a + 0.7, [60 + i * 80, 52], [180, 90]) : move(s, a + 1, a + 1.7, [180, 196], [180, 246]);
          return J(
            chunk(60 + i * 80, 52, 'card', '', 70, s < a ? 1 : 0.4),
            s > a && s < a + 0.7 && chunk(x, y, 'card', '', 70),
            s > a + 1 && s < a + 1.7 && J(chunk(x - 40, y, 'card', '', 60), numbers(x + 2, y, 1, i)),
          );
        }),
        store(180, 234, s, { v: `${Math.max(0, Math.min(4, Math.floor((s - 0.3) / 1.7)))} saved`, label: '' }),
        fade(s, 7.4, 180, 330, 'Text, numbers, page', 17),
      ),
  ],
  [
    'Search by meaning',
    9.5,
    `Now Ravi asks. The question becomes numbers too, and we fetch the few closest chunks. This step is called ${term('rag-retrieval', 'retrieval')}.`,
    (s) => {
      const spots: [Point, string][] = [
        [[214, 104], 'Annual leave'],
        [[84, 76], 'Laptops'],
        [[262, 186], 'Sick leave'],
        [[94, 246], 'Travel'],
        [[134, 156], 'Holidays'],
        [[272, 256], 'Salary'],
      ];
      const q = move(s, 1, 2.6, [180, 330], [198, 158]);
      const near = [0, 2, 4];
      return J(
        `<rect x="16" y="16" width="328" height="270" rx="20" fill="var(--card)"/>`,
        near.map(
          (n, i) =>
            s > 3.2 + i * 0.8 &&
            shape(
              `M${q}L${mix(q[0], spots[n][0][0], grow(s, 3.2 + i * 0.8, 3.8 + i * 0.8))} ${mix(q[1], spots[n][0][1], grow(s, 3.2 + i * 0.8, 3.8 + i * 0.8))}`,
              'none',
              { line: PINK, w: 3 },
            ),
        ),
        spots.map(([[x, y], t], i) =>
          node(x, y, t, { c: near.includes(i) && s > 3.8 + near.indexOf(i) * 0.8 ? 'hot' : 'lav', w: t.length * 8 + 24, h: 36, z: 15 }),
        ),
        dot(q[0], q[1], 11, PINK),
        during(s, 0, 2, txt(180, 308, 'The question', 16)),
        fade(s, 6, 180, 322, 'The three closest chunks', 18),
      );
    },
    'vectordb',
  ],
  [
    'Answer from the page',
    11,
    `Put the chunks into the prompt, with numbers, and ask for an answer from them only. Now it can name its source.`,
    (s) =>
      J(
        bar(16, 20, 190, 248, 'card'),
        (
          [
            ['Use only these pages', 'lav'],
            ['[1] Holidays', 'butter'],
            ['[2] Annual leave', 'butter'],
            ['[3] Sick leave', 'butter'],
            ['Ravi’s question', 'mint'],
          ] as [string, string][]
        ).map(([t, c], i) => {
          const a = 0.3 + i * 0.8;
          const [x, y] = move(s, a, a + 0.6, [111, 340], [111, 48 + i * 48]);
          return s > a && node(x, y, t, { c: i === 2 && s > 8 ? 'hot' : c, w: 170, h: 38, z: 15.5 });
        }),
        wire([208, 144], [236, 144], s > 4.8),
        node(290, 144, 'Model', { w: 104, h: 64, z: 19 }),
        wire([290, 176], [290, 272], s > 5.6),
        s > 6 && node(212, 302, 'Up to 8 days, page 12 [2]', { c: 'mint', w: 250, h: 54, z: 17, o: show(s, 6) }),
        s > 8 && shape('M84 302H46Q8 302 8 250V170Q8 144 24 144', 'none', { line: PINK, w: 2.5, o: show(s, 8), more: 'stroke-dasharray="6 6"' }),
      ),
  ],
  [
    'Two ways to fail',
    10.4,
    'A wrong answer usually has one of two causes. Either the search missed the right chunk, or the model had it and still got it wrong.',
    (s) =>
      J(
        ['The search failed', 'The model failed'].map((t, i) => {
          const a = 0.4 + i * 4;
          const y = 40 + i * 164;
          return J(
            txt(180, y, t, 17),
            bar(20, y + 14, 150, 110, 'card', s > a ? 1 : 0.4),
            range(3).map((j) => {
              const [x, v] = move(s, a + j * 0.5, a + j * 0.5 + 0.7, [85, y + 34 + j * 35], [95, y + 34 + j * 35]);
              const right = i === 1 && j === 1;
              return (
                s > a + j * 0.5 &&
                node(x, v, right ? 'Annual leave' : ['Travel', 'Holidays', 'Salary'][j], {
                  c: right ? 'mint' : 'lav',
                  w: 126,
                  h: 29,
                  z: 14.5,
                  o: show(s, a + j * 0.5),
                })
              );
            }),
            wire([174, y + 69], [212, y + 69], s > a + 2),
            s > a + 2.2 && node(282, y + 69, '5 days', { c: 'alarm', w: 124, h: 50, z: 18, o: show(s, a + 2.2) }),
            fade(s, a + 2.8, 282, y + 116, i ? 'It misread the page' : 'The page is missing', 14.5, ALERT),
          );
        }),
      ),
  ],
  [
    '',
    11,
    'So look at the chunks before blaming the model. Chunk missing? Fix cutting or search. Chunk there? Fix the prompt or the model.',
    (s) => {
      const k = s % 5.4;
      const right = s >= 5.4;
      const p = k < 1.6 ? move(k, 0.3, 1.5, [180, 56], [180, 88]) : move(k, 2, 3.2, [right ? 214 : 146, 162], [right ? 266 : 94, 204]);
      return J(
        wire([180, 60], [180, 92]),
        wire([150, 150], [86, 206], !right && k > 2),
        wire([210, 150], [274, 206], right && k > 2),
        txt(88, 172, 'No', 17),
        txt(272, 172, 'Yes', 17),
        txt(180, 40, 'A wrong answer', 17),
        node(180, 126, 'Right chunk found?', { c: 'butter', w: 190, h: 56, z: 17 }),
        node(86, 244, 'Fix the search', { c: !right && k > 3.1 ? 'hot' : 'lav', w: 148, h: 62, z: 16, sub: 'chunks, index' }),
        node(274, 244, 'Fix the answer', { c: right && k > 3.1 ? 'hot' : 'lav', w: 148, h: 62, z: 16, sub: 'prompt, model' }),
        (k < 1.6 || (k > 2 && k < 3.2)) && dot(p[0], p[1], 9, PINK),
        fade(s, 2.6, 180, 322, 'Measure each part on its own', 17),
      );
    },
    'evals',
  ],
  [
    'Words and meaning',
    10.4,
    `Meaning search is weak at exact codes like “form HR-27”. Word search is strong there. ${term('rag-hybrid', 'Hybrid search')} runs both and merges the lists.`,
    (s) => {
      const L = [
        ['Form HR-12', 'Leave forms', 'Form HR-27'],
        ['Form HR-27', 'HR-27 guide', 'Leave forms'],
      ];
      // Merged by position: being in both lists counts most.
      const OUT = ['Form HR-27', 'Leave forms', 'Form HR-12'];
      const from: Point[] = [
        [268, 148],
        [92, 192],
        [92, 148],
      ];
      return J(
        node(180, 34, 'Where is form HR-27?', { c: 'mint', w: 230, h: 44, z: 17 }),
        ['By meaning', 'By word'].map((t, c) =>
          J(
            txt(92 + c * 176, 106, t, 16),
            L[c].map((v, i) =>
              node(92 + c * 176, 148 + i * 44, v, { c: v === 'Form HR-27' ? 'hot' : 'card', w: 148, h: 36, z: 15, o: show(s, 0.5 + c * 1.6 + i * 0.35) }),
            ),
          ),
        ),
        OUT.map((v, i) => {
          const a = 4.2 + i * 0.8;
          const [x, y] = move(s, a, a + 0.9, from[i], [68 + i * 112, 308]);
          const out = node(x, y, v, { c: i === 0 ? 'hot' : 'butter', w: 106, h: 36, z: 14.5 });
          return s > a && (s < a + 0.9 ? `<g class="move">${out}</g>` : out);
        }),
        s > 4 && shape('M12 284H348', 'none', { line: 'line', w: 1.5, o: show(s, 4), more: 'stroke-dasharray="5 6"' }),
        fade(s, 7.2, 180, 346, 'In both lists, so it moves up', 15.5),
      );
    },
    'search-index',
  ],
  [
    'Sort the best again',
    11.5,
    `Fast search is rough. So fetch about 50 chunks, let a slower ${term('rag-rerank', 'reranker')} read each one beside the question, and keep the best 5.`,
    (s) => {
      // Fifty small pages. These five turn out to be the best, in this order.
      const k = grow(s, 4, 5.8);
      const BEST = [13, 4, 37, 28, 46];
      const place = (i: number): Point => [26 + (i % 10) * 20, 78 + Math.floor(i / 10) * 42];
      const at = Math.min(49, Math.max(0, Math.floor((s - 0.5) * 16)));
      const page = (x: number, y: number, w: number, c: string, o = 1) =>
        `<g opacity="${o}">${bar(x - w / 2, y - 16, w, 32, c)}${range(3)
          .map((n) => bar(x - w / 2 + 3, y - 9 + n * 7, (w - 6) * [1, 0.7, 0.9][n], 3, c === 'card' ? 'lav' : 'card'))
          .join('')}</g>`;
      return J(
        txt(116, 40, 'Found: 50', 17),
        txt(294, 40, 'Kept: 5', 17),
        range(50).map((i) => !BEST.includes(i) && page(...place(i), 16, 'card', mix(1, 0.4, grow(s, 3.7, 4.2)))),
        s > 0.5 &&
          s < 3.7 &&
          `<rect x="${place(at)[0] - 11}" y="${place(at)[1] - 19}" width="22" height="38" rx="7" fill="none" stroke="${PINK}" stroke-width="3"/>`,
        BEST.map((i, n) => {
          const [x, y] = place(i);
          return page(mix(x, 294, k), mix(y, 78 + n * 42, k), mix(16, 90, k), s > 0.5 && at >= i ? 'hot' : 'card');
        }),
        fade(s, 6.2, 180, 306, 'Better chunks, a shorter prompt', 17),
        fade(s, 7.4, 180, 334, 'The price: a little more waiting', 15.5, ALERT),
      );
    },
  ],
  [
    'Recap',
    10,
    'In an interview, split it in two: preparing the documents, and answering a question. Then say how you would measure each half.',
    recap([
      ['Prepare', 'cut, embed, save'],
      ['Answer', 'search, then write'],
      ['Chunks', 'small, clear on their own'],
      ['Hybrid', 'meaning and exact words'],
      ['Rerank', 'fetch many, keep a few'],
      ['If it fails', 'check the chunks first'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'RAG',
    summary: 'Look it up first, then answer',
    scenes: SCENES,
    more: [
      ['#aisearch', 'Ask your documents'],
      ['#vectordb', 'Vector databases'],
    ],
  },
  words: {
    'rag-chunk': [
      'Chunk',
      'A short piece of a document, often a few hundred words. Cutting at headings and paragraphs often works better than cutting at a fixed length. Keep the title with each piece.',
    ],
    'rag-embed': ['Embedding', 'A list of numbers that stands for the meaning of a text. Texts with similar meaning get similar lists.', 'embeddings'],
    'rag-retrieval': ['Retrieval', 'Finding the right text. RAG means retrieval-augmented generation: the written answer is helped by what was found.'],
    'rag-hybrid': [
      'Hybrid search',
      'Word search and meaning search together. The two lists are usually merged by position, because their scores are on different scales.',
    ],
    'rag-rerank': [
      'Reranker',
      'A model that reads the question and one chunk together and gives a score. More exact than comparing embeddings, but too slow for every document.',
    ],
  },
  questions: [
    [
      'How do you measure a RAG system?',
      [
        'Build a set of real questions, each with its right answer and the chunk that holds it.',
        'For search: how often is the right chunk among the ones found?',
        'For the answer: is it correct, and is every claim supported by the chunks?',
        'Include questions with no answer in the documents. It should say so.',
      ],
    ],
    [
      'Models can read very long prompts now. Why not send every document?',
      [
        'If everything fits, sending it all is a fair first version.',
        'You pay for and wait for every token, on every question.',
        'Models can overlook details in the middle of long input.',
        'Company data is often far bigger than any prompt, and not everyone may see all of it.',
      ],
    ],
    [
      'The right chunk is found, but the answer is still wrong. What now?',
      [
        'Read the exact prompt. Is the chunk cut in a bad place, or missing its title?',
        'Look for an old version of the same page that says something else.',
        'Send fewer chunks, with the best ones first.',
        'Ask for a quote from the source before the answer, then try a stronger model.',
      ],
    ],
  ],
};
