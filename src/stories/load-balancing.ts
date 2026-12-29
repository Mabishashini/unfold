import { term } from '../content/terms';
import { balancer, card, ease, go, mix, people, pill, rain, recap, seg, show, srv, tag, txt, type Mood, type Point, type Scene, type Story } from '../draw';
import { fan, spread, SX, SY, toLB, U } from './server-kit';

const DOT = '#ec7fae';
const wire = (a: Point, b: Point) => `<path d="M${a}L${b}" stroke="var(--line)" stroke-width="1.4"/>`;
const servers = (s: number, moods: Mood[] = [], names = ['Server 1', 'Server 2', 'Server 3']) => SX.map((x, i) => srv(x, SY, s, moods[i], names[i])).join('');
const setup = (s: number, extra: string, moods?: Mood[], names?: string[]) => toLB + fan(SX) + extra + people(s) + balancer() + servers(s, moods, names);

/** A numbered request travels from the users, through the balancer, to one server. */
const send = (s: number, start: number, label: string, x: number) =>
  go(s, start, start + 0.6, U, [180, 112], label, 1) + go(s, start + 0.65, start + 1.4, [180, 146], [x, SY], label, 1);

/** Open requests shown as small dots under a server. */
const load = (x: number, n: number) => Array.from({ length: n }, (_, i) => `<circle cx="${x - (n - 1) * 7 + i * 14}" cy="332" r="5" fill="${DOT}"/>`).join('');

