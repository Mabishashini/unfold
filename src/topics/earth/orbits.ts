import { term } from '../../content/terms';
import { recap, seg, tag, type Point, type Scene } from '../../draw';
import { bar, dot, fade, grow, head, J, left, range } from '../../stories/kit';
import { during, person, shape } from '../../stories/shapes';
import type { Page } from '..';

const PINK = '#d9578f';
const SEA = '#9cc3f5';
const n = (v: number) => v.toFixed(1);
/** Earth seen from space, with simple land. */
const earth = (x: number, y: number, r: number) =>
  J(
    dot(x, y, r, SEA),
    `<g transform="translate(${x} ${y}) scale(${r / 100})">${shape('M-62 -58Q-30 -86 4 -74Q18 -52 -8 -40Q-16 -18 -38 -16Q-66 -28 -62 -58Z', '#a9dcc2')}${shape('M22 -12Q54 -30 74 -8Q70 30 46 52Q26 40 28 18Q14 6 22 -12Z', '#a9dcc2')}${shape('M-46 24Q-24 18 -14 34Q-20 62 -36 70Q-52 50 -46 24Z', '#a9dcc2')}</g>`,
  );
const sat = (x: number, y: number, turn = 0, z = 1) =>
  `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(turn)}) scale(${z})"><rect x="-22" y="-5" width="14" height="10" rx="2" fill="#8d76c4"/><rect x="8" y="-5" width="14" height="10" rx="2" fill="#8d76c4"/><rect x="-8" y="-7" width="16" height="14" rx="4" fill="#fff" stroke="#8d76c4" stroke-width="2"/></g>`;
const arrow = (a: Point, b: Point, color = PINK, w = 3.5) => shape(`M${a.map(n)}L${b.map(n)}`, 'none', { line: color, w }) + head(a, b, color, 12);

// Newton’s cannon, worked out step by step with real gravity (1 / distance squared).
const MID: Point = [180, 190];
const GROUND = 104;
const TOP = 128;
const fly = (speed: number, steps = 900) => {
  let [x, y, u, v] = [0, -TOP, speed, 0];
  const points: Point[] = [[x, y]];
  const pull = () => {
    const r = Math.hypot(x, y);
    return [(-x * TOP) / r ** 3, (-y * TOP) / r ** 3];
  };
  for (let i = 0; i < steps; i++) {
    let [a, b] = pull();
    u += a / 2;
    v += b / 2;
    x += u;
    y += v;
    [a, b] = pull();
    u += a / 2;
    v += b / 2;
    points.push([x, y]);
    if (Math.hypot(x, y) < GROUND) break;
  }
  return points;
};
const SHOTS = [0.5, 0.83, 0.94].map((v) => fly(v));
const ROUND = fly(1, 1300);
const SPEED = 105;
const shot = (points: Point[], t: number, color: string) => {
  const upTo = Math.min(points.length - 1, Math.floor(t * SPEED));
  if (upTo < 1) return '';
  const [x, y] = points[upTo];
  return J(
    shape(
      `M${points
        .slice(0, upTo + 1)
        .filter((_, i) => i % 4 === 0 || i === upTo)
        .map(([a, b]) => `${n(MID[0] + a)} ${n(MID[1] + b)}`)
        .join('L')}`,
      'none',
      { line: color, w: 3 },
    ),
    dot(MID[0] + x, MID[1] + y, 7, color),
  );
};
const cannon = () =>
  J(
    shape(`M${MID[0] - 24} ${MID[1] - GROUND + 4}L${MID[0] - 6} ${MID[1] - TOP + 6}H${MID[0] + 6}L${MID[0] + 24} ${MID[1] - GROUND + 4}Z`, '#8d76c4'),
    shape(`M${MID[0] - 15} ${MID[1] - TOP}h19`, 'none', { line: '#4b2340', w: 9 }),
  );

