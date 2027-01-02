import { term } from '../../content/terms';
import { clamp, mix, recap, tag, txt, type Scene } from '../../draw';
import {
  ALERT,
  asks,
  bar,
  dot,
  fade,
  grow,
  J,
  left,
  node,
  path,
  pathTime,
  range,
  sums,
  whole,
  wire,
  type Link,
  type Parts,
  type Step,
} from '../../stories/kit';
import { axes, cell, during, follow, plot, shape } from '../../stories/shapes';
import type { Page } from '..';

const play = (x: number, y: number, r: number, c = '#d9578f') => shape(`M${x - r * 0.6} ${y - r}L${x + r} ${y}L${x - r * 0.6} ${y + r}Z`, c);
/** A screen that is playing. `k` is how far the video has come. */
const screen = (x: number, y: number, w: number, h: number, c: string, k: number) =>
  J(
    `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${Math.min(10, w / 5)}" fill="var(--${c})" stroke="var(--line)" stroke-width="2.5"/>`,
    play(x, y - 4, Math.min(w, h) * 0.17),
    w > 40 && J(bar(x - w / 2 + 10, y + h / 2 - 13, w - 20, 5, 'card'), bar(x - w / 2 + 10, y + h / 2 - 13, (w - 20) * k, 5, 'hot')),
  );
const QUALITY: [string, number][] = [
  ['1080p', 5],
  ['720p', 3],
  ['480p', 1.5],
  ['240p', 0.5],
];
const TINT = ['hot', 'lav', 'sky', 'mint'];

const PARTS: Parts = {
  up: [52, 34, 'Uploader', 'mint', 88],
  api: [180, 34, 'Video service', 'peach', 108],
  view: [310, 34, 'Player', 'mint', 76],
  raw: [62, 118, 'Raw uploads', 'butter', 104],
  meta: [180, 118, 'Video database', 'butter', 118],
  cdn: [310, 118, 'CDN', 'sky', 76],
  queue: [62, 202, 'Queue', 'lav', 80],
  cut: [62, 286, 'Splitter', 'hot', 84],
  work: [180, 286, 'Transcoders', 'hot', 108],
  out: [290, 202, 'Segment storage', 'butter', 124],
};
const LINKS: Link[] = [
  ['up', 'api'],
  ['api', 'meta'],
  ['up', 'raw'],
  ['raw', 'queue'],
  ['queue', 'cut'],
  ['cut', 'work'],
  ['work', 'out'],
  ['work', 'meta'],
  ['view', 'api'],
  ['view', 'cdn'],
  ['cdn', 'out'],
];
const UPLOAD: Step[] = [
  ['up', 'api', 'Meena asks for an upload link'],
  ['api', 'meta', 'Save the title. State: uploading'],
  ['up', 'raw', 'Send the file straight to storage'],
];
const CONVERT: Step[] = [
  ['raw', 'queue', 'The whole file has arrived'],
  ['queue', 'cut', 'Cut it into 6-second pieces'],
  ['cut', 'work', 'Queue the pieces for many workers'],
  ['work', 'out', 'Save each piece in four qualities'],
  ['work', 'meta', 'All done? State: ready'],
];
const WATCH: Step[] = [
  ['view', 'api', 'Ravi opens the video'],
  ['api', 'meta', 'Is it ready? Where are the pieces?'],
  ['view', 'cdn', 'Ask a nearby server for piece 1'],
  ['cdn', 'out', 'Only if it has no copy yet'],
];

/** Speed of the network in Mbit/s during ten pieces, and the quality the player picks for each. */
const NET = [8, 8, 7.5, 7, 2, 1.2, 2, 4, 6.5, 8];
const PICK = [5, 5, 5, 5, 1.5, 0.5, 1.5, 3, 5, 5];

