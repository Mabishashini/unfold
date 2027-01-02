import { term } from '../../content/terms';
import { mix, recap, show, tag, txt, type Point, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, J, left, node, range, trip, wire } from '../../stories/kit';
import { follow, shape } from '../../stories/shapes';
import type { Page } from '..';

const PINK = '#d9578f';
const GREEN = '#3f9c76';
const TASK = 'Madurai on Friday, under ₹800';
/** The three stations of the loop, on a circle. */
const C: Point = [180, 190];
const R = 104;
const STOPS: [string, string, number][] = [
  ['Think', 'butter', -90],
  ['Act', 'hot', 30],
  ['Observe', 'sky', 150],
];
const on = (deg: number, r = R): Point => [C[0] + r * Math.cos((deg * Math.PI) / 180), C[1] + r * Math.sin((deg * Math.PI) / 180)];
const ring = (r = R) => `<circle cx="${C[0]}" cy="${C[1]}" r="${r}" fill="none" stroke="var(--line)" stroke-width="2.5"/>`;
/** A train ticket with two round cuts. */
const ticket = (x: number, y: number, label: string, c = 'mint', o = 1) =>
  `<g opacity="${o}">${shape(`M${x - 62} ${y - 26}H${x + 62}V${y - 8}a8 8 0 0 0 0 16V${y + 26}H${x - 62}V${y + 8}a8 8 0 0 0 0 -16z`, c)}${shape(`M${x + 30} ${y - 20}V${y + 20}`, 'none', { line: 'card', w: 2, more: 'stroke-dasharray="4 5"' })}${txt(x - 14, y + 6, label, 15.5)}</g>`;

