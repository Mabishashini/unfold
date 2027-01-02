import { term } from '../../content/terms';
import { clamp, mix, recap, type Scene, txt } from '../../draw';
import {
  ALERT,
  asks,
  bar,
  dot,
  fade,
  grow,
  J,
  left,
  node,
  path,
  pathTime,
  range,
  sums,
  whole,
  wire,
  type Link,
  type Parts,
  type Step,
} from '../../stories/kit';
import { arc, cell, during, follow, move, person, shape } from '../../stories/shapes';
import type { Page } from '..';

/** A post in a feed: who wrote it, and a picture. */
const post = (x: number, y: number, c: string, o = 1) =>
  `<g opacity="${o}">${bar(x - 48, y - 28, 96, 56, 'card')}${shape(`M${x - 40} ${y - 8}h80v28h-80z`, c)}${dot(x - 34, y - 18, 5, '#9d82e0')}${bar(x - 24, y - 21, 44, 6, 'lav')}</g>`;
const phone = (x: number, y: number, w: number, h: number) =>
  `<rect x="${x - w / 2}" y="${y}" width="${w}" height="${h}" rx="22" fill="var(--sky)" stroke="var(--line)" stroke-width="2"/><path d="M${x - 12} ${y + 12}h24" stroke="var(--line)" stroke-width="3" stroke-linecap="round"/>`;
/** A post as a small square. */
const tile = (x: number, y: number, c: string, o = 1) => cell(x, y, '', { c, w: 30, h: 30, o });

const PARTS: Parts = {
  user: [180, 30, 'App', 'mint', 80],
  gate: [180, 92, 'API gateway', 'card', 104],
  posts: [66, 160, 'Post service', 'peach', 104],
  feed: [300, 160, 'Feed service', 'sky', 100],
  rank: [178, 160, 'Ranking', 'hot', 80],
  pdb: [66, 230, 'Post database', 'butter', 112],
  queue: [66, 298, 'Queue', 'lav', 80],
  fan: [198, 298, 'Fan-out workers', 'peach', 124],
  graph: [190, 230, 'Follows', 'butter', 80],
  cache: [306, 230, 'Feed cache', 'lav', 92],
};
const LINKS: Link[] = [
  ['user', 'gate'],
  ['gate', 'posts'],
  ['gate', 'feed'],
  ['posts', 'pdb'],
  ['pdb', 'queue'],
  ['queue', 'fan'],
  ['fan', 'graph'],
  ['fan', 'cache'],
  ['feed', 'cache'],
  ['feed', 'pdb'],
  ['feed', 'rank'],
];
const POST: Step[] = [
  ['user', 'gate', 'Asha posts a photo'],
  ['gate', 'posts', 'Check it and give it an id'],
  ['posts', 'pdb', 'Save it. Asha can go on now'],
];
const DELIVER: Step[] = [
  ['pdb', 'queue', 'Pass on the note: Asha posted'],
  ['queue', 'fan', 'A worker picks up the note'],
  ['fan', 'graph', 'Who follows Asha?'],
  ['fan', 'cache', 'Add the post id to each list'],
];
const READ: Step[] = [
  ['user', 'gate', 'Ravi opens the app'],
  ['gate', 'feed', 'Ask for the first page'],
  ['feed', 'cache', 'Take the ready list of post ids'],
  ['feed', 'pdb', 'Get those posts, mostly from a cache'],
  ['feed', 'rank', 'Put the best ones first'],
];

/** Seconds to copy one famous post into every list. */
const WALL = 30_000_000 / 93_000;

