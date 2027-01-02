import { term } from '../../content/terms';
import { clamp, recap, show, txt, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, J, left, node, range, wire } from '../../stories/kit';
import { axes, during, move, plot, shape } from '../../stories/shapes';
import type { Page } from '..';

/** A photo: a frame with a hill and a sun. */
const photo = (x: number, y: number, w: number, o = 1) =>
  `<g opacity="${o}">${bar(x - w / 2, y - w * 0.38, w, w * 0.76, 'sky')}${shape(`M${x - w * 0.42} ${y + w * 0.3}L${x - w * 0.1} ${y - w * 0.12}L${x + w * 0.12} ${y + w * 0.12}L${x + w * 0.24} ${y}L${x + w * 0.42} ${y + w * 0.3}Z`, 'mint')}${dot(x + w * 0.25, y - w * 0.2, w * 0.08, '#f5c95e')}</g>`;
const CALLS = [0.08, 0.3, 0.37, 0.72];
/** How many requests arrive, over a day. */
const load = (t: number) => 0.04 + 0.86 * Math.exp(-(((t - 0.48) / 0.13) ** 2));

const SCENES: Scene[] = [
  [
    'Paid to wait',
    9.5,
    'Meena’s site makes small copies of uploaded photos. A server waits for them all day, but works for only a few minutes.',
    (s) => {
      const k = clamp((s - 0.5) / 5.5);
      return J(
        txt(180, 44, 'One day', 18),
        left(30, 92, 'Server is on', 16),
        bar(30, 104, 300, 52, 'card'),
        bar(30, 104, 300 * k, 52, 'hot'),
        left(30, 206, 'Photos to do', 16),
        bar(30, 218, 300, 52, 'card'),
        CALLS.map((t) => k > t && bar(30 + 300 * t, 218, 7, 52, 'mint')),
        CALLS.map((t) => k > t && shape(`M${30 + 300 * t} 218h7v52h-7z`, '#5cc996')),
        k < 1 && shape(`M${30 + 300 * k} 98V276`, 'none', { line: '#8d76c4', w: 2.5 }),
        fade(s, 6.4, 180, 318, 'You pay for the whole pink bar', 17),
      );
    },
  ],
  [
    'Only when called',
    11.5,
    `So why keep it running? You upload a ${term('serverless-fn', 'function')}. An event, such as a new photo, runs it. There are still servers, but the cloud company looks after them.`,
    (s) => {
      const c = s % 5.4;
      const on = c > 1.6 && c < 4.2;
      const [x, y] = move(c, 0.4, 1.5, [60, 110], [126, 110]);
      return J(
        txt(60, 50, 'New photo', 15),
        c < 1.9 && photo(x, y, 70, 1 - clamp((c - 1.5) / 0.3)),
        shape('M130 64H230V166H130Z', on ? 'hot' : 'none', { line: '#8d76c4', w: 2.5, more: on ? '' : 'stroke-dasharray="7 7"' }),
        txt(180, 50, 'Function', 15),
        on ? J(txt(180, 108, 'Running', 16), bar(144, 124, 72, 14, 'card'), bar(144, 124, 72 * clamp((c - 1.8) / 2.2), 14, 'mint')) : txt(180, 120, 'off', 16),
        txt(300, 50, 'Small copy', 15),
        c > 4 && photo(move(c, 4, 4.8, [246, 110], [300, 110])[0], 110, 38, 1 - clamp((c - 5.1) / 0.3)),
        left(30, 216, 'You pay for', 16),
        bar(30, 230, 300, 42, 'card'),
        range(3).map((i) => bar(50 + i * 100, 230, 48 * clamp((s - 1.8 - i * 5.4) / 2.2), 42, 'hot')),
        fade(s, 4.4, 180, 316, 'Nothing running, nothing to pay for', 16),
      );
    },
  ],
  [
    'From zero to many, and back',
    10.5,
    `Usually, each call gets its own copy of the function. More calls, more copies. No calls for a while, no copies: it ${term('serverless-zero', 'scales to zero')}.`,
    (s) => {
      const k = clamp((s - 0.4) / 7.6);
      const n = Math.round(load(k) * 12.5 - 0.3);
      return J(
        axes(40, 166, 290, 110, 'one day', 'photos arriving'),
        plot(40, 166, 290, 110, load, k),
        k > 0 && k < 1 && dot(40 + 290 * k, 166 - 110 * load(k), 7, '#a83a74'),
        range(12).map((i) => {
          const x = 52 + (i % 6) * 51.2;
          const y = 232 + Math.floor(i / 6) * 46;
          return J(
            shape(`M${x - 20} ${y - 17}h40v34h-40z`, i < n ? 'hot' : 'none', { line: '#8d76c4', w: 1.5, o: i < n ? 1 : 0.45 }),
            i < n && dot(x + 9 * Math.cos(s * 4 + i), y + 9 * Math.sin(s * 4 + i), 4, '#a83a74'),
          );
        }),
        txt(180, 332, n > 0 ? `${n} ${n === 1 ? 'copy' : 'copies'} running` : 'No copies running', 17),
      );
    },
    'scaling',
  ],
  [
    'The first call is slow',
    10.5,
    `If no copy is ready, the cloud must fetch your code and start it. This ${term('serverless-cold', 'cold start')} can take a second or more.`,
    (s) => {
      const parts: [string, number, string][] = [
        ['Fetch', 74, 'lav'],
        ['Start', 84, 'butter'],
        ['Load', 72, 'peach'],
        ['Run', 70, 'mint'],
      ];
      let x = 30;
      return J(
        left(30, 62, 'First call', 18),
        parts.map(([t, w, c], i) => {
          const at = x;
          x += w;
          const k = grow(s, 0.5 + i * 1.1, 1.5 + i * 1.1);
          return J(bar(at, 78, (w - 4) * k, 58, c), k > 0.95 && txt(at + w / 2 - 2, 112, t, 15));
        }),
        during(s, 4, 99, J(shape('M30 148v10h226v-10', 'none', { line: '#a83a74', w: 2.5 }), txt(143, 180, 'Cold start', 17, ALERT))),
        during(s, 5.8, 99, left(30, 232, 'Next call, copy still warm', 18)),
        bar(30, 248, 66 * grow(s, 6.2, 7.2), 58, 'mint'),
        fade(s, 7.2, 62, 282, 'Run', 15),
        fade(s, 7.8, 220, 283, 'Straight to work', 17),
      );
    },
  ],
  [
    'What you give up',
    11.5,
    `A copy can vanish at any time, so save anything important elsewhere. Runs have a time limit: 30 minutes for ${term('serverless-lambda', 'AWS Lambda')} event functions in late 2026.`,
    (s) => {
      const k = clamp((s - 0.5) / 3.4);
      const cut = s > 3.9;
      const gone = 1 - show(s, 7.4);
      return J(
        left(28, 44, 'Converting a long video', 16),
        bar(28, 58, 304, 46, 'card'),
        bar(28, 58, Math.min(196, 196 * k), 46, cut ? 'alarm' : 'lav'),
        shape('M224 50V112', 'none', { line: '#a83a74', w: 3 }),
        txt(224, 132, '30 minutes', 15, ALERT),
        cut && txt(126, 87, 'Stopped', 16),
        `<g opacity="${gone}">${shape('M34 186H166V290H34Z', 'hot')}${txt(100, 212, 'Copy', 16)}</g>`,
        s > 5.2 && `<g opacity="${gone}">${node(100, 250, 'count = 7', { c: 'card', w: 104, h: 36, o: show(s, 5.2) })}</g>`,
        s > 7.4 && shape('M34 186H166V290H34Z', 'none', { line: '#8d76c4', w: 2, more: 'stroke-dasharray="6 7"', o: 1 - gone }),
        fade(s, 7.8, 100, 244, 'gone', 16, ALERT),
        node(268, 238, 'Database', { c: 'butter', w: 116, h: 84, z: 16, sub: s > 7 ? 'count = 7' : '' }),
        wire([168, 238], [208, 238], s > 6),
        s > 6 && s < 7 && dot(move(s, 6, 7, [150, 238], [208, 238])[0], 238, 7, '#a83a74'),
        fade(s, 8.4, 180, 328, 'Keep it outside the function', 17),
      );
    },
  ],
  [
    'When not to use it',
    10.5,
    'You pay for each run, so quiet or sudden work is cheap. Busy all day, a server that is always on can cost less.',
    (s) =>
      J(
        axes(46, 264, 290, 202, '', 'cost'),
        txt(191, 340, 'requests a month', 15),
        plot(46, 264, 290, 202, () => 0.42, clamp((s - 0.4) / 2), '#8d76c4'),
        plot(46, 264, 290, 202, (t) => t * 0.95, clamp((s - 2.6) / 2.6)),
        fade(s, 2, 92, 166, 'Server', 17),
        fade(s, 5, 272, 72, 'Serverless', 17),
        s > 5.6 && dot(46 + 290 * (0.42 / 0.95), 264 - 202 * 0.42, 9, '#a83a74', show(s, 5.6)),
        during(s, 6.2, 99, J(txt(108, 304, 'serverless wins', 15), shape('M50 278H168', 'none', { line: '#5cc996', w: 5 }))),
        during(s, 7.4, 99, J(shape('M182 278H332', 'none', { line: '#b59be8', w: 5 }), txt(257, 304, 'server wins', 15))),
      ),
    'estimate',
  ],
  [
    'Recap',
    10,
    'In an interview, name the shape of the work first: short, separate and uneven fits serverless. Long or steady does not.',
    recap([
      ['Runs', 'only when something happens'],
      ['Scales', 'to many, and to zero'],
      ['Cold start', 'the first call waits'],
      ['Memory', 'save it somewhere else'],
      ['Good for', 'short, uneven work'],
      ['Poor for', 'long or steady work'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Serverless',
    summary: 'Code that runs only when it is called',
    scenes: SCENES,
    more: [
      ['#docker', 'How Docker works'],
      ['#queue', 'Message queues'],
    ],
  },
  words: {
    'serverless-fn': [
      'Function',
      'Here, a small piece of code that the cloud starts for you when an event comes: a web request, a new file, a message or a timer.',
    ],
    'serverless-zero': ['Scale to zero', 'When nobody calls, nothing runs, and you do not pay for running time. Stored code and data can still cost a little.'],
    'serverless-cold': [
      'Cold start',
      'The extra wait when a new copy must be started. Large packages make it longer. Some clouds let you pay to keep copies ready.',
    ],
    'serverless-lambda': [
      'AWS Lambda',
      'Amazon’s service for running functions. Its limit was 15 minutes until November 2026, and one special type allows 90. Google Cloud and Azure have similar services with their own limits.',
    ],
  },
  questions: [
    [
      'What is a cold start, and how do you make it hurt less?',
      [
        'No ready copy exists, so the cloud fetches the code, starts it and loads libraries before your code runs.',
        'It happens after quiet times, and also when traffic jumps and new copies are needed.',
        'Use a small package, fewer libraries and a language that starts quickly.',
        'Pay to keep some copies ready if the wait really matters.',
        'For background work, it usually does not matter at all.',
      ],
    ],
    [
      'A thousand functions start at once and the database falls over. Why, and what helps?',
      [
        'Each copy opens its own connections, and databases allow a limited number.',
        'Put a connection pool (a shared set of open connections) between them.',
        'Limit how many copies may run at the same time.',
        'Or put the work in a queue and take it at a steady speed.',
      ],
    ],
    [
      'When would you choose containers instead?',
      [
        'Work that is steady all day, where paying per run costs more.',
        'Long jobs that pass the time limit.',
        'Connections that stay open, such as a chat server.',
        'When you need special hardware or full control of the system.',
      ],
    ],
  ],
};