const SCENES: Scene[] = [
  [
    'More than one answer',
    9,
    'Asha wants a train to Madurai on Friday, under ₹800. One reply cannot do it. Someone must search, compare, check seats and then book.',
    (s) =>
      J(
        node(180, 46, TASK, { c: 'mint', w: 280, h: 50, z: 17 }),
        range(4).map((i) => {
          const a = 1 + i * 1.3;
          const y = 118 + i * 58;
          const x = 84 + i * 64;
          return J(
            i > 0 && s > a && shape(`M${x - 64} ${y - 36}V${y}H${mix(x - 64, x - 54, grow(s, a, a + 0.5))}`, 'none', { line: PINK, w: 2.5 }),
            node(x, y, ['Search', 'Compare', 'Check seats', 'Book'][i], { c: ['lav', 'lav', 'butter', 'hot'][i], w: 108, h: 42, z: 17, o: show(s, a) }),
          );
        }),
        fade(s, 6.4, 124, 334, 'Each step depends on the last', 16),
      ),
  ],
  [
    'The loop',
    12,
    `An agent is a model with tools, in a loop. It thinks, asks for an action, sees the result, and decides again.`,
    (s) => {
      const t = Math.min(9.85, Math.max(0, s - 0.6));
      // Half the time is spent resting at a station.
      const step = Math.floor(t / 1.8);
      const deg = -90 + 120 * (step + grow(t % 1.8, 0.9, 1.8));
      const p = on(deg);
      const now = step % 3;
      const still = t % 1.8 < 0.9;
      return J(
        ring(),
        range(3).map((i) => {
          const a = ((30 + i * 120 - 62) * Math.PI) / 180;
          const at: Point = [C[0] + R * Math.cos(a), C[1] + R * Math.sin(a)];
          const d = a + Math.PI / 2;
          const w = (k: number) => `${at[0] - 12 * Math.cos(d + k)} ${at[1] - 12 * Math.sin(d + k)}`;
          return shape(`M${at}L${w(0.5)}L${w(-0.5)}z`, 'line');
        }),
        !still && dot(p[0], p[1], 12, PINK),
        STOPS.map(([t2, c, deg2], i) => {
          const [x, y] = on(deg2);
          return J(
            node(x, y, t2, { c, w: 104, h: 54, z: 18 }),
            still && now === i && `<rect x="${x - 56}" y="${y - 31}" width="112" height="62" rx="19" fill="none" stroke="${PINK}" stroke-width="3"/>`,
          );
        }),
        txt(C[0], C[1] + 2, `Round ${Math.floor(step / 3) + 1}`, 20),
        fade(s, 1.8, 180, 332, 'The model chooses, your code acts', 17),
      );
    },
    'tool-calling',
  ],
  [
    'Watch it react',
    11.5,
    'The cheapest train is full. Nobody wrote a rule for that. The agent reads the result and tries the next one. This is what the loop is for.',
    (s) => {
      const TR: [string, string, string][] = [
        ['06:10', '₹450', 'full'],
        ['09:40', '₹620', '4 seats'],
        ['14:05', '₹980', 'too dear'],
      ];
      const look = s < 2.6 ? -1 : s < 6 ? 0 : 1;
      const y = mix(112, 184, grow(s, 5.6, 6.6));
      return J(
        txt(180, 40, s < 2 ? 'Act: search Friday trains' : s < 4.6 ? 'Act: check the cheapest' : s < 6.6 ? 'Think: try the next one' : 'Act: check 09:40', 18),
        TR.map(([a, b, c], i) => {
          const v = 112 + i * 72;
          const o = show(s, 0.8 + i * 0.4);
          const seen = (i === 0 && s > 4) || (i === 1 && s > 8) || (i === 2 && s > 1.8);
          return J(
            `<g opacity="${o}">${bar(20, v - 28, 320, 56, seen ? (i === 1 ? 'mint' : 'card') : 'card')}${left(38, v + 6, a, 18)}${left(122, v + 6, b, 18)}</g>`,
            seen && fade(s, [4, 8, 1.8][i], 276, v + 6, c, 17, i === 1 ? '' : ALERT),
          );
        }),
        look >= 0 && `<rect x="15" y="${y - 33}" width="330" height="66" rx="16" fill="none" stroke="${PINK}" stroke-width="3" opacity="${show(s, 2.6)}"/>`,
        s > 9 && tag(s, 9, 180, 322, 'Found one', 20),
      );
    },
  ],
  [
    'Its memory is the log',
    11,
    `The model forgets between calls. So the whole log is sent again each round, and it grows. At 1,000 tokens a step, ten steps read 55,000.`,
    (s) => {
      const n = Math.min(10, Math.floor(Math.max(0, s - 0.3) / 0.75) + 1);
      return J(
        range(10).map((i) =>
          range(i + 1)
            .map((j) => i < n && bar(33 + i * 30, 262 - j * 21 - 18, 25, 18, j === i ? 'hot' : 'lav', i === n - 1 ? show(s, 0.3 + i * 0.75) : 1))
            .join(''),
        ),
        shape('M26 266H336', 'none', { line: 'line', w: 2 }),
        txt(180, 290, 'step 1 to step 10', 15),
        txt(120, 74, `${((n * (n + 1)) / 2).toFixed(0)},000`, 30),
        txt(120, 98, 'tokens read so far', 15),
        fade(s, 8.4, 180, 330, 'Shorten old results to save money', 16),
      );
    },
  ],
  [
    'When does it stop?',
    10.5,
    `An agent can repeat the same search forever. So your code, not the model, holds the ${term('agents-stop', 'stop conditions')}: steps, time, money, no progress.`,
    (s) => {
      const turns = Math.min(4, Math.max(0, (s - 0.5) / 1.5));
      const deg = -90 + 360 * turns;
      const stop = s > 6.5;
      const p = [C[0] + 78 * Math.cos((deg * Math.PI) / 180), 150 + 78 * Math.sin((deg * Math.PI) / 180)];
      return J(
        `<circle cx="180" cy="150" r="78" fill="none" stroke="var(--line)" stroke-width="2.5"/>`,
        range(Math.floor(turns)).map(
          (i) => `<circle cx="180" cy="150" r="${78 + (i + 1) * 9}" fill="none" stroke="#ec7fae" stroke-width="2.5" opacity="${0.75 - i * 0.14}"/>`,
        ),
        dot(p[0], p[1], 12, stop ? GREEN : PINK),
        txt(180, 144, 'same search', 17),
        txt(180, 168, `${Math.min(4, Math.floor(turns) + (stop ? 0 : 1))} times`, 17),
        stop && tag(s, 6.5, 180, 292, 'Stop: no progress', 20),
        fade(s, 7.8, 180, 336, 'Then tell Asha, or ask a person', 16),
      );
    },
  ],
  [
    'Booked twice',
    11,
    'The agent books a seat, but the reply gets lost. It thinks the step failed, so it books again. Two tickets, paid twice.',
    (s) =>
      J(
        node(64, 70, 'Agent', { w: 96, h: 56, z: 18 }),
        node(290, 70, 'Railway', { c: 'butter', w: 104, h: 56, z: 18 }),
        wire([114, 70], [236, 70]),
        trip(
          s,
          0.4,
          [
            [114, 70],
            [236, 70],
          ],
          'book',
          1,
          1.1,
        ),
        s > 2 &&
          s < 3.2 &&
          trip(
            s,
            2,
            [
              [236, 70],
              [176, 70],
            ],
            'ok',
            0,
            0.9,
          ),
        s > 3 && s < 5.6 && shape('M164 58l24 24M188 58l-24 24', 'none', { line: PINK, w: 5, o: show(s, 3) }),
        fade(s, 3.4, 64, 124, 'No answer...', 15.5, ALERT),
        trip(
          s,
          5.6,
          [
            [114, 70],
            [236, 70],
          ],
          'book',
          1,
          1.1,
        ),
        s > 1.6 && ticket(226, 176, 'Seat 21', 'mint', show(s, 1.6)),
        s > 6.9 && ticket(226, 244, 'Seat 22', 'alarm', show(s, 6.9)),
        fade(s, 7.4, 92, 216, '₹1,240', 24, ALERT),
        fade(s, 7.4, 92, 240, 'paid', 15),
        fade(s, 8.4, 180, 316, 'A lost reply is not a failed booking', 17),
      ),
  ],
  [
    'Same id, one ticket',
    10.5,
    `Give each booking an ${term('agents-idem', 'idempotency key')} made by your code. The same key again returns the first ticket instead of making a new one.`,
    (s) =>
      J(
        node(64, 70, 'Agent', { w: 96, h: 56, z: 18 }),
        node(290, 70, 'Railway', { c: 'butter', w: 104, h: 56, z: 18 }),
        wire([114, 70], [236, 70]),
        trip(
          s,
          0.4,
          [
            [114, 70],
            [236, 70],
          ],
          'key 7',
          1,
          1.1,
        ),
        s > 2 &&
          s < 3 &&
          trip(
            s,
            2,
            [
              [236, 70],
              [176, 70],
            ],
            'ok',
            0,
            0.9,
          ),
        s > 2.8 && s < 4 && shape('M164 58l24 24M188 58l-24 24', 'none', { line: PINK, w: 5, o: show(s, 2.8) }),
        trip(
          s,
          4.2,
          [
            [114, 70],
            [236, 70],
          ],
          'key 7',
          1,
          1.1,
        ),
        trip(
          s,
          6.6,
          [
            [236, 70],
            [114, 70],
          ],
          'ok',
          0,
          1.1,
        ),
        s > 1.6 && J(bar(120, 136, 212, 92, 'card', show(s, 1.6)), fade(s, 1.6, 156, 188, 'key 7', 16), ticket(258, 182, 'Seat 21', 'mint', show(s, 1.6))),
        s > 5.3 && `<rect x="115" y="131" width="222" height="102" rx="16" fill="none" stroke="${PINK}" stroke-width="3" opacity="${show(s, 5.3)}"/>`,
        fade(s, 5.5, 226, 262, 'Seen before', 17, ALERT),
        fade(s, 7.8, 180, 318, 'Two requests, one ticket', 19),
      ),
    'idem',
  ],
  [
    'Ask before paying',
    10.5,
    'Looking is safe, so let it run. Paying, sending and deleting are hard to undo. There, pause, show the exact action and wait for a yes.',
    (s) => {
      const p = follow(
        s,
        [0.4, 2, 2.4, 4, 6.8, 8.2],
        [
          [36, 84],
          [320, 84],
          [36, 206],
          [140, 206],
          [140, 206],
          [320, 206],
        ],
      );
      const yes = s > 6.6;
      return J(
        txt(96, 50, 'Search trains', 17),
        shape('M36 84H320', 'none', { line: 'line', w: 3 }),
        txt(96, 172, 'Pay ₹620', 17),
        shape('M36 206H320', 'none', { line: 'line', w: 3 }),
        shape(`M166 206L${mix(166, 142, grow(s, 6.4, 7))} ${mix(164, 176, grow(s, 6.4, 7)) - (yes ? 24 * grow(s, 6.4, 7) : 0)}`, 'none', {
          line: yes ? GREEN : PINK,
          w: 8,
        }),
        s > 2 && shape('M312 80l7 8l13 -16', 'none', { line: GREEN, w: 4, o: show(s, 2) }),
        (s < 2.1 || s > 2.4) && s < 8.2 && dot(p[0], p[1], 12, PINK),
        s > 8.2 && shape('M312 202l7 8l13 -16', 'none', { line: GREEN, w: 4 }),
        s > 4.2 &&
          J(
            bar(60, 240, 240, 84, 'card', show(s, 4.2)),
            fade(s, 4.2, 180, 266, 'Pay ₹620 for 09:40, Friday?', 16),
            node(180, 297, 'Yes', { c: yes ? 'hot' : 'mint', w: 100, h: 36, z: 16, o: show(s, 4.2) }),
          ),
      );
    },
  ],
  [
    'Small errors add up',
    10,
    'Say each step works 95 times in 100, and steps are independent. Ten steps in a row all work only 60 times in 100. Keep tasks short.',
    (s) =>
      J(
        shape('M30 270H336', 'none', { line: 'line', w: 2 }),
        [1, 5, 10, 20].map((n, i) => {
          const a = 0.4 + i * 1.5;
          const p = 0.95 ** n;
          const k = grow(s, a, a + 1.1);
          const x = 70 + i * 76;
          return J(
            bar(x - 26, 270 - 210 * p * k, 52, 210 * p * k, i === 2 ? 'hot' : 'lav'),
            s > a && txt(x, 258 - 210 * p * k, `${Math.round(100 * p * k)}%`, 18),
            fade(s, a, x, 294, n === 1 ? '1 step' : `${n} steps`, 15.5),
          );
        }),
        fade(s, 7.4, 180, 334, 'Check results on the way to catch errors', 16),
      ),
    'evals',
  ],
  [
    'Do you need one?',
    11,
    `If you know the steps beforehand, write a fixed ${term('agents-workflow', 'workflow')}. It is cheaper and simpler to test. Use an agent when the path depends on findings.`,
    (s) => {
      const a = follow(
        s,
        [0.4, 1.4, 2.4, 3.4],
        [
          [40, 104],
          [126, 104],
          [226, 104],
          [320, 104],
        ],
      );
      const W: Point[] = [
        [40, 248],
        [110, 210],
        [176, 280],
        [120, 300],
        [206, 216],
        [272, 282],
        [320, 248],
      ];
      const stops = [4.2, 4.9, 5.6, 6.2, 7, 7.7, 8.4];
      const b = follow(s, stops, W);
      return J(
        txt(180, 44, 'Workflow: the path is known', 17),
        shape('M40 104H320', 'none', { line: 'line', w: 3 }),
        [40, 126, 226, 320].map((x) => shape(`M${x - 13} 91h26v26h-26z`, s > [0.4, 1.4, 2.4, 3.4][[40, 126, 226, 320].indexOf(x)] ? 'mint' : 'card')).join(''),
        dot(a[0], a[1], 9, PINK),
        s > 3.8 && fade(s, 3.8, 180, 172, 'Agent: the path is found', 17),
        s > 4.2 && shape(`M${W.filter((_, i) => s >= stops[i]).join('L')}L${b}`, 'none', { line: '#ec7fae', w: 3 }),
        s > 3.8 && [W[0], W[6]].map(([x, y]) => shape(`M${x - 13} ${y - 13}h26v26h-26z`, 'mint')).join(''),
        s > 3.8 && dot(b[0], b[1], 9, PINK),
      );
    },
  ],
  [
    'Recap',
    10,
    'In an interview, draw the loop, then talk about safety: limits, one booking per key, and a human yes before money moves.',
    recap([
      ['Agent', 'model + tools, in a loop'],
      ['Memory', 'a log, resent each time'],
      ['Stop', 'limits kept by your code'],
      ['Retries', 'same key, so no repeats'],
      ['Approval', 'before hard-to-undo steps'],
      ['Known steps?', 'a workflow is simpler'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'AI agents',
    summary: 'Models that use tools and take steps',
    scenes: SCENES,
    more: [
      ['#tool-calling', 'Tool calling and MCP'],
      ['#prompt-injection', 'Prompt injection'],
    ],
  },
  words: {
    'agents-stop': [
      'Stop conditions',
      'Hard limits in your code, such as 20 steps, two minutes or a fixed cost. When one is reached, save what is done and report it honestly.',
    ],
    'agents-idem': ['Idempotency key', 'A unique id for one intended action. However many times the request arrives, the action happens once.', 'idem'],
    'agents-workflow': [
      'Workflow',
      'Steps fixed in code, where a model may fill in some of them. For example: sort the message, look up the order, write a reply.',
    ],
  },
  questions: [
    [
      'Design an agent that handles refund requests.',
      [
        'Ask first: which refunds, up to what amount, and who approves the rest?',
        'Tools: find the order, read the policy, create a refund. Each checks permissions in code.',
        'Small amounts inside clear rules run alone. Others go to a person, with the reason.',
        'Use one idempotency key for each refund, and limits on steps and money.',
        'Log every step, and test on old cases before it goes live.',
      ],
    ],
    [
      'Your agent is slow and expensive. What do you look at?',
      [
        'Count the steps and the tokens in each. The log is sent again every time.',
        'Shorten tool results, and replace old ones with a summary.',
        'Reuse the unchanged start of the prompt with prompt caching.',
        'Turn steps that are always the same into plain code.',
      ],
    ],
    [
      'When are several agents better than one?',
      [
        'When parts are independent and can run at the same time, such as reading ten documents.',
        'When each needs its own tools or a clean, short context.',
        'The costs: more tokens, lost details between them, and harder debugging.',
        'Start with one, and split only when you can measure a gain.',
      ],
    ],
  ],
};