const SCENES: Scene[] = [
  [
    'Why you need one',
    6.5,
    'You have three servers. But everyone goes to the first one, and the other two do nothing.',
    (s) =>
      SX.map((x) => wire(U, [x, SY])).join('') +
      rain(s, 0.2, 60, 0.1, U, [SX[0], SY], 16) +
      people(s) +
      servers(s, [s > 1.8 ? 'stress' : 'ok']) +
      (s > 2.6 ? txt(SX[1], 332, 'Idle', 14) + txt(SX[2], 332, 'Idle', 14) : ''),
  ],
  [
    '',
    7,
    `A ${term('lb', 'load balancer')} gives everyone one address. It takes each request and picks a server for it.`,
    (s) => setup(s, spread(s, 0.4, 36, 0.18, SX)),
  ],
  [
    'How it picks',
    7,
    `The simplest rule is ${term('rr', 'round robin')}. Servers take turns: one, two, three, then back to one.`,
    (s) => setup(s, '') + [0, 1, 2, 3].map((i) => send(s, 0.4 + i * 1.4, String(i + 1), SX[i % 3])).join(''),
  ],
  [
    '',
    7.5,
    `If one server is bigger, ${term('wrr', 'weighted round robin')} sends it a bigger share.`,
    (s) => {
      const xs = [110, 270];
      return (
        toLB +
        fan(xs, 206) +
        spread(s, 0.4, 36, 0.18, [110, 110, 110, 270]) +
        people(s) +
        balancer() +
        srv(110, 194, s, 'ok', 'Weight 3', 1.35) +
        srv(270, SY, s, 'ok', 'Weight 1')
      );
    },
  ],
  [
    '',
    9,
    `Some requests take longer than others. ${term('least', 'Least connections')} picks the server with the fewest still open.`,
    (s) => {
      const open = [4, s > 3 ? 2 : 1, 3];
      return (
        setup(s, '') + open.map((n, i) => load(SX[i], n)).join('') + send(s, 1.5, 'New', SX[1]) + (s > 3.2 ? tag(s, 3.2, SX[1], 192, 'Fewest open', 14) : '')
      );
    },
  ],
  [
    '',
    7.5,
    `${term('hash', 'IP hash')} always sends the same user to the same server. Useful when that server remembers something about them.`,
    (s) => setup(s, '') + [0, 1, 2].map((i) => send(s, 0.4 + i * 2, 'Asha', SX[2])).join('') + (s > 2 ? tag(s, 2, SX[2] - 6, 332, 'Always here', 13) : ''),
  ],
  [
    '',
    8,
    `Checking many servers is slow. ${term('p2c', 'Power of two choices')} looks at two at random and takes the less busy one.`,
    (s) => {
      const xs = [40, 110, 180, 250, 320],
        busy = [3, 4, 1, 3, 2],
        look = s > 1.2;
      return (
        toLB +
        fan(xs, 224) +
        people(s) +
        balancer() +
        xs
          .map(
            (x, i) =>
              `<g opacity="${look && i !== 1 && i !== 2 ? 0.35 : 1}">${srv(x, 224, s, 'ok', '', 0.8)}</g>` +
              Array.from(
                { length: busy[i] + (i === 2 && s > 4.4 ? 1 : 0) },
                (_, k) => `<circle cx="${x}" cy="${306 + k * 12}" r="4.5" fill="${DOT}" opacity="${look && i !== 1 && i !== 2 ? 0.35 : 1}"/>`,
              ).join(''),
          )
          .join('') +
        go(s, 3.4, 4.4, [180, 146], [180, 224], 'New', 1)
      );
    },
  ],
  [
    'Layer 4 and layer 7',
    7.5,
    `A ${term('l4', 'layer 4')} balancer sees only addresses and ports. It is fast, but it cannot read the request.`,
    (s) =>
      setup(s, '') +
      card(16, 96, 82, ['IP', 'port'], show(s, 0.6), 'butter') +
      go(s, 1.4, 2.4, U, [180, 112], '? ? ?') +
      go(s, 2.5, 3.5, [180, 146], [SX[0], SY], '? ? ?') +
      go(s, 4, 5, U, [180, 112], '? ? ?') +
      go(s, 5.1, 6.1, [180, 146], [SX[2], SY], '? ? ?'),
  ],
  [
    '',
    8.5,
    `A ${term('l7', 'layer 7')} balancer reads the request, so it can send each path to the right servers.`,
    (s) =>
      setup(s, '', [], ['/api', '/images', '/pay']) +
      ['/images', '/pay', '/api']
        .map((p, i) => {
          const x = [SX[1], SX[2], SX[0]][i],
            a = 0.4 + i * 2.2;
          return go(s, a, a + 0.8, U, [180, 112], p, 1) + go(s, a + 0.9, a + 1.8, [180, 146], [x, SY], p, 1);
        })
        .join(''),
  ],
  [
    'When things go wrong',
    8,
    `Every few seconds it sends a ${term('health', 'health check')}. A server that stops answering gets no more requests.`,
    (s) => {
      const dead = s > 2.2,
        out = s > 4.4;
      return (
        setup(
          s,
          (out ? spread(s, 4.6, 24, 0.17, [SX[0], SX[2]]) : '') + [0, 1, 2].map((i) => go(s, 0.5 + i * 0.05, 1.5, [180, 146], [SX[i], SY], 'OK?')).join(''),
          ['ok', dead ? 'dead' : 'ok', 'ok'],
          ['Server 1', out ? 'Removed' : 'Server 2', 'Server 3'],
        ) + (s > 2.8 && !out ? go(s, 2.8, 3.6, [180, 146], [SX[1], SY], 'OK?') + tag(s, 3.6, SX[1], 192, 'No answer', 14) : '')
      );
    },
  ],
  [
    '',
    8.5,
    `Updating a server? ${term('drain', 'Connection draining')} stops new requests to it and lets the open ones finish first.`,
    (s) => {
      const left = s < 1.4 ? 3 : s < 2.8 ? 2 : s < 4.2 ? 1 : 0;
      return (
        setup(s, spread(s, 0.6, 42, 0.17, [SX[0], SX[2]]), ['ok', left ? 'ok' : 'sleep', 'ok'], ['Server 1', left ? 'Draining' : '', 'Server 3']) +
        (left ? load(SX[1], left) : tag(s, 4.2, SX[1], 316, 'Safe to update', 13))
      );
    },
  ],
  [
    '',
    8.5,
    `The balancer can fail too. So run two: a standby takes over the same ${term('vip', 'virtual IP')}, and users notice almost nothing.`,
    (s) => {
      const down = s > 1.8,
        k = ease(seg(s, 2.6, 3.6)),
        up = k === 1;
      const one = (x: number, label: string, color: string, o = 1) =>
        `<g opacity="${o}"><rect x="${x - 58}" y="112" width="116" height="34" rx="17" fill="var(--${color})"/>${txt(x, 134, label, 14)}</g>`;
      const x = up ? 256 : 104;
      return (
        wire(U, [x, 112]) +
        SX.map((q) => wire([x, 146], [q, SY])).join('') +
        (down && !up
          ? ''
          : rain(s, up ? 3.7 : 0.1, up ? 40 : 14, 0.12, U, [x, 112], 6, 0.5) +
            SX.map((q, i) => rain(s, (up ? 4.1 : 0.5) + i * 0.12, up ? 14 : 4, 0.36, [x, 146], [q, SY], 0, 0.6)).join('')) +
        people(s) +
        one(104, down ? 'Down' : 'Active', 'lav', down ? 0.4 : 1) +
        one(256, up ? 'Active' : 'Standby', up ? 'lav' : 'butter') +
        pill(mix(104, 256, k), 172, 'one address', 1) +
        servers(s)
      );
    },
  ],
  [
    'Recap',
    10,
    'In an interview, name the rule you would use and why, and say what happens if the balancer itself fails.',
    recap([
      ['Round robin', 'take turns'],
      ['Least connections', 'fewest open wins'],
      ['IP hash', 'same user, same server'],
      ['Layer 4', 'fast, sees addresses'],
      ['Layer 7', 'reads the request'],
      ['Standby', 'takes over if it fails'],
    ]),
  ],
];

export const story: Story = {
  title: 'Load balancing',
  summary: 'Who gets which request',
  color: 'sky',
  scenes: SCENES,
  covers: [
    'One address, many servers',
    'Round robin, weights, least connections, IP hash, two choices',
    'Fast and simple, or smart',
    'Health checks, draining, a standby',
    'Six lines to remember',
  ],
  more: [
    ['#lb-interview', 'Interview questions'],
    ['#scaling', 'Watch scaling first'],
  ],
};
