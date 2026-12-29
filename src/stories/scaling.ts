import { balancer, db, ease, go, mix, people, pill, rain, recap, seg, srv, tag, txt, type Scene, type Story } from '../draw';
import { term } from '../content/terms';

import { SX, SY, U, fan, spread, toLB } from './server-kit';
const SCENES: Scene[] = [
  [
    'When one server is not enough',
    5.5,
    'Your app starts small. One server answers every request.',
    (s) =>
      `<path d="M180 64V196" stroke="var(--line)" stroke-width="1.4"/>` +
      rain(s, 0.4, 6, 0.8, U, [180, 200], 8, 1) +
      people(s) +
      srv(180, 200, s, 'ok', 'Server', 1.1),
  ],
  [
    '',
    6,
    'Then the app gets popular. One server can only do so much, so requests wait and start to fail.',
    (s) =>
      rain(s, 0.2, 60, 0.09, U, [180, 200], 44) +
      people(s) +
      srv(180, 200, s, s > 1.8 ? 'stress' : 'ok', 'Server', 1.1) +
      (s > 2.8 ? tag(s, 2.8, 180, 132, 'Too slow', 20) : ''),
  ],
  [
    'Two ways to grow',
    6.5,
    `Way one: a bigger machine, with more CPU and memory. This is ${term('vert', 'vertical scaling')}.`,
    (s) => {
      const k = ease(seg(s, 0.8, 2.4));
      return (
        rain(s, 0.2, 60, 0.1, U, [180, mix(200, 150, k)], 36, 0.7) +
        people(s) +
        srv(180, mix(216, 160, k), s, k < 0.6 ? 'stress' : 'ok', '', mix(1.1, 1.85, k)) +
        (s > 2.8 ? txt(56, 230, 'More CPU', 14) + txt(56, 252, 'More memory', 14) : '') +
        txt(180, 344, 'Same server, bigger', 15)
      );
    },
  ],
  [
    '',
    7,
    `Easy, with no code changes. But size has a limit, and one machine is a ${term('spof', 'single point of failure')}.`,
    (s) => {
      const d = s > 3;
      return (
        (d ? '' : rain(s, -0.6, 30, 0.12, U, [180, 160], 30, 0.7)) +
        people(s) +
        srv(180, 160, s, d ? 'dead' : 'ok', '', 1.85) +
        (d ? tag(s, 3, 180, 128, 'Everything stops', 20) : '')
      );
    },
  ],
  [
    '',
    6,
    `Way two: more machines that share the work. This is ${term('horiz', 'horizontal scaling')}.`,
    (s) => {
      const k = ease(seg(s, 0.6, 1.6)),
        q = ease(seg(s, 1.4, 2.4));
      return (
        people(s) +
        srv(mix(180, 66, k), SY, s, 'ok', 'Server 1') +
        `<g opacity="${k}">${srv(mix(420, 180, k), SY, s, 'ok', 'Server 2')}</g><g opacity="${q}">${srv(mix(420, 294, q), SY, s, 'ok', 'Server 3')}</g>` +
        (s > 3 ? txt(180, 140, 'But who gets which request?', 18) : '')
      );
    },
  ],
  [
    '',
    7,
    `A ${term('lb', 'load balancer')} stands in front and gives each server its share. Need more power? Add another server.`,
    (s) => toLB + fan(SX) + spread(s, 0.3, 40, 0.17, SX) + people(s) + balancer() + SX.map((x, i) => srv(x, SY, s, 'ok', 'Server ' + (i + 1))).join(''),
  ],
  [
    '',
    7.5,
    `If one server dies, a ${term('health', 'health check')} notices, and the others take its share. Users barely see it.`,
    (s) => {
      const d = s > 1.8,
        f = s > 3.2;
      return (
        toLB +
        fan(SX) +
        (f ? spread(s, 3.3, 30, 0.17, [66, 294]) : spread(s, -0.5, 18, 0.17, SX)) +
        people(s) +
        balancer() +
        SX.map((x, i) => srv(x, SY, s, i === 1 && d ? 'dead' : 'ok', i === 1 && d ? 'Down' : 'Server ' + (i + 1))).join('') +
        (d && !f ? tag(s, 1.8, 180, 186, 'No reply', 16) : '')
      );
    },
  ],
  [
    'Making it work',
    8,
    'One catch. Asha logs in on server 1, and only server 1 remembers. Her next request lands on server 2.',
    (s) => {
      return (
        toLB +
        fan([90, 270]) +
        people(s) +
        go(s, 0.4, 1.1, [180, 66], [180, 112], 'Asha') +
        go(s, 1.1, 2, [180, 146], [90, SY], 'Asha') +
        go(s, 3.4, 4, [180, 66], [180, 112], 'Asha') +
        go(s, 4, 5, [180, 146], [270, SY], 'Asha') +
        balancer() +
        srv(90, SY, s, 'ok', 'Server 1') +
        srv(270, SY, s, s > 5 ? 'stress' : 'ok', 'Server 2') +
        (s > 2 ? pill(90, 288, 'Asha', 1) : '') +
        (s > 5 ? tag(s, 5, 270, 190, 'Not logged in', 16) : '')
      );
    },
  ],
  [
    '',
    7.5,
    `So keep logins in a shared store. Now servers are ${term('stateless', 'stateless')}, and any of them can answer anyone.`,
    (s) => {
      const y = 176;
      return (
        toLB +
        [70, 180, 290].map((x) => `<path d="M180 146L${x} ${y}M${x} ${y + 60}L180 296" stroke="var(--line)" stroke-width="1.4"/>`).join('') +
        people(s) +
        balancer() +
        [70, 180, 290].map((x) => srv(x, y, s, 'ok', '', 0.8)).join('') +
        go(s, 0.8, 1.6, [180, 146], [290, y], 'Asha') +
        go(s, 2, 2.8, [290, 240], [180, 300], 'Asha ?') +
        go(s, 3.1, 3.9, [180, 300], [290, 240], 'Yes', 1) +
        `<rect x="100" y="298" width="160" height="38" rx="19" fill="var(--butter)" stroke="none"/>${txt(180, 322, 'Shared logins', 15)}`
      );
    },
  ],
  [
    '',
    8,
    `Traffic rises in the evening and drops at night. ${term('auto', 'Autoscaling')} adds servers when it is busy and removes them later.`,
    (s) => {
      const load = (t: number) => 0.18 + 0.72 * Math.exp(-(((t - 4) / 1.7) ** 2)),
        n = (l: number) => (l > 0.72 ? 4 : l > 0.5 ? 3 : l > 0.3 ? 2 : 1);
      let d = '';
      for (let t = 0; t <= s; t += 0.1) d += `${t ? 'L' : 'M'}${30 + (t / 8) * 300} ${170 - load(t) * 120}`;
      const c = n(load(s));
      return (
        `<path d="M30 172H330" stroke="var(--line)" stroke-width="2"/><path d="${d}" stroke="var(--hot)" stroke-width="5" fill="none" stroke-linecap="round"/>${txt(60, 40, 'Traffic', 15)}` +
        [0, 1, 2, 3]
          .map((i) =>
            i < c
              ? srv(54 + i * 84, 216, s, 'ok', '', 0.95)
              : `<rect x="${22 + i * 84}" y="216" width="64" height="80" rx="14" fill="none" stroke="var(--line)" stroke-width="1.4" stroke-dasharray="5 5"/>`,
          )
          .join('') +
        txt(180, 336, c + (c > 1 ? ' servers' : ' server'), 17)
      );
    },
  ],
  [
    '',
    7,
    'Now the servers can grow, and the database becomes the slow part. That is where caching, replicas and sharding come in.',
    (s) =>
      [60, 140, 220, 300]
        .map(
          (x, i) =>
            `<path d="M${x} 90L180 196" stroke="var(--line)" stroke-width="1.4"/>` +
            rain(s, 0.2 + i * 0.05, 30, 0.2, [x, 92], [180, 200], 8) +
            srv(x, 14, s, 'ok', '', 0.88),
        )
        .join('') + db(180, s, s > 2.2 ? 'stress' : 'ok'),
  ],
  [
    'Recap',
    10,
    'In an interview, start simple. Scale up first if it is enough, then scale out and explain why.',
    recap([
      ['Vertical', 'one bigger machine'],
      ['Horizontal', 'more machines'],
      ['Load balancer', 'shares the requests'],
      ['Health check', 'skips broken servers'],
      ['Stateless', 'any server will do'],
      ['Autoscaling', 'follows the traffic'],
    ]),
  ],
];

export const story: Story = {
  title: 'Scaling up and out',
  summary: 'Bigger machines, or more of them',
  color: 'mint',
  scenes: SCENES,
  covers: [
    'Why apps need to scale',
    'Vertical, horizontal, load balancer, health check',
    'Stateless servers, autoscaling, the database',
    'Six lines to remember',
  ],
  more: [['#scaling-interview', 'Interview questions']],
};
