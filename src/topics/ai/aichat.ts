import { term } from '../../content/terms';
import { clamp, mix, recap, show, txt, type Point, type Scene } from '../../draw';
import { ALERT, asks, bar, dot, fade, grow, J, node, path, pathTime, range, sums, whole, wire, type Link, type Parts, type Step } from '../../stories/kit';
import { move, shape } from '../../stories/shapes';
import type { Page } from '..';

const PINK = '#d9578f';
const PARTS: Parts = {
  app: [180, 30, 'App', 'mint'],
  gate: [180, 92, 'Gateway', 'card', 96],
  limits: [302, 92, 'Limits', 'peach', 80],
  chat: [180, 156, 'Chat service', 'sky', 112],
  history: [52, 156, 'History', 'butter', 88],
  safety: [302, 156, 'Safety', 'hot', 80],
  queue: [180, 222, 'Queue', 'peach', 80],
  job: [52, 222, 'Shortener', 'lav', 88],
  usage: [302, 264, 'Usage log', 'butter', 92],
  gpu: [180, 286, 'Model servers', 'lav', 124],
};
const LINKS: Link[] = [
  ['app', 'gate'],
  ['gate', 'limits'],
  ['gate', 'chat'],
  ['chat', 'history'],
  ['chat', 'safety'],
  ['chat', 'queue'],
  ['queue', 'gpu'],
  [
    'gpu',
    'chat',
    [
      [109, 286],
      [109, 200],
    ],
  ],
  ['chat', 'usage'],
  ['history', 'job'],
];
const ASK: Step[] = [
  ['app', 'gate', 'Asha sends a message'],
  ['gate', 'limits', 'Are there tokens left today?'],
  ['gate', 'chat', 'Yes, so pass it on'],
  ['chat', 'history', 'Load the recent messages'],
  ['chat', 'safety', 'Check the question'],
];
const ANSWER: Step[] = [
  ['chat', 'queue', 'Wait for a free place'],
  ['queue', 'gpu', 'Many chats run together'],
  ['gpu', 'chat', 'Tokens stream back at once'],
  ['chat', 'safety', 'Check the answer, then show it'],
  ['chat', 'history', 'Save the finished answer'],
  ['chat', 'usage', 'Count the tokens used'],
  ['history', 'job', 'Later: shorten old messages'],
];