const SCENES: Scene[] = [
  [
    'What we are building',
    9.5,
    'Meena uploads one video. It must play on a big TV, on a phone, and on a slow connection, without long waits.',
    (s) =>
      J(
        [66, 176, 282].map((y, i) => {
          const k = grow(s, 0.8 + i * 1.3, 1.6 + i * 1.3);
          return k > 0 && shape(`M100 180L${mix(100, [212, 242, 258][i], k)} ${mix(180, y, k)}`, 'none', { line: '#d9578f' });
        }),
        shape('M28 134h42l22 22v70h-64z', 'lav', { line: 'line' }),
        play(60, 188, 16),
        txt(60, 252, 'One file', 16),
        s > 1.6 && J(screen(284, 66, 132, 78, 'sky', clamp((s - 1.6) / 9)), txt(284, 124, 'TV, 1080p', 15)),
        s > 2.9 && J(screen(284, 176, 76, 64, 'mint', clamp((s - 2.9) / 9)), txt(284, 227, 'Phone, 720p', 15)),
        s > 4.2 && J(screen(284, 282, 44, 64, 'peach', clamp((s - 4.2) / 9)), txt(284, 334, 'Slow, 240p', 15)),
      ),
  ],
  [
    'Ask before you draw',
    8.5,
    `Settle the ${term('requirements', 'requirements')}. Here, people upload finished videos. Live video is a different problem, so leave it out.`,
    (s) =>
      asks(s, [
        ['Live video?', 'Not now'],
        ['Starts playing in?', '2 seconds'],
        ['Ready after upload?', 'Minutes'],
        ['Slow networks?', 'Must work'],
      ]),
  ],
  [
    'The numbers',
    8.5,
    'Say a phone records at 16 Mbit/s. Ten minutes is 1.2 GB. With half a million uploads a day, that is 600 TB daily.',
    (s) =>
      sums(s, [
        ['Recorded at', '16 Mbit/s'],
        ['Ten minutes of it', '1.2 GB'],
        ['Uploads each day', '500,000'],
        ['New files each day', '600 TB'],
      ]),
  ],
  [
    '',
    9,
    'Watching is heavier still. Five million viewers at once need 15 Tbit/s. Servers that send 10 Gbit/s? You need at least 1,500.',
    (s) =>
      sums(s, [
        ['Watching right now', '5 million'],
        ['Each one needs', '3 Mbit/s'],
        ['All together', '15 Tbit/s'],
        ['Servers at 10 Gbit/s', '1,500'],
      ]),
  ],
  [
    'The design',
    pathTime(UPLOAD),
    `First, uploading. Our service only hands out a ${term('presigned', 'signed link')}. The big file goes straight to storage.`,
    path(PARTS, LINKS, UPLOAD),
    'blob',
  ],
  [
    '',
    pathTime(CONVERT),
    `Next, we make smaller versions for slow phones. This is ${term('video-transcode', 'transcoding')}. It is slow, so it happens in the background.`,
    path(PARTS, LINKS, CONVERT),
  ],
  ['', pathTime(WATCH), 'Last, watching. Our service only says where the pieces are. The heavy data comes from a CDN near Ravi.', path(PARTS, LINKS, WATCH)],
  ['', 4, 'Here is all of it. Notice that no video ever passes through our own service.', whole(PARTS, LINKS, 4)],
  [
    'A broken upload',
    10,
    'Meena has sent 900 MB when the train enters a tunnel. As one big request, the upload has to start again from zero.',
    (s) => {
      const lost = s > 4;
      const k = s > 6 ? clamp((s - 6) / 1.9) * 0.1 : clamp((s - 0.5) / 3.5) * 0.75;
      return J(
        `<rect x="26" y="96" width="62" height="110" rx="14" fill="var(--mint)" stroke="var(--line)" stroke-width="2"/>`,
        play(58, 150, 15),
        txt(57, 232, 'Meena', 16),
        shape('M270 104v92a34 11 0 0 0 68 0v-92', 'butter'),
        `<ellipse cx="304" cy="104" rx="34" ry="11" fill="#fff1c9"/>`,
        txt(304, 232, 'Storage', 16),
        bar(104, 138, 150, 28, 'card'),
        bar(104, 138, 150 * k, 28, lost && s < 6 ? 'alarm' : 'hot'),
        lost && s < 6 && shape('M224 126l20 52M244 126l-20 52', 'none', { line: '#a83a74', w: 4 }),
        txt(180, 60, `${Math.round(1200 * k)} of 1,200 MB`, 20),
        during(s, 4, 6, txt(180, 290, 'Connection lost', 20, ALERT)),
        s > 6.4 && tag(s, 6.4, 180, 286, 'Back to zero', 20),
      );
    },
  ],
  [
    '',
    9.5,
    `So cut the file into 120 ${term('multipart', 'parts')} of 10 MB. When part 91 fails, send only part 91 again.`,
    (s) => {
      const sent = Math.floor(clamp((s - 0.4) / 5) * 120);
      const back = s > 7;
      return J(
        range(120).map((i) => {
          const c = i === 90 && sent > 90 ? (back ? 'mint' : 'alarm') : i < sent ? 'lav' : 'card';
          return cell(33 + (i % 12) * 26.7, 30 + Math.floor(i / 12) * 25, '', { c, w: 22, h: 20, ring: i === 90 && sent > 90 });
        }),
        txt(180, 300, `${sent - (sent > 90 && !back ? 1 : 0)} of 120 parts`, 20),
        during(s, 5.4, 6.8, txt(180, 332, 'Part 91 is missing', 17, ALERT)),
        during(s, 7.2, 99, txt(180, 332, 'Sent again: 10 MB, not 900', 17)),
      );
    },
  ],
  [
    'Slow converting',
    9.5,
    'We want four qualities. Say one worker needs 20 minutes for each. Alone, it is busy for 80 minutes.',
    (s) => {
      const k = clamp((s - 0.5) / 6.3) * 4;
      return J(
        QUALITY.map(([q, rate], i) => {
          const y = 52 + i * 58;
          return J(
            left(18, y + 6, q, 17),
            bar(82, y - 15, 182, 30, 'card'),
            bar(82, y - 15, 182 * clamp(k - i), 30, TINT[i]),
            left(276, y + 6, `${rate} Mbit/s`, 14),
          );
        }),
        txt(180, 290, `${Math.round(k * 20)} minutes`, 26),
        fade(s, 7, 180, 326, 'And one crash starts it all again', 16, ALERT),
      );
    },
  ],
  [
    '',
    9.5,
    `Cut it into 100 ${term('video-segment', 'segments')} of 6 seconds. Now there are 400 small jobs. A hundred workers could finish in 48 seconds.`,
    (s) => {
      const gap = 6 * grow(s, 0.5, 1.5);
      return J(
        range(10).map((i) => {
          const x = 180 + (i - 4.5) * (24 + gap);
          return J(bar(x - 12, 22, 24, 38, 'lav'), play(x, 41, 6));
        }),
        fade(s, 1.2, 180, 86, '100 pieces, 10 shown here', 14.5),
        QUALITY.map(([q], r) =>
          J(
            fade(s, 1.8, 36, 123 + r * 36, q, 15),
            range(10).map((i) => {
              const a = 2.4 + ((i * 7 + r * 3) % 10) * 0.18;
              const x = 64 + i * 28.6;
              return s > 1.8 && J(bar(x, 104 + r * 36, 25, 28, 'card'), bar(x, 104 + r * 36, 25 * clamp((s - a) / 2), 28, TINT[r]));
            }),
          ),
        ),
        fade(s, 5, 180, 278, '400 jobs × 12 s = 80 minutes', 17),
        s > 6.4 && tag(s, 6.4, 180, 320, '100 workers: 48 seconds', 19),
      );
    },
    'queue',
  ],
  [
    'Playing without stops',
    10,
    'Ravi is watching in 1080p, which needs 5 Mbit/s. The bus leaves the city and the network drops to 2. The video stops.',
    (s) => {
      const k = clamp((s - 0.4) / 6.6);
      // Seconds of video ready: it grows while the network is faster than 5, then drains.
      const ready = k < 0.4 ? 4 + 20 * k : Math.max(0, 12 - 32 * (k - 0.4));
      return J(
        axes(36, 196, 300, 140, '', 'Network speed'),
        shape(`M36 ${196 - 140 * 0.55}H336`, 'none', { line: 'line', w: 2, more: 'stroke-dasharray="6 6"' }),
        left(210, 108, '1080p needs 5', 15),
        plot(36, 196, 300, 140, (t) => mix(0.88, 0.22, clamp((t - 0.38) / 0.06)), k),
        left(36, 236, 'Video ready to play', 15),
        bar(36, 248, 300, 24, 'card'),
        bar(36, 248, 300 * (ready / 12), 24, ready > 4 ? 'mint' : 'alarm'),
        s > 6 && tag(s, 6, 180, 314, 'Stopped. Loading…', 20),
      );
    },
  ],
  [
    '',
    10,
    `So let the quality change. Before each piece, the player checks the network and picks a quality that fits. This is ${term('video-abr', 'adaptive bitrate')}.`,
    (s) => {
      const k = clamp((s - 0.5) / 6.5);
      const x = (i: number) => 43 + i * 30.5;
      const h = (v: number) => v * 24;
      return J(
        left(28, 26, 'Network speed', 15, ALERT),
        PICK.map((v, i) => k > i / 10 && bar(x(i) - 13, 246 - h(v), 26, h(v), v === 5 ? 'hot' : v === 3 ? 'lav' : v === 1.5 ? 'sky' : 'mint')),
        shape(`M20 247H344`, 'none', { line: 'line', w: 2 }),
        shape(
          `M${NET.slice(0, Math.max(1, Math.ceil(k * 10)))
            .map((v, i) => `${x(i)} ${246 - h(v)}`)
            .join('L')}`,
          'none',
          { line: '#d9578f', w: 3.5 },
        ),
        during(s, 2.2, 99, txt(88, 270, '1080p', 15)),
        during(s, 4.6, 99, txt(195, 270, '480p, 240p', 15)),
        during(s, 6.7, 99, txt(302, 270, '1080p', 15)),
        s > 7.4 && tag(s, 7.4, 180, 316, 'Less sharp, but it keeps playing', 18),
      );
    },
  ],
  [
    'Millions of viewers',
    10.5,
    `Ravi’s piece stays on the ${term('edge', 'edge server')}, so neighbours get that copy. If that covers 95%, storage sends 0.75 Tbit/s, not 15.`,
    (s) => {
      const X = [66, 180, 294];
      return J(
        node(180, 40, 'Segment storage', { c: 'butter', w: 150, h: 46, z: 16 }),
        ['Chennai', 'Delhi', 'London'].map((t, i) => {
          const a = 0.5 + i * 0.5;
          const filled = s > a + 2.1;
          const top = 180 + (i - 1) * 40;
          const first = follow(
            s,
            [a, a + 0.7, a + 1.4, a + 2.1],
            [
              [X[i] - 30, 226],
              [X[i], 150],
              [top, 66],
              [X[i], 150],
            ],
          );
          return J(
            wire([top, 64], [X[i], 126]),
            range(3).map((n) =>
              J(wire([X[i] + (n - 1) * 33, 226], [X[i] + (n - 1) * 20, 176]), screen(X[i] + (n - 1) * 33, 246, 27, 38, filled ? 'mint' : 'card', 0)),
            ),
            s > a && !filled && dot(first[0], first[1], 7),
            range(9).map((n) => {
              const q = clamp((s - 3.6 - n * 0.7 - i * 0.2) / 0.6);
              const at = (n % 3) - 1;
              return q > 0 && q < 1 && dot(mix(X[i] + at * 20, X[i] + at * 33, q), mix(178, 224, q), 6, '#9d82e0');
            }),
            node(X[i], 150, t, { c: filled ? 'mint' : 'sky', w: 100, h: 48, z: 16, sub: filled ? 'has a copy' : '' }),
          );
        }),
        s > 4 && J(bar(30, 290, 300, 20, 'card'), bar(30, 290, 285 * grow(s, 4, 6), 20, 'hot')),
        fade(s, 4.4, 180, 336, '95% comes from nearby', 17),
      );
    },
    'cdn',
  ],
  [
    'Recap',
    10,
    'In an interview, draw uploading and watching as two separate paths. They share only the storage and the video database.',
    recap([
      ['Upload', 'parts, straight to storage'],
      ['Convert', 'cut up, many workers'],
      ['Qualities', 'four, from 240p to 1080p'],
      ['Player', 'picks a quality per piece'],
      ['CDN', 'sends most of the data'],
      ['Our service', 'titles and links only'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Video streaming',
    summary: 'Upload, convert and play without waiting',
    scenes: SCENES,
    more: [
      ['#blob', 'Object storage'],
      ['#cdn', 'CDN'],
    ],
  },
  words: {
    'video-transcode': [
      'Transcoding',
      'Decoding a video and encoding it again with another size, quality or format. It uses a lot of processor time. FFmpeg is a well-known tool for it.',
    ],
    'video-segment': [
      'Segment',
      'A few seconds of video in its own file. Each one starts with a complete picture, called a keyframe, so the player can change quality there.',
    ],
    'video-abr': [
      'Adaptive bitrate',
      'A playlist file lists every quality and its pieces. The player, not the server, chooses. HLS and MPEG-DASH are the two common formats.',
    ],
  },
  questions: [
    [
      'Why not send the upload through your own servers?',
      [
        'Large files would fill their network and memory for minutes at a time.',
        'A signed link lets the phone write to object storage directly, for a short time.',
        'Parts can be sent side by side, and repeated one by one.',
        'Our service still checks who may upload, and how much.',
      ],
    ],
    [
      'A transcoding worker crashes halfway. What happens to the video?',
      [
        'Its job was not acknowledged, so the queue gives it to another worker.',
        'The result has a fixed name, such as video 12, 720p, piece 40, so doing it twice is harmless.',
        'Only 6 seconds of video is repeated.',
        'A piece that fails many times goes to a dead letter queue, and the video is marked as failed.',
      ],
    ],
    [
      'How would you save money on storage and delivery?',
      [
        'Most views go to a small share of videos, so treat the rest differently.',
        'Move the original files to cheaper, slower storage.',
        'Make the rarer qualities only when someone asks for them.',
        'Better codecs, such as AV1, need fewer bits but more time to encode. Use them for popular videos.',
      ],
    ],
    [
      'Who decides the quality, the server or the player?',
      [
        'The player. It knows its own network speed, screen size and how much video it has ready.',
        'The server only offers a playlist with all the choices.',
        'So segments are plain files, and any CDN can serve them.',
        'Shorter segments react faster, but mean more requests and slightly worse compression.',
      ],
    ],
  ],
};
