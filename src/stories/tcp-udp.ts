import { term } from '../content/terms';
import { recap, show, tag, txt, type Point, type Scene, type Story } from '../draw';
import { ALERT, bar, dot, fade, grow, J, node, range, trip, wire } from './kit';

const sq = (x: number, y: number, t: string | number, c = 'hot', o = 1) => node(x, y, `${t}`, { c, w: 40, h: 40, z: 17, o });
const ends = (y: number, a = 'You', b = 'Server') =>
  J(node(50, y, a, { c: 'mint', w: 76, h: 54 }), node(310, y, b, { c: 'sky', w: 76, h: 54 }), wire([88, y], [272, y]));
const R: Point[] = [
  [90, 0],
  [270, 0],
];
const over = (s: number, a: number, y: number, t: string, hot = 1, back = false, d = 1) =>
  trip(
    s,
    a,
    (back ? [...R].reverse() : R).map(([x]) => [x, y] as Point),
    t,
    hot,
    d,
  );

const SCENES: Scene[] = [
  [
    'Everything is pieces',
    9,
    `The internet does not send files. It sends small ${term('packet', 'packets')}. They can get lost, or arrive in the wrong order.`,
    (s) =>
      J(
        ends(90),
        range(5).map((i) => {
          const order = [0, 2, 1, 4][i] ?? 3;
          const a = 0.5 + i * 0.3,
            k = grow(s, a, a + 2.4 + [0, 0.9, 0, 0.6, 0][i]);
          const y = 90 + Math.sin(k * Math.PI) * [60, 18, 44, -50, 84][i];
          if (i === 3) return s > a && k < 0.55 ? sq(88 + 184 * k, y, 4) : s > a && k < 1 ? sq(190, 46, 4, 'peach', 0.5) : '';
          return s > a && (k < 1 ? sq(88 + 184 * k, y, i + 1) : sq(111 + order * 46, 210, i + 1, 'lav'));
        }),
        fade(s, 4.4, 180, 276, '1, 3, 2, 5. And 4 never came.', 18, ALERT),
      ),
    'ip',
  ],
  [
    'TCP: make sure',
    9,
    `${term('tcpdef', 'TCP')} promises that everything arrives, in order. First, both sides say hello. It takes three messages.`,
    (s) =>
      J(
        node(60, 46, 'You', { c: 'mint', w: 90 }),
        node(300, 46, 'Server', { c: 'sky', w: 90 }),
        wire([60, 70], [60, 290]),
        wire([300, 70], [300, 290]),
        [
          ['hello', 110, false],
          ['hello, I hear you', 170, true],
          ['good, let us start', 230, false],
        ].map(([t, y, back], i) => {
          const a = 0.4 + i * 1.6,
            k = grow(s, a, a + 1.1),
            [x0, x1] = back ? [300, 60] : [60, 300];
          return (
            s > a &&
            J(
              wire([x0, y as number], [x0 + (x1 - x0) * k, (y as number) + 26 * k], true),
              dot(x0 + (x1 - x0) * k, (y as number) + 26 * k, 6),
              fade(s, a + 0.4, 180, (y as number) - 4, t as string, 15),
            )
          );
        }),
        fade(s, 5.6, 180, 320, 'Now the connection is open', 16),
      ),
  ],
  [
    'In the right order',
    8.5,
    'Every piece has a number. They may arrive mixed up, but TCP sorts them before your app sees anything.',
    (s) =>
      J(
        txt(180, 46, 'They arrive', 16),
        [1, 3, 2, 4].map((n, i) => s > 0.4 + i * 0.5 && sq(96 + i * 56, 86, n, 'peach', show(s, 0.4 + i * 0.5))),
        s > 3 && wire([180, 118], [180, 160], true),
        s > 3.2 && txt(180, 190, 'Your app gets', 16),
        [1, 2, 3, 4].map((n, i) => s > 3.4 + i * 0.3 && sq(96 + i * 56, 230, n, 'mint', show(s, 3.4 + i * 0.3))),
      ),
  ],
  [
    'Nothing is lost',
    10.5,
    `The other side confirms what it got, with an ${term('tcpack', 'ACK')}. No confirmation for piece 2? Send it again.`,
    (s) =>
      J(
        ends(90),
        over(s, 0.3, 90, '1'),
        s > 1.6 && s < 2.5 && sq(90 + 110 * grow(s, 1.6, 2.5), 90, 2),
        s > 2.5 && s < 4.2 && tag(s, 2.5, 200, 40, 'Lost', 17),
        over(s, 2.9, 90, 'got 1', 0, true),
        over(s, 5, 90, '2 again'),
        over(s, 6.6, 90, 'got 2', 0, true),
        range(2).map((i) => sq(150 + i * 60, 196, i + 1, s > (i ? 6.1 : 1.4) ? 'mint' : 'card')),
        fade(s, 7.8, 180, 268, 'Complete', 18),
      ),
  ],
  [
    'The price: waiting',
    9.5,
    `Piece 2 is missing. So 3 and 4 must wait, even though they are already here. This is ${term('hol', 'head-of-line blocking')}.`,
    (s) =>
      J(
        [1, 2, 3, 4].map((n, i) => {
          const miss = n === 2 && s < 6;
          return miss
            ? `<rect x="${75 + i * 64}" y="84" width="44" height="44" rx="14" fill="none" stroke="#a83a74" stroke-width="2" stroke-dasharray="5 4"/>`
            : sq(97 + i * 64, 106, n, n === 1 || s > 6 ? 'mint' : 'butter');
        }),
        fade(s, 1.2, 192, 62, s < 6 ? 'Ready, but waiting' : 'All delivered', 16),
        bar(60, 180, 240, 18, 'card'),
        bar(60, 180, 240 * grow(s, 1, 6), 18, 'hot'),
        txt(180, 232, s < 6 ? 'Your video is frozen' : 'And it moves again', 18, s < 6 ? ALERT : ''),
      ),
  ],
  [
    'Not too fast',
    9.5,
    `TCP starts slowly and speeds up. When pieces get lost, the road is full, so it slows down. This is ${term('congestion', 'congestion control')}.`,
    (s) => {
      const f = (x: number) =>
        x < 0.25
          ? 20 + 600 * x * x * 4 * 0.9
          : x < 0.3
            ? 155 - (x - 0.25) * 1500
            : x < 0.62
              ? 80 + (x - 0.3) * 260
              : x < 0.67
                ? 163 - (x - 0.62) * 1500
                : 88 + (x - 0.67) * 240;
      const end = Math.max(1, Math.round(80 * grow(s, 0.4, 6.5)));
      return J(
        wire([40, 250], [330, 250]),
        wire([40, 250], [40, 50]),
        txt(66, 42, 'Speed', 14),
        `<path d="M40 ${250 - f(0)}${range(end)
          .map((i) => `L${40 + ((i + 1) / 80) * 280} ${250 - f((i + 1) / 80)}`)
          .join('')}" fill="none" stroke="#ec7fae" stroke-width="4" stroke-linejoin="round"/>`,
        fade(s, 3, 120, 74, 'Loss, slow down', 14.5, ALERT),
        fade(s, 5, 232, 66, 'Again', 14.5, ALERT),
        fade(s, 6.6, 180, 290, 'Always looking for the best speed', 16),
      );
    },
  ],
  [
    'UDP: just send',
    8.5,
    `${term('udp', 'UDP')} does none of this. No hello, no numbers, no second try. It sends, and hopes. So it is quick and simple.`,
    (s) =>
      J(
        ends(100),
        range(9).map((i) =>
          i === 4 ? s > 2.4 && s < 3.2 && sq(90 + 100 * grow(s, 2.4, 3.2), 100, 5, 'peach') : over(s, 0.4 + i * 0.5, 100, `${i + 1}`, 1, false, 0.9),
        ),
        s > 3.2 && s < 5.4 && tag(s, 3.2, 180, 48, '5 is lost', 16),
        fade(s, 5.6, 180, 200, 'Nobody asks for it again', 17),
      ),
  ],
  [
    'Why would you want that?',
    9.5,
    'In a video call, a piece from two seconds ago is useless. Better to skip it and show what is happening now.',
    (s) =>
      J(
        ['TCP', 'UDP'].map((t, r) => {
          const y = 90 + r * 130;
          const stuck = r === 0;
          const n = Math.floor(s / 0.9);
          const shown = stuck ? Math.min(n, n < 7 ? 2 : n - 3) : n;
          return J(
            txt(40, y + 6, t, 18),
            range(6).map((i) => {
              const lost = i === 2;
              const on = i < shown;
              return node(96 + i * 46, y, lost && on && !stuck ? '' : on ? `${i + 1}` : '', {
                c: on ? (lost && !stuck ? 'peach' : 'mint') : 'card',
                w: 38,
                h: 50,
                z: 16,
              });
            }),
            fade(s, 3, 210, y + 50, stuck ? 'Waits for 3, falls behind' : 'Skips 3, stays live', 15, stuck ? ALERT : ''),
          );
        }),
      ),
  ],
  [
    'Which one?',
    9,
    'Ask one question: is a missing piece worse, or a late one? That decides it almost every time.',
    (s) =>
      J(
        [
          ['Web pages', 'TCP', 'mint'],
          ['Payments', 'TCP', 'mint'],
          ['Video calls', 'UDP', 'hot'],
          ['Fast games', 'UDP', 'hot'],
          ['DNS lookups', 'UDP, mostly', 'hot'],
        ].map(
          ([a, b, c], i) =>
            s > 0.3 + i * 1.1 &&
            `<g opacity="${show(s, 0.3 + i * 1.1)}">${node(110, 50 + i * 62, a, { c: 'card', w: 170, h: 48, z: 16 })}${node(272, 50 + i * 62, b, { c, w: 128, h: 48, z: 16 })}</g>`,
        ),
      ),
  ],
  [
    'Best of both',
    10,
    `${term('quic', 'QUIC')} starts with UDP and adds back only the useful parts. One lost piece delays only its own file. HTTP/3 uses it.`,
    (s) =>
      J(
        ['Page', 'Photo', 'Font'].map((t, r) => {
          const y = 76 + r * 78;
          return J(
            txt(46, y + 6, t, 16),
            range(5).map((i) => {
              const a = 0.4 + i * 0.7 + r * 0.15,
                lost = r === 1 && i === 1,
                wait = r === 1 && i > 1 && s < 6;
              return s > (lost ? 6 : a)
                ? sq(110 + i * 50, y, i + 1, wait ? 'butter' : 'mint', show(s, lost ? 6 : a))
                : lost && s > 1.4
                  ? txt(160, y + 6, '?', 20, ALERT)
                  : '';
            }),
          );
        }),
        fade(s, 4.4, 180, 300, s < 6.4 ? 'Only the photo waits' : 'Done', 17),
      ),
    'https',
  ],
  [
    'Recap',
    10,
    'In an interview, do not just say UDP is faster. Say what it leaves out, and why that is fine for your case.',
    recap([
      ['Ask', 'is late worse than lost?'],
      ['Lost is worse', 'TCP: pages, files, mail'],
      ['Late is worse', 'UDP: calls, live games'],
      ['TCP costs', 'a hello, and waiting'],
      ['UDP costs', 'you handle what is lost'],
      ['HTTP/3', 'QUIC, built on UDP'],
    ]),
  ],
];

export const story: Story = {
  title: 'TCP and UDP',
  summary: 'Make sure it arrives, or just send it',
  scenes: SCENES,
  more: [
    ['#tcpudp-interview', 'Interview questions'],
    ['#request', 'Watch life of a request'],
  ],
};
