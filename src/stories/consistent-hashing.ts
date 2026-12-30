import { term } from '../content/terms';
import { recap, show, tag, txt, type Scene, type Story } from '../draw';
import { ALERT, dot, fade, grow, J, node, range } from './kit';

const CX = 180,
  CY = 156,
  RAD = 104;
const COLORS: Record<string, string> = { A: '#b59be8', B: '#7fcfa8', C: '#ecb84f', D: '#ec7fae' };
type Place = { id: string; at: number };
/** A point on the ring. 0 is the top, and values go clockwise up to 1. */
const on = (t: number, r = RAD): [number, number] => [CX + r * Math.sin(t * 2 * Math.PI), CY - r * Math.cos(t * 2 * Math.PI)];
const SERVERS: Place[] = [
  { id: 'A', at: 0.08 },
  { id: 'B', at: 0.42 },
  { id: 'C', at: 0.75 },
];
const WITH_D: Place[] = [...SERVERS, { id: 'D', at: 0.58 }];
const KEYS = [0.02, 0.15, 0.22, 0.31, 0.38, 0.47, 0.53, 0.56, 0.64, 0.7, 0.82, 0.93];
/** The first server at or after `t`, going clockwise. */
const owner = (t: number, servers: Place[]) => [...servers].sort((a, b) => ((a.at - t + 1) % 1) - ((b.at - t + 1) % 1))[0].id;
const ring = (servers: Place[], o: { keys?: number; dead?: string; big?: boolean } = {}) =>
  J(
    `<circle cx="${CX}" cy="${CY}" r="${RAD}" fill="none" stroke="var(--line)" stroke-width="3"/>`,
    KEYS.slice(0, o.keys ?? KEYS.length).map((t) => {
      const [x, y] = on(t);
      return dot(
        x,
        y,
        7,
        COLORS[
          owner(
            t,
            servers.filter((v) => v.id !== o.dead),
          )
        ],
      );
    }),
    servers.map((v) => {
      const [x, y] = on(v.at);
      return `<g opacity="${v.id === o.dead ? 0.25 : 1}">${dot(x, y, o.big === false ? 11 : 18, COLORS[v.id])}${o.big === false ? '' : txt(x, y + 6, v.id, 16)}</g>`;
    }),
  );
/** The path a key takes around the ring to its server. */
const arc = (from: number, to: number, k: number, color = '#4b2340') => {
  const span = ((to - from + 1) % 1) * k,
    [x1, y1] = on(from, RAD - 20),
    [x2, y2] = on(from + span, RAD - 20);
  return `<path d="M${x1} ${y1}A${RAD - 20} ${RAD - 20} 0 ${span > 0.5 ? 1 : 0} 1 ${x2} ${y2}" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round"/>`;
};
const grid = (s: number, n: number, after: number) =>
  range(12).map((k) => {
    const x = 60 + (k % 4) * 80,
      y = 84 + Math.floor(k / 4) * 62,
      moved = after && k % n !== k % after;
    return J(
      `<g opacity="${show(s, 0.2 + k * 0.08)}">`,
      node(x, y, `key ${k}`, {
        c: after && s > 2 ? (moved ? 'hot' : 'mint') : 'card',
        w: 70,
        h: 48,
        z: 14,
        sub: `server ${after && s > 2 ? k % after : k % n}`,
      }),
      '</g>',
    );
  });

