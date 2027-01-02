import { term } from '../../content/terms';
import { clamp, mix, recap, show, srv, tag, txt, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, J, left, node, range, store, wire } from '../../stories/kit';
import { axes, cell, cells, during, mark, move, plot, shape, spotX } from '../../stories/shapes';
import type { Page } from '..';

/** A sheet of paper with lines of writing. */
const sheet = (x: number, y: number, c = 'card', z = 1) =>
  `<g transform="translate(${x} ${y}) scale(${z})"><rect x="-13" y="-17" width="26" height="34" rx="4" fill="var(--${c})"/><path d="M-7 -8h14M-7 0h14M-7 8h8" stroke="#b9a8e0" stroke-width="2.5" stroke-linecap="round"/></g>`;
const DOCS = ['Monsoon rain in Kerala', 'Rain on a tin roof', 'Monsoon wedding songs', 'Kerala boat songs'];
/** The index that those pages make: word and page numbers. */
const INDEX: [string, number[]][] = [
  ['boat', [4]],
  ['kerala', [1, 4]],
  ['monsoon', [1, 3]],
  ['rain', [1, 2]],
  ['roof', [2]],
  ['songs', [3, 4]],
  ['tin', [2]],
  ['wedding', [3]],
];
const MON = [1, 3, 7, 9, 12];
const RAIN = [1, 2, 4, 7, 8, 12];
/** Both markers at each step, and whether the two numbers are equal. */
const WALK = (() => {
  const steps: [number, number, boolean][] = [];
  let [a, b] = [0, 0];
  while (a < MON.length && b < RAIN.length) {
    const same = MON[a] === RAIN[b];
    steps.push([a, b, same]);
    if (same || MON[a] < RAIN[b]) a++;
    if (same || MON[steps.at(-1)![0]] > RAIN[b]) b++;
  }
  return steps;
})();
/** Words as chips in a centred row. */
const chips = (x: number, y: number, words: string[], c: string, o = 1) => {
  const w = words.map((t) => t.length * 7.4 + 13);
  let at = x - (w.reduce((a, b) => a + b, 0) + (w.length - 1) * 4) / 2;
  return words
    .map((t, i) => {
      const mid = at + w[i] / 2;
      at += w[i] + 4;
      return node(mid, y, t, { c, w: w[i], h: 34, z: 14, o });
    })
    .join('');
};
/** The points for a word found `n` times, in a page `long` times as long as normal (BM25). */
const points = (n: number, long: number) => (n * 2.2) / (n + 1.2 * (0.25 + 0.75 * long)) / 2.2;
/** A small index file with the pages it holds. Pages in `gone` are crossed out. */
const file = (x: number, y: number, pages: number[], gone: number[] = [], c = 'lav', w = 76) =>
  J(
    bar(x - w / 2, y - 34, w, 68, c),
    pages.map((p, i) => {
      const [px, py] = [x + ((i % 3) - (Math.min(3, pages.length) - 1) / 2) * 23, y + (Math.floor(i / 3) - (Math.ceil(pages.length / 3) - 1) / 2) * 28];
      const cut = gone.includes(p);
      return J(
        cell(px, py, `${p}`, { w: 21, h: 25, z: 13, o: cut ? 0.55 : 1 }),
        cut && shape(`M${px - 9} ${py + 9}L${px + 9} ${py - 9}`, 'none', { line: '#d9578f', w: 3 }),
      );
    }),
  );