/** A phone: its frame, with the screen starting 10 px inside. */
const phone = (x: number, y: number, w: number, h: number) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="22" fill="var(--card)" stroke="var(--line)" stroke-width="2.5"/>` +
  shape(`M${x + w / 2 - 14} ${y + 12}h28`, 'none', { line: 'line', w: 3 });
/** Lines of an answer that fill up word by word. `k` goes from 0 to 1. */
const textLines = (x: number, y: number, widths: number[], k: number, c = 'card') => {
  const all = widths.reduce((a, b) => a + b, 0);
  let leftOver = all * k;
  return widths
    .map((w, i) => {
      const now = Math.min(w, Math.max(0, leftOver));
      leftOver -= w;
      return now > 1 ? bar(x, y + i * 17, now, 8, c) : '';
    })
    .join('');
};

const SCENES: Scene[] = [
  [
    'What we are building',
    9.5,
    'A chat app in front of an AI model. Asha types a question, and the answer appears word by word, in a chat that can be reopened later.',
    (s) =>
      J(
        phone(90, 14, 180, 332),
        node(190, 72, 'Plan two days in Ooty', { c: 'mint', w: 142, h: 40, z: 13.5, o: show(s, 0.3) }),
        s > 1.4 && J(bar(102, 104, 146, 110, 'lav', show(s, 1.4)), textLines(114, 118, [120, 104, 122, 96, 70], clamp((s - 1.6) / 2.8))),
        s > 5 && node(198, 244, 'Make it cheaper', { c: 'mint', w: 126, h: 38, z: 14, o: show(s, 5) }),
        s > 5.8 && J(bar(102, 274, 146, 56, 'lav', show(s, 5.8)), textLines(114, 288, [118, 90], clamp((s - 6) / 1.5))),
      ),
  ],
  [
    'Ask before you draw',
    8,
    'Ask what the app must do. Here the model already exists. We build everything around it, and that is the part interviewers want to see.',
    (s) =>
      asks(s, [
        ['People each day?', '1 million'],
        ['Messages each?', 'About 10'],
        ['Keep old chats?', 'Yes'],
        ['What matters most?', 'Quick start'],
      ]),
  ],
  [
    'The numbers',
    8.5,
    'Ten million messages a day is only 116 a second. But each answer takes about 10 seconds, so thousands are being written at once.',
    (s) =>
      sums(s, [
        ['Messages a day', '10 million'],
        ['A second, on average', '116'],
        ['At busy times, 3 times that', '350'],
        ['10 seconds each, at once', '3,500'],
      ]),
  ],
  [
    '',
    8.5,
    `You pay by the ${term('aichat-token', 'token')}. With example prices of ₹100 per million read and ₹500 per million written, cost becomes a design problem.`,
    (s) =>
      sums(s, [
        ['2,000 tokens read', '₹0.20'],
        ['300 tokens written', '₹0.15'],
        ['One message', '₹0.35'],
        ['10 million messages a day', '₹35 lakh'],
      ]),
  ],
  [
    'Show it as it grows',
    11.5,
    `Waiting 10 seconds for a full answer feels broken. So send each token at once, by ${term('aichat-stream', 'streaming')}. The total time is the same.`,
    (s) => {
      const t = Math.min(10, Math.max(0, (s - 0.4) * 1.2));
      return J(
        txt(94, 30, 'All at the end', 17),
        txt(266, 30, 'Streaming', 17),
        phone(24, 46, 140, 224),
        phone(196, 46, 140, 224),
        t < 10
          ? range(3).map((i) => dot(78 + i * 16, 150, 5, '#8d76c4', 0.35 + 0.55 * Math.abs(Math.sin(s * 3 + i * 0.7))))
          : J(bar(36, 74, 116, 176, 'lav'), textLines(48, 90, [92, 80, 90, 70, 88, 92, 60, 84, 40], 1)),
        t > 0.5 && J(bar(208, 74, 116, 176, 'lav'), textLines(220, 90, [92, 80, 90, 70, 88, 92, 60, 84, 40], (t - 0.5) / 9.5)),
        txt(180, 302, `${t.toFixed(0)} seconds`, 22),
        t >= 10 && J(fade(s, 9, 94, 334, 'First word: 10 s', 16, ALERT), fade(s, 9, 266, 334, 'First word: 0.5 s', 16)),
      );
    },
    'realtime',
  ],
  [
    'The model remembers nothing',
    11.5,
    'Each call starts empty. So the app saves the chat and sends all of it again with every new message. Long chats cost more each time.',
    (s) => {
      const turn = Math.min(3, Math.floor(Math.max(0, s - 0.3) / 2.5));
      const t = s - 0.3 - turn * 2.5;
      return J(
        node(292, 168, 'Model', { w: 104, h: 74, z: 19 }),
        `<rect x="16" y="28" width="184" height="${48 + turn * 76}" rx="20" fill="none" stroke="var(--line)" stroke-width="2"/>`,
        wire([202, 52 + turn * 38], [238, [140, 150, 160, 168][turn]], t > 0.9),
        range(turn + 1).map((i) =>
          range(2)
            .map((j) => {
              const n = i * 2 + j;
              if (n > turn * 2) return '';
              const y = 52 + n * 38;
              const fresh = n === turn * 2;
              const [x] = fresh ? move(t, 0, 0.7, [60, y], [108, y]) : [108];
              return node(x, y, j ? `Answer ${i + 1}` : `Question ${i + 1}`, {
                c: fresh ? 'hot' : j ? 'lav' : 'mint',
                w: 168,
                h: 32,
                z: 15,
                o: fresh ? show(t, 0) : 1,
              });
            })
            .join(''),
        ),
        txt(292, 232, 'sent this time:', 15),
        txt(292, 262, `${[200, 700, 1200, 1700][turn].toLocaleString('en-US')} tokens`, 19),
        fade(s, 9, 180, 340, 'The first question is paid for four times', 16, ALERT),
      );
    },
  ],
  [
    'When the chat gets too long',
    10,
    `The ${term('aichat-window', 'context window')} has a limit. Keep the rules and the newest messages. Replace the old ones with a short summary, and leave room for the answer.`,
    (s) => {
      const k = grow(s, 3.6, 5.4);
      const old = mix(118, 34, k);
      let y = 42;
      const block = (h: number, t: string, c: string) => {
        const at = y;
        y += h + 5;
        return J(bar(60, at, 168, h, c), h > 22 && txt(144, at + h / 2 + 5, t, 15.5));
      };
      return J(
        block(34, 'Rules', 'sky'),
        block(old, k > 0.5 ? 'Summary' : 'Old messages', k > 0.5 ? 'butter' : 'lav'),
        block(110, 'New messages', 'mint'),
        s > 0.6 && block(mix(20, 56, k), 'Room to answer', k > 0.6 ? 'hot' : 'alarm'),
        `<rect x="52" y="34" width="184" height="272" rx="18" fill="none" stroke="${PINK}" stroke-width="3"/>`,
        txt(294, 52, 'The limit', 15.5),
        s < 3.6 && fade(s, 1, 294, 290, 'No room', 17, ALERT),
        s > 3.4 && s < 5.6 && fade(s, 3.4, 294, 120, 'Shorten', 17),
        fade(s, 6, 294, 264, 'Enough', 16),
        fade(s, 6, 294, 284, 'room', 16),
        fade(s, 7.4, 180, 338, 'The full chat stays in the database', 16),
      );
    },
  ],
  [
    'Fair limits',
    11,
    `One message can cost a hundred times more than another. So limit tokens, not messages. Each person has a budget that refills over time.`,
    (s) => {
      const level = (big: boolean) => {
        let v = 1;
        if (big) {
          v -= 0.55 * grow(s, 0.6, 1.2) + 0.4 * grow(s, 2.6, 3.2);
          v += 0.35 * grow(s, 6.4, 9);
        } else v -= range(5).reduce((a, i) => a + 0.05 * grow(s, 0.6 + i * 0.9, 0.9 + i * 0.9), 0);
        return v;
      };
      return J(
        range(2).map((c) => {
          const x = 96 + c * 168;
          const v = level(c === 1);
          const h = 150 * v;
          return J(
            txt(x, 36, c ? 'Ravi: whole books' : 'Asha: short questions', 15.5),
            bar(x - 46, 96, 92, 158, 'card'),
            bar(x - 42, 250 - h, 84, h, v < 0.1 ? 'alarm' : 'butter'),
            c
              ? [0.2, 2.2, 4.4].map((a, i) => s > a && s < a + 1 && bar(x - 30, mix(46, 74, grow(s, a, a + 0.5)), 60, 40, i < 2 ? 'lav' : 'alarm'))
              : range(5).map((i) => s > 0.2 + i * 0.9 && s < 0.8 + i * 0.9 && bar(x - 9, mix(50, 86, grow(s, 0.2 + i * 0.9, 0.7 + i * 0.9)), 18, 12, 'mint')),
            txt(x, 280, `${Math.round(v * 100)}% left`, 17),
          );
        }),
        s > 5 && s < 6.6 && fade(s, 5, 264, 314, 'Wait a little', 17, ALERT),
        fade(s, 6.6, 264, 314, 'Refilling', 17),
        fade(s, 7.6, 180, 344, 'Also set a daily limit for the whole app', 15.5),
      );
    },
    'rate',
  ],
  [
    'Share the costly machines',
    12,
    `Models run on expensive chips called GPUs. Each one writes for many chats at once, called ${term('aichat-batch', 'batching')}. When all places are full, new chats wait in a queue.`,
    (s) => {
      // Eight places. Each chat takes one, runs for a while and leaves it to the next in the queue.
      const slot = (i: number): Point => [190 + (i % 2) * 88, 84 + Math.floor(i / 2) * 50];
      const long = [9, 4.4, 9, 9, 5.6, 9, 6.8, 9];
      const next = [1, 4, 6];
      return J(
        bar(136, 48, 208, 220, 'lav'),
        txt(240, 36, 'One GPU, eight places', 16),
        txt(62, 36, 'Queue', 16),
        range(8).map((i) => {
          const [x, y] = slot(i);
          const a = 0.3 + i * 0.2;
          const mine = s < a + long[i] - 0.3 || !next.includes(i);
          const k = mine ? clamp((s - a) / long[i]) : clamp((s - a - long[i] - 0.5) / 7);
          const c = mine ? ['mint', 'butter', 'peach', 'sky'][i % 4] : 'hot';
          return J(bar(x - 38, y - 18, 76, 36, 'card'), k > 0 && bar(x - 30, y - 5, 60 * k, 10, c));
        }),
        next.map((i, n) => {
          const a = 0.3 + i * 0.2 + long[i] - 0.3;
          const from: Point = [62, 84 + n * 50];
          const p = move(s, a, a + 0.7, from, [slot(i)[0], slot(i)[1]]);
          return s < a + 0.7 && node(p[0], p[1], `Chat ${9 + n}`, { c: 'hot', w: 80, h: 36, z: 15, o: show(s, 1.9 + n * 0.3) });
        }),
        fade(s, 7.6, 180, 302, 'A finished place is reused at once', 17),
        fade(s, 8.8, 180, 332, 'Queue too long? Say so, do not hang', 16),
      );
    },
    'queue',
  ],
  [
    'Check both ends',
    12,
    `Check the question before the model, and the answer while it streams. ${term('aichat-safety', 'Safety checks')} hold back a few words, so a bad part can be stopped in time.`,
    (s) => {
      const k = clamp((s - 3) / 4.6);
      const n = Math.floor(k * 12);
      return J(
        node(56, 70, 'Question', { c: 'mint', w: 92, h: 46, z: 15.5 }),
        node(180, 70, 'Check', { c: 'hot', w: 84, h: 46, z: 16 }),
        node(302, 70, 'Model', { w: 92, h: 46, z: 17 }),
        wire([104, 70], [136, 70], s > 0.6),
        wire([224, 70], [254, 70], s > 1.8),
        s > 2.6 && shape('M302 96V150', 'none', { line: PINK, w: 2.5 }),
        // The answer moves from right to left, through the second check.
        bar(16, 156, 328, 64, 'card'),
        `<rect x="186" y="148" width="92" height="80" rx="16" fill="var(--hot)" opacity=".45"/>`,
        txt(232, 250, 'Second check', 15.5),
        range(n).map((i) => {
          const x = 296 - (n - 1 - i) * 26 - (k * 12 - n) * 26;
          const bad = i === 9;
          return x > 20 && (!bad || x > 196) && bar(x, 178, 20, 20, bad ? 'alarm' : 'lav');
        }),
        txt(94, 250, 'Shown to Asha', 15.5),
        s > 7.8 && shape('M186 148v80', 'none', { line: PINK, w: 7, o: show(s, 7.8) }),
        fade(s, 8.2, 180, 292, 'Stopped before anyone saw it', 18, ALERT),
        fade(s, 9.4, 180, 324, 'The price: a tiny delay', 16),
      );
    },
  ],
  [
    'The whole design',
    pathTime(ASK),
    'Put it together. First, everything that happens before the model starts. All of it should take well under a second.',
    path(PARTS, LINKS, ASK),
  ],
  [
    '',
    pathTime(ANSWER),
    'Then the answer. Tokens flow back while the model is still writing. Checking, saving and counting happen around it.',
    path(PARTS, LINKS, ANSWER),
  ],
  ['', 4, 'Here is all of it. If the model servers are full or down, which parts still work, and what would you tell Asha?', whole(PARTS, LINKS, 4)],
  [
    'Recap',
    10,
    'In an interview, spend your time on what is special here: slow answers, cost by the token, and a model with no memory.',
    recap([
      ['Load', '3,500 answers at once'],
      ['Waiting', 'stream from the first word'],
      ['History', 'ours to save and send'],
      ['Too long', 'summary plus newest part'],
      ['Limits', 'count tokens, not messages'],
      ['GPUs', 'batch some, queue the rest'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'AI chat app',
    summary: 'Streaming, history, cost and limits',
    scenes: SCENES,
    more: [
      ['#llm', 'How AI chat models work'],
      ['#aisearch', 'Ask your documents'],
    ],
  },
  words: {
    'aichat-token': ['Token', 'A piece of text, often a short word or part of one. Models read and write tokens, and prices and limits count them.', 'llm'],
    'aichat-stream': [
      'Streaming',
      'Sending the answer in small parts while it is being made. Server-sent events are a common way: one normal web request that stays open.',
      'realtime',
    ],
    'aichat-window': ['Context window', 'The most tokens a model can handle in one call, counting what it reads and what it writes.', 'llm'],
    'aichat-batch': [
      'Batching',
      'Working on many requests in one go. With continuous batching, a new chat can join as soon as another one finishes, instead of waiting for the whole group. Large models are often spread over several GPUs that work as one.',
    ],
    'aichat-safety': [
      'Safety checks',
      'Small, fast models or rules that look for harmful or private content. They make mistakes too, so log cases and let people report problems.',
    ],
  },
  questions: [
    [
      'The connection drops in the middle of an answer. What happens?',
      [
        'The server keeps the tokens made so far, under the id of the message.',
        'The app connects again and says how far it got, then receives the rest.',
        'Without this, asking again makes a second answer and a second cost.',
        'If Asha presses stop, tell the model server too, so it does not go on writing.',
      ],
    ],
    [
      'The bill is too high. Where do you cut?',
      [
        'Send less: shorten history, and do not repeat long instructions without need.',
        'Use prompt caching, so the unchanged start of a prompt costs less.',
        'Send easy questions to a smaller model, and measure that quality holds.',
        'Limit the length of answers, and set a budget for each person.',
      ],
    ],
    [
      'Which numbers would you watch?',
      [
        'Time to the first token, and tokens per second after that.',
        'Queue length and how full the GPUs are.',
        'Tokens and cost for each person and each feature.',
        'Errors, stopped answers, and thumbs up or down.',
      ],
    ],
    [
      'The model provider has an outage. What do users see?',
      [
        'Old chats still open, because history is in our own database.',
        'Try again a few times with growing pauses, then stop calling for a while with a circuit breaker.',
        'Switch to a second model or provider if you have tested your prompts on it.',
        'Otherwise say clearly that answers are paused, and keep the typed message.',
      ],
    ],
  ],
};