const SCENES: Scene[] = [
  [
    'The problem',
    7.5,
    'You have 3 cache servers. An easy rule: take the key’s number, divide by 3, and use the remainder.',
    (s) => J(txt(180, 40, 'key % 3', 22), grid(s, 3, 0), fade(s, 3, 180, 290, 'Even and simple', 17)),
  ],
  [
    '',
    8.5,
    'Now add a fourth server. The rule becomes divide by 4, and 9 of these 12 keys suddenly belong somewhere else.',
    (s) =>
      J(
        txt(180, 40, s > 2 ? 'key % 4' : 'key % 3', 22),
        grid(s + 2, 3, s > 2 ? 4 : 0),
        s > 4 && tag(s, 4, 180, 290, '9 of 12 moved', 18),
        fade(s, 5.4, 180, 330, 'Almost every lookup misses', 15, ALERT),
      ),
  ],
  [
    'The ring',
    8,
    `${term('conshash', 'Consistent hashing')} puts the servers on a circle. The hash of a server’s name gives its place.`,
    (s) =>
      J(
        `<circle cx="${CX}" cy="${CY}" r="${RAD}" fill="none" stroke="var(--line)" stroke-width="3"/>`,
        SERVERS.map((v, i) => {
          const k = grow(s, 0.8 + i * 1.2, 1.6 + i * 1.2),
            [x, y] = on(v.at, RAD * (0.2 + 0.8 * k));
          return `<g opacity="${k}">${dot(x, y, 18, COLORS[v.id])}${txt(x, y + 6, v.id, 16)}</g>`;
        }),
        fade(s, 5, 180, 312, 'Servers A, B and C', 17),
      ),
  ],
  [
    '',
    8.5,
    'Keys go on the same circle. To find a key’s server, walk clockwise until you meet one.',
    (s) => {
      const list: [number, number][] = [
          [0.22, 0.42],
          [0.53, 0.75],
          [0.93, 0.08],
        ],
        i = Math.min(2, Math.floor(s / 2.6)),
        k = grow(s, i * 2.6 + 0.4, i * 2.6 + 1.8);
      return J(
        ring(SERVERS),
        arc(list[i][0], list[i][1], k),
        txt(180, 162, k > 0.95 ? `Server ${'BCA'[i]}` : 'Clockwise', 18),
        fade(s, 1, 180, 312, 'Dots show which server owns each key', 15),
      );
    },
  ],
  [
    '',
    9,
    'Add server D. Only the keys just before it move, from C to D. Everything else stays where it was.',
    (s) => {
      const d = s > 1.6;
      return J(
        ring(d ? WITH_D : SERVERS),
        d && arc(0.42, 0.58, grow(s, 2, 3.2), '#ec7fae'),
        txt(180, 162, d ? '3 keys moved' : 'Before', 18),
        s > 4.4 && tag(s, 4.4, 180, 306, '3 of 12, not 9 of 12', 17),
      );
    },
  ],
  [
    '',
    8.5,
    'If a server dies, its keys go to the next one clockwise. The other servers notice nothing.',
    (s) => {
      const x = s > 1.8;
      return J(
        ring(WITH_D, { dead: x ? 'B' : undefined }),
        x && arc(0.42, 0.58, grow(s, 2.2, 3.2), '#ec7fae'),
        txt(180, 162, x ? 'B is gone' : 'All well', 18),
        fade(s, 3.6, 180, 312, 'D takes over B’s keys', 17),
      );
    },
  ],
  [
    'Making it fair',
    8,
    'There is a catch. With few servers, the gaps are uneven, so one may get far more keys than the others.',
    (s) => {
      const bad: Place[] = [
          { id: 'A', at: 0.08 },
          { id: 'B', at: 0.18 },
          { id: 'C', at: 0.9 },
        ],
        n = (id: string) => KEYS.filter((t) => owner(t, bad) === id).length;
      return J(
        ring(bad),
        ['A', 'B', 'C'].map((id, i) => fade(s, 1.4 + i * 0.7, 80 + i * 100, 308, `${id}: ${n(id)} keys`, 17, id === 'C' ? ALERT : '')),
      );
    },
  ],
  [
    '',
    9,
    `The fix is ${term('vnode', 'virtual nodes')}. Put each server on the ring many times, and the shares even out.`,
    (s) => {
      const n = Math.min(12, 3 + Math.floor(Math.max(0, s - 1) * 2.4)),
        many = range(n).map((i) => ({ id: 'ABC'[i % 3], at: (0.04 + i * 0.381966) % 1 }));
      return J(
        ring(many, { big: false }),
        txt(180, 150, `${Math.ceil(n / 3)} places`, 18),
        txt(180, 174, 'for each server', 15),
        fade(s, 5.4, 180, 312, 'Real systems use a hundred or more', 16),
      );
    },
  ],
  [
    '',
    8.5,
    'It also spreads out failure. When a server with many places dies, its keys are shared by all the others.',
    (s) => {
      const many = range(12).map((i) => ({ id: 'ABC'[i % 3], at: (0.04 + i * 0.381966) % 1 })),
        x = s > 2;
      return J(
        ring(many, { big: false, dead: x ? 'B' : undefined }),
        txt(180, 162, x ? 'B is gone' : 'All well', 18),
        fade(s, 3.4, 180, 312, 'A and C each take some', 17),
      );
    },
  ],
  [
    '',
    7.5,
    'You will find this in caches, in databases such as Cassandra, and in some load balancers.',
    (s) =>
      J(
        [
          ['Cache servers', 'few misses when you add one', 'lav'],
          ['Cassandra, DynamoDB', 'decides who holds a row', 'butter'],
          ['Load balancers', 'same user, same server', 'sky'],
        ].map(([a, b, c], i) => node(180, 74 + i * 88, a, { c, w: 270, h: 68, sub: b, z: 17, o: show(s, 0.4 + i * 1.3) })),
      ),
  ],
  [
    'Recap',
    10,
    'In an interview, draw the ring, add one server, and point at the few keys that move. Then mention virtual nodes.',
    recap([
      ['Simple hash', 'most keys move'],
      ['Ring', 'servers and keys'],
      ['Clockwise', 'next server owns it'],
      ['Add one', 'few keys move'],
      ['Virtual nodes', 'fair shares'],
      ['One dies', 'neighbours take over'],
    ]),
  ],
];

export const story: Story = {
  title: 'Consistent hashing',
  summary: 'Add a server without moving everything',
  scenes: SCENES,
  more: [
    ['#hash-interview', 'Interview questions'],
    ['#shard', 'Watch sharding'],
  ],
};