const SCENES: Scene[] = [
  [
    'Read everything?',
    9.5,
    'Ten million pages of 10 KB make 100 GB. Reading all of it to find “rain” takes 100 seconds, even at 1 GB a second.',
    (s) => {
      const k = clamp((s - 0.5) / 5.5);
      const at = k * 54;
      return J(
        range(54).map((i) => sheet(40 + (i % 9) * 35, 40 + Math.floor(i / 9) * 40, i < at ? (i % 7 === 3 ? 'mint' : 'lav') : 'card')),
        k < 1 &&
          `<rect x="${40 + (Math.floor(at) % 9) * 35 - 17}" y="${40 + Math.floor(at / 9) * 40 - 20}" width="34" height="40" rx="7" fill="none" stroke="#d9578f" stroke-width="3"/>`,
        txt(180, 296, `${Math.round(k * 100)} seconds`, 26),
        fade(s, 6.4, 180, 334, 'for one search by one person', 17, ALERT),
      );
    },
  ],
  [
    'Turn it around',
    12.5,
    `So read the pages once, before anyone asks. For each word, write down which pages have it. This is an ${term('search-index-inv', 'inverted index')}.`,
    (s) => {
      const t = (s - 0.5) / 2.3;
      return J(
        DOCS.map((d, i) => {
          const on = t >= i && t < i + 1;
          return J(bar(8, 30 + i * 80, 174, 58, on ? 'hot' : 'card'), txt(95, 52 + i * 80, `Page ${i + 1}`, 14), txt(95, 74 + i * 80, d, 14.5));
        }),
        INDEX.map(([w, ps], r) => {
          const y = 36 + r * 41;
          return J(
            bar(214, y - 17, 138, 34, 'lav', 0.5),
            left(222, y + 5, w, 14.5),
            ps.map((p, i) => {
              const a = 0.5 + (p - 1) * 2.3 + 0.3 + r * 0.06;
              if (s < a) return '';
              return s < a + 0.9
                ? dot(...move(s, a, a + 0.9, [182, 59 + (p - 1) * 80], [308 + i * 26, y]), 6, '#d9578f')
                : cell(308 + i * 26, y, `${p}`, { c: 'butter', w: 23, h: 26, z: 14 });
            }),
          );
        }),
      );
    },
  ],
  [
    'The same words',
    12,
    `“Raining” and “rains” should match “rain”. So every word is cleaned the same way: small letters, no “in”, no endings. This is called ${term('search-index-an', 'analysis')}.`,
    (s) => {
      const left = [
        ['Raining', 'in', 'KERALA'],
        ['raining', 'in', 'kerala'],
        ['raining', 'kerala'],
        ['rain', 'kerala'],
      ];
      const right = [
        ['Kerala', 'rains'],
        ['kerala', 'rains'],
        ['kerala', 'rains'],
        ['kerala', 'rain'],
      ];
      return J(
        txt(92, 32, 'A page says', 16),
        txt(272, 32, 'Asha types', 16),
        range(4).map((r) => {
          const y = 66 + r * 70;
          const a = 0.3 + r * 2;
          if (s < a) return '';
          const c = r === 3 ? 'mint' : 'card';
          return J(
            r > 0 &&
              J(
                wire([92, y - 52], [92, y - 19], s > a),
                wire([272, y - 52], [272, y - 19], s > a),
                fade(s, a, 182, y - 29, ['', 'small letters', 'drop “in”', 'cut endings'][r], 14.5, ALERT),
              ),
            chips(92, y, left[r], c, show(s, a + 0.2)),
            chips(272, y, right[r], c, show(s, a + 0.2)),
          );
        }),
        s > 8 && tag(s, 8, 180, 334, 'Now they match', 19),
      );
    },
  ],
  [
    'Two words',
    11,
    'Asha wants monsoon and rain. Both lists are sorted, so walk them side by side. Always move the smaller one. Equal numbers are results.',
    (s) => {
      const n = Math.max(0, Math.min(WALK.length - 1, Math.floor((s - 0.6) / 1.1)));
      const [a, b] = WALK[n];
      const found = WALK.slice(0, n + 1)
        .filter((w) => w[2])
        .map((w) => MON[w[0]]);
      const look = (list: number[], at: number) => (i: number) => ({
        w: 42,
        h: 44,
        c: found.includes(list[i]) ? 'mint' : i === at ? 'hot' : 'card',
        o: i < at && !found.includes(list[i]) ? 0.35 : 1,
      });
      return J(
        txt(180, 30, 'monsoon', 17),
        cells(66, MON, look(MON, a), 50),
        mark(spotX(a, MON.length, 50), 92, ''),
        txt(180, 142, 'rain', 17),
        cells(178, RAIN, look(RAIN, b), 50),
        mark(spotX(b, RAIN.length, 50), 204, ''),
        txt(180, 262, 'Pages with both', 17),
        [1, 7, 12].map((p, i) =>
          cell(spotX(i, 3, 56), 300, found.includes(p) ? `${p}` : '', {
            c: found.includes(p) ? 'mint' : 'card',
            w: 46,
            h: 46,
            z: 18,
            o: found.includes(p) ? 1 : 0.5,
          }),
        ),
      );
    },
    'two-pointers',
  ],
  [
    'Words in a row',
    11,
    'Asha searches “tin roof” in quotes. Both pages have both words, but not together. So the index also saves positions: roof must come right after tin.',
    (s) => {
      const line = (y: number, n: number, words: string[], ws: number[], start: number, ok: boolean) => {
        let x = 180 - (ws.reduce((a, b) => a + b, 0) + (ws.length - 1) * 5) / 2;
        return J(
          txt(180, y - 38, `Page ${n}`, 16),
          words.map((w, i) => {
            const mid = x + ws[i] / 2;
            x += ws[i] + 5;
            const key = w === 'tin' || w === 'roof';
            return J(
              node(mid, y, w, { c: key && s > start ? (ok ? 'mint' : 'alarm') : 'card', w: ws[i], h: 42, z: 16 }),
              s > start - 1 && fade(s, start - 1, mid, y + 42, `${i + 1}`, 17, key ? ALERT : ''),
            );
          }),
        );
      };
      return J(
        line(66, 2, ['Rain', 'on', 'a', 'tin', 'roof'], [60, 44, 34, 50, 60], 1.6, true),
        fade(s, 3, 180, 142, 'tin 4, roof 5: in a row', 17),
        line(232, 5, ['A', 'roof', 'made', 'of', 'tin'], [34, 60, 64, 44, 50], 5.2, false),
        fade(s, 6.6, 180, 308, 'tin 5, roof 2: not in a row', 17),
      );
    },
  ],
  [
    'Rare words count more',
    11.5,
    `Thousands of pages match. Which comes first? A word found on few pages tells you more than “the”. So rare words count more. This weight is ${term('search-index-idf', 'IDF')}.`,
    (s) =>
      J(
        left(22, 32, 'On how many pages?', 15.5),
        left(232, 32, 'Weight', 15.5),
        (
          [
            ['the', '9 million', 0.9, 0.05, '0.05'],
            ['rain', '1 million', 0.1, 1, '1'],
            ['kerala', '10,000', 0.001, 3, '3'],
          ] as [string, string, number, number, string][]
        ).map(([w, n, part, v, t], i) => {
          const a = 0.4 + i * 2;
          const y = 62 + i * 82;
          if (s < a) return '';
          return J(
            left(22, y + 6, w, 19),
            `<text x="200" y="${y + 6}" text-anchor="end" style="font-size:15px;font-weight:500">${n}</text>`,
            bar(22, y + 18, 178, 24, 'card'),
            `<rect x="22" y="${y + 18}" width="${Math.max(3, 178 * part * grow(s, a, a + 0.9))}" height="24" rx="3" fill="#b79cf0"/>`,
            s > a + 0.8 &&
              J(
                `<rect x="232" y="${y + 18}" width="${Math.max(3, 30 * v * grow(s, a + 0.8, a + 1.6))}" height="24" rx="3" fill="#ec7fae"/>`,
                left(240 + 30 * v, y + 36, t, 16),
              ),
          );
        }),
        fade(s, 7, 180, 322, 'Of 10 million pages. Each step of 1', 16),
        fade(s, 7, 180, 344, 'means ten times rarer', 16),
      ),
  ],
  [
    'Repeats count less and less',
    12,
    `Is a page with “rain” 20 times 20 times better? No: about twice as good as one. And in a long page, a match means less. This is ${term('search-index-bm25', 'BM25')}.`,
    (s) =>
      J(
        axes(48, 290, 284, 230, '', 'points'),
        txt(190, 336, 'times the word is on the page', 15),
        shape(`M48 ${290 - 230}H332`, 'none', { line: '#cbbcec', w: 2, more: 'stroke-dasharray="6 6"' }),
        fade(s, 0.4, 276, 50, 'never above', 15),
        plot(48, 290, 284, 230, (t) => points(t * 20, 1), clamp((s - 0.8) / 2.6)),
        s > 1.2 && dot(48 + 14.2, 290 - 230 * points(1, 1), 6, '#a83a74'),
        during(s, 1.4, 4.7, left(76, 198, `once: ${points(1, 1).toFixed(2)}`, 15.5)),
        s > 3.3 && dot(332, 290 - 230 * points(20, 1), 6, '#a83a74'),
        during(s, 3.3, 5.8, txt(276, 108, `20 times: ${points(20, 1).toFixed(2)}`, 15.5)),
        during(s, 3.2, 99, txt(112, 82, 'average page', 15.5, ALERT)),
        plot(48, 290, 284, 230, (t) => points(t * 20, 3), clamp((s - 5) / 2.4), '#8d76c4'),
        during(s, 7.2, 99, txt(256, 168, 'page 3 times as long', 15.5)),
        [0, 10, 20].map((n) => n > 0 && txt(48 + n * 14.2 - (n === 20 ? 8 : 0), 308, `${n}`, 13.5)),
      ),
  ],
  [
    'A new page arrives',
    12.5,
    `Putting it into one huge sorted file would be slow. So new pages collect in memory, then become a small ${term('search-index-seg', 'segment')}: a mini index that never changes.`,
    (s) => {
      const t = Math.max(0, s - 0.5);
      const batch = Math.floor(t / 2.8);
      const into = t - batch * 2.8;
      const files = Math.min(3, batch);
      const open = batch < 3;
      return J(
        txt(92, 34, 'New pages', 16),
        bar(200, 48, 144, 84, 'butter'),
        txt(272, 34, 'In memory', 16),
        open &&
          range(3).map(
            (i) =>
              into > i * 0.5 &&
              into < 2.2 &&
              J(cell(...move(into, i * 0.5, i * 0.5 + 0.7, [70, 90], [228 + i * 44, 90]), `${batch * 3 + i + 1}`, { w: 34, h: 40, z: 16 })),
          ),
        txt(70, 176, 'Segments on disk', 16),
        range(3).map((i) => bar(18 + i * 112, 190, 100, 76, 'card', 0.5)),
        range(files).map((i) => file(68 + i * 112, 228, [i * 3 + 1, i * 3 + 2, i * 3 + 3], [], 'lav', 92)),
        open &&
          into >= 2.2 &&
          file(
            mix(272, 68 + batch * 112, clamp((into - 2.2) / 0.55)),
            mix(90, 228, clamp((into - 2.2) / 0.55)),
            [1, 2, 3].map((n) => batch * 3 + n),
            [],
            'lav',
            92,
          ),
        s > 9.2 && shape(`M18 290H${mix(18, 342, clamp((s - 9.2) / 1))}`, 'none', { line: '#d9578f', w: 3 }),
        fade(s, 9.4, 180, 318, 'A search looks in every segment', 17),
        fade(s, 10, 180, 344, 'New pages show up after about a second', 15.5, ALERT),
      );
    },
  ],
  [
    'Deleting and tidying',
    11.5,
    'Segments never change, so a deleted page is only marked, and skipped in results. Later, a background job merges small segments into one, without the marked pages.',
    (s) => {
      const gone = [2, 6].filter((_, i) => s > 0.8 + i * 1.1);
      const k = grow(s, 4.4, 6);
      const done = s > 6.2;
      return J(
        !done && J(wire([68, 104], [160, 196], s > 4.2), wire([180, 104], [180, 190], s > 4.2), wire([292, 104], [200, 196], s > 4.2)),
        [0, 1, 2].map(
          (i) => `<g opacity="${done ? Math.max(0, 1 - (s - 7.6)) : 1}">${file(68 + i * 112, 66, [i * 3 + 1, i * 3 + 2, i * 3 + 3], gone, 'lav', 92)}</g>`,
        ),
        bar(180 - 130 * k, 200, 260 * k, 84, 'mint'),
        [1, 3, 4, 5, 7, 8, 9].map((p, i) => s > 5.2 + i * 0.16 && cell(180 + (i - 3) * 35, 242, `${p}`, { w: 30, h: 38, z: 16 })),
        during(s, 0.8, 4, txt(180, 246, 'Pages 2 and 6 are deleted', 17)),
        fade(s, 6.6, 180, 314, 'One file, and 2 and 6 are gone', 17),
        fade(s, 8.6, 180, 100, 'The old files are deleted', 16),
        fade(s, 8, 180, 342, 'An update is a delete and a new page', 16, ALERT),
      );
    },
  ],
  [
    'Too big for one machine',
    11,
    'Split the pages over machines. Each indexes its own pages. For the best two, a search asks each machine for its best two, then merges.',
    (s) => {
      const xs = [64, 180, 296];
      const best = [
        ['8.1', '5.0'],
        ['9.4', '7.7'],
        ['6.2', '3.9'],
      ];
      return J(
        node(180, 40, 'Merge', { c: 'lav', w: 112, h: 46, z: 17 }),
        xs.map((x) => wire([180, 64], [x, 128])),
        xs.map((x, i) => srv(x, 130, s, 'ok', `Shard ${i + 1}`, 0.9)),
        s > 0.5 && s < 1.7 && xs.map((x) => dot(...move(s, 0.5, 1.6, [180, 64], [x, 128]), 8)),
        xs.map(
          (x, i) =>
            s > 2 + i * 0.3 &&
            J(
              ...best[i].map((b, j) => {
                const win = b === '9.4' || b === '8.1';
                return cell(x - 24 + j * 48, 258, b, { w: 42, h: 34, z: 16, c: win && s > 5.4 ? 'mint' : 'butter', o: show(s, 2 + i * 0.3) });
              }),
            ),
        ),
        s > 3.8 && s < 5.2 && xs.map((x) => dot(...move(s, 3.8, 5, [x, 128], [180, 64]), 8, '#d9578f')),
        fade(s, 5.6, 180, 312, 'Top 2 of all: 9.4, 8.1', 19),
        fade(s, 7.4, 180, 342, 'The slowest machine sets the time', 16, ALERT),
      );
    },
    'shard',
  ],
  [
    'Two stores, one truth',
    14,
    `An app saves to the database, then to search. If the second save fails, they stay different. Better: save once, and let a worker copy each ${term('search-index-cdc', 'change')}, with retries.`,
    (s) => {
      const good = s > 6;
      const t = good ? s - 6 : s;
      const row = (x: number, name: string) => node(x, 176, name, { c: 'card', w: 112, h: 34, z: 14 });
      const inDb = good || t > 1.5;
      const found = good && t > 5.3;
      const blocked = good ? t > 2.6 && t < 3.9 : t > 1.8;
      return J(
        txt(180, 26, good ? 'One save, then a worker' : 'Two saves from the app', 17),
        wire([160, 78], [92, 126], !good || t > 0.3),
        !good && wire([200, 78], [268, 126], true),
        good && J(wire([84, 246], [84, 286]), wire([84, 286], [130, 286], t > 1.2), wire([230, 286], [276, 286]), wire([276, 286], [276, 246], found)),
        node(180, 58, 'App', { c: 'mint', w: 110, h: 42 }),
        store(84, 130, s, { label: '' }),
        store(276, 130, s, { label: '', color: 'lav', mood: blocked ? 'dead' : 'ok' }),
        txt(84, 222, 'Database', 15),
        txt(276, 222, 'Search index', 15),
        inDb && row(84, 'shoes ₹599'),
        row(276, found ? 'shoes ₹599' : 'shoes ₹499'),
        good && node(180, 286, 'Worker', { c: t > 1.8 && !found ? 'hot' : 'butter', w: 100, h: 42 }),
        t > 0.4 && t < 1.5 && dot(...move(t, 0.4, 1.4, [160, 78], [92, 126]), 8, '#4b2340'),
        !good && t > 0.8 && t < 1.9 && dot(...move(t, 0.8, 1.8, [200, 78], [268, 126]), 8, '#4b2340'),
        good && t > 1.3 && t < 1.9 && dot(...move(t, 1.3, 1.8, [84, 250], [128, 286]), 8, '#d9578f'),
        good && t > 2 && t < 2.8 && dot(...move(t, 2, 2.7, [232, 286], [276, 250]), 8, '#d9578f'),
        good && t > 4.4 && t < 5.3 && dot(...move(t, 4.4, 5.2, [232, 286], [276, 250]), 8, '#d9578f'),
        during(s, 2, 5.7, txt(180, 300, 'Search is down for a moment', 17, ALERT)),
        during(s, 3.2, 5.7, txt(180, 328, 'and keeps the old price', 17, ALERT)),
        during(s, 8.7, 10.1, txt(180, 340, 'Failed. Keep it, try again', 17, ALERT)),
        during(s, 11.3, 99, txt(180, 340, 'Same again, a moment later', 17)),
      );
    },
    'event-log',
  ],
  [
    'Recap',
    10.5,
    'In an interview, keep the database as the truth and feed the search index from its changes. Say that results may be a second or so behind.',
    recap([
      ['Inverted index', 'from word to pages'],
      ['Same cleaning', 'for pages and searches'],
      ['Two words', 'walk two sorted lists'],
      ['Ranking', 'rare word, often, short page'],
      ['New pages', 'small files, merged later'],
      ['Scale', 'ask all shards, then merge'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'How search works',
    summary: 'Find a word in millions of pages',
    scenes: SCENES,
    more: [
      ['#tries', 'Tries'],
      ['#vectordb', 'Vector databases'],
    ],
  },
  words: {
    'search-index-inv': [
      'Inverted index',
      'The usual order is from page to words. This one is turned around, from word to pages. The list of pages for one word is called a postings list. Lucene, Elasticsearch and OpenSearch use it.',
    ],
    'search-index-an': [
      'Analysis',
      'Splitting text into words and cleaning them. Cutting endings is called stemming. It can go wrong: “university” and “universe” may become the same word. Every language needs its own rules. Many systems now keep small words such as “in”, so that phrases still work.',
    ],
    'search-index-cdc': [
      'Change data capture',
      'Reading every change from the database’s own log, in order, for example with Debezium. The other common way is an outbox: a table of events saved in the same transaction as the data.',
      'event-log',
    ],
    'search-index-idf': [
      'IDF',
      'Inverse document frequency. Here it is simplified: the base 10 logarithm of all pages divided by the pages that have the word. Lucene uses a natural logarithm with small corrections: 0.11, 2.3 and 6.9 for these three words. The order is the same.',
    ],
    'search-index-bm25': [
      'BM25',
      'A well-known formula for scoring a match by its words. It is the default in Elasticsearch. For each search word: IDF × n × (k + 1) ÷ (n + k × (1 - b + b × page length ÷ average length)), then add them up. Usually k = 1.2 and b = 0.75. The chart leaves out IDF and sets the top to 1. In plain TF-IDF, repeats have no upper limit.',
    ],
    'search-index-seg': ['Segment', 'The name used in Lucene. Because it never changes, it can be cached and read by many searches with no locks.'],
  },
  questions: [
    [
      'Why not use LIKE ‘%rain%’ in SQL?',
      [
        'A pattern that starts with % cannot use a normal index, so every row is read.',
        'It also finds “train” and “brain”, and gives no order by quality.',
        'For small data, the full-text search built into PostgreSQL or MySQL is often enough.',
        'Use a separate search system when you need better ranking, spelling help, or more load than the database can take.',
      ],
    ],
    [
      'How do you keep the search index in step with the database?',
      [
        'Do not write to both from the app. If one write fails, they stay different.',
        'Save to the database, then pass the change on through its log or an outbox table.',
        'A worker updates the index. Repeats must be harmless, so use the row’s id and version.',
        'Be able to rebuild the whole index, and switch to it when it is ready.',
      ],
    ],
    [
      'Words match, but the results are poor. What else can you use for ranking?',
      [
        'Give a match in the title more points than one in the text.',
        'Add signals such as links from other pages, freshness, place and what people click.',
        'Work in two rounds: find about 1,000 by words, then score only those with a slower, smarter model.',
        'Add search by meaning for pages that use different words, and mix the two lists.',
        'Measure with real searches that people have rated, not by feeling.',
      ],
    ],
    [
      'Someone opens page 1,000 of the results, ten on each. Why is that slow?',
      [
        'No shard knows which of its results will make that page. So each must send its best 10,000, and the merge sorts them all to show ten.',
        'With 5 shards, that is 50,000 entries for 10 results. Elasticsearch stops at 10,000 by default.',
        'Instead, remember the score and id of the last result shown, and ask for the next ten after it.',
        'Or do not offer it. People change their words long before page 1,000.',
      ],
    ],
    [
      'Should you split the index by page or by word?',
      [
        'By page is the usual choice. Each machine can answer alone, and a new page goes to one place.',
        'Its cost: every search asks every shard.',
        'By word, a search asks only a few machines, but long lists travel over the network and common words make one machine too busy.',
      ],
    ],
  ],
};
