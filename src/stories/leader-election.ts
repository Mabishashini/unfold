import { term } from '../content/terms';
import { recap, show, srv, tag, txt, type Mood, type Point, type Scene, type Story } from '../draw';
import { ALERT, dot, fade, J, node, range, trip, wire } from './kit';

/** Three servers in a triangle, or five in a ring. */
const P3: Point[] = [
  [180, 70],
  [74, 214],
  [286, 214],
];
const box = (s: number, i: number, label: string, c = 'sky', m: Mood = 'ok') => srv(P3[i][0], P3[i][1] - 40, s, m, label, 0.95, c);
const links = () => J(wire([156, 116], P3[1]), wire([204, 116], P3[2]), wire([110, 214], [250, 214]));
const E: Point[] = [
  [150, 100],
  [98, 172],
  [210, 100],
  [262, 172],
  [112, 206],
  [248, 206],
];

const SCENES: Scene[] = [
  [
    'Someone must be in charge',
    8,
    'Three servers run the same nightly job, so one failure is no problem. But then every user gets three emails.',
    (s) =>
      J(
        [70, 180, 290].map((x, i) =>
          J(
            wire([x, 140], [180, 236]),
            srv(x, 50, s, 'ok', '', 0.95),
            trip(
              s,
              0.8 + i * 0.7,
              [
                [x, 140],
                [180, 236],
              ],
              'email',
              1,
              1.1,
            ),
          ),
        ),
        node(180, 258, 'Asha', { c: 'mint', w: 110 }),
        s > 4 && tag(s, 4, 180, 312, '3 copies of the same email', 16),
      ),
  ],
  [
    '',
    8,
    `So they choose a ${term('electedleader', 'leader')}. It does the work, and sends a small ${term('heartbeat', 'heartbeat')} to say: I am still here.`,
    (s) =>
      J(
        links(),
        box(s, 0, '', 'lav'),
        box(s, 1, 'Follower'),
        box(s, 2, 'Follower'),
        txt(180, 22, 'Leader', 15),
        range(4).map((i) => J(trip(s, 0.6 + i * 1.7, [E[0], E[1]], 'here', 1, 0.9), trip(s, 0.6 + i * 1.7, [E[2], E[3]], 'here', 1, 0.9))),
      ),
  ],
  [
    'When the leader goes quiet',
    8,
    'The heartbeats stop. The others cannot see why. They wait a moment, and then decide the leader is gone.',
    (s) =>
      J(
        links(),
        box(s, 0, '', 'lav', s > 1.6 ? 'dead' : 'ok'),
        box(s, 1, 'Follower'),
        box(s, 2, 'Follower'),
        trip(s, 0.3, [E[0], E[1]], 'here', 1, 0.9),
        trip(s, 0.3, [E[2], E[3]], 'here', 1, 0.9),
        s > 2 && s < 5.4 && txt(180, 300, `Silent for ${(s - 1.6).toFixed(1)} s`, 18),
        s > 5.4 && tag(s, 5.4, 180, 300, 'Time for a new one', 17),
      ),
  ],
  [
    '',
    9,
    `One of them asks for votes. With more than half of all servers, including itself, it wins. That is a ${term('majority', 'majority')}.`,
    (s) => {
      const won = s > 5;
      return J(
        links(),
        box(s, 0, '', 'sky', 'dead'),
        box(s, 1, won ? 'New leader' : 'Candidate', won ? 'lav' : 'butter'),
        box(s, 2, 'Follower'),
        trip(s, 0.8, [E[4], E[5]], 'vote for me?', 0, 1.3),
        trip(s, 2.6, [E[5], E[4]], 'yes', 1, 1.2),
        s > 4 && tag(s, 4, 180, 312, '2 of 3 votes', 18),
      );
    },
  ],
  [
    '',
    8.5,
    'What if two ask at the same moment? Votes split, and nobody wins. So each waits a random time before it asks.',
    (s) =>
      J(
        node(180, 40, 'Both ask at once', { c: 'peach', w: 180, o: s < 4 ? 1 : 0.4 }),
        txt(180, 84, '2 votes, 2 votes, no winner', 15, ALERT),
        range(4).map((i) => {
          const w = [3.1, 1.2, 2.4, 3.6][i],
            k = Math.max(0, Math.min(1, (s - 3) / w)),
            y = 124 + i * 42,
            first = i === 1 && s > 4.2;
          return (
            s > 2.6 &&
            J(
              txt(50, y + 17, `Server ${i + 1}`, 14),
              `<rect x="96" y="${y}" width="230" height="26" rx="10" fill="var(--card)"/><rect x="96" y="${y}" width="${230 * Math.min(k, s > 4.2 ? 1.2 / w + 0.001 : 1)}" height="26" rx="10" fill="var(--${i === 1 ? 'hot' : 'lav'})"/>`,
              first && txt(211, y + 18, 'asks first', 14),
            )
          );
        }),
        fade(s, 5.2, 180, 318, 'One is almost always first', 16),
      ),
  ],
  [
    'Avoiding two leaders',
    9.5,
    `The old leader wakes up, still in charge, it thinks. Each election has a number, a ${term('termnum', 'term')}. The lower one steps down.`,
    (s) => {
      const down = s > 5.4;
      return J(
        links(),
        box(s, 0, '', down ? 'sky' : 'lav'),
        box(s, 1, '', 'lav'),
        box(s, 2, ''),
        txt(180, 22, down ? 'Follower' : 'Old leader, term 4', 15),
        txt(74, 276, 'Leader, term 5', 15),
        txt(286, 276, 'Term 5', 15),
        trip(s, 0.8, [E[2], E[3]], 'term 4', 0, 1.3),
        trip(s, 2.6, [E[3], E[2]], 'it is 5 now', 1, 1.4),
        down && tag(s, 5.4, 180, 320, 'Steps down', 17),
      );
    },
  ],
  [
    '',
    8.5,
    'Why an odd number? Three servers survive one failure. Four also survive only one. Five survive two.',
    (s) =>
      J(
        [
          [3, 1],
          [4, 1],
          [5, 2],
        ].map(([n, f], i) => {
          const y = 74 + i * 86,
            on = show(s, 0.4 + i * 1.6);
          return `<g opacity="${on}">${range(n)
            .map((k) => dot(50 + k * 38, y, 14, k < f ? '#e6c3d4' : '#b59be8'))
            .join('')}${txt(294, y + 6, `survives ${f}`, 17)}</g>`;
        }),
        fade(s, 5.6, 180, 318, 'More than half must be alive', 16),
      ),
  ],
  [
    '',
    9,
    `The leader’s changes need a majority too. Once most servers have saved one, it is safe. ${term('raft', 'Raft')} works this way.`,
    (s) =>
      J(
        links(),
        box(s, 0, '', 'lav'),
        box(s, 1, 'saved', s > 2.2 ? 'mint' : 'sky'),
        box(s, 2, s > 5.4 ? 'saved' : 'slow', s > 5.4 ? 'mint' : 'sky'),
        txt(180, 22, 'Leader: x = 5', 15),
        trip(s, 0.6, [E[0], E[1]], 'x = 5', 1, 1.2),
        trip(s, 0.6, [E[2], E[3]], 'x = 5', 0, 4.6),
        trip(s, 2.4, [E[1], E[0]], 'ok', 0, 1),
        s > 3.8 && tag(s, 3.8, 180, 312, '2 of 3 have it, so it counts', 16),
      ),
  ],
  [
    '',
    8.5,
    `Do not build this yourself. Tools such as ${term('etcd', 'etcd and ZooKeeper')} do it for you. Your servers just ask: may I lead?`,
    (s) =>
      J(
        [70, 180, 290].map((x, i) =>
          J(
            wire([x, 214], [180, 104]),
            srv(x, 214, s, 'ok', i === 0 && s > 3 ? 'Leader' : 'Waiting', 0.9, i === 0 && s > 3 ? 'lav' : 'sky'),
            trip(
              s,
              0.6 + i * 0.35,
              [
                [x, 214],
                [180, 106],
              ],
              'me?',
              0,
              1,
            ),
          ),
        ),
        node(180, 76, 'etcd', { c: 'butter', w: 150, h: 60, z: 18, sub: 'one lock, 10 seconds' }),
        trip(
          s,
          2.2,
          [
            [180, 106],
            [70, 214],
          ],
          'yes',
          1,
          0.9,
        ),
        fade(s, 4.4, 180, 336, 'Must renew it, or someone else leads', 14),
      ),
  ],
  [
    'Recap',
    10,
    'In an interview, say what happens when the leader dies, and how you make sure there are never two.',
    recap([
      ['Leader', 'one does the work'],
      ['Heartbeat', 'I am still here'],
      ['Majority', 'more than half agree'],
      ['Random wait', 'avoids split votes'],
      ['Term', 'old leaders step down'],
      ['Tools', 'use etcd, not your own'],
    ]),
  ],
];

export const story: Story = {
  title: 'Leader election',
  summary: 'Agreeing on who is in charge',
  scenes: SCENES,
  more: [
    ['#leader-interview', 'Interview questions'],
    ['#repl', 'Watch replication'],
  ],
};
