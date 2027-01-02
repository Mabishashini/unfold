import { term } from '../content/terms';
import { card, phone, recap, show, srv, tag, txt, type Point, type Scene, type Story } from '../draw';
import { ALERT, fade, grow, J, node, range, store, trip, wire } from './kit';

const P: Point = [88, 160],
  S1: Point = [250, 76],
  O: Point = [250, 236];
const three = (s: number) =>
  J(
    wire(P, S1),
    wire(P, O),
    phone(50, 108, s),
    srv(292, 34, s, 'ok', '', 0.95),
    txt(292, 132, 'Your server', 13),
    node(300, 240, 'Object store', { c: 'lav', w: 104, h: 64, z: 14 }),
  );

const SCENES: Scene[] = [
  [
    'Where do photos go?',
    7.5,
    'You could put photos in your database. But it gets huge, backups crawl, and this is costly space for big files.',
    (s) =>
      J(
        range(7).map((i) =>
          trip(
            s,
            0.3 + i * 0.6,
            [
              [60 + (i % 4) * 80, 40],
              [180, 176],
            ],
            '5 MB',
            1,
            1,
          ),
        ),
        store(180, 170, s, { mood: s > 2.6 ? 'stress' : 'ok', label: 'Database' }),
        s > 4 && tag(s, 4, 180, 300, 'Full of photos', 18),
      ),
  ],
  [
    '',
    8.5,
    `${term('objstore', 'Object storage')} is made for files. The file goes there, and the database keeps only a small link to it.`,
    (s) =>
      J(
        card(24, 60, 190, ['id: 1', 'name: Asha', 'photo: users/1.jpg'], show(s, 0.4), 'butter'),
        txt(118, 156, 'Database row', 15),
        wire([180, 172], [260, 214], s > 2.4),
        node(264, 246, 'users/1.jpg', { c: 'lav', w: 140, h: 62, sub: '5 MB', o: show(s, 1.6) }),
        fade(s, 3.6, 180, 316, 'Small row, big file elsewhere', 16),
      ),
  ],
  [
    '',
    7.5,
    `Files sit in a ${term('bucket', 'bucket')}, which is like one big drawer. Each has a unique key, its name. The slashes look like folders, but are only part of the name.`,
    (s) =>
      J(
        node(180, 164, '', { c: 'card', w: 290, h: 216 }),
        txt(180, 88, 'my-app-photos', 18),
        ['users/1.jpg', 'users/2.jpg', 'posts/88/cover.png'].map((k, i) => node(180, 128 + i * 52, k, { c: 'lav', w: 230, h: 40, o: show(s, 0.6 + i * 0.9) })),
      ),
  ],
  [
    'Why it rarely loses data',
    9,
    `Disks die. So a file is cut into pieces, plus some extra ones, on different machines. Any few can be lost. This is ${term('erasure', 'erasure coding')}.`,
    (s) => {
      const lost = s > 3.6,
        ok = s > 5.6;
      return J(
        node(180, 46, ok ? 'File rebuilt' : 'File', { c: ok ? 'hot' : 'mint', w: 150 }),
        range(6).map((i) => {
          const x = 40 + i * 56,
            gone = lost && (i === 1 || i === 4);
          return J(
            wire([180, 70], [x, 156]),
            node(x, 180, i < 4 ? `${i + 1}` : '+', { c: i < 4 ? 'lav' : 'butter', w: 46, h: 48, o: gone ? 0.2 : show(s, 0.6 + i * 0.3) }),
          );
        }),
        txt(124, 234, '4 pieces', 15),
        txt(292, 234, '2 extra', 15),
        fade(s, 3.6, 180, 292, 'Two machines died', 17, ALERT),
      );
    },
  ],
  [
    'Getting files in and out',
    9.5,
    `Do not send big files through your server. It only gives the phone a short-lived link, a ${term('presigned', 'presigned URL')}. The phone uploads straight to storage.`,
    (s) =>
      J(
        three(s),
        trip(s, 0.5, [P, S1], 'upload ?', 0, 1.1),
        trip(s, 2.1, [S1, P], 'signed link', 1, 1.2),
        trip(s, 4, [P, O], 'photo', 1, 1.8),
        fade(s, 6, 160, 322, 'The link works for a few minutes', 15),
      ),
    'public-key',
  ],
  [
    '',
    8.5,
    `A large video fails at 90%, and you start again? No. Send it in parts, side by side, and repeat only the part that failed. This is a ${term('multipart', 'multipart upload')}.`,
    (s) =>
      J(
        txt(180, 44, 'video.mp4', 18),
        range(5).map((i) => {
          const y = 72 + i * 44,
            bad = i === 2,
            k = bad ? (s < 3 ? grow(s, 0.5, 2.6) * 0.6 : grow(s, 3.8, 5.6)) : grow(s, 0.5 + i * 0.15, 3 + i * 0.3);
          return J(
            txt(52, y + 20, `Part ${i + 1}`, 14),
            `<rect x="86" y="${y}" width="230" height="30" rx="12" fill="var(--card)"/><rect x="86" y="${y}" width="${230 * k}" height="30" rx="${Math.min(12, 115 * k)}" fill="var(--${bad && s > 2.6 && s < 3.8 ? 'peach' : 'lav'})"/>`,
          );
        }),
        s > 2.6 && s < 4 && fade(s, 2.6, 200, 182, 'Failed', 14, ALERT),
        s > 5.6 && tag(s, 5.6, 180, 316, 'Joined together', 17),
      ),
    'video',
  ],
  [
    '',
    7.5,
    'Put a CDN in front for downloads. Popular files come from nearby, and storage gets far fewer requests.',
    (s) =>
      J(
        wire([100, 160], [130, 160]),
        wire([230, 160], [252, 160]),
        phone(56, 108, s),
        node(180, 160, 'CDN', { c: 'mint', w: 96, h: 60 }),
        node(304, 160, 'Store', { w: 96, h: 60 }),
        trip(
          s,
          0.4,
          [
            [92, 160],
            [132, 160],
            [256, 160],
          ],
          '?',
          0,
          0.7,
        ),
        trip(
          s,
          2,
          [
            [256, 160],
            [228, 160],
            [92, 160],
          ],
          'file',
          1,
          0.7,
        ),
        range(2).map((i) =>
          J(
            trip(
              s,
              4 + i * 1.6,
              [
                [92, 160],
                [132, 160],
              ],
              '?',
              0,
              0.6,
            ),
            trip(
              s,
              4.7 + i * 1.6,
              [
                [132, 160],
                [92, 160],
              ],
              'file',
              1,
              0.6,
            ),
          ),
        ),
        fade(s, 4, 304, 220, 'Resting', 14),
      ),
  ],
  [
    '',
    8.5,
    `Old files are rarely opened. ${term('lifecycle', 'Lifecycle rules')} move them to cheaper storage, or delete them, by themselves.`,
    (s) =>
      J(
        [
          ['New', 'opened often', 'hot'],
          ['After 30 days', 'cheaper, still quick', 'butter'],
          ['After a year', 'cheapest, slow to open', 'sky'],
        ].map(([a, b, c], i) =>
          J(
            i > 0 && wire([180, 46 + i * 92], [180, 24 + i * 92 + 8]),
            node(180, 60 + i * 92, a, { c, w: 230, h: 64, sub: b, z: 17, o: show(s, 0.4 + i * 1.6) }),
          ),
        ),
        fade(s, 5.6, 180, 318, 'You only write the rule', 16),
      ),
  ],
  [
    '',
    8,
    'It is not a hard drive. To change one word, you replace the whole file. Use a database for things that change a lot.',
    (s) =>
      J(
        [
          ['Photos, video, backups', 'Yes', 1],
          ['Logs and reports', 'Yes', 1],
          ['A counter', 'No', 0],
          ['Data you search inside', 'No', 0],
        ].map(([t, v, ok], i) => {
          const y = 54 + i * 70;
          return `<g opacity="${show(s, 0.4 + i * 1.1)}">${node(146, y, String(t), { c: ok ? 'mint' : 'peach', w: 230, h: 50 })}${txt(306, y + 6, String(v), 17, ok ? '' : ALERT)}</g>`;
        }),
      ),
  ],
  [
    'Recap',
    10,
    'In an interview, send any photo, video or file here, keep the link in your database, and upload straight to it.',
    recap([
      ['Files here', 'the link in your database'],
      ['Skip your server', 'upload with a signed link'],
      ['Big file', 'send parts, retry one'],
      ['Keep private', 'open buckets leak data'],
      ['Old files', 'rules make them cheaper'],
      ['Edits often?', 'use a database instead'],
    ]),
  ],
];

export const story: Story = {
  title: 'Object storage',
  summary: 'Where photos and videos live',
  scenes: SCENES,
  more: [
    ['#blob-interview', 'Interview questions'],
    ['#cdn', 'Watch CDN'],
  ],
};
