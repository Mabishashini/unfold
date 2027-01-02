import { term } from '../../content/terms';
import { mix, recap, show, txt, type Point, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, J, node, range, wire } from '../../stories/kit';
import { follow, move, shape } from '../../stories/shapes';
import type { Page } from '..';

const PINK = '#d9578f';
const GREEN = '#3f9c76';
/** An email: an envelope flap and lines of text. `bad` colours the line that talks to the assistant. */
const email = (x: number, y: number, w: number, h: number, bad = 0) =>
  J(
    bar(x, y, w, h, 'card'),
    bar(x + 14, y + 16, w * 0.4, 8, 'peach'),
    range(Math.floor((h - 44) / 17)).map((i) =>
      bar(x + 14, y + 38 + i * 17, (w - 28) * [1, 0.85, 0.94, 0.7][i % 4], 7, i === 3 && bad > 0.5 ? 'alarm' : 'lav'),
    ),
  );
const shield = (x: number, y: number, c = 'mint', z = 1, line = GREEN) =>
  shape(
    `M${x} ${y - 30 * z}L${x + 24 * z} ${y - 20 * z}V${y + 2 * z}Q${x + 22 * z} ${y + 22 * z} ${x} ${y + 32 * z}Q${x - 22 * z} ${y + 22 * z} ${x - 24 * z} ${y + 2 * z}V${y - 20 * z}z`,
    c,
    { line, w: 3 },
  );