const SCENES: Scene[] = [
  [
    'So close to Earth',
    11,
    'The space station is only about 400 km up. Gravity there is almost as strong as on the ground. So why does it stay up?',
    (s) => {
      const a = -2.2 + s * 0.42;
      const r = (150 * 6771) / 6371;
      return J(
        earth(180, 172, 150),
        `<circle cx="180" cy="172" r="${n(r)}" fill="none" stroke="var(--line)" stroke-width="1.4"/>`,
        dot(180 + r * Math.cos(a), 172 + r * Math.sin(a), 6, PINK),
        during(
          s,
          1.6,
          99,
          J(
            bar(84, 106, 192, 118, 'card'),
            left(100, 131, 'Gravity on the ground', 15),
            bar(100, 139, 160, 12, 'lav'),
            s > 3.4 && left(100, 180, 'At the station: 89%', 15),
            s > 3.4 && bar(100, 188, 160 * 0.885 * grow(s, 3.4, 4.6), 12, 'hot'),
          ),
        ),
        fade(s, 6, 180, 350, 'The height is drawn to scale', 15),
      );
    },
  ],
  [
    'Newton’s cannon',
    12,
    'Put a cannon on a very high mountain, above the air. The ball curves down and hits the ground. Shoot faster, and it lands farther away.',
    (s) =>
      J(
        earth(MID[0], MID[1], GROUND),
        SHOTS.map((p, i) => s > 0.5 + i * 2.6 && shot(p, s - 0.5 - i * 2.6, ['#8d76c4', '#c77bb5', PINK][i])),
        cannon(),
        fade(s, 0.9, 284, 74, 'Slow', 16),
        fade(s, 3.6, 324, 142, 'Faster', 16),
        fade(s, 7.4, 300, 300, 'Even faster', 16),
      ),
  ],
  [
    'Falling and missing',
    11,
    'At the right speed, the ground curves away as fast as the ball falls. It never stops falling, and never lands. That is an orbit.',
    (s) => {
      const i = Math.min(ROUND.length - 1, Math.floor(Math.max(0, s - 0.4) * SPEED));
      const [x, y] = ROUND[i];
      const r = Math.hypot(x, y);
      const [ux, uy] = [x / r, y / r];
      const p: Point = [MID[0] + x, MID[1] + y];
      const go: Point = [p[0] - uy * 50, p[1] + ux * 50];
      return J(
        earth(MID[0], MID[1], GROUND),
        cannon(),
        shot(ROUND, s - 0.4, '#8d76c4'),
        s > 0.5 && arrow(p, go, '#8d76c4', 3),
        s > 0.5 && arrow(p, [p[0] - ux * 40, p[1] - uy * 40]),
        bar(90, 158, 180, 66, 'card'),
        shape('M106 178H124', 'none', { line: '#8d76c4', w: 4 }),
        left(134, 183, 'goes sideways', 15),
        shape('M106 204H124', 'none', { line: PINK, w: 4 }),
        left(134, 209, 'gravity pulls it in', 15),
      );
    },
  ],
  [
    'Lower is faster',
    12,
    `Near Earth, gravity is stronger, so a satellite must move faster. The station goes round in about 90 minutes, a ${term('orbits-geo', 'TV satellite')} in a day.`,
    (s) => {
      const unit = 148 / 42164;
      const day = 15;
      const one = (km: number, days: number, color: string, size: number, start: number) => {
        const r = km * unit;
        const a = start - (s / day / days) * Math.PI * 2;
        return J(
          `<circle cx="180" cy="166" r="${n(r)}" fill="none" stroke="var(--line)" stroke-width="1.5" opacity=".7"/>`,
          dot(180 + r * Math.cos(a), 166 + r * Math.sin(a), size, color),
        );
      };
      return J(
        dot(180, 166, 6371 * unit, SEA),
        one(42164, 0.997, '#8d76c4', 9, 0.6),
        one(26560, 0.499, '#4a86e8', 8, 2.6),
        one(6771, 0.0642, PINK, 6, 0),
        fade(s, 0.5, 46, 28, 'To scale', 14),
        fade(s, 1, 180, 218, 'Station: 90 minutes', 14.5),
        fade(s, 2.8, 180, 293, 'GPS: 12 hours', 15),
        fade(s, 4.6, 180, 346, 'TV satellite: 24 hours', 15),
      );
    },
    'gps',
  ],
  [
    'Why people float',
    10,
    `Gravity is not gone. Astronauts fall ${term('orbits-float', 'together with the station')}, at the same rate. So nothing presses them to the floor.`,
    (s) => {
      const a = -7 + 14 * seg(s, 0, 10);
      const fall = (x: number, y: number) => arrow([x, y], [x, y + 40]);
      return J(
        dot(180, 560, 262, SEA),
        shape('M60 326Q120 300 176 306Q200 330 150 346Q120 360 96 360H40Z', '#a9dcc2'),
        `<g transform="rotate(${n(a)} 180 560)">${J(
          shape('M62 118h36v44h-36zM262 118h36v44h-36z', '#8d76c4', { o: 0.85 }),
          shape('M112 66h136a18 18 0 0 1 18 18v112a18 18 0 0 1 -18 18h-136a18 18 0 0 1 -18 -18v-112a18 18 0 0 1 18 -18z', 'card', { line: '#8d76c4', w: 4 }),
          `<g transform="translate(0 ${n(Math.sin(s * 0.9) * 5)}) rotate(${n(-14 + s * 2)} 150 120)">${person(150, 82, '', 'peach', 0.85)}</g>`,
          dot(222, 104 + Math.sin(s * 0.9 + 1) * 5, 12, 'var(--butter)'),
          s > 2 && during(s, 2, 99, fall(150, 158) + fall(222, 128)),
          s > 3.4 && during(s, 3.4, 99, fall(180, 220)),
        )}</g>`,
        fade(s, 4.4, 180, 342, 'All fall at the same rate', 17),
      );
    },
  ],
  [
    'When they come down',
    11,
    'There is still a little air up there. It slows low satellites, and they sink. The station must fire its engines now and then.',
    (s) => {
      const r = (t: number) => 140 - 26 * seg(t, 0.4, 5.6) ** 1.3 + 26 * grow(t, 6.2, 8.6);
      const a = (t: number) => -2.4 + t * 1.35;
      const at = (t: number): Point => [180 + r(t) * Math.cos(a(t)), 168 + r(t) * Math.sin(a(t))];
      const [x, y] = at(s);
      const push = s > 6.2 && s < 8.6;
      const turn = (a(s) * 180) / Math.PI + 90;
      return J(
        dot(180, 168, 112, '#d5ecff'),
        earth(180, 168, 86),
        shape(
          `M${range(181)
            .map((i) => at((i / 180) * s).map(n))
            .map((p) => p.join(' '))
            .join('L')}`,
          'none',
          { line: '#8d76c4', w: 2, o: 0.6 },
        ),
        push && `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(turn)})">${shape(`M-26 -6L${n(-46 - 6 * Math.sin(s * 30))} 0L-26 6Z`, '#f08c3a')}</g>`,
        sat(x, y, turn),
        fade(s, 0, 58, 28, 'Not to scale', 14),
        s < 6 ? fade(s, 1.4, 180, 346, 'Thin air slows it down', 17) : s > 6.2 && tag(s, 6.2, 180, 340, 'Engines push it back up', 17),
      );
    },
  ],
  [
    'Recap',
    9,
    'So a rocket does not only go up. Most of its fuel is spent on going sideways, fast enough to miss the ground.',
    recap([
      ['An orbit', 'falling, and missing'],
      ['Near Earth', 'about 28,000 km an hour'],
      ['Lower orbit', 'faster, shorter round'],
      ['Floating', 'falling together'],
      ['Thin air', 'slows low satellites'],
    ]),
  ],
];

