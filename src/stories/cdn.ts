import { term } from '../content/terms';
import { card, mix, rain, recap, show, srv, tag, txt, type Point, type Scene, type Story } from '../draw';
import { ALERT, fade, grow, J, node, range, trip, wire } from './kit';

const ME: Point = [60, 196],
  EDGE: Point = [180, 130],
  ORIGIN: Point = [300, 196];
const three = (s: number, v = '') =>
  J(
    wire(ME, EDGE),
    wire(EDGE, ORIGIN),
    node(56, 214, 'You', { c: 'mint', w: 76, h: 60 }),
    node(180, 112, 'Edge', { w: 110, h: 54, sub: 'Chennai' }),
    srv(304, 172, s, 'ok', 'Origin'),
    v && txt(180, 160, v, 14),
  );

const SCENES: Scene[] = [
  [
    'Distance is slow',
    7.5,
    'Your server is in the US. A user in Chennai asks for a photo, and it has to cross the world every time.',
    (s) =>
      J(
        wire([100, 170], [262, 170]),
        node(56, 170, 'Chennai', { c: 'mint', w: 88, h: 70 }),
        srv(306, 128, s, 'ok', 'US'),
        trip(
          s,
          0.5,
          [
            [100, 170],
            [262, 170],
          ],
          'photo ?',
          0,
          1.8,
        ),
        trip(
          s,
          2.7,
          [
            [262, 170],
            [100, 170],
          ],
          'photo',
          1,
          1.8,
        ),
        s > 4.8 && tag(s, 4.8, 180, 270, 'Slow, every time', 18),
      ),
  ],
  [
    '',
    8,
    `A ${term('cdn', 'CDN')} keeps copies of your files in many cities. Each user gets them from somewhere nearby.`,
    (s) => {
      const c: [string, number, number][] = [
        ['Chennai', 64, 84],
        ['London', 296, 84],
        ['Tokyo', 64, 252],
        ['Paris', 296, 252],
      ];
      return J(
        c.map(([, x, y]) => wire([180, 168], [x, y])),
        srv(180, 126, s, 'ok', '', 0.95),
        c.map(([n, x, y], i) => node(x, y, n, { c: s > 1.6 + i * 0.3 ? 'lav' : 'card', w: 96 })),
        c.map(([, x, y], i) =>
          trip(
            s,
            0.6 + i * 0.3,
            [
              [180, 168],
              [x, y],
            ],
            'copy',
            1,
            1,
          ),
        ),
      );
    },
    'dnsdeep',
  ],
  [
    'How it works',
    8.5,
    `The first visitor waits. The nearby ${term('edge', 'edge server')} has no copy, so it asks your server, the origin.`,
    (s) =>
      J(
        three(s, s > 5 ? 'photo saved' : ''),
        trip(s, 0.5, [ME, EDGE, ORIGIN], 'photo ?', 0, 1),
        trip(s, 3.2, [ORIGIN, EDGE, ME], 'photo', 1, 1.2),
        s > 1.6 && s < 3.2 && tag(s, 1.6, 180, 60, 'Miss', 17),
      ),
  ],
  [
    '',
    7.5,
    'Everyone after that gets the copy from the edge. It is quick, and your own server does nothing.',
    (s) =>
      J(
        three(s, 'photo saved'),
        range(4).map((i) => J(trip(s, 0.4 + i * 1.6, [ME, EDGE], 'photo ?', 0, 0.7), trip(s, 1.2 + i * 1.6, [EDGE, ME], 'photo', 1, 0.7))),
        s > 1.2 && tag(s, 1.2, 180, 60, 'Hit', 17),
        fade(s, 3, 300, 150, 'Resting', 14),
      ),
  ],
  [
    '',
    8,
    'It works best for files that are the same for everyone. Private or fast-changing data needs more care.',
    (s) =>
      J(
        [
          ['Images and video', 1],
          ['CSS and JavaScript', 1],
          ['News page', 1],
          ['Your bank balance', 0],
        ].map(([t, ok], i) => {
          const y = 54 + i * 70,
            k = show(s, 0.4 + i * 1.2);
          return J(
            node(138, y, String(t), { c: ok ? 'mint' : 'peach', w: 220, h: 50, o: k }),
            `<g opacity="${k}">${txt(300, y + 6, ok ? (i === 2 ? 'Briefly' : 'Yes') : 'No', 17, ok ? '' : ALERT)}</g>`,
          );
        }),
      ),
  ],
  [
    'Keeping it fresh',
    9.5,
    `The origin says how long a copy may live, with a ${term('cachecontrol', 'Cache-Control')} header.`,
    (s) =>
      J(
        card(42, 60, 276, ['HTTP/1.1 200 OK', 'Cache-Control:', '  public, max-age=3600'], 1, 'butter'),
        bar2(s),
        txt(180, 226, `${Math.max(0, 60 - Math.floor(Math.max(0, s - 1) * 10))} minutes left`, 20),
        fade(s, 5.4, 180, 280, 'Then the edge checks with the origin', 16),
      ),
  ],
  [
    '',
    9,
    `Changed a file? Give it a new name, so nobody can get the old copy. Or ${term('purge', 'purge')} it from every edge.`,
    (s) =>
      J(
        node(180, 70, 'app.v1.js', { c: 'peach', w: 180, o: mix(1, 0.4, grow(s, 1.4, 2)) }),
        fade(s, 1.6, 180, 122, 'change the code', 14),
        node(180, 164, 'app.v2.js', { c: 'mint', w: 180, o: show(s, 2) }),
        fade(s, 3, 180, 214, 'New name, so it is always fetched', 16),
        s > 5 && node(180, 270, 'Purge /photo.jpg', { c: 'hot', w: 200, o: show(s, 5) }),
      ),
  ],
  [
    'More to know',
    8,
    `Most CDNs ${term('pullpush', 'pull')} a file when someone first asks. For a big launch, you can push it out before anyone does.`,
    (s) =>
      J(
        txt(96, 44, 'Pull', 20),
        txt(264, 44, 'Push', 20),
        [96, 264].map((x) => J(wire([x, 100], [x, 206]), srv(x, 62, s, 'ok', '', 0.7), node(x, 226, 'Edge', { w: 100 }))),
        fade(s, 0.6, 96, 290, 'User asks first', 15),
        trip(
          s,
          1,
          [
            [96, 206],
            [96, 118],
          ],
          '?',
          0,
          0.8,
        ),
        trip(
          s,
          2,
          [
            [96, 118],
            [96, 206],
          ],
          'file',
          1,
          0.8,
        ),
        fade(s, 3.4, 264, 290, 'Ready before', 15),
        trip(
          s,
          3.8,
          [
            [264, 118],
            [264, 206],
          ],
          'file',
          1,
          0.9,
        ),
      ),
  ],
  [
    '',
    8,
    'A CDN also takes the hit for you. When a video goes viral or someone attacks, the edges absorb most of it.',
    (s) =>
      J(
        [60, 140, 220, 300].map((x, i) =>
          J(rain(s, 0.2 + i * 0.05, 60, 0.1, [x, 40], [x, 150], 18), node(x, 172, 'Edge', { w: 70 }), wire([x, 196], [180, 244])),
        ),
        rain(s, 1, 6, 1.1, [140, 196], [180, 244], 3, 1),
        srv(180, 244, s, 'ok', '', 0.85),
        fade(s, 2.4, 278, 290, 'Barely notices', 15),
      ),
    'video',
  ],
  [
    'Recap',
    10,
    'In an interview, add a CDN as soon as you have images, video or users far away. Then say how copies expire.',
    recap([
      ['Best for', 'files that suit everyone'],
      ['Careful with', 'private pages'],
      ['Slowest visit', 'the first in each city'],
      ['Changed a file?', 'give it a new name'],
      ['Big launch', 'push copies out early'],
      ['Bonus', 'it soaks up attacks'],
    ]),
  ],
];
function bar2(s: number) {
  const k = Math.max(0, 1 - Math.max(0, s - 1) / 6);
  return `<rect x="42" y="166" width="276" height="22" rx="11" fill="var(--card)"/><rect x="42" y="166" width="${276 * k}" height="22" rx="${Math.min(11, 138 * k)}" fill="var(--hot)"/>`;
}

export const story: Story = {
  title: 'CDN',
  summary: 'Files from a place near you',
  scenes: SCENES,
  more: [
    ['#cdn-interview', 'Interview questions'],
    ['#caching', 'Watch caching'],
  ],
};