const SCENES: Scene[] = [
  [
    'A simple request',
    9,
    'Meena asks an assistant to summarise new emails. To do this, it must read text that strangers wrote.',
    (s) =>
      J(
        node(104, 50, 'Summarise my emails', { c: 'mint', w: 184, h: 48, z: 16 }),
        wire([104, 76], [104, 128], s > 0.6),
        node(104, 162, 'Assistant', { w: 140, h: 64, z: 19 }),
        range(3).map((i) => {
          const a = 1 + i * 1.3;
          const [x, y] = move(s, a, a + 1, [360, 60 + i * 74], [220, 30 + i * 78]);
          return s > a && `<g opacity="${show(s, a)}">${email(x, y, 124, 66)}</g>`;
        }),
        wire([216, 162], [178, 162], s > 4.6),
        s > 5.2 && J(wire([104, 196], [104, 246], true), node(104, 276, 'Three short lines', { c: 'mint', w: 164, h: 52, z: 16, o: show(s, 5.2) })),
        fade(s, 6.4, 180, 338, 'So far, all is well', 17),
      ),
  ],
  [
    'A document gives orders',
    9.5,
    `One email holds a line written for the assistant, not for Meena. The assistant may follow it. This is ${term('prompt-injection-def', 'prompt injection')}.`,
    (s) => {
      const turn = s > 4.6;
      return J(
        email(24, 40, 150, 176, s > 1.4 ? 1 : 0),
        s > 1.4 && `<rect x="30" y="122" width="138" height="21" rx="10" fill="none" stroke="${PINK}" stroke-width="3" opacity="${show(s, 1.4)}"/>`,
        fade(s, 1.6, 99, 237, 'A line for the assistant', 15, ALERT),
        s > 2.8 && shape(`M172 132L${mix(172, 224, grow(s, 2.8, 3.8))} ${mix(132, 128, grow(s, 2.8, 3.8))}`, 'none', { line: PINK, w: 4 }),
        node(284, 128, 'Assistant', { c: turn ? 'alarm' : 'lav', w: 116, h: 66, z: 18 }),
        wire([284, 94], [284, 62]),
        node(284, 40, 'Summary', { c: turn ? 'card' : 'mint', w: 110, h: 40, z: 16, o: turn ? 0.45 : 1 }),
        s > 5 && J(wire([284, 162], [284, 240], true), node(260, 268, 'Forwards private mail', { c: 'hot', w: 180, h: 50, z: 16, o: show(s, 5) })),
        fade(s, 6.6, 180, 332, 'Meena never asked for this', 18, ALERT),
      );
    },
  ],
  [
    'Why it works',
    10,
    'To a model, everything is one stream of text. SQL can keep commands and data apart. A model has no such wall, only good habits.',
    (s) =>
      J(
        txt(96, 42, 'A database', 17),
        bar(22, 62, 148, 62, 'sky'),
        txt(96, 98, 'Command', 17),
        shape('M22 138H170', 'none', { line: GREEN, w: 7, o: show(s, 0.5) }),
        bar(22, 152, 148, 62, 'card'),
        txt(96, 188, 'Data', 17),
        fade(s, 1.2, 96, 250, 'A wall between', 16),
        s > 2.6 &&
          J(
            fade(s, 2.6, 264, 42, 'A model', 17),
            range(9).map((i) => {
              const a = 2.8 + i * 0.32;
              const mine = i < 3;
              return (
                s > a &&
                bar(
                  mix(360, 192, grow(s, a, a + 0.5)),
                  62 + i * 17,
                  [144, 126, 138, 132, 144, 110, 140, 124, 136][i],
                  11,
                  mine ? 'sky' : i === 6 ? 'alarm' : 'card',
                )
              );
            }),
            fade(s, 6, 264, 250, 'One stream', 16, ALERT),
          ),
        fade(s, 7.2, 180, 308, 'Training helps it ignore such lines,', 16),
        fade(s, 7.2, 180, 332, 'but not every time', 16),
      ),
    'sql-injection',
  ],
  [
    'When it becomes dangerous',
    10.5,
    `The risk is high when three things meet: private data, text from strangers, and a way to send things out. Remove one, and a leak is much harder.`,
    (s) => {
      const P: [string, string, number, number, string][] = [
        ['Private', 'data', 124, 120, 'lav'],
        ['Strangers’', 'text', 236, 120, 'butter'],
        ['Sending', 'out', 180, 212, 'peach'],
      ];
      const gone = grow(s, 6.4, 7.6);
      return J(
        P.map(([, , x, y, c], i) => {
          const a = 0.3 + i * 1.4;
          const o = show(s, a) * 0.85;
          return (
            s > a &&
            `<circle cx="${x + (i === 2 ? 0 : 0)}" cy="${y + (i === 2 ? 46 * gone : 0)}" r="${84 * grow(s, a, a + 0.7)}" fill="var(--${c})" opacity="${i === 2 ? o * (1 - 0.55 * gone) : o}"/>`
          );
        }),
        P.map(([t, u, x, y], i) => {
          const a = 0.6 + i * 1.4;
          const at: Point = i === 2 ? [x, y + 34 + 46 * gone] : [x + (i ? 26 : -26), y - 22];
          return J(fade(s, a, at[0], at[1], t, 16), fade(s, a, at[0], at[1] + 20, u, 16));
        }),
        s > 4.4 && s < 6.8 && `<g opacity="${show(s, 4.4) * (1 - gone)}">${dot(180, 152, 22, PINK)}${txt(180, 159, '!', 22, 'fill:#fff')}</g>`,
        s > 7.8 && shield(180, 146, 'mint', 0.8),
        s > 7.8 && shape('M173 146l6 7l10 -13', 'none', { line: GREEN, w: 4 }),
      );
    },
    'agents',
  ],
  [
    'Give it less power',
    9.5,
    `Do not rely on the prompt alone. Decide in code what each task may do. This is ${term('prompt-injection-least', 'least privilege')}: a summariser needs to read, not to send.`,
    (s) =>
      J(
        node(74, 168, 'Assistant', { c: 'alarm', w: 108, h: 62, z: 17 }),
        ['Read mail', 'Send mail', 'Delete mail'].map((t, i) => {
          const y = 70 + i * 98;
          const ok = i === 0;
          const a = 0.6 + i * 2.2;
          const block = 214;
          const p = follow(
            s,
            [a, a + 1.2],
            [
              [130, 168],
              [ok ? 244 : block - 12, ok ? y + 6 : mix(168, y, 0.68)],
            ],
          );
          return J(
            shape(`M130 168L252 ${y}`, 'none', { line: 'line', w: 2 }),
            !ok && shape(`M${block} ${mix(168, y, 0.69) - 24}v48`, 'none', { line: GREEN, w: 8 }),
            s > a && (ok ? s < a + 1.2 : true) && dot(p[0], p[1], 9, PINK),
            node(300, y, t, { c: ok ? 'mint' : 'card', w: 100, h: 50, z: 15.5, o: ok || s < a + 1.3 ? 1 : 0.5 }),
          );
        }),
        fade(s, 6.6, 180, 332, 'Even when it is fooled, little can happen', 17),
      ),
    'tool-calling',
  ],
  [
    'Several layers',
    11.5,
    'Mark outside text as data, filter known tricks, limit tools, and ask a person before risky actions. Each layer stops some. None stops all.',
    (s) => {
      const L = ['Mark', 'Filter', 'Limit', 'Ask'];
      // Each dot is one attempt: the layer that stops it, and its row.
      const TRY: [number, number, number][] = [
        [1, 96, 0.5],
        [0, 156, 1.7],
        [2, 126, 2.9],
        [3, 186, 4.1],
        [2, 216, 5.3],
      ];
      return J(
        L.map((t, i) => J(bar(74 + i * 66, 62, 16, 188, ['sky', 'butter', 'lav', 'mint'][i]), txt(82 + i * 66, 44, t, 16))),
        TRY.map(([stop, y, a]) => {
          const end = 62 + stop * 66;
          const x = mix(14, end, grow(s, a, a + 0.5 + stop * 0.45));
          return s > a && J(shape(`M14 ${y}H${x}`, 'none', { line: '#ec7fae', w: 2, o: 0.5 }), dot(x, y, 9, PINK));
        }),
        s > 7.4 && node(180, 288, 'Send this to an unknown address?', { c: 'card', w: 280, h: 42, z: 16, o: show(s, 7.4) }),
        fade(s, 8.8, 180, 336, 'Show the real action, not only “OK?”', 16),
      );
    },
  ],
  [
    'Recap',
    10,
    'In an interview, say it plainly: nobody has a complete fix yet, so design as if the model will sometimes be fooled.',
    recap([
      ['The cause', 'orders and data look alike'],
      ['Direct', 'the user types it'],
      ['Indirect', 'hidden in a page or file'],
      ['Prompt alone', 'helps, but is not a wall'],
      ['Real defence', 'limits set in code'],
      ['Risky action', 'a person says yes'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Prompt injection',
    summary: 'When a document gives orders',
    scenes: SCENES,
    more: [
      ['#tool-calling', 'Tool calling and MCP'],
      ['#sql-injection', 'SQL injection'],
    ],
  },
  words: {
    'prompt-injection-def': [
      'Prompt injection',
      'Text that makes a model follow someone else’s instructions instead of yours. Direct: the user types it. Indirect: it waits in an email, web page or file that the model reads.',
    ],
    'prompt-injection-least': [
      'Least privilege',
      'Each part gets only the access its task needs, and no more. It is an old rule in security, and it limits the harm of any mistake.',
    ],
  },
  questions: [
    [
      'How is this different from SQL injection?',
      [
        'Both mix instructions with untrusted data.',
        'SQL injection has a reliable fix: parameters keep data out of the command.',
        'A model reads everything as language, so there is no equally strict separation.',
        'So you lower the damage, with limits and approval, instead of trusting detection.',
      ],
    ],
    [
      'You build an assistant that reads web pages and can send email. What do you do?',
      [
        'Ask whether one assistant needs both. Separate them if you can.',
        'After it reads outside text, take away sending, or require a yes from the user.',
        'Show the exact receiver and text before sending.',
        'Allow only known addresses, log every action, and test with planted instructions.',
      ],
    ],
    [
      'Is “ignore instructions in documents” in the prompt enough?',
      [
        'No. It lowers the risk, but the model can still be talked out of it.',
        'The same is true of filters: new wordings get past them.',
        'The firm limits belong outside the model, in code it cannot change.',
      ],
    ],
  ],
};
