import { term } from '../../content/terms';
import { clamp, ease, mix, recap, tag, txt, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, J, left, node, range } from '../../stories/kit';
import { cell, during, person, shape, spotX } from '../../stories/shapes';
import type { Page } from '..';

const PINK = '#d9578f';
const LAV = '#8d76c4';
/** A page of the report with `n` lines written. */
const report = (x: number, y: number, n: number, o = 1) =>
  J(
    `<g opacity="${o}">`,
    bar(x - 66, y - 82, 132, 164, 'card'),
    range(7).map((i) => bar(x - 48, y - 58 + i * 19, (i % 3 === 2 ? 62 : 96) * clamp(n - i), 8, 'lav')),
    '</g>',
  );
/** A chat with `n` messages. */
const chat = (x: number, y: number, n: number, o = 1) =>
  J(
    `<g opacity="${o}">`,
    bar(x - 66, y - 82, 132, 164, 'card'),
    range(4).map((i) => n > i && bar(i % 2 ? x - 20 : x - 54, y - 64 + i * 35, 74, 25, i % 2 ? 'peach' : 'sky', clamp((n - i) * 3))),
    '</g>',
  );

const SCENES: Scene[] = [
  [
    'Both at once?',
    9,
    'Ravi writes a report and answers messages. It feels like doing both at once. Really, his attention jumps back and forth.',
    (s) => {
      const hop = 1.5;
      const n = Math.min(5, Math.floor(s / hop));
      const on = n % 2;
      const inside = Math.min(hop, s - n * hop);
      const k = n === 0 ? 0 : ease(clamp(inside / 0.35));
      const aim = mix(on ? 96 : 264, on ? 264 : 96, n === 0 ? 1 : k);
      const time = (side: number) => range(n).filter((i) => i % 2 === side).length + (on === side ? inside / hop : 0);
      return J(
        person(180, 14, '', 'peach', 0.95),
        shape(`M180 92L${aim - 76} 142H${aim + 76}Z`, 'butter', { o: 0.9 }),
        report(96, 232, time(0) * 2.1, on ? 0.45 : 1),
        chat(264, 232, time(1) * 1.3, on ? 1 : 0.45),
        txt(96, 338, 'Report', 16),
        txt(264, 338, 'Messages', 16),
      );
    },
  ],
  [
    'The cost of a switch',
    10.4,
    `The work is the same size in both rows. But each switch costs a little time to find your place again: the ${term('multitasking-cost', 'switch cost')}.`,
    (s) => {
      const at = 22 + 41 * Math.max(0, s - 0.4);
      const part = (x: number, y: number, w: number, c: string) => at > x && bar(x, y, Math.min(w, at - x), 62, c);
      const mixed = range(6).map((i) => 22 + i * (40 + 15));
      return J(
        bar(22, 20, 18, 18, 'lav'),
        left(48, 35, 'report', 15),
        bar(118, 20, 18, 18, 'peach'),
        left(144, 35, 'messages', 15),
        bar(232, 20, 18, 18, 'alarm'),
        left(258, 35, 'switching', 15),
        left(22, 88, 'One, then the other', 17),
        part(22, 102, 120, 'lav'),
        part(142, 102, 120, 'peach'),
        fade(s, 6.3, 300, 139, 'done', 17),
        left(22, 216, 'Back and forth', 17),
        mixed.map((x, i) => J(part(x, 230, 40, i % 2 ? 'peach' : 'lav'), i < 5 && part(x + 41, 230, 13, 'alarm'))),
        at > 262 && shape('M262 92V304', 'none', { line: 'line', w: 1.6, more: 'stroke-dasharray="4 6"' }),
        s > 8.2 && J(shape('M262 312H337', 'none', { line: PINK, w: 3 }), fade(s, 8.2, 299, 336, 'extra time', 15, ALERT)),
      );
    },
  ],
  [
    'Try it',
    12.4,
    'Say the first row in your head. Now the second. Same ten items, but the second needs a switch at every step.',
    (s) => {
      const row = (y: number, items: string[], from: number, each: number) =>
        items.map((t, i) => {
          const a = from + i * each;
          return cell(spotX(i, 10, 33.5), y, t, {
            w: 30,
            h: 46,
            z: 18,
            c: s >= a && s < a + each ? 'hot' : s >= a + each ? (/\d/.test(t) ? 'peach' : 'lav') : 'card',
          });
        });
      const spent = (y: number, from: number, each: number) => bar(14, y, 50 * Math.min(each * 10, Math.max(0, s - from)), 14, 'hot');
      return J(
        txt(180, 54, 'Letters, then numbers', 17),
        row(96, [...'ABCDE12345'], 0.5, 0.3),
        spent(136, 0.5, 0.3),
        txt(180, 212, 'Taking turns', 17),
        row(254, [...'A1B2C3D4E5'], 4.4, 0.6),
        spent(294, 4.4, 0.6),
        fade(s, 10.4, 180, 340, 'Slower for most people', 16, ALERT),
      );
    },
  ],
  [
    'What stays behind',
    9,
    `Ravi has moved on to messages. But part of his mind is still on the unfinished report. This is called ${term('multitasking-residue', 'attention residue')}.`,
    (s) => {
      const spot = (i: number, x: number) => {
        const t = i * 2.4;
        const r = 14 + 11.5 * Math.sqrt(i * 1.6);
        return [x + r * Math.cos(t), 176 + r * Math.sin(t)];
      };
      return J(
        shape('M96 96a80 80 0 1 0 .1 0Z', 'lav', { o: 0.75 }),
        shape('M264 96a80 80 0 1 0 .1 0Z', 'peach', { o: 0.75 }),
        txt(96, 78, 'Report', 17),
        txt(264, 78, 'Messages', 17),
        range(14).map((i) => {
          const stays = i % 3 === 1;
          const k = stays ? 0 : ease(clamp((s - 0.5 - i * 0.16) / 1.1));
          const [a, b] = [spot(i, 96), spot(i, 264)];
          return dot(mix(a[0], b[0], k), mix(a[1], b[1], k) - 46 * Math.sin(Math.PI * k), 8, stays && s > 4 ? PINK : LAV);
        }),
        s > 4.2 && tag(s, 4.2, 180, 306, 'Part of it stays here', 18),
        s > 4.2 && shape('M110 288L100 264', 'none', { line: PINK, w: 2.5 }),
      );
    },
  ],
  [
    'What fits together',
    10,
    'Walking on an easy path is nearly automatic, so it runs beside talking. Reading and talking both need words, so they must take turns.',
    (s) => {
      const t = Math.min(s, 8.6);
      const lane = (x1: number, y1: number, x2: number, y2: number, k: number, c: string) => k > 0 && k < 1 && dot(mix(x1, x2, k), mix(y1, y2, k), 8, c);
      const road = (y1: number, y2: number, on = true) => shape(`M122 ${y1}L240 ${y2}`, 'none', { line: on ? '#fff' : 'line', w: on ? 20 : 2 });
      return J(
        road(58, 58),
        road(118, 118),
        road(232, 262),
        road(308, 278),
        range(6).map((i) => J(lane(122, 58, 240, 58, (t - 0.2 - i * 1.4) / 1.3, LAV), lane(122, 118, 240, 118, (t - 0.2 - i * 1.4) / 1.3, PINK))),
        // Below, one waits at the start while the other passes.
        range(5).map((i) => {
          const a = 2.4 + i * 1.2;
          return i % 2 ? lane(122, 308, 240, 278, (t - a) / 1.1, PINK) : lane(122, 232, 240, 262, (t - a) / 1.1, LAV);
        }),
        node(70, 58, 'Walking', { c: 'lav', w: 104 }),
        node(70, 118, 'Talking', { c: 'hot', w: 104 }),
        node(292, 58, 'moving', { c: 'mint', w: 104 }),
        node(292, 118, 'words', { c: 'butter', w: 104 }),
        shape('M20 176H340', 'none', { line: 'line', w: 1.4, o: 0.5 }),
        node(70, 232, 'Reading', { c: 'lav', w: 104 }),
        node(70, 308, 'Talking', { c: 'hot', w: 104 }),
        node(292, 270, 'words', { c: 'butter', w: 104, h: 70 }),
        fade(s, 4, 292, 330, 'one at a time', 15, ALERT),
      );
    },
  ],
  [
    'Fewer switches',
    9.4,
    'Ravi cannot avoid messages. But he can gather them. Two message breaks leave him long, quiet stretches for the report.',
    (s) => {
      const from = [0.07, 0.19, 0.28, 0.41, 0.55, 0.66, 0.78, 0.9];
      const k = ease(clamp((s - 2.8) / 2.2));
      const X = (v: number) => 22 + v * 316;
      const to = [0.455, 0.475, 0.495, 0.515, 0.935, 0.955, 0.975, 0.995];
      const at = from.map((v, i) => X(mix(v, to[i], k)));
      return J(
        bar(22, 130, 316, 96, 'lav'),
        at.map((x, i) => s > 0.3 + i * 0.22 && shape(`M${x - 5} 130H${x + 5}V226H${x - 5}Z`, 'peach')),
        at.map((x, i) => {
          const up = mix(104, 104 - (i % 4) * 24, k);
          return s > 0.3 + i * 0.22 && J(shape(`M${x - 11} ${up - 9}h22v14h-12l-6 6v-6h-4z`, 'peach', { line: PINK, w: 1.8 }));
        }),
        txt(40, 250, '9:00', 15),
        txt(318, 250, '12:00', 15),
        during(s, 0.6, 3.2, txt(180, 300, '8 interruptions', 19)),
        fade(s, 5, 92, 184, 'report', 18),
        fade(s, 5, 254, 184, 'report', 18),
        s > 5.4 && tag(s, 5.4, 180, 300, '2 message breaks', 19),
      );
    },
    'habits',
  ],
  [
    'Recap',
    9,
    'Before you leave a task, write one line about the next step. It makes coming back easier.',
    recap([
      ['Multitasking', 'mostly fast switching'],
      ['Each switch', 'costs time, adds mistakes'],
      ['Residue', 'part of you stays behind'],
      ['Fits together', 'one automatic, one not'],
      ['Helps', 'group the small things'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Multitasking',
    summary: 'The cost of switching.',
    scenes: SCENES,
    more: [
      ['#procrastination', 'Why we put things off'],
      ['#process-thread', 'How computers switch tasks'],
    ],
  },
  words: {
    'multitasking-cost': [
      'Switch cost',
      'The extra time, and the extra mistakes, right after changing tasks. It is often under a second for simple tasks in a lab, and it grows when the tasks are harder or unfamiliar.',
    ],
    'multitasking-residue': [
      'Attention residue',
      'A name from the researcher Sophie Leroy, in 2009. Thoughts about the last task stay active and leave less attention for the new one, mainly when the last task was left unfinished.',
    ],
  },
  questions: [
    [
      'I feel fast when I multitask. Why would I be slower?',
      [
        'Being busy feels like making progress.',
        'Each switch is short, so you do not notice it.',
        'You see the two tasks moving, but not the small gaps between them.',
        'Time the same two jobs both ways and compare.',
      ],
    ],
    [
      'Is listening to music while working also multitasking?',
      [
        'It depends on the music and on the task, and studies do not all agree.',
        'Songs with words tend to disturb reading and writing more, because both use language.',
        'For simple or repeated work, music often does little harm and can lift the mood.',
      ],
    ],
    [
      'Why is a phone call risky while driving, even hands-free?',
      [
        'Driving looks automatic, until something unexpected happens.',
        'The talk takes the same attention you need to notice and react.',
        'Studies find slower reactions with hands-free calls too.',
      ],
    ],
  ],
};
