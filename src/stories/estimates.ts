import { term } from '../content/terms';
import { clamp, mix, recap, show, srv, txt, type Point, type Scene, type Story } from '../draw';
import { ALERT, bar, dot, fade, grow, J, left, node, range, store, wire } from './kit';
import { cell, during, shape } from './shapes';

const FAST: [string, string, string, number][] = [
  ['Read from memory', '0.0001 ms', '1 second', 6],
  ['Read from an SSD', '0.1 ms', '17 minutes', 100],
  ['Same data centre and back', '0.5 ms', '83 minutes', 134],
  ['India to the US and back', '200 ms', '23 days', 304],
];
/** Traffic over a day: the average is 0.3, and the peak is three times that. t goes from 0 to 1. */
const day = (t: number) => 0.12 + 0.78 * Math.exp(-(((t - 0.62) / 0.13) ** 2));
/** A moving point between two places, `n` round trips after `k` goes from 0 to 1. */
const shuttle = (k: number, n: number, a: Point, b: Point): Point => {
  const t = (k * n) % 1;
  const q = t < 0.5 ? t * 2 : 2 - t * 2;
  return [mix(a[0], b[0], q), mix(a[1], b[1], q)];
};

const SCENES: Scene[] = [
  [
    'How fast is fast',
    11,
    `One request takes 100 ms. That is ${term('latency', 'latency')}. One worker finishes 10 a second. That is ${term('tput', 'throughput')}. Ten workers finish 100, but no request gets faster.`,
    (s) => {
      const one = clamp((s - 0.5) / 3.4),
        ten = clamp((s - 5.2) / 3.4);
      const many = s > 4.6;
      const count = many ? Math.floor(ten * 10 + 1e-6) * 10 : Math.floor(one * 10 + 1e-6);
      return J(
        txt(180, 32, many ? '10 workers' : '1 worker', 19),
        range(10).map((i) => {
          const on = i === 0 || many;
          const k = many ? ten : one;
          return (
            on &&
            J(
              range(10).map((j) => {
                const q = clamp(k * 10 - j);
                return J(bar(31 + j * 30, 78 + i * 19, 27, 15, 'card', 0.7), q > 0 && bar(31 + j * 30, 78 + i * 19, 27 * q, 15, q < 1 ? 'hot' : 'lav'));
              }),
            )
          );
        }),
        shape('M31 70v-6h27v6', 'none', { line: '#a83a74', w: 2 }),
        txt(58, 56, '100 ms', 15, ALERT),
        txt(180, 304, `${count} finished`, 24),
        txt(180, 332, 'in one second', 16),
      );
    },
  ],
  [
    '',
    11,
    'Four rough numbers are worth knowing. In pink: the same times, if one memory read took a whole second. Then one trip to the US takes 23 days.',
    (s) =>
      J(
        FAST.map(([n, v, human, w], i) => {
          const y = 42 + i * 78,
            a = 0.4 + i * 1.7,
            k = grow(s, a, a + 0.9);
          return (
            k > 0 &&
            J(
              left(28, y, n, 16),
              `<text x="332" y="${y}" text-anchor="end" style="font-size:17px;font-weight:600" opacity="${k}">${v}</text>`,
              bar(28, y + 11, w * k, 28, i === 3 ? 'hot' : 'lav'),
              i === 3 ? fade(s, a + 0.8, 180, y + 31, human, 17) : s > a + 0.8 && left(38 + w, y + 31, human, 17, ALERT),
            )
          );
        }),
        fade(s, 7, 180, 346, 'Bars are not to scale: the real gap is far bigger', 14, 'fill:var(--dim)'),
      ),
    'memory-disk',
  ],
  [
    '',
    12,
    'Now use them. A page makes 50 database calls, one after another. Next to the database, that is 25 ms. Across the world, it is 10 seconds.',
    (s) => {
      const near = clamp((s - 0.5) / 2),
        far = clamp((s - 3.2) / 5.6);
      const A: Point = [110, 92],
        B: Point = [170, 92],
        C: Point = [88, 226],
        D: Point = [272, 226];
      return J(
        txt(180, 32, 'Same data centre', 17),
        wire(A, B),
        node(68, 92, 'App', { c: 'mint', w: 80, h: 56 }),
        store(212, 62, s),
        near > 0 && near < 1 && dot(...shuttle(near, 10, A, B), 7, '#d9578f'),
        txt(304, 88, `${Math.round(near * 50)} calls`, 15),
        txt(304, 112, `${Math.round(near * 25)} ms`, 21),
        txt(180, 176, 'App in India, database in the US', 17),
        wire(C, D),
        node(46, 226, 'App', { c: 'mint', w: 80, h: 56 }),
        store(312, 196, s),
        far > 0 && far < 1 && dot(...shuttle(far, 5, C, D), 7, '#d9578f'),
        txt(180, 264, `${Math.round(far * 50)} calls`, 15),
        txt(180, 290, `${(far * 10).toFixed(1)} s`, 24, far > 0.3 ? ALERT : ''),
        fade(s, 9.2, 180, 332, 'Ask once for all 50: back to 0.2 s', 17),
      );
    },
  ],
  [
    'The slow ones',
    8,
    `An average hides the slow ones. So look at ${term('p99', 'p99')}: 99 of 100 requests are faster than this. One in a hundred is slower.`,
    (s) =>
      J(
        range(100).map((i) => {
          const on = show(s, 0.4 + i * 0.02),
            slow = i === 67 && s > 3.4;
          return dot(54 + (i % 10) * 28, 40 + Math.floor(i / 10) * 24, slow ? 9 : 6, slow ? '#ec7fae' : '#b59be8', on);
        }),
        fade(s, 3.4, 180, 304, 'This one took 2 seconds, the others 40 ms', 16),
        fade(s, 4.8, 180, 332, 'The average says 60 ms, and hides it', 16, ALERT),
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
    'How much traffic?',
    11.5,
    'Say 10 million people look at 10 photos a day: 100 million views. A day has about 100,000 seconds. So cross out five zeros: 1,000 a second.',
    (s) => {
      const gone = range(5).filter((i) => s > 4.2 + i * 0.6).length;
      const x = (i: number) => 32 + i * 35 + Math.floor(i / 3) * 5;
      const digits = ['1', ...Array<string>(8).fill('0')];
      const row = (y: number, from: number, o = 1) =>
        digits.slice(from).map((_, j) => {
          const i = j + from;
          const cut = i >= 9 - gone;
          return J(
            cell(x(i), y, j ? '0' : '1', { c: cut ? 'card' : y < 150 ? 'lav' : 'butter', w: 31, h: 44, z: 22, o: cut ? 0.5 : o }),
            cut && shape(`M${x(i) - 11} ${y + 15}l22 -30`, 'none', { line: '#d9578f', w: 3 }),
          );
        });
      return J(
        fade(s, 0.2, 180, 42, 'views in a day', 17),
        s > 0.5 && `<g opacity="${show(s, 0.5)}">${J(row(86, 0))}</g>`,
        fade(s, 2, 180, 164, 'divided by the seconds in a day', 17),
        s > 2.3 && `<g opacity="${show(s, 2.3)}">${J(row(206, 3))}</g>`,
        s > 7.4 && node(180, 290, '1,000 a second', { c: 'hot', w: 210, h: 54, z: 23, o: show(s, 7.4) }),
        fade(s, 8.4, 180, 342, 'Exactly: 86,400 seconds, so 1,157', 15, 'fill:var(--dim)'),
      );
    },
  ],
  [
    '',
    9,
    `That is the average, but evenings are busier. Build for the busiest hour, the ${term('peak', 'peak')}. Three times the average is a fair first guess.`,
    (s) => {
      const k = grow(s, 0.4, 4);
      const d = range(Math.floor(k * 60) + 1)
        .map((i) => `${i ? 'L' : 'M'}${30 + i * 5} ${270 - day(i / 60) * 230}`)
        .join('');
      return J(
        `<path d="M30 270H330" stroke="var(--line)" stroke-width="2"/><path d="M30 201H330" stroke="var(--line)" stroke-width="2" stroke-dasharray="5 6"/><path d="${d}" fill="none" stroke="#ec7fae" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
        left(34, 190, 'average, 1,000', 16),
        fade(s, 3, 216, 48, 'peak, 3,000 a second', 17, ALERT),
        ['6:00', '12:00', '18:00', '24:00'].map((t, i) => txt(48 + i * 88, 296, t, 15)),
        fade(s, 5, 180, 336, 'Servers for 1,000 would fail every evening', 16),
      );
    },
  ],
  [
    'How much storage?',
    12,
    'Say 1 million photos a day, 2 MB each: 2 TB a day. After a year, with three copies, that is 2.2 PB. Names and dates stay tiny.',
    (s) => {
      const k = clamp((s - 0.6) / 6.5);
      const h = 200 * k;
      return J(
        txt(180, 36, `day ${Math.round(k * 365)}`, 19),
        range(3).map((i) =>
          J(
            bar(24 + i * 78, 62, 66, 204, 'card', 0.6),
            bar(24 + i * 78, 266 - h, 66, h, 'lav'),
            k > 0.3 && txt(57 + i * 78, 246, `${Math.round(k * 730)} TB`, 16),
            txt(57 + i * 78, 290, `copy ${i + 1}`, 15),
          ),
        ),
        bar(276, 62, 66, 204, 'card', 0.6),
        bar(276, 263, 66, 3, 'hot'),
        txt(309, 290, 'details', 15),
        during(s, 7.4, 99, J(txt(309, 226, '1 TB', 17), txt(309, 246, 'for all 3', 14))),
        fade(s, 7.6, 180, 322, 'Photos: 2.2 PB in object storage', 16.5),
        fade(s, 8.8, 180, 346, 'Details: one database is enough', 16.5),
      );
    },
    'blob',
  ],
  [
    'How wide a pipe?',
    12,
    `Each view sends a 200 KB photo. 1,000 a second is 200 MB a second. Networks count in ${term('estimate-bits', 'bits')}, and a byte has 8: so 1.6 gigabits.`,
    (s) => {
      const on = s > 3.6;
      const g = mix(0, 1.6, grow(s, 3.6, 4.8)) + 3.2 * grow(s, 7, 8.4);
      const h = 9.6 * g;
      return J(
        txt(180, 40, '1,000 × 200 KB', 18),
        fade(s, 0.9, 180, 76, '200 MB a second', 22),
        fade(s, 2.2, 180, 112, '× 8 bits', 18, ALERT),
        bar(20, 152, 320, 96, 'card'),
        on && bar(20, 248 - h, 320, h, 'sky'),
        on && range(8).map((i) => dot(28 + ((s * 0.45 + i / 8) % 1) * 304, 248 - h / 2, Math.min(6, h / 2.6), '#7b9fe0')),
        left(30, 176, 'one 10 gigabit network card', 15),
        fade(s, 4.4, 180, 284, `${g.toFixed(1)} gigabits a second`, 21),
        during(s, 4.6, 6.8, txt(180, 312, 'on average', 16)),
        during(s, 7.2, 99, txt(180, 312, 'at the peak', 16)),
        fade(s, 8.8, 180, 344, 'Half full: so let a CDN send the photos', 16.5, ALERT),
      );
    },
    'cdn',
  ],
  [
    'How many servers?',
    11.5,
    `Say a server has 50 workers, and a request takes 100 ms. So it finishes 500 a second. A peak of 3,000 ${term('estimate-little', 'keeps 300 workers busy')}: 6 servers, plus 2 spare.`,
    (s) => {
      const n = range(6).filter((i) => s > 1.2 + i * 0.9).length;
      const rest = 3000 - range(6).reduce((sum, i) => sum + 500 * grow(s, 0.9 + i * 0.9, 1.6 + i * 0.9), 0);
      return J(
        bar(30, 46, 300, 32, 'card'),
        bar(30, 46, rest / 10, 32, 'hot'),
        txt(180, 34, `${Math.round(rest / 100) * 100 === 3000 ? '3,000' : (Math.round(rest / 100) * 100).toLocaleString('en-US')} a second still to place`, 16),
        range(8).map((i) => {
          const k = i < 6 ? (i < n ? 1 : 0.25) : grow(s, 7.2 + (i - 6) * 0.5, 7.7 + (i - 6) * 0.5);
          const a = 0.9 + i * 0.9;
          const x = 60 + (i % 4) * 80,
            y = 98 + Math.floor(i / 4) * 112;
          return J(
            i < 6 && s > a && s < a + 0.7 && dot(mix(30 + Math.max(6, rest / 10), x, clamp((s - a) / 0.7)), mix(66, y, clamp((s - a) / 0.7)), 8, '#d9578f'),
            k > 0 &&
              `<g opacity="${k}">${srv(x, y, s, 'ok', '', 0.95, i > 5 ? 'butter' : 'sky')}${txt(x, y + 52, i < 6 ? (i < n ? '500' : '') : 'spare', 15)}</g>`,
          );
        }),
        fade(s, 8.4, 180, 326, 'One may crash while another is updated', 16.5),
      );
    },
  ],
  [
    'How much downtime?',
    10,
    `A promise is a number too. ${term('nines', 'Three nines')} leaves 43 minutes of downtime a month. Four nines leaves 4, so the repair must be automatic.`,
    (s) =>
      J(
        [
          ['99%', '7 hours', 304, 'peach'],
          ['99.9%', '43 minutes', 30.4, 'butter'],
          ['99.99%', '4 minutes', 3.04, 'hot'],
        ].map(([n, v, w, c], i) => {
          const y = 58 + i * 88,
            k = grow(s, 0.6 + i * 1.6, 1.6 + i * 1.6);
          return J(
            left(28, y, String(n), 22),
            k > 0 && bar(28, y + 14, Number(w) * k, 34, String(c)),
            k > 0.9 && `<text x="332" y="${y}" text-anchor="end" style="font-size:17px">${v} a month</text>`,
          );
        }),
        fade(s, 6.2, 180, 330, 'Waking a person takes longer than 4 minutes', 16, ALERT),
      ),
    'observe',
  ],
  [
    'Recap',
    11,
    'Round hard and say your guesses aloud. Then use each number to decide something: one database or many, a CDN or not. Nobody checks the decimals.',
    recap([
      ['Traffic', 'a day is 100,000 seconds'],
      ['Peak', 'about 3 times the average'],
      ['Network', 'bytes times 8, then compare'],
      ['Busy workers', 'rate times time for one'],
      ['p99', 'what slow users really feel'],
      ['Distance', 'fewer trips, not more code'],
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
