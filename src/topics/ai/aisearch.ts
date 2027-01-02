import { term } from '../../content/terms';
import { mix, recap, show, tag, txt, type Scene } from '../../draw';
import {
  ALERT,
  asks,
  bar,
  dot,
  fade,
  grow,
  J,
  node,
  path,
  pathTime,
  range,
  store,
  sums,
  whole,
  wire,
  type Link,
  type Parts,
  type Step,
} from '../../stories/kit';
import { move, shape } from '../../stories/shapes';
import type { Page } from '..';

const PINK = '#d9578f';
const GREEN = '#3f9c76';
const PARTS: Parts = {
  docs: [60, 34, 'Documents', 'butter', 96],
  conn: [60, 104, 'Connector', 'card', 92],
  queue: [60, 184, 'Queue', 'peach', 76],
  work: [60, 264, 'Cut and embed', 'lav', 108],
  perm: [172, 160, 'Permissions', 'peach', 100],
  index: [196, 264, 'Search index', 'mint', 106],
  user: [282, 34, 'Asha', 'mint', 80],
  ask: [282, 104, 'Ask service', 'sky', 100],
  rerank: [291, 184, 'Reranker', 'lav', 76],
  model: [296, 264, 'Model', 'hot', 70],
};
const LINKS: Link[] = [
  ['docs', 'conn'],
  ['conn', 'queue'],
  ['conn', 'perm'],
  ['queue', 'work'],
  ['work', 'index'],
  ['user', 'ask'],
  ['ask', 'perm'],
  ['ask', 'index'],
  ['ask', 'rerank'],
  [
    'ask',
    'model',
    [
      [342, 104],
      [342, 264],
    ],
  ],
];
const PREPARE: Step[] = [
  ['docs', 'conn', 'A page was edited'],
  ['conn', 'perm', 'Copy who may read it'],
  ['conn', 'queue', 'Note: page 12 changed'],
  ['queue', 'work', 'Cut it, make embeddings'],
  ['work', 'index', 'Swap in new pieces, with rights'],
];
const ANSWER: Step[] = [
  ['user', 'ask', 'Asha asks a question'],
  ['ask', 'perm', 'Which groups is Asha in?'],
  ['ask', 'index', 'Search only what Asha may read'],
  ['ask', 'rerank', 'Keep the best five pieces'],
  ['ask', 'model', 'Write an answer with sources'],
];
/** A page with a folded corner and lines of text. */
const paper = (x: number, y: number, w: number, h: number, rows: number, c = 'card', o = 1) =>
  `<g opacity="${o}">${shape(`M${x + 8} ${y}H${x + w - 14}L${x + w} ${y + 14}V${y + h - 8}q0 8 -8 8H${x + 8}q-8 0 -8 -8V${y + 8}q0 -8 8 -8z`, c)}${range(rows)
    .map((i) => bar(x + 10, y + 20 + i * 13, (w - 22) * [0.95, 0.75, 1, 0.6][i % 4], 5, c === 'card' ? 'lav' : 'card'))
    .join('')}</g>`;
const lock = (x: number, y: number, z = 1, c = 'butter') =>
  `<g transform="translate(${x} ${y}) scale(${z})">${shape('M-8 -4v-7a8 8 0 0 1 16 0v7', 'none', { line: 'line', w: 3 })}${shape('M-13 -4h26v19h-26z', c, { line: 'line', w: 2 })}</g>`;

