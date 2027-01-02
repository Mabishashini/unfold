import { term } from '../content/terms';
import { recap, srv, tag, txt, type Mood, type Point, type Scene, type Story } from '../draw';
import { ALERT, bar, dot, fade, grow, J, node, range, trip, wire } from './kit';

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
    `One of them asks: may I lead? It needs yes from more than half of all servers, its own vote included. This is a ${term('majority', 'majority')}.`,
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
    11.5,
    'What if both ask at once? Each votes for itself: one vote each, and nobody has 2 of 3. So each waits a random time, then asks again.',
    (s) => {
      const again = s > 4.8;
      const asks = s > 6.4;
      const won = s > 9.2;
      const wait = (i: number, k: number) =>
        again &&
        !won &&
        J(
          bar(P3[i][0] - 54, 292, 108, 16, 'card'),
          bar(P3[i][0] - 54, 292, 108 * k, 16, 'hot'),
          txt(P3[i][0], 330, i === 1 && asks ? 'asks first' : 'waiting', 14),
        );
      const label = (i: number) => (!again ? 'Candidate' : i === 1 ? (won ? 'New leader' : asks ? 'Candidate' : 'Follower') : 'Follower');
      const colour = (i: number) => (!again ? 'butter' : i === 1 ? (won ? 'lav' : asks ? 'butter' : 'sky') : 'sky');
      return J(
        links(),
        box(s, 0, '', 'sky', 'dead'),
        box(s, 1, label(1), colour(1)),
        box(s, 2, label(2), colour(2)),
        trip(
          s,
          0.5,
          [
            [112, 200],
            [248, 200],
          ],
          'vote?',
          0,
          1.2,
        ),
        trip(
          s,
          0.5,
          [
            [248, 232],
            [112, 232],
          ],
          'vote?',
          0,
          1.2,
        ),
        s > 2 && !again && [1, 2].map((i) => txt(P3[i][0], 300, '1 vote', 17)),
        s > 2.4 && !again && tag(s, 2.4, 180, 146, 'No winner', 17),
        wait(1, grow(s, 4.8, 6.4)),
        wait(2, 0.45 * grow(s, 4.8, 6.4)),
        trip(s, 6.5, [E[4], E[5]], 'vote?', 0, 1.2),
        trip(s, 7.9, [E[5], E[4]], 'yes', 1, 1.2),
        s > 9.2 && tag(s, 9.2, 180, 316, '2 of 3 votes', 18),
      );
    },
  ],
  [
    'Avoiding two leaders',
    9.5,
    `The old leader wakes up and thinks it still leads. So each election has a number, a ${term('termnum', 'term')}. The lower number must step down.`,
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
    10,
    'Why an odd number? Most of 3 is 2, but most of 4 is 3. So a fourth server does not let you lose one more.',
    (s) => {
      const down = s > 5.6 ? 2 : s > 2.6 ? 1 : 0;
      return J(
        txt(180, 42, ['All are running', 'One fails', 'Two fail'][down], 19, down ? ALERT : ''),
        txt(304, 74, '', 14),
        [3, 4, 5].map((n, i) => {
          const y = 104 + i * 88;
          const need = Math.floor(n / 2) + 1;
          const works = n - down >= need;
          return J(
            range(n).map((k) => dot(28 + k * 34, y, 14, k < down ? '#e6c3d4' : '#b59be8')),
            range(down).map((k) => `<path d="M${22 + k * 34} ${y - 6}l12 12m0 -12l-12 12" stroke="#a83a74" stroke-width="3" stroke-linecap="round"/>`),
            txt(222, y + 5, `needs ${need}`, 16),
            node(304, y, works ? 'works' : 'stops', { c: works ? 'mint' : 'peach', w: 84, h: 44 }),
          );
        }),
        fade(s, 7.2, 180, 340, 'Four is no safer than three', 16),
      );
    },
  ],
  [
    '',
    9,
    `The leader’s changes need a majority too. Once most servers have saved a change, losing one server cannot lose it. ${term('raft', 'Raft')} works this way.`,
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
    'cap',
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
    'dist-locks',
  ],
  [
    'Recap',
    10,
    'In an interview, say what happens when the leader dies, and why an old leader that wakes up can do no harm.',
    recap([
      ['Silence', 'may be a crash, or network'],
      ['To win', 'more than half of all'],
      ['Random wait', 'so two do not tie'],
      ['Old leader', 'lower term, nobody obeys'],
      ['Group size', '3 or 5, not 4'],
      ['In real life', 'use etcd or ZooKeeper'],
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