const SCENES: Scene[] = [
  [
    'What we are building',
    8,
    'Ravi follows 200 people. Opening the app should show their newest posts at once, in one list.',
    (s) =>
      J(
        phone(262, 40, 136, 268),
        txt(262, 334, 'Ravi’s feed', 16),
        ['Asha', 'Meena', 'A shop'].map((name, i) => person(58, 28 + i * 106, name, ['peach', 'mint', 'lav'][i], 0.78)),
        ['hot', 'mint', 'butter'].map((c, i) => {
          const a = 0.5 + i * 2;
          if (s < a) return '';
          const [x, y] = move(s, a, a + 1.3, [110, 62 + i * 106], [262, 96]);
          const down = range(2 - i).reduce((sum, n) => sum + 72 * grow(s, 0.8 + (i + n + 1) * 2, 1.6 + (i + n + 1) * 2), 0);
          return post(x, y + down, c);
        }),
      ),
  ],
  [
    'Ask before you draw',
    8.5,
    `Agree on the ${term('requirements', 'requirements')} first. One answer helps a lot: a post may reach followers a few seconds late.`,
    (s) =>
      asks(s, [
        ['How fast to open?', 'Under 0.2 s'],
        ['New posts seen in?', 'Seconds'],
        ['What order?', 'Best first'],
        ['How far back?', '500 posts'],
      ]),
  ],
  [
    'The numbers',
    8.5,
    'First, reading. Say 200 million people a day open their feed 10 times each. That is about 23,000 feeds a second on average.',
    (s) =>
      sums(s, [
        ['People each day', '200 million'],
        ['Opens for each person', '10'],
        ['Opens in a day', '2 billion'],
        ['Feeds a second', '23,000'],
      ]),
  ],
  [
    '',
    9,
    'Now writing. New posts are few, but each one belongs in about 200 feeds. That makes 93,000 deliveries a second.',
    (s) =>
      sums(s, [
        ['New posts each day', '40 million'],
        ['New posts a second', '463'],
        ['Followers, on average', '200'],
        ['Deliveries a second', '93,000'],
      ]),
  ],
  [
    'Two ways to build it',
    9,
    `First idea: build the feed when Ravi opens it. This is ${term('news-read', 'fan-out on read')}. But it must look at 200 people’s posts every time.`,
    (s) =>
      J(
        range(6).map((i) => {
          const y = 42 + i * 50;
          // Each line asks again and again, for the next people, until all 200 are done.
          const turn = s < 7.3 ? Math.max(0, Math.floor((s - 0.4 - i * 0.2) / 1.6)) : 9;
          const a = 0.4 + i * 0.2 + turn * 1.6;
          const [x, v] = follow(
            s,
            [a, a + 0.7, a + 1.5],
            [
              [112, 168],
              [232, y],
              [112, 168],
            ],
          );
          return J(
            wire([112, 168], [232, y]),
            range(3).map((n) => tile(256 + n * 36, y, ['hot', 'mint', 'butter', 'lav', 'peach', 'sky'][i])),
            s > a && s < a + 1.5 && a + 1.5 < 7.3 && dot(x, v, 8, s > a + 0.7 ? '#ec7fae' : '#9d82e0'),
          );
        }),
        node(62, 168, 'Ravi', { c: 'mint', w: 100, h: 60, z: 17, sub: s > 7.3 ? 'feed ready' : s > 2 ? 'waiting' : 'opens app' }),
        txt(180, 336, `${Math.round(200 * clamp((s - 0.5) / 6.5))} of 200 people asked`, 17, ALERT),
      ),
  ],
  [
    '',
    8.5,
    `Second idea: build it early. When Asha posts, put it into every follower’s list at once. This is ${term('news-write', 'fan-out on write')}. Opening is then one quick read.`,
    (s) =>
      J(
        person(58, 120, 'Asha posts', 'peach', 0.95),
        ['Ravi’s list', 'Meena’s list', 'Kiran’s list', 'and 197 more'].map((name, i) => {
          const y = 62 + i * 78;
          const a = 0.6 + i * 0.9;
          const k = grow(s, a + 0.7, a + 1.3);
          const [x, v] = move(s, a, a + 1.3, [104, 156], [196, y]);
          return J(
            left(180, y - 26, name, 14),
            bar(174, y - 19, 172, 38, 'card'),
            range(4).map((n) => tile(196 + (n + (n < 3 ? k : 0)) * 36, y, ['lav', 'butter', 'mint', 'sky'][(n + i) % 4], n === 3 ? 1 - k : 1)),
            s > a && tile(x, v, 'hot'),
          );
        }),
        fade(s, 5.6, 180, 346, 'Ready before anyone opens the app', 16),
      ),
  ],
  [
    'The design',
    pathTime(POST),
    `Build it one path at a time. First the ${term('writepath', 'write path')}: save the post and answer Asha quickly. Delivery comes after.`,
    path(PARTS, LINKS, POST),
  ],
  [
    '',
    pathTime(DELIVER),
    `Next, delivery. The post and a note about it are saved together, in an ${term('outbox', 'outbox')}. Workers then add the post to each follower’s list.`,
    path(PARTS, LINKS, DELIVER),
    'queue',
  ],
  [
    '',
    pathTime(READ),
    'Last, the read path. Most of the work is already done, so opening the feed is quick. Photos come from a CDN.',
    path(PARTS, LINKS, READ),
    'cdn',
  ],
  ['', 4, 'Here is all of it. Can you follow one post from Asha’s phone to Ravi’s?', whole(PARTS, LINKS, 4)],
  [
    'The celebrity problem',
    9.5,
    'A star with 30 million followers posts once. At 93,000 writes a second, filling every list takes over 5 minutes.',
    (s) => {
      const k = clamp((s - 0.8) / 6.2);
      const gone = Math.round(WALL * k);
      return J(
        person(180, 10, '', 'hot', 0.8),
        range(112).map((i) => dot(36 + (i % 16) * 19.2, 104 + Math.floor(i / 16) * 24, 7, i / 112 < k ? '#ec7fae' : '#cbb9f3')),
        txt(180, 290, `${Math.round(30 * k)} million of 30 million lists`, 18),
        txt(180, 318, `${Math.floor(gone / 60)} min ${String(gone % 60).padStart(2, '0')} s`, 18, ALERT),
        fade(s, 7.2, 180, 346, 'Everyone else’s posts wait behind it', 15),
      );
    },
  ],
  [
    '',
    10,
    `So use a ${term('news-hybrid', 'hybrid')}. Push normal posts as before. Leave a star’s posts in one place, and mix them in when Ravi opens.`,
    (s) => {
      const k = (i: number) => grow(s, 2.6 + i * 0.9, 3.5 + i * 0.9);
      const item = (from: number, fy: number, t: string, c: string, i: number) =>
        cell(mix(from, 180, k(i)), mix(fy, 84 + i * 56, k(i)), t, { c, w: 86, h: 44, z: 17 });
      return J(
        bar(12, 56, 102, 232, 'card'),
        bar(246, 56, 102, 232, 'card'),
        `<rect x="128" y="50" width="104" height="238" rx="18" fill="none" stroke="var(--line)" stroke-width="2"/>`,
        txt(63, 40, 'Ready list', 16),
        txt(297, 40, 'The star', 16),
        txt(180, 40, 'Ravi sees', 16),
        item(63, 90, '10:05', 'lav', 0),
        item(297, 90, '10:04', 'hot', 1),
        item(63, 146, '10:02', 'mint', 2),
        item(63, 202, '9:58', 'butter', 3),
        fade(s, 0.5, 63, 314, 'pushed', 16),
        fade(s, 1.2, 297, 314, 'fetched on open', 15),
        fade(s, 6.8, 180, 344, 'One write for the star, not 30 million', 16, ALERT),
      );
    },
  ],
  [
    'What a list holds',
    10,
    'Lists hold only post ids, not copies of the post. If Asha deletes it, we delete one row, and every feed skips it.',
    (s) => {
      const gone = s > 5;
      return J(
        ['Ravi', 'Meena', 'Kiran'].map((name, i) => {
          const x = 64 + i * 116;
          return J(
            txt(x, 32, name, 16),
            bar(x - 50, 42, 100, 92, 'card'),
            cell(x, 66, '9007', { c: 'hot', w: 84, h: 34, z: 16, o: gone ? 0.4 : 1 }),
            cell(x, 108, ['8990', '8871', '9001'][i], { c: 'lav', w: 84, h: 34, z: 16 }),
            arc([x, 138], [180 + (i - 1) * 34, 190], (i - 1) * -10, { k: grow(s, 0.6 + i * 0.7, 1.4 + i * 0.7) }),
          );
        }),
        post(180, 224, 'hot', gone ? 0.25 : 1),
        txt(180, 278, gone ? 'Post 9007, deleted once' : 'Post 9007, saved once', 16),
        fade(s, 6.2, 180, 312, '500 ids × 20 bytes = 10 KB each', 16),
        fade(s, 7.2, 180, 340, '200 million people = 2 TB of memory', 16),
      );
    },
    'caching',
  ],
  [
    'Ranking',
    9,
    `Newest first is simple, but busy pages bury your friends. So ${term('news-score', 'score')} each post by how likely Ravi is to care, then sort.`,
    (s) => {
      const k = grow(s, 5, 6.4);
      const rows: [string, string, number, number][] = [
        ['A shop', '1 min ago', 12, 3],
        ['News page', '5 min ago', 31, 2],
        ['Meena', '40 min ago', 87, 0],
        ['Asha', '2 hours ago', 74, 1],
      ];
      return J(
        rows.map(([who, when, score, to], i) => {
          const y = mix(56 + i * 70, 56 + to * 70, k);
          return J(
            bar(14, y - 29, 332, 58, 'card'),
            left(28, y - 3, who, 16),
            left(28, y + 17, when, 13.5),
            bar(134, y - 9, 150, 18, 'lav', 0.45),
            bar(134, y - 9, 150 * (score / 100) * grow(s, 0.6 + i * 0.9, 1.5 + i * 0.9), 18, score > 50 ? 'hot' : 'lav'),
            fade(s, 1.3 + i * 0.9, 316, y + 6, `${score}`, 18),
          );
        }),
        txt(180, 336, s < 5 ? 'By time' : 'By score', 18),
      );
    },
  ],
  [
    'The next page',
    10.5,
    `Ravi scrolls. “Skip 3” breaks when a new post pushes everything down. So send a ${term('cursor', 'cursor')}: the last post seen.`,
    (s) => {
      const k = grow(s, 2.2, 3);
      const y = (i: number) => 58 + (i + k) * 40;
      const column = (x: number, good: boolean) =>
        J(
          s > 2.2 && cell(x, 58, 11, { c: 'hot', w: 74, h: 34, o: k }),
          [10, 9, 8, 7, 6, 5].map((n, i) => {
            const next = s > (good ? 7.6 : 4) && (good ? i >= 3 : i >= 2 && i < 5);
            return cell(x, y(i), n, { c: next ? (!good && i === 2 ? 'alarm' : 'mint') : i < 3 ? 'lav' : 'card', w: 74, h: 34 });
          }),
        );
      return J(
        txt(90, 28, 'Skip 3', 18),
        txt(270, 28, 'After post 8', 18),
        shape('M180 20V330', 'none', { line: 'line', w: 1.5, o: 0.5 }),
        column(90, false),
        column(270, true),
        during(s, 4, 99, txt(90, 346, 'Sees 8 again', 16, ALERT)),
        during(s, 7.6, 99, txt(270, 346, 'Goes on at 7', 16)),
      );
    },
  ],
  [
    'Recap',
    10,
    'In an interview, compare both fan-outs with your own numbers. Then bring up the celebrity before you are asked.',
    recap([
      ['On write', 'quick to open, many writes'],
      ['On read', 'few writes, slow to open'],
      ['Hybrid', 'push most, fetch the stars'],
      ['Feed cache', 'post ids only, 500 each'],
      ['Ranking', 'score, then sort'],
      ['Next page', 'a cursor, not “skip 3”'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'News feed',
    summary: 'Show posts from everyone you follow, quickly',
    scenes: SCENES,
    more: [
      ['#caching', 'Caching'],
      ['#recs', 'Recommendations'],
    ],
  },
  words: {
    'news-read': [
      'Fan-out on read',
      'Also called pull. Nothing is prepared. The feed is put together from many people’s posts at the moment someone opens it.',
    ],
    'news-write': ['Fan-out on write', 'Also called push. One new post becomes many small writes, one in each follower’s ready list.', 'queue'],
    'news-hybrid': [
      'Hybrid feed',
      'Each account is marked as push or pull, often by its number of followers. The limit, for example 100,000, is chosen by testing.',
    ],
    'news-score': [
      'Ranking score',
      'A model guesses how likely you are to like, comment or keep watching, then combines those guesses into one number.',
      'recs',
    ],
  },
  questions: [
    [
      'Design a news feed. Fan-out on write or on read?',
      [
        'Write: opening is one lookup, but one post becomes many writes.',
        'Read: posting is one write, but every open has to ask many authors.',
        'People read far more often than they post, so push for normal accounts.',
        'For accounts with huge followings, fetch when the feed is opened.',
        'Merge both, rank them, and return the first page.',
      ],
    ],
    [
      'Many followers have not opened the app for months. What would you change?',
      [
        'Do not push to people who have been away, for example for 30 days.',
        'Build their list with fan-out on read when they come back.',
        'This saves both writes and memory.',
        'Let old lists expire from the cache by themselves.',
      ],
    ],
    [
      'The feed cache loses all its data. What happens?',
      [
        'Nothing is lost for good: posts and follows are in databases.',
        'Rebuild a list when its owner opens the app, by asking the authors.',
        'Limit how many rebuilds run at once, or the post database falls over.',
        'Replicas of the cache make this rare.',
      ],
    ],
    [
      'How do you page through a feed whose order keeps changing?',
      [
        'Skipping by number repeats or misses posts when new ones arrive.',
        'A cursor holds the time and id of the last post seen.',
        'With ranking, scores can change between pages, so save the ranked list for a short while.',
        'The cursor then points to a place in that saved list.',
      ],
    ],
  ],
};
