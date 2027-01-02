import { term } from '../content/terms';
import { recap, show, tag, txt, type Point, type Scene, type Story } from '../draw';
import { ALERT, bar, dot, fade, grow, J, left, node, range, wire } from './kit';

/** Words in a row, each as wide as its text. Returns the picture and the middle of each word. */
const words = (list: string[], y: number, color: (i: number) => string, o: (i: number) => number = () => 1, z = 16) => {
  const w = list.map((t) => t.length * z * 0.56 + 18);
  const gap = 5;
  let x = 180 - (w.reduce((a, b) => a + b, 0) + gap * (list.length - 1)) / 2;
  const mid: number[] = [];
  const g = list
    .map((t, i) => {
      const c = x + w[i] / 2;
      mid.push(c);
      x += w[i] + gap;
      return node(c, y, t, { c: color(i), w: w[i], h: 40, z, o: o(i) });
    })
    .join('');
  return { g, mid };
};
const chances = (s: number, a: number, y: number, rows: [string, number][], pick = -1) =>
  J(
    rows.map(([t, p], i) => {
      const k = grow(s, a + i * 0.3, a + 1 + i * 0.3);
      return (
        s > a + i * 0.3 &&
        J(
          left(24, y + 16 + i * 38, t, 16),
          bar(110, y + i * 38, 180 * p * k, 22, i === pick ? 'hot' : 'lav'),
          left(110 + 180 * p * k + 8, y + 16 + i * 38, `${Math.round(p * 100 * k)}%`, 15),
        )
      );
    }),
  );
const OUT = ['Tea', 'is', 'best', 'when', 'hot'];

