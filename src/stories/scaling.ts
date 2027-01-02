import { balancer, clamp, ease, go, mix, people, pill, rain, recap, seg, srv, tag, txt, type Scene, type Story } from '../draw';
import { term } from '../content/terms';
import { ALERT, bar, dot, fade, grow, J, left, range, store, wire } from './kit';
import { SX, SY, U, fan, spread, toLB } from './server-kit';
import { axes, during, plot, shape } from './shapes';

const cross = (x: number, y: number, r = 8) =>
  shape(`M${x - r} ${y - r}l${2 * r} ${2 * r}M${x + r} ${y - r}l${-2 * r} ${2 * r}`, 'none', { line: '#d9578f', w: 3.5 });
/** A server as a tank. `level` 1 means fully busy. */
const tank = (x: number, y: number, level: number, dead = false) =>
  `<g opacity="${dead ? 0.35 : 1}">${J(
    bar(x - 42, y, 84, 92, 'card'),
    bar(x - 42, y + 92 * (1 - Math.min(1, level)), 84, 92 * Math.min(1, level), level > 1 ? 'alarm' : level > 0.85 ? 'butter' : 'sky'),
    !dead && txt(x, y + 52, `${Math.round(level * 100)}%`, 18),
  )}</g>`;
/** Waiting plus work, for 10 ms of work and a server that is busy `u` of the time. */
const answer = (u: number) => 10 / (1 - u);
/** Traffic during an evening with a sudden rush. t goes from 0 to 1. */
const rush = (t: number) => 0.22 + 0.56 / (1 + Math.exp(-(t - 0.34) * 40)) - 0.5 / (1 + Math.exp(-(t - 0.8) * 40));
const room = (t: number) => (t < 0.5 ? 0.42 : t < 0.93 ? 0.9 : 0.42);