const SCENES: Scene[] = [
  [
    'What we are building',
    9,
    'Company knowledge sits in files, tickets and chats. Asha wants to ask one question and get one answer, with links to the sources.',
    (s) =>
      J(
        node(180, 40, 'How do I get a new laptop?', { c: 'mint', w: 250, h: 48, z: 17 }),
        ['Files', 'Tickets', 'Chats'].map((t, i) => {
          const x = 62 + i * 118;
          const k = grow(s, 1 + i * 1.2, 2.2 + i * 1.2);
          return J(
            paper(x - 32, 104, 64, 78, 4),
            txt(x, 204, t, 16),
            k > 0 && shape(`M${x} 214L${mix(x, 180 + (i - 1) * 50, k)} ${mix(214, 256, k)}`, 'none', { line: PINK, w: 2.5 }),
          );
        }),
        s > 4.6 && `<g opacity="${show(s, 4.6)}">${bar(40, 260, 280, 82, 'lav')}${txt(180, 290, 'Fill in form 7. It takes two days.', 16)}</g>`,
        s > 5.8 && ['[1] Files', '[2] Tickets'].map((t, i) => node(118 + i * 124, 320, t, { c: 'butter', w: 112, h: 28, z: 14.5, o: show(s, 5.8 + i * 0.5) })),
      ),
  ],
  [
    'Ask before you draw',
    8,
    'Ask about sources, rights and freshness. In this design, one rule beats everything: nobody may see an answer built from a page they cannot open.',
    (s) =>
      asks(s, [
        ['How many pages?', '2 million'],
        ['Who can see what?', 'It differs'],
        ['How fresh?', '5 minutes'],
        ['What matters most?', 'No leaks'],
      ]),
  ],
  [
    'The numbers',
    8.5,
    'Cut each page into five pieces. Turn each into an embedding: 1,000 numbers that capture its meaning, 4 bytes each. All fit in one large machine’s memory.',
    (s) =>
      sums(s, [
        ['Pages', '2 million'],
        ['Pieces, 5 for each page', '10 million'],
        ['One embedding', '4 KB'],
        ['All embeddings', '40 GB'],
      ]),
    'embeddings',
  ],
  [
    'Getting the documents in',
    12.5,
    `A ${term('aisearch-connector', 'connector')} for each source brings pages in. Clean the text, cut it, embed it and save it. This is called ${term('aisearch-ingest', 'ingestion')}.`,
    (s) => {
      const ST: [string, string][] = [
        ['Fetch', 'sky'],
        ['Clean', 'peach'],
        ['Cut', 'butter'],
        ['Embed', 'lav'],
      ];
      const X = (i: number) => 52 + i * 86;
      return J(
        shape('M20 92H340', 'none', { line: 'line', w: 3 }),
        ST.map(([t, c], i) => node(X(i), 92, t, { c, w: 72, h: 46, z: 16 })),
        range(2).map((n) => {
          const t = s - 0.4 - n * 4.6;
          if (t < 0 || t > 5.6) return '';
          const i = Math.min(3, Math.floor(t / 1.1));
          const x = mix(X(i), X(Math.min(3, i + 1)), grow(t - i * 1.1, 0.8, 1.1));
          const y = 142;
          if (i === 0) return J(paper(x - 30, y, 60, 76, 4), bar(x - 20, y + 62, 40, 5, 'alarm'), bar(x - 20, y + 9, 24, 5, 'alarm'));
          if (i === 1) return paper(x - 30, y, 60, 76, 3);
          if (i === 2)
            return range(3)
              .map((j) => bar(x - 28, y + j * 28, 56, 22, 'card') + bar(x - 20, y + 8 + j * 28, 38, 5, 'lav'))
              .join('');
          const k = grow(t, 4.4, 5.5);
          return range(3)
            .map((j) =>
              range(6)
                .map((m) =>
                  bar(
                    mix(x - 30 + m * 10, 176, k),
                    mix(y + 20 + j * 28, 282, k) - (6 + ((m * 7 + j * 5 + n * 3) % 9) * 1.6),
                    7,
                    6 + ((m * 7 + j * 5 + n * 3) % 9) * 1.6,
                    'hot',
                  ),
                )
                .join(''),
            )
            .join('');
        }),
        store(180, 250, s, { v: s > 10.5 ? '6 pieces' : s > 5.9 ? '3 pieces' : 'empty' }),
        txt(180, 342, 'Text, numbers, link, who may read', 16),
      );
    },
    'rag',
  ],
  [
    'The leak',
    9,
    'Now the danger. Search looks at everything, so it finds a private salary page. The model has no idea that Ravi should not see it.',
    (s) =>
      J(
        node(92, 44, 'What is the top salary?', { c: 'mint', w: 168, h: 46, z: 14.5 }),
        txt(92, 88, 'Ravi asks', 15),
        range(6).map((i) => {
          const [x, y] = [212 + (i % 3) * 50, 30 + Math.floor(i / 3) * 70];
          const secret = i === 3;
          return J(paper(x - 19, y, 38, 54, 3, secret && s > 1.8 ? 'alarm' : 'card'), secret && lock(x, y + 54, 0.7));
        }),
        txt(262, 180, 'All pages', 15.5),
        s > 0.8 && shape(`M160 68L${mix(160, 191, grow(s, 0.8, 1.8))} ${mix(68, 118, grow(s, 0.8, 1.8))}`, 'none', { line: PINK, w: 3 }),
        s > 2.6 &&
          (() => {
            const [x, y] = move(s, 2.6, 4, [212, 127], [92, 196]);
            return s < 4 && paper(x - 19, y - 27, 38, 54, 3, 'alarm');
          })(),
        node(92, 206, 'Model', { w: 130, h: 54, z: 18 }),
        s > 4.4 && J(wire([92, 234], [92, 266], true), node(160, 292, 'It is in the board file: ...', { c: 'alarm', w: 280, h: 48, z: 16.5, o: show(s, 4.4) })),
        fade(s, 6, 180, 342, 'Ravi could never open that file', 17, ALERT),
      ),
  ],
  [
    'Check rights inside the search',
    12.5,
    `Filtering after the search can leave almost nothing. So store who may read each piece, and ${term('aisearch-acl', 'filter inside the search')}. Every result is then allowed.`,
    (s) =>
      J(
        ['Filter after', 'Filter inside'].map((t, c) => {
          const a = 0.4 + c * 5;
          const x = 94 + c * 172;
          const ok = (i: number) => c === 1 || i === 3;
          return J(
            txt(x, 36, t, 17),
            bar(x - 70, 52, 140, 222, 'card', s > a ? 1 : 0.5),
            range(5).map((i) => {
              const b = a + i * 0.35;
              const gone = !ok(i) && s > a + 2.4 + i * 0.2;
              return (
                s > b &&
                J(
                  node(x, 80 + i * 41, `Result ${i + 1}`, {
                    c: ok(i) ? 'mint' : 'alarm',
                    w: 112,
                    h: 32,
                    z: 15,
                    o: gone ? mix(1, 0.15, grow(s, a + 2.4 + i * 0.2, a + 2.9 + i * 0.2)) : show(s, b),
                  }),
                )
              );
            }),
            fade(s, a + 3.6, x, 304, c ? '5 useful' : '1 left of 5', 19, c ? '' : ALERT),
          );
        }),
        fade(s, 9.8, 180, 340, 'Checked in code, never by the prompt', 16),
      ),
    'vectordb',
  ],
  [
    'Two searches, one list',
    10.5,
    `Word search finds exact words, meaning search finds ideas. So do both and merge. ${term('aisearch-rrf', 'Reciprocal rank fusion')} gives points for position: second in both beats first in one.`,
    (s) => {
      const L = [
        ['Form 7', 'Laptop guide', 'Printers'],
        ['IT shop', 'Laptop guide', 'New staff'],
      ];
      return J(
        ['By word', 'By meaning'].map((t, c) =>
          J(
            txt(94 + c * 172, 32, t, 17),
            L[c].map((v, i) =>
              node(94 + c * 172, 66 + i * 44, `${i + 1}. ${v}`, {
                c: i === 1 && s > 2.6 ? 'hot' : 'card',
                w: 156,
                h: 36,
                z: 15.5,
                o: show(s, 0.3 + c * 0.9 + i * 0.25),
              }),
            ),
          ),
        ),
        s > 3.4 && J(bar(16, 190, 328, 50, 'card', show(s, 3.4)), fade(s, 3.4, 90, 221, 'Laptop guide', 16), fade(s, 4, 246, 221, '1/62 + 1/62 = 0.032', 16)),
        s > 5.6 && J(bar(16, 248, 328, 50, 'card', show(s, 5.6)), fade(s, 5.6, 90, 279, 'Form 7', 16), fade(s, 6.2, 246, 279, '1/61 = 0.016', 16)),
        s > 7.8 && tag(s, 7.8, 180, 328, 'The laptop guide goes first', 18),
      );
    },
    'search-index',
  ],
  [
    'Prove every sentence',
    12,
    'Number the pieces and ask the model to name one for each sentence. A second model call checks: does that piece say so? If not, remove the sentence.',
    (s) => {
      const A = ['Fill in form 7.', 'It takes two days.', 'It is always free.'];
      const P = ['[1] Form 7', '[2] Ticket 88', '[3] IT shop'];
      return J(
        txt(104, 36, 'The answer', 17),
        txt(290, 36, 'The pieces', 17),
        range(3).map((i) => {
          const y = 84 + i * 76;
          const a = 1 + i * 2.2;
          const ok = i < 2;
          const k = grow(s, a, a + 0.9);
          const gone = i === 2 && s > 8;
          return J(
            k > 0 &&
              shape(`M188 ${y}L${mix(188, 234, k)} ${y}`, 'none', {
                line: ok || s < a + 1 ? 'line' : PINK,
                w: 3,
                more: ok ? '' : 'stroke-dasharray="6 6"',
                o: gone ? 0.3 : 1,
              }),
            node(104, y, A[i], { c: s > a + 1.1 ? (ok ? 'mint' : 'alarm') : 'lav', w: 164, h: 50, z: 16, o: gone ? 0.3 : 1 }),
            node(290, y, P[i], { c: 'butter', w: 108, h: 50, z: 15 }),
            s > a + 1.1 &&
              !gone &&
              (ok
                ? shape(`M202 ${y - 14}l6 7l11 -14`, 'none', { line: GREEN, w: 4 })
                : shape(`M204 ${y - 26}l12 12M216 ${y - 26}l-12 12`, 'none', { line: PINK, w: 4 })),
          );
        }),
        s > 6.9 && s < 8 && fade(s, 6.9, 180, 290, 'Piece 3 does not say this', 16.5, ALERT),
        fade(s, 8.2, 180, 290, 'Two checked sentences stay', 17),
        fade(s, 9.4, 180, 324, 'Nothing found? Say “I don’t know”', 16),
      );
    },
  ],
  [
    'Keep it fresh',
    11,
    `A page changes, but the index still holds the old text. Many sources send a ${term('aisearch-webhook', 'webhook')} for each change. Deleted pages and lost rights must go first.`,
    (s) => {
      const old = s < 6.2;
      const p = move(s, 3, 4.6, [134, 128], [222, 128]);
      return J(
        txt(84, 36, 'The page', 17),
        txt(276, 36, 'The index', 17),
        paper(44, 56, 80, 128, 0, 'card'),
        paper(236, 56, 80, 128, 0, 'card'),
        txt(84, 128, s < 1.4 ? '2 days' : '5 days', 18, s < 1.4 ? '' : ALERT),
        txt(276, 128, old ? '2 days' : '5 days', 18),
        fade(s, 1.4, 84, 210, 'edited 10:00', 15.5),
        s > 1.8 && s < 6.2 && fade(s, 1.8, 276, 210, 'out of date', 15.5, ALERT),
        fade(s, 6.2, 276, 210, 'updated 10:02', 15.5),
        s > 2.8 && s < 4.6 && `<g class="move">${dot(p[0], p[1], 9, PINK)}</g>`,
        s > 2.8 && shape('M130 128H228', 'none', { line: '#ec7fae', w: 2.5, more: 'stroke-dasharray="6 7"' }),
        fade(s, 2.8, 180, 106, 'changed', 15.5),
        s > 7 &&
          J(
            bar(28, 236, 304, 88, 'card', show(s, 7)),
            fade(s, 7, 180, 264, 'Messages can get lost,', 16),
            fade(s, 7, 180, 286, 'so compare everything each night', 16),
            fade(s, 8, 180, 310, 'and repair the differences', 16),
          ),
      );
    },
  ],
  [
    'The whole design',
    pathTime(PREPARE),
    `Put it together. First the write path: a page changes, and the index follows. It runs in the background.`,
    path(PARTS, LINKS, PREPARE),
  ],
  [
    '',
    pathTime(ANSWER),
    `Then the read path. Rights are looked up first, and they shape the search. A reranker, a slower but more careful model, keeps the best pieces.`,
    path(PARTS, LINKS, ANSWER),
  ],
  ['', 4, 'Here is all of it. Find the two places where permissions matter. What happens if one of them is out of date?', whole(PARTS, LINKS, 4)],
  [
    'Is it any good?',
    10,
    'Measure the halves apart. Was the right page found? Was the answer faithful to it? And run one test that must never fail: no leaks.',
    (s) =>
      J(
        (
          [
            ['Right page in the top 5', 0.88, 'mint', '44 of 50'],
            ['Answer backed by sources', 0.94, 'lav', '47 of 50'],
            ['Private pages shown', 0, 'alarm', '0, always'],
          ] as [string, number, string, string][]
        ).map(([t, v, c, n], i) => {
          const a = 0.4 + i * 2.2;
          const y = 52 + i * 92;
          const k = grow(s, a, a + 1.4);
          return J(
            `<text x="24" y="${y}" style="font-size:17px;font-weight:500">${t}</text>`,
            bar(24, y + 14, 312, 26, 'card'),
            v * k > 0 && bar(24, y + 14, 312 * v * k, 26, c),
            s > a + 1 && `<text x="336" y="${y + 1}" text-anchor="end" opacity="${show(s, a + 1)}" style="font-size:17px;font-weight:600">${n}</text>`,
            i === 2 && lock(44, y + 24, 0.7),
          );
        }),
        fade(s, 7.4, 180, 332, 'Example scores from 50 test questions', 15.5),
      ),
  ],
  [
    'Recap',
    10,
    'In an interview, bring up permissions yourself, early. It is the part many people forget, and it changes the whole design.',
    recap([
      ['Size', '10 million pieces, 40 GB'],
      ['Rights', 'filter inside the search'],
      ['Search', 'words and meaning, merged'],
      ['Sources', 'checked for each sentence'],
      ['Fresh', 'webhooks, nightly compare'],
      ['Measure', 'search and answer apart'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Ask your documents',
    summary: 'RAG for a whole company',
    scenes: SCENES,
    more: [
      ['#rag', 'RAG'],
      ['#vectordb', 'Vector databases'],
    ],
  },
  words: {
    'aisearch-connector': [
      'Connector',
      'A small program that knows how to read one source, such as a file store or a ticket system: its pages, its changes and its access rights.',
    ],
    'aisearch-ingest': [
      'Ingestion',
      'Bringing documents into the system and preparing them for search. If this step drops a table or a heading, no later step can bring it back.',
    ],
    'aisearch-acl': [
      'Filter inside the search',
      'Each piece carries a list of groups that may read it, called an access control list. The search skips pieces whose list has none of the person’s groups.',
    ],
    'aisearch-rrf': [
      'Reciprocal rank fusion',
      'A result at position r gets 1 / (60 + r) points from each list, and the points are added. 60 is a common choice. It needs only positions, so the two kinds of score need not match.',
    ],
    'aisearch-webhook': ['Webhook', 'A message that one system sends to another by itself when something happens, so nobody has to keep asking.'],
  },
  questions: [
    [
      'Asha leaves a project at noon. When does its content stop appearing in the answers?',
      [
        'Look up the groups of the person at question time, not when pages are indexed. Then it stops at once.',
        'If groups are cached, keep them for a minute or two at most, and say that this is the gap.',
        'Changes to the rights of a page travel like edits, but jump the queue.',
        'Saved answers and shared caches need the same check, or they leak old content.',
      ],
    ],
    [
      'Can you cache answers to save money?',
      [
        'Only between people with the same access rights, or the cache becomes a leak.',
        'Put the groups and the version of the pages in the cache key.',
        'Caching the embedding of a repeated question is safer.',
        'Clear entries when one of their source pages changes.',
      ],
    ],
    [
      'Two pages disagree. What should the answer say?',
      [
        'Prefer the official source and the newer page, and keep the date and owner with each piece.',
        'If it is still unclear, show both with their links instead of choosing in silence.',
        'Report such pairs to the page owners. Old pages are a common cause of wrong answers.',
      ],
    ],
    [
      'How does the design change for 100 times more pages?',
      [
        'Embeddings grow to about 4 TB, so split the index over many machines, or store smaller numbers.',
        'Use an approximate index, and measure what it misses.',
        'Loading everything the first time takes long, so do the most used sources first.',
        'The path of one question stays the same.',
      ],
    ],
  ],
};
