import { term } from '../../content/terms';
import { card, mix, recap, show, txt, type Point, type Scene } from '../../draw';
import { ALERT, bar, fade, grow, J, node, range, store, trip, wire } from '../../stories/kit';
import { move, shape } from '../../stories/shapes';
import type { Page } from '..';

const PINK = '#d9578f';
const ASK = 'Where is parcel 4512?';
/** The four parts of the round trip. */
const USER: Point = [66, 70];
const APP: Point = [66, 214];
const MODEL: Point = [286, 92];
const DATA: Point = [286, 214];

const SCENES: Scene[] = [
  [
    'It can only write',
    9,
    'Asha asks where a parcel is. The answer sits in a database. But a model only turns text into text. It cannot open anything.',
    (s) =>
      J(
        node(180, 46, ASK, { c: 'mint', w: 230, h: 48, z: 17 }),
        wire([180, 72], [180, 122], s > 0.8),
        node(112, 158, 'Model', { w: 120, h: 66, z: 20 }),
        store(292, 122, s, { label: 'Parcels' }),
        s > 2 && shape(`M174 158H${mix(174, 210, grow(s, 2, 3))}`, 'none', { line: PINK, w: 4, more: 'stroke-dasharray="8 7"' }),
        s > 3 && shape('M214 142v32', 'none', { line: PINK, w: 6, o: show(s, 3) }),
        fade(s, 3.2, 214, 206, 'no way in', 15.5, ALERT),
        s > 4.6 && J(wire([112, 192], [112, 246], true), node(148, 276, '“It arrives tomorrow”', { c: 'peach', w: 212, h: 52, z: 17, o: show(s, 4.6) })),
        fade(s, 6, 148, 330, 'A guess', 17, ALERT),
      ),
    'llm',
  ],
  [
    'Describe a tool',
    8,
    `So we add a list of ${term('tool-calling-tool', 'tools')} to the prompt. Each has a name, a description of when to use it, and the inputs it needs.`,
    (s) =>
      J(
        node(180, 42, ASK, { c: 'mint', w: 230, h: 46, z: 17 }),
        s > 0.6 &&
          (() => {
            const y = mix(190, 84, grow(s, 0.6, 1.6));
            return card(40, y, 280, ['name:   get_parcel', 'use:    find a parcel by', '        its number', 'input:  number (text)'], show(s, 0.6), 'butter');
          })(),
        s > 3.6 && card(40, mix(270, 192, grow(s, 3.6, 4.6)), 280, ['name:   get_opening_hours', 'input:  city (text)'], show(s, 3.6), 'card'),
        s > 4.8 && wire([180, 252], [180, 288], s > 5.4),
        s > 1.8 && node(180, 316, 'Model', { w: 150, h: 48, z: 19, o: show(s, 4.8) }),
      ),
  ],
  [
    'The model asks',
    8,
    `The model picks a tool and writes a request in a fixed format, usually ${term('tool-calling-json', 'JSON')}. It has not run anything. This is still only text.`,
    (s) => {
      const full = ['{', '  "tool": "get_parcel",', '  "number": "4512"', '}'];
      let n = Math.floor(Math.max(0, s - 1.2) * 15);
      const rows = full.map((t) => {
        const part = t.slice(0, Math.max(0, n));
        n -= t.length;
        return part;
      });
      return J(
        node(180, 54, 'Model', { w: 150, h: 58, z: 20 }),
        wire([180, 84], [180, 126], s > 0.8),
        s > 1 && `<g transform="translate(180 176) scale(1.25) translate(-180 -176)">${card(66, 134, 228, rows, show(s, 1))}</g>`,
        s > 5.4 && shape('M180 246V262', 'none', { line: 'line', w: 2, more: 'stroke-dasharray="5 6"' }),
        s > 5.4 && node(180, 288, 'Nothing has run yet', { c: 'butter', w: 220, h: 48, z: 18, o: show(s, 5.4) }),
      );
    },
  ],
  [
    'Your code runs it',
    13,
    'Your app reads the request, runs the real query and sends the result back. Then the model writes the answer. That is two trips to the model.',
    (s) =>
      J(
        wire([66, 124], [66, 186]),
        wire([114, 196], [226, 112]),
        wire([116, 222], [246, 222]),
        node(USER[0], USER[1] + 24, 'Asha', { c: 'mint', w: 96, h: 50, z: 17 }),
        node(APP[0], APP[1], 'Your app', { c: 'sky', w: 104, h: 56, z: 17 }),
        node(MODEL[0], MODEL[1], 'Model', { w: 112, h: 56, z: 18 }),
        store(DATA[0], DATA[1] - 30, s, { label: 'Parcels' }),
        trip(
          s,
          0.4,
          [
            [66, 120],
            [66, 186],
          ],
          '?',
          0,
          0.9,
        ),
        trip(
          s,
          1.5,
          [
            [112, 196],
            [230, 108],
          ],
          'ask',
          0,
          1.1,
        ),
        trip(
          s,
          3,
          [
            [230, 108],
            [112, 196],
          ],
          'call',
          1,
          1.1,
        ),
        trip(
          s,
          4.5,
          [
            [116, 222],
            [246, 222],
          ],
          '4512',
          1,
          1,
        ),
        trip(
          s,
          5.8,
          [
            [246, 222],
            [116, 222],
          ],
          'Salem',
          1,
          1,
        ),
        trip(
          s,
          7.2,
          [
            [112, 196],
            [230, 108],
          ],
          'Salem',
          1,
          1.1,
        ),
        trip(
          s,
          8.6,
          [
            [230, 108],
            [112, 196],
          ],
          'text',
          0,
          1.1,
        ),
        s > 10 && node(118, 40, 'It is in Salem', { c: 'hot', w: 160, h: 46, z: 17, o: show(s, 10) }),
        fade(
          s,
          0.4,
          180,
          332,
          s < 1.5 ? 'The question' : s < 4.5 ? 'First trip: which tool?' : s < 7.2 ? 'Your code does the work' : 'Second trip: write the answer',
          17,
        ),
      ),
    'api',
  ],
  [
    'Never trust the request',
    11.5,
    `The model can write a wrong number, or be tricked. So your code checks each request: are the inputs valid, and may this person see it?`,
    (s) =>
      J(
        txt(66, 40, 'Requests', 16),
        txt(300, 40, 'Parcels', 16),
        shape('M180 60V136M180 200V300', 'none', { line: 'line', w: 8 }),
        shape(`M180 136V${mix(200, 138, s < 2.6 ? grow(s, 1.2, 1.8) : 1 - grow(s, 2.8, 3.3))}`, 'none', { line: PINK, w: 8 }),
        fade(s, 0.3, 180, 328, 'The check: is this Asha’s parcel?', 17),
        (
          [
            ['4512', 0.4, true],
            ['9999', 3.6, false],
            ['abc', 6.2, false],
          ] as [string, number, boolean][]
        ).map(([t, a, ok], i) => {
          const wait: Point = [70, [168, 90, 246][i]];
          const gate: Point = [ok ? 140 : 132, 168];
          const p = s < a + 1 ? move(s, a, a + 1, wait, gate) : ok ? move(s, a + 1.3, a + 2.4, gate, [300, 168]) : move(s, a + 1.3, a + 2.2, gate, wait);
          return J(
            node(p[0], p[1], t, { c: ok && s > a + 1 ? 'mint' : !ok && s > a + 1.1 ? 'alarm' : 'card', w: 76, h: 42, z: 18 }),
            !ok && fade(s, a + 2.3, 70, wait[1] + 38, i === 1 ? 'not Asha’s' : 'not a number', 14.5, ALERT),
          );
        }),
      ),
    'prompt-injection',
  ],
  [
    'One plug for all',
    10,
    `Say three apps and four tools. Each pair needs its own connector: 12. ${term('tool-calling-mcp', 'MCP')} is one plug for all. Each app and each tool learns it once: 3 plus 4 is enough.`,
    (s) => {
      const A: Point[] = range(3).map((i) => [58, 86 + i * 84]);
      const T: Point[] = range(4).map((i) => [300, 64 + i * 70]);
      const old = 1 - grow(s, 4.2, 5);
      // Each side gets one pink plug. Every plug fits every other, so the lines stay.
      const plug = (x: number, y: number, a: number) => s > a && bar(x - 6, y - 17 * grow(s, a, a + 0.5), 12, 34 * grow(s, a, a + 0.5), 'hot');
      return J(
        A.flatMap((a, i) =>
          T.map((t, j) => {
            const b = 0.4 + (i * 4 + j) * 0.2;
            const c = grow(s, b, b + 0.5);
            const [x1, x2] = [a[0] + 42, t[0] - 46];
            // The squares sit at different places on the lines, so that none of them overlap.
            const q = [0.3, 0.5, 0.7][i];
            return J(
              c > 0 && shape(`M${x1} ${a[1]}L${mix(x1, x2, c)} ${mix(a[1], t[1], c)}`, 'none', { line: 'line', w: 2, o: 0.55 }),
              c === 1 && old > 0 && shape(`M${mix(x1, x2, q) - 6} ${mix(a[1], t[1], q) - 6}h12v12h-12z`, PINK, { o: old }),
            );
          }),
        ),
        A.map(([x, y], i) => node(x, y, `App ${i + 1}`, { c: 'sky', w: 84, h: 44, z: 16 })),
        T.map(([x, y], i) => node(x, y, ['Files', 'Calendar', 'Parcels', 'Email'][i], { c: 'butter', w: 92, h: 42, z: 15.5 })),
        A.map(([x, y], i) => plug(x + 48, y, 5 + i * 0.3)),
        T.map(([x, y], i) => plug(x - 52, y, 5.9 + i * 0.3)),
        fade(s, 5, 180, 34, 'Every side speaks MCP', 17, ALERT),
        s < 4.2 ? fade(s, 2.4, 180, 338, '3 × 4 = 12 connectors', 18) : fade(s, 7.2, 180, 338, '3 + 4 = 7', 20),
      );
    },
  ],
  [
    'Recap',
    9.5,
    'In an interview, say this sentence: the model only proposes the call, and our code decides whether to run it.',
    recap([
      ['Tool', 'name, purpose, inputs'],
      ['The model', 'writes a request, as text'],
      ['Your code', 'checks it and runs it'],
      ['Then', 'the result goes back in'],
      ['Permissions', 'checked in code, not by AI'],
      ['MCP', 'one shared way to plug in'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Tool calling and MCP',
    summary: 'How a model gets things done',
    scenes: SCENES,
    more: [
      ['#agents', 'AI agents'],
      ['#prompt-injection', 'Prompt injection'],
    ],
  },
  words: {
    'tool-calling-tool': [
      'Tool',
      'A function in your own code that the model may ask for. The description matters: the model chooses by reading it. Also called function calling.',
    ],
    'tool-calling-json': [
      'JSON',
      'A common text format for data, with names and values. Many model APIs can force the output to fit a given shape, but the values can still be wrong.',
    ],
    'tool-calling-mcp': [
      'MCP',
      'Model Context Protocol, an open standard first published by Anthropic in 2024. A server offers tools and data, and any app that speaks MCP can use them. It is a shared language, not a server in the middle, and it does not make a tool safe by itself.',
    ],
  },
  questions: [
    [
      'The model keeps choosing the wrong tool. What do you change?',
      [
        'Rewrite the descriptions: when to use each tool, and when not to.',
        'Offer fewer tools at once. Many similar tools confuse the choice.',
        'Use clear names and inputs, with allowed values where possible.',
        'Collect real requests with the right tool for each, and measure the change.',
      ],
    ],
    [
      'A tool fails or times out. What should your app do?',
      [
        'Send a short, clear error back to the model as the result, so it can try again or tell the user.',
        'Set a time limit and a limit on tries.',
        'Repeat only calls that are safe to repeat. For payments, use an idempotency key.',
        'Never let the model pretend that the call worked.',
      ],
    ],
    [
      'Where do you check permissions?',
      [
        'In your code, for every call, with the identity of the logged-in user.',
        'Never take the user id from what the model wrote.',
        'Give each tool only the access it needs: reading is not writing.',
        'Ask a person before actions that are hard to undo.',
      ],
    ],
  ],
};