export const page: Page = {
  story: { title: 'Why satellites do not fall', summary: 'They do, and they miss', scenes: SCENES, more: [['#gps', 'GPS']] },
  words: {
    'orbits-geo': [
      'TV satellite',
      'At about 36,000 km up, one round takes as long as one turn of Earth. Above the equator, it seems to stand still, so a dish can point at one spot.',
      'gps',
    ],
    'orbits-float': ['Falling together', 'This is called free fall. You feel it for a moment when a lift starts going down.'],
  },
  questions: [
    [
      'If gravity were switched off, what would a satellite do?',
      [
        'It would not stay where it is, and it would not fall.',
        'It would fly off in a straight line, in the direction it was moving.',
        'Gravity is what bends its path into a circle.',
      ],
    ],
    [
      'Is there no gravity in the space station?',
      [
        'There is about 89% of the gravity on the ground.',
        'The station and everything in it are falling together.',
        'With no floor pushing back, people feel no weight.',
        'The feeling comes from free fall, not from missing gravity.',
      ],
    ],
    [
      'A spacecraft is behind another one in the same orbit. Should it speed up to catch it?',
      [
        'No. Speeding up lifts it to a higher orbit, where a round takes longer. It falls further behind.',
        'Instead, it first slows down a little and drops lower.',
        'Lower orbits are faster, so it catches up, and then climbs back.',
      ],
    ],
  ],
};
