import { term } from '../content/terms';
import { recap, show, srv, txt, type Scene, type Story } from '../draw';
import { bar, dot, fade, grow, J, left, range } from './kit';

/** One line of a sum: what, and how much. */
const line = (s: number, i: number, a: string, b: string, last = false) => {
  const k = show(s, 0.5 + i * 1.2),
    y = 60 + i * 58;
  return `<g opacity="${k}"><rect x="24" y="${y - 24}" width="312" height="46" rx="16" fill="var(--${last ? 'hot' : 'card'})"/>${left(40, y + 5, a, 16)}<text x="320" y="${y + 6}" text-anchor="end" style="font-size:18px;font-weight:600">${b}</text></g>`;
};

const SCENES: Scene[] = [
  [
    'How fast is fast',
    7.5,
    `${term('latency', 'Latency')} is how long one request takes. ${term('tput', 'Throughput')} is how many finish each second.`,
    (s) =>
      J(
        left(30, 70, 'Latency', 18),
        bar(30, 86, 300, 34, 'card'),
        bar(30, 86, 300 * grow(s, 0.6, 2.6), 34, 'lav'),
        fade(s, 2.6, 180, 108, '100 ms', 16),
        left(30, 190, 'Throughput', 18),
        range(10).map((i) => {
          const k = grow(s, 3.2 + i * 0.12, 4 + i * 0.12);
          return bar(30 + i * 30, 206, 24, 34 * k, 'hot');
        }),
        fade(s, 5, 180, 280, '10 requests in the same second', 16),
      ),
  ],
  [
    '',
    9,
    'Some rough numbers are worth knowing. Memory is quick, disks are slower, and distance is slowest of all.',
    (s) =>
      J(
        [
          ['Memory', '0.0001 ms', 0.012],
          ['SSD read', '0.1 ms', 0.3],
          ['Same data centre', '0.5 ms', 0.42],
          ['India to the US and back', '200 ms', 1],
        ].map(([n, v, w], i) => {
          const y = 50 + i * 74,
            k = grow(s, 0.5 + i * 1.3, 1.5 + i * 1.3);
          return (
            k > 0 &&
            J(
              left(30, y, String(n), 16),
              `<text x="330" y="${y}" text-anchor="end" style="font-size:16px;font-weight:500" opacity="${k}">${v}</text>`,
              bar(30, y + 10, Math.max(4, 300 * Number(w) * k), 20, i === 3 ? 'hot' : 'lav'),
            )
          );
        }),
        fade(s, 6.4, 180, 332, 'Bars are not to scale', 13, 'fill:var(--dim)'),
      ),
    'memory-disk',
  ],
  [
    '',
    8.5,
    'Here is the true scale. If reading memory took 1 second, a trip to the US and back would take 23 days.',
    (s) =>
      J(
        line(s, 0, 'Memory', '1 second'),
        line(s, 1, 'SSD read', '17 minutes'),
        line(s, 2, 'Same data centre', '83 minutes'),
        line(s, 3, 'India to the US', '23 days', true),
      ),
  ],
  [
    '',
    8,
    `Averages hide the slow ones. ${term('p99', 'p99')} is the time that 99 of every 100 requests beat.`,
    (s) =>
      J(
        range(100).map((i) => {
          const on = show(s, 0.4 + i * 0.02),
            slow = i === 67 && s > 3.4;
          return dot(54 + (i % 10) * 28, 40 + Math.floor(i / 10) * 24, slow ? 9 : 6, slow ? '#ec7fae' : '#b59be8', on);
        }),
        s > 3.4 && fade(s, 3.4, 180, 304, 'Average 60 ms, but this one took 2 s', 16),
      ),
  ],
  [
    '',
    8,
    'It matters more than it seems. If a page needs 100 calls, most pages will hit at least one slow call.',
    (s) => {
      const k = grow(s, 0.6, 4);
      return J(
        txt(180, 70, `${Math.round(k * 100)} calls for one page`, 18),
        bar(30, 100, 300, 44, 'card'),
        bar(30, 100, 300 * (1 - 0.99 ** (k * 100)), 44, 'hot'),
        txt(180, 200, `${Math.round((1 - 0.99 ** (k * 100)) * 100)}%`, 52),
        txt(180, 236, 'of pages are slow', 18),
        fade(s, 5, 180, 290, 'Even though only 1% of calls are', 16),
      );
    },
  ],
  [
    'Quick maths',
    9,
    'How much traffic? A day is about 100,000 seconds. So 100 million requests a day is about 1,000 a second.',
    (s) =>
      J(
        line(s, 0, 'Users each day', '10 million'),
        line(s, 1, 'Requests each', '10'),
        line(s, 2, 'Requests a day', '100 million'),
        line(s, 3, 'Divide by 100,000', '1,000 a second', true),
      ),
  ],
  [
    '',
    7.5,
    `Traffic is never flat. Plan for the ${term('peak', 'peak')}, often around three times the average.`,
    (s) => {
      const f = (t: number) => 0.3 + 0.62 * Math.exp(-(((t - 0.62) / 0.13) ** 2)),
        k = grow(s, 0.4, 3.4);
      const d = range(Math.floor(k * 60) + 1)
        .map((i) => `${i ? 'L' : 'M'}${30 + i * 5} ${250 - f(i / 60) * 200}`)
        .join('');
      return J(
        `<path d="M30 250H330" stroke="var(--line)" stroke-width="2"/><path d="M30 178H330" stroke="var(--line)" stroke-width="2" stroke-dasharray="5 6"/><path d="${d}" fill="none" stroke="#ec7fae" stroke-width="5" stroke-linecap="round"/>`,
        left(34, 170, 'Average, 1,000', 14),
        fade(s, 3.4, 216, 48, 'Peak, 3,000', 16),
        txt(180, 282, 'Morning to night', 14),
      );
    },
  ],
  [
    '',
    9,
    'How much storage? 1 million photos a day at 2 MB each is 2 TB a day. Keep three copies, for years, and it adds up.',
    (s) =>
      J(
        line(s, 0, 'Photos a day', '1 million'),
        line(s, 1, 'Times 2 MB each', '2 TB a day'),
        line(s, 2, 'Times 365 days', '730 TB a year'),
        line(s, 3, 'Times 3 copies', '2.2 PB a year', true),
      ),
    'blob',
  ],
  [
    '',
    8,
    'How many servers? If one handles 500 requests a second, a peak of 3,000 needs 6. Add a few spare.',
    (s) =>
      J(
        range(8).map((i) => {
          const k = grow(s, 0.5 + i * 0.5, 1 + i * 0.5);
          return `<g opacity="${k}">${srv(60 + (i % 4) * 80, 40 + Math.floor(i / 4) * 116, s, 'ok', '', 0.95, i > 5 ? 'butter' : 'sky')}</g>`;
        }),
        fade(s, 3.4, 140, 300, '6 for the peak', 16),
        fade(s, 4.8, 264, 300, '2 spare', 16),
      ),
  ],
  [
    '',
    8.5,
    `Promises have numbers too. ${term('nines', 'Three nines')} allows 43 minutes of downtime a month. Four nines allows only 4.`,
    (s) =>
      J(
        [
          ['99%', '7 hours', 1],
          ['99.9%', '43 minutes', 0.36],
          ['99.99%', '4 minutes', 0.1],
        ].map(([n, v, w], i) => {
          const y = 64 + i * 88,
            k = grow(s, 0.6 + i * 1.4, 1.6 + i * 1.4);
          return J(
            left(30, y, String(n), 20),
            bar(30, y + 12, 300 * Number(w) * k, 30, ['peach', 'butter', 'mint'][i]),
            k > 0.9 && `<text x="330" y="${y}" text-anchor="end" style="font-size:16px">${v} a month</text>`,
          );
        }),
      ),
    'observe',
  ],
  [
    'Recap',
    10,
    'Round hard, say your guesses out loud, and use the answer to decide something. Nobody checks the decimals.',
    recap([
      ['A day', 'about 100,000 seconds'],
      ['1 million a day', 'about 10 a second'],
      ['Peak', 'plan for 3 times average'],
      ['Averages', 'hide the slow ones'],
      ['Far away', 'no code fixes distance'],
      ['Four nines', '4 minutes down a month'],
    ]),
  ],
];

export const story: Story = {
  title: 'Latency and estimates',
  summary: 'The numbers behind every design',
  scenes: SCENES,
  more: [
    ['#estimate-interview', 'Interview questions'],
    ['#scaling', 'Watch scaling up and out'],
  ],
};