const SCENES: Scene[] = [
  [
    'When one server is not enough',
    9,
    'Say one server can finish 500 requests a second. The app gets popular, and 800 come. The extra ones wait, and then fail.',
    (s) => {
      const n = Math.round(mix(20, 80, grow(s, 0.6, 4))) * 10;
      const waiting = Math.floor(clamp((s - 2.6) / 5) * 54);
      return J(
        people(s),
        rain(s, 0.3, 90, n > 500 ? 0.09 : 0.15, U, [180, Math.max(100, 196 - Math.ceil(waiting / 9) * 17)], 50, 0.6),
        range(waiting).map((i) => dot(180 + ((i % 9) - 4) * 19, 206 - Math.floor(i / 9) * 17, 7)),
        srv(180, 222, s, waiting > 4 ? 'stress' : 'ok', '', 1.1),
        txt(66, 262, `${n}`, 26),
        txt(66, 284, 'arrive a second', 14),
        txt(294, 262, `${Math.min(500, n)}`, 26),
        txt(294, 284, 'are finished', 14),
        fade(s, 5.4, 180, 344, 'The queue only gets longer', 17, ALERT),
      );
    },
  ],
  [
    '',
    11,
    `It gets slow long before it is full. Requests come in groups, so a ${term('scaling-wait', 'busy server')} always has a line. Many teams aim for 60 to 70% busy.`,
    (s) => {
      const k = grow(s, 0.5, 7);
      const at = (u: number): [number, number] => [44 + (u / 0.96) * 280, 284 - (answer(u) / 260) * 230];
      return J(
        bar(at(0.6)[0], 210, at(0.7)[0] - at(0.6)[0], 74, 'mint'),
        axes(44, 284, 288, 236, 'how busy the server is', 'time for one answer'),
        plot(44, 284, 280, 230, (t) => answer(t * 0.96) / 260, k),
        (
          [
            [0.5, '50%: 20 ms', -44, -16],
            [0.9, '90%: 100 ms', -64, -4],
            [0.95, '95%: 200 ms', -66, 2],
          ] as [number, string, number, number][]
        ).map(([u, t, dx, dy]) => k * 0.96 >= u && J(dot(...at(u), 7, '#a83a74'), txt(at(u)[0] + dx, at(u)[1] + dy, t, 16))),
      );
    },
  ],
  [
    'Two ways to grow',
    7,
    `Simplest way: a bigger machine, with more CPU and memory. This is ${term('vert', 'vertical scaling')}, and for many apps it is enough.`,
    (s) => {
      const k = ease(seg(s, 0.8, 2.4));
      return (
        rain(s, 0.2, 60, 0.1, U, [180, mix(200, 150, k)], 36, 0.7) +
        people(s) +
        srv(180, mix(216, 160, k), s, k < 0.6 ? 'stress' : 'ok', '', mix(1.1, 1.85, k)) +
        (s > 2.8 ? txt(58, 230, '4 to 32 cores', 14) + txt(58, 252, 'More memory', 14) : '') +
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
    9,
    `So way two: more machines that share the work. This is ${term('horiz', 'horizontal scaling')}. A ${term('lb', 'load balancer')} in front gives each request to one of them.`,
    (s) => {
      const k = ease(seg(s, 0.5, 1.4)),
        q = ease(seg(s, 1.3, 2.2)),
        b = ease(seg(s, 2.6, 3.2));
      return J(
        people(s),
        b > 0 && `<g opacity="${b}">${toLB + fan(SX)}</g>`,
        s > 3.3 && spread(s, 3.3, 40, 0.15, SX),
        b > 0 && `<g opacity="${b}">${balancer()}</g>`,
        srv(mix(180, 66, k), SY, s, 'ok', '500'),
        `<g opacity="${k}">${srv(mix(420, 180, k), SY, s, 'ok', '500')}</g><g opacity="${q}">${srv(mix(420, 294, q), SY, s, 'ok', '500')}</g>`,
        fade(s, 4, 180, 346, '3 × 500 = 1,500 a second', 18),
      );
    },
    'lb',
  ],
  [
    'When one dies',
    10.5,
    `The load balancer sends small ${term('health', 'health checks')}. Three misses, 5 seconds apart, and the server is out. Until then, a third of requests fail.`,
    (s) => {
      const dead = s > 1.4,
        out = s > 6;
      return J(
        toLB,
        fan(out ? [66, 294] : SX),
        out ? spread(s, 6.1, 30, 0.17, [66, 294]) : spread(s, -0.5, 36, 0.17, SX),
        people(s),
        balancer(),
        SX.map((x, i) => srv(x, SY, s, i === 1 && dead ? 'dead' : 'ok', i === 1 && dead ? '' : `Server ${i + 1}`)),
        [2.4, 3.8, 5.2].map((a, i) => s > a && cross(156 + i * 24, 314)),
        during(s, 2.4, 6, txt(180, 344, 'no reply to the check', 16, ALERT)),
        during(s, 6.4, 99, txt(180, 344, 'Out. The other two take its share', 16)),
      );
    },
  ],
  [
    '',
    11.5,
    `So leave ${term('scaling-spare', 'spare room')}. Three servers at 60% can lose one: the others go to 90%. At 80%, the other two would need 120%, and fail too.`,
    (s) =>
      J(
        (
          [
            [44, 0.6, 1.4],
            [214, 0.8, 5.4],
          ] as [number, number, number][]
        ).map(([y, level, a]) => {
          const k = grow(s, a + 0.8, a + 2);
          const now = mix(level, level * 1.5, k);
          return J(
            s > a + 0.8 && s < a + 2 && [66, 294].map((x) => dot(mix(180, x, grow(s, a + 0.8, a + 1.9)), y + 46, 9, '#d9578f')),
            SX.map((x, i) => (i === 1 && s > a ? J(tank(x, y, level * (1 - k), true), cross(x, y + 46, 15)) : tank(x, y, i === 1 ? level : now))),
            during(s, a + 2.2, 99, txt(180, y + 118, level < 0.7 ? 'Still fine' : 'Now these fail as well', 17, level < 0.7 ? '' : ALERT)),
          );
        }),
        txt(180, 30, 'Each 60% busy', 16),
        txt(180, 200, 'Each 80% busy', 16),
      ),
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
    `So keep logins in a shared store, such as Redis. Now the servers remember nothing. They are ${term('stateless', 'stateless')}, and any of them can answer anyone.`,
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
    'Growing by itself',
    11,
    `${term('auto', 'Autoscaling')} adds servers when they are busy. But a new one may need a minute or more to start. Until then, only your spare room helps.`,
    (s) => {
      const k = grow(s, 0.4, 7.5),
        x = (t: number) => 34 + t * 300,
        y = (v: number) => 224 - v * 170;
      const n = room(k) > 0.5 ? 4 : 2;
      const steps = range(101).filter((i) => i / 100 <= k);
      return J(
        steps.map((i) => rush(i / 100) > room(i / 100) && i < 60 && bar(x(i / 100), y(rush(i / 100)), 3.4, (rush(i / 100) - room(i / 100)) * 170, 'alarm')),
        axes(34, 224, 304, 186, 'one evening', ''),
        shape(`M${steps.map((i) => `${x(i / 100)} ${y(room(i / 100))}`).join('L')}`, 'none', { line: '#8d76c4', w: 3 }),
        plot(34, 224, 300, 170, rush, k),
        left(44, 146, 'room', 15),
        fade(s, 1, 74, 212, 'traffic', 15, ALERT),
        during(s, 4, 99, txt(128, 60, 'no room: errors', 15.5, ALERT)),
        range(4).map((i) =>
          i < n
            ? srv(66 + i * 76, 262, s, n === 2 && rush(k) > 0.42 ? 'stress' : 'ok', '', 0.68)
            : `<rect x="${43 + i * 76}" y="262" width="46" height="57" rx="11" fill="none" stroke="var(--line)" stroke-width="1.4" stroke-dasharray="5 5"/>`,
        ),
        txt(180, 346, `${n} servers`, 16),
      );
    },
    'k8s',
  ],
  [
    'The next limit',
    11,
    'Say each server sends 500 queries a second, and the database can finish 1,500. So a fourth server adds nothing. Now look at caching, copies and sharding.',
    (s) => {
      const n = Math.min(4, 1 + Math.floor(Math.max(0, s - 0.4) / 1.8));
      const xs = [54, 138, 222, 306];
      return J(
        xs.map((x, i) => i < n && J(wire([x, 74], [180, 132]), srv(x, 12, s, 'ok', '', 0.74), rain(s, 0.5 + i * 1.8, 90, 0.2, [x, 78], [180, 134], 6, 0.7))),
        store(180, 126, s, { mood: n === 4 ? 'stress' : 'ok' }),
        bar(xs[0] - 34, 238, 320, 3, 'line', 0.35),
        xs.map((x, i) => {
          const k = grow(s, 0.7 + i * 1.8, 1.5 + i * 1.8);
          const v = Math.min(3, i + 1);
          return (
            k > 0 &&
            J(
              bar(x - 28, 322 - v * 28 * k, 56, v * 28 * k, i === 3 ? 'alarm' : 'lav'),
              txt(x, 322 - v * 28 * k - 6 + (v === 3 ? 22 : 0), `${v === 2 ? '1,000' : v === 3 ? '1,500' : '500'}`, 15),
            )
          );
        }),
        txt(292, 176, 'full at 1,500', 15),
        txt(180, 346, 'finished each second', 15),
      );
    },
    'caching',
  ],
  [
    'Recap',
    10.5,
    'In an interview, first ask what is full. Scale up if that is enough. Scale out when you need growth, or must survive a dead machine.',
    recap([
      ['Ask first', 'is it CPU, disk, database?'],
      ['Scale up', 'simple, but one can die'],
      ['Scale out', 'needs stateless servers'],
      ['Spare room', 'enough to lose one server'],
      ['Autoscaling', 'helps, but a little late'],
      ['Next limit', 'usually the database'],
    ]),
  ],
];

export const story: Story = {
  title: 'Scaling up and out',
  summary: 'Bigger machines, or more of them',
  scenes: SCENES,
  more: [
    ['#scaling-interview', 'Interview questions'],
    ['#shard', 'Watch sharding'],
  ],
};