const SCENES: Scene[] = [
  [
    'One simple trick',
    9,
    `“The cat sat on the …” You can guess the next word. A ${term('llmdef', 'large language model')} does only this: read some text, and work out what probably comes next.`,
    (s) =>
      J(
        words(['The', 'sky', 'is'], 60, () => 'card').g,
        s > 1 && wire([180, 84], [180, 116], true),
        chances(
          s,
          1.4,
          136,
          [
            ['blue', 0.72],
            ['clear', 0.14],
            ['dark', 0.08],
            ['cheese', 0.01],
          ],
          s > 4.4 ? 0 : -1,
        ),
        s > 4.6 && tag(s, 4.6, 180, 318, 'blue', 20),
      ),
  ],
  [
    '',
    9,
    'Then it adds that word to the text and does it all again. A whole answer is made one small piece at a time.',
    (s) => {
      const n = Math.min(OUT.length, 1 + Math.floor(s / 1.3));
      return J(
        words(OUT.slice(0, n), 90, (i) => (i === n - 1 ? 'hot' : 'card')).g,
        wire([180, 114], [180, 156], true),
        node(180, 184, 'Model', { w: 150, h: 56, z: 19, sub: n < 5 ? 'what is next?' : 'done' }),
        `<path d="M256 184H330V90H${n < 5 ? 300 : 320}" fill="none" stroke="var(--line)" stroke-width="2" stroke-dasharray="6 5"/>`,
        fade(s, 6.4, 180, 272, 'That is why answers appear as if typed', 15.5),
      );
    },
  ],
  [
    'Words become pieces',
    9,
    `It does not see letters or whole words. Text is cut into ${term('tokendef', 'tokens')}. Common words are one token, rare ones are several.`,
    (s) =>
      J(
        txt(180, 54, 'I love unbelievable tea', 18),
        s > 1 && wire([180, 70], [180, 102], true),
        words(
          ['I', 'love', 'un', 'believ', 'able', 'tea'],
          130,
          (i) => ['mint', 'lav', 'hot', 'hot', 'hot', 'butter'][i],
          (i) => show(s, 1.2 + i * 0.3),
          15,
        ).g,
        fade(s, 3.8, 180, 206, '4 words, 6 tokens', 20),
        fade(s, 5, 180, 250, 'Limits and prices count tokens', 16),
      ),
  ],
  [
    'Pieces become numbers',
    9.5,
    `A computer needs numbers. So each token becomes a long list of numbers, an ${term('embedding', 'embedding')}. Similar meanings get similar numbers, so they sit close.`,
    (s) =>
      J(
        bar(30, 30, 300, 240, 'card'),
        (
          [
            ['cat', 90, 90, 'mint'],
            ['dog', 130, 124, 'mint'],
            ['rabbit', 84, 148, 'mint'],
            ['bus', 264, 196, 'butter'],
            ['train', 228, 232, 'butter'],
            ['tea', 250, 76, 'peach'],
            ['coffee', 280, 110, 'peach'],
          ] as [string, number, number, string][]
        ).map(([t, x, y, c], i) => node(x, y, t, { c, w: t.length * 9 + 22, h: 32, z: 14, o: show(s, 0.4 + i * 0.5) })),
        fade(s, 4.6, 180, 302, 'Real lists have thousands of numbers,', 15),
        fade(s, 4.6, 180, 324, 'not just two', 15),
      ),
    'embeddings',
  ],
  [
    'Who is “it”?',
    10,
    `“It” means nothing alone. You must look back. With ${term('attention', 'attention')}, each token does that, and decides which earlier ones matter.`,
    (s) => {
      const a = words(
        ['The', 'cat', 'slept', 'on', 'the', 'bed'],
        90,
        (i) => (i === 1 && s > 3 ? 'hot' : 'card'),
        () => 1,
        15,
      );
      const b = words(
        ['because', 'it', 'was', 'tired'],
        240,
        (i) => (i === 1 ? 'lav' : 'card'),
        () => 1,
        15,
      );
      const from: Point = [b.mid[1], 220];
      return J(
        a.mid.map((x, i) => {
          const k = grow(s, 0.8 + i * 0.2, 1.8 + i * 0.2);
          const main = i === 1;
          return (
            s > 0.8 + i * 0.2 &&
            `<path d="M${from}L${from[0] + (x - from[0]) * k} ${220 - 110 * k}" stroke="#ec7fae" stroke-width="${main ? 2 + 6 * grow(s, 3, 4) : 2}" opacity="${main ? 1 : 1 - 0.75 * grow(s, 3, 4)}"/>`
          );
        }),
        a.g,
        b.g,
        fade(s, 4.6, 180, 312, '“it” means the cat', 19),
      );
    },
  ],
  [
    'Again and again',
    11.5,
    `Attention, then a small ${term('feedforward', 'step on each token')} alone: that is one layer. Dozens are stacked, and each understands a bit more. This is the ${term('transformer', 'transformer')}.`,
    (s) => {
      const xs = [52, 120, 188];
      const k = grow(s, 1.6, 2.6);
      const f = grow(s, 3.4, 4.2);
      const up = grow(s, 5.2, 8.4);
      return J(
        bar(16, 66, 210, 222, 'card'),
        txt(121, 92, 'One layer', 16),
        xs.map((x, i) => node(x, 318, ['The', 'sky', 'is'][i], { c: 'butter', w: 60, h: 36 })),
        xs.map((x) => wire([x, 300], [x, 262])),
        xs
          .map((x, i) =>
            range(i + 1).map((j) => s > 1.6 && `<path d="M${xs[j]} 248L${xs[j] + (x - xs[j]) * k} ${248 - 46 * k}" stroke="#ec7fae" stroke-width="2.5"/>`),
          )
          .flat(),
        xs.map((x) => dot(x, 250, 7, '#8d76c4')),
        xs.map((x) => dot(x, 200, 7, '#8d76c4', k)),
        bar(44, 264, 154, 20, 'card'),
        fade(s, 1.6, 121, 279, 'Attention: look back', 14),
        xs.map(
          (x) =>
            f > 0 &&
            J(
              wire([x, 192], [x, 192 - 30 * f]),
              node(x, 146, '', { c: 'mint', w: 46, h: 34, o: f }),
              `<path d="M${x - 10} 152l7 -12 6 8 7 -10" fill="none" stroke="#4b2340" stroke-width="2" opacity="${f}"/>`,
            ),
        ),
        fade(s, 3.4, 121, 118, 'Feed-forward: one by one', 14),
        s > 4.8 && `<path d="M226 76L254 262M226 278L254 284" stroke="var(--line)" stroke-width="1.6" stroke-dasharray="5 4" opacity="${show(s, 4.8)}"/>`,
        s > 4.8 &&
          range(7).map((i) =>
            node(299, 274 - i * 32, i === 0 ? 'Layer 1' : i === 1 ? 'Layer 2' : i === 6 ? 'Last' : '', {
              c: s > 5.2 + i * 0.45 ? 'lav' : 'card',
              w: 90,
              h: 26,
              z: 13.5,
              o: show(s, 4.8),
            }),
          ),
        up > 0 && dot(299, 300 - 246 * up, 7),
        s > 8.6 && tag(s, 8.6, 299, 40, 'blue', 18),
      );
    },
  ],
  [
    'How did it learn?',
    10,
    `By practice. Hide the next word and let it guess. Wrong? Change it a tiny bit. Repeat on a huge amount of text. This is ${term('training', 'training')}.`,
    (s) => {
      const t = s % 2.4,
        r = Math.min(3, Math.floor(s / 2.4)),
        right = [8, 31, 58, 74][r];
      return J(
        words(['Rain', 'falls', 'from', 'the', t > 1.5 ? 'sky' : '?'], 76, (i) => (i === 4 ? (t > 1.5 ? 'mint' : 'hot') : 'card')).g,
        txt(180, 142, `It gave “sky” a chance of ${right}%`, 16),
        bar(40, 160, 280, 24, 'card'),
        bar(40, 160, 2.8 * right, 24, 'mint'),
        fade(t, 1.6, 180, 222, 'Adjust a little', 16),
        fade(s, 6, 180, 280, `What it adjusts: billions of numbers`, 16),
      );
    },
    'training',
  ],
  [
    '',
    9,
    `After that, it can only continue text. People then show it good answers and rate its replies. That ${term('finetune', 'extra training')} makes it an assistant.`,
    (s) =>
      J(
        node(180, 46, 'What is DNS?', { c: 'mint', w: 170 }),
        s > 0.8 &&
          J(
            txt(90, 112, 'Before', 15),
            node(90, 156, 'What is TCP?', { c: 'peach', w: 150, h: 54, o: show(s, 0.8) }),
            fade(s, 1.8, 90, 212, 'More questions', 14.5, ALERT),
          ),
        s > 3 &&
          J(
            txt(268, 112, 'After', 15),
            node(268, 156, 'It turns names', { c: 'mint', w: 156, h: 54, sub: 'into addresses', o: show(s, 3) }),
            fade(s, 4, 268, 212, 'An answer', 14.5),
          ),
        fade(s, 5.4, 180, 280, 'Same model, better habits', 17),
      ),
  ],
  [
    'Same question, new answer',
    9,
    `It does not always take the top word. ${term('temperature', 'Temperature')} sets how often it picks a less likely one.`,
    (s) =>
      J(
        ['Low', 'High'].map((t, c) => {
          const x = 20 + c * 176,
            p = c ? [0.4, 0.33, 0.27] : [0.92, 0.06, 0.02];
          return J(
            txt(x + 72, 56, t, 18),
            ['blue', 'clear', 'endless'].map((w, i) =>
              J(
                left(x, 92 + i * 48, w, 14.5),
                bar(x, 98 + i * 48, 144, 14, 'card'),
                bar(x, 98 + i * 48, 144 * p[i] * grow(s, 0.5 + c * 1.5, 1.5 + c * 1.5), 14, c ? 'peach' : 'lav'),
              ),
            ),
            fade(s, 1.8 + c * 1.5, x + 72, 268, c ? 'Surprising' : 'Steady', 16),
          );
        }),
        fade(s, 4.8, 180, 316, 'Low for code, higher for ideas', 15.5),
      ),
  ],
  [
    'What it can see',
    9,
    `It sees only the text in front of it, its ${term('contextwin', 'context window')}. When a chat gets too long, the oldest part must go.`,
    (s) => {
      const shift = 46 * Math.max(0, Math.floor(s - 0.6));
      return J(
        `<clipPath id="ctx"><rect x="30" y="20" width="300" height="270"/></clipPath><g clip-path="url(#ctx)">`,
        range(9).map((i) => {
          const y = 104 + i * 46 - Math.min(shift, 230);
          const inside = y > 88 && y < 262;
          return node(
            180,
            y,
            ['My name is Asha', 'Hi Asha!', 'I like tea', 'Good choice', 'Any shops?', 'Try this one', 'Is it open?', 'Until nine', 'What is my name?'][i],
            { c: inside ? (i % 2 ? 'lav' : 'mint') : 'card', w: 200, h: 38, z: 15, o: inside ? 1 : 0.35 },
          );
        }),
        '</g>',
        `<rect x="56" y="82" width="248" height="186" rx="20" fill="none" stroke="#ec7fae" stroke-width="3"/>`,
        fade(s, 6, 180, 318, 'Her name is no longer in view', 16, ALERT),
      );
    },
  ],
  [
    'Sure, and wrong',
    10,
    `It gives likely text, not checked facts. So it can be wrong and sound certain. This is a ${term('hallucination', 'hallucination')}. Give it sources, and check.`,
    (s) =>
      J(
        node(180, 50, 'Who won our office quiz?', { c: 'mint', w: 250, h: 48, z: 16 }),
        s > 1 && node(92, 140, 'Ravi, in 2024!', { c: 'peach', w: 146, h: 54, o: show(s, 1) }),
        fade(s, 2, 92, 196, 'A guess', 15, ALERT),
        s > 3.4 && node(268, 140, 'Quiz notes', { c: 'butter', w: 130, h: 54, o: show(s, 3.4) }),
        s > 4.4 && J(wire([268, 168], [268, 214], true), node(268, 240, 'Meena', { c: 'mint', w: 130, h: 50, z: 17, o: show(s, 4.4) })),
        fade(s, 5.2, 268, 290, 'From the notes', 15),
        fade(s, 6.4, 180, 330, 'This second way is called RAG', 15.5),
      ),
    'hallucination',
  ],
  [
    'Recap',
    10,
    'Most of what looks strange about these models makes sense once you remember: it predicts the next piece.',
    recap([
      ['One trick', 'guess the next token'],
      ['Cost, limits', 'counted in tokens'],
      ['Forgets you', 'when you leave its window'],
      ['Same question', 'may get a new answer'],
      ['Sounds sure', 'that is not proof'],
      ['For facts', 'give sources, and check'],
    ]),
  ],
];

export const story: Story = {
  title: 'How AI chat models work',
  summary: 'From one guessed word to a whole answer',
  scenes: SCENES,
  more: [['#llm-interview', 'Interview questions']],
};
