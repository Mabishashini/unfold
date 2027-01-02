import { term } from '../content/terms';
import { card, recap, show, tag, txt, type Scene, type Story } from '../draw';
import { ALERT, fade, grow, J, left, node, range, wire } from './kit';

/** A line chart that draws itself. `f` gives a height from 0 to 1. */
const chart = (k: number, f: (t: number) => number, y = 200, h = 120) => {
  const n = Math.floor(k * 60);
  return `<path d="M30 ${y}H330" stroke="var(--line)" stroke-width="2"/><path d="${range(n + 1)
    .map((i) => `${i ? 'L' : 'M'}${30 + i * 5} ${y - f(i / 60) * h}`)
    .join('')}" fill="none" stroke="#ec7fae" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
};
const spike = (t: number) => 0.2 + 0.05 * Math.sin(t * 40) + (t > 0.62 ? 0.6 * Math.min(1, (t - 0.62) * 9) : 0);
const SPANS: [string, number, number, string][] = [
  ['Gateway', 0, 1, 'lav'],
  ['Orders', 0.05, 0.93, 'sky'],
  ['Stock', 0.08, 0.1, 'mint'],
  ['Payments', 0.2, 0.76, 'hot'],
  ['Bank call', 0.24, 0.7, 'hot'],
];

const SCENES: Scene[] = [
  [
    'Something is slow',
    7,
    'A user says: checkout is slow. You have twenty services. Where do you even look?',
    (s) =>
      J(
        node(180, 44, 'Checkout is slow!', { c: 'peach', w: 200 }),
        range(20).map((i) => node(52 + (i % 5) * 64, 116 + Math.floor(i / 5) * 48, '?', { c: Math.floor(s * 4) % 20 === i ? 'hot' : 'card', w: 52, h: 36 })),
      ),
    'microservices',
  ],
  [
    'Three kinds of clues',
    8.5,
    `First clue: numbers over time, called ${term('metrics', 'metrics')}. They are cheap to keep. They tell you that something is wrong, and since when.`,
    (s) =>
      J(
        left(30, 50, 'Checkout time, p99', 17),
        chart(grow(s, 0.4, 3.6), spike),
        s > 3.8 && `<path d="M216 76V200" stroke="var(--hotink)" stroke-width="2" stroke-dasharray="4 5"/>`,
        fade(s, 3.8, 216, 228, '14:05', 16, ALERT),
        s > 5 && tag(s, 5, 180, 286, 'It started at 14:05', 17),
      ),
  ],
  [
    '',
    9,
    `Second clue: a ${term('trace', 'trace')}. It follows one request through every service. Each bar is a step, so the slow one is easy to see.`,
    (s) =>
      J(
        SPANS.map(([n, a, w, c], i) => {
          const y = 44 + i * 48,
            k = grow(s, 0.5 + i * 0.7, 1.3 + i * 0.7);
          return J(
            txt(50, y + 19, n, 13),
            `<rect x="${96 + a * 240}" y="${y}" width="${w * 240 * k}" height="28" rx="${Math.min(9, w * 120 * k)}" fill="var(--${c})"/>`,
          );
        }),
        s > 5 && tag(s, 5, 180, 318, 'Waiting for the bank', 17),
      ),
  ],
  [
    '',
    9,
    `Third clue: ${term('logs', 'logs')}, the diary of each service. Write them with named fields, not free text, so you can search them.`,
    (s) =>
      J(
        card(24, 44, 312, ['something went wrong!!'], show(s, 0.4), 'peach'),
        fade(s, 1, 180, 104, 'Hard to use', 15, ALERT),
        card(24, 130, 312, ['level: error', 'service: payments', 'trace: 9f2c', 'msg: bank timeout after 5 s'], show(s, 2.4), 'mint'),
        fade(s, 3.4, 180, 254, 'Easy to search', 15),
      ),
  ],
  [
    '',
    8.5,
    `Use them together. A metric says when, a trace says where, a log says why. One ${term('traceid', 'trace id')} links them all.`,
    (s) =>
      J(
        [
          ['Metric', 'when: 14:05', 'butter'],
          ['Trace', 'where: the bank call', 'lav'],
          ['Log', 'why: timeout after 5 s', 'mint'],
        ].map(([a, b, c], i) =>
          J(
            i > 0 && s > 0.4 + i * 1.7 && wire([180, 12 + i * 92], [180, 24 + i * 92]),
            node(180, 60 + i * 92, a, { c, w: 240, h: 66, sub: b, z: 18, o: show(s, 0.4 + i * 1.7) }),
          ),
        ),
        fade(s, 5.6, 180, 322, 'Found in minutes', 17),
      ),
  ],
  [
    'What to watch',
    9,
    `Four numbers cover most problems. They are called the ${term('golden', 'golden signals')}.`,
    (s) =>
      J(
        [
          ['Latency', 'how slow', 'lav'],
          ['Traffic', 'how many', 'sky'],
          ['Errors', 'how many fail', 'peach'],
          ['Saturation', 'how full', 'butter'],
        ].map(([a, b, c], i) => node(98 + (i % 2) * 164, 100 + Math.floor(i / 2) * 116, a, { c, w: 150, h: 96, sub: b, z: 18, o: show(s, 0.4 + i * 1.3) })),
      ),
  ],
  [
    '',
    8.5,
    'Wake people for what users feel, not for every small thing. High CPU at night with happy users can wait.',
    (s) =>
      J(
        [
          ['Checkout is failing', 'Wake someone', 'peach'],
          ['Pages take 5 seconds', 'Wake someone', 'peach'],
          ['CPU is at 85%', 'Look tomorrow', 'mint'],
          ['One server restarted', 'Look tomorrow', 'mint'],
        ].map(([a, b, c], i) => {
          const y = 54 + i * 70;
          return `<g opacity="${show(s, 0.4 + i * 1.2)}">${node(108, y, a, { c, w: 180, h: 50, z: 14 })}${txt(276, y + 5, b, 15)}</g>`;
        }),
      ),
  ],
  [
    '',
    9,
    `How good is good enough? Pick a target, such as 99.9% of requests work. This is an ${term('slo', 'SLO')}. The 0.1% left over is your room for mistakes.`,
    (s) => {
      const used = grow(s, 1.4, 4.4) * 0.7;
      return J(
        txt(180, 56, '1 million requests a month', 17),
        node(180, 104, '1,000 may fail', { c: 'butter', w: 190 }),
        `<rect x="40" y="160" width="280" height="40" rx="16" fill="var(--card)"/><rect x="40" y="160" width="${280 * used}" height="40" rx="${Math.min(16, 140 * used)}" fill="var(--hot)"/>`,
        txt(180, 232, `${Math.round(used * 1000)} used so far`, 17),
        fade(s, 5.4, 180, 288, 'Almost gone? Fix before adding more', 16),
      );
    },
    'estimate',
  ],
  [
    '',
    8,
    `Keeping everything is expensive. Keep all errors, and only a ${term('sampling', 'sample')} of the normal requests.`,
    (s) =>
      J(
        range(60).map((i) => {
          const bad = i === 17 || i === 43,
            keep = bad || i % 10 === 4;
          return `<circle cx="${45 + (i % 10) * 30}" cy="${60 + Math.floor(i / 10) * 32}" r="9" fill="${bad ? '#ec7fae' : '#b59be8'}" opacity="${s > 2 && !keep ? Math.max(0.15, 1 - (s - 2)) : 1}"/>`;
        }),
        fade(s, 3.4, 180, 280, 'Every error, and 1 in 10 of the rest', 16),
      ),
  ],
  [
    'Recap',
    10,
    'In an interview, end your design with this: what you would measure, and what would wake you up at night.',
    recap([
      ['Start at', 'the metric: since when?'],
      ['Then', 'the trace: which step?'],
      ['Then', 'the log: why?'],
      ['Join them', 'one trace id everywhere'],
      ['Wake people', 'only if users feel it'],
      ['To save money', 'keep errors, sample rest'],
    ]),
  ],
];

export const story: Story = {
  title: 'Logs, metrics and traces',
  summary: 'See what is wrong, and where',
  scenes: SCENES,
  more: [
    ['#observe-interview', 'Interview questions'],
    ['#breaker', 'Watch circuit breaker'],
  ],
};
