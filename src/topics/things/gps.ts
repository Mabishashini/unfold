import { term } from '../../content/terms';
import { clamp, recap, tag, txt, type Point, type Scene } from '../../draw';
import { dot, fade, grow, head, J, range } from '../../stories/kit';
import { during, shape } from '../../stories/shapes';
import type { Page } from '..';

const PINK = '#d9578f';
const LINE = '#8d76c4';
const LAND = '#b9dfc4';
const n = (v: number) => v.toFixed(1);
/** A satellite: a gold box with two solar panels. */
const sat = (x: number, y: number, z = 1, turn = 0) =>
  `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(turn)}) scale(${z})">${J(
    shape('M-12 0H12', 'none', { line: LINE, w: 3 }),
    [-1, 1].map((d) =>
      J(shape(`M${d * 13} -9h${d * 24}v18h${d * -24}z`, '#6f8fd8'), shape(`M${d * 21} -9v18M${d * 29} -9v18`, 'none', { line: '#fff', w: 1.2 })),
    ),
    shape('M-9 -11H9V11H-9Z', '#f5c95e'),
    shape('M-5 11H5L0 17Z', LINE),
  )}</g>`;
/** A phone from the front, centred. */
const handset = (x: number, y: number, z = 1, screen = 'mint') =>
  `<g transform="translate(${n(x)} ${n(y)}) scale(${z})"><rect x="-17" y="-32" width="34" height="64" rx="7" fill="#4b3a6b"/><rect x="-13.5" y="-27" width="27" height="54" rx="4" fill="var(--${screen})"/></g>`;
/** A map pin whose tip is at x, y. */
const pin = (x: number, y: number, color = PINK, z = 1, o = 1) =>
  `<g transform="translate(${n(x)} ${n(y)}) scale(${z})" opacity="${o}"><path d="M0 0C-5 -11 -15 -17 -15 -28a15 15 0 0 1 30 0C15 -17 5 -11 0 0Z" fill="${color}"/><circle cy="-28" r="5.5" fill="#fff"/></g>`;
/** Radio waves that leave `p` and fade as they arrive at `q`. */
const waves = (s: number, p: Point, q: Point, offset = 0) => {
  const long = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const t = Math.atan2(q[1] - p[1], q[0] - p[0]);
  return range(3).map((i) => {
    const k = (s * 0.42 + i / 3 + offset) % 1;
    const r = 22 + (long - 30) * k;
    const at = (d: number) => `${n(p[0] + r * Math.cos(t + d))} ${n(p[1] + r * Math.sin(t + d))}`;
    const wide = 15 / Math.max(r, 24);
    return shape(`M${at(-wide)}A${n(r)} ${n(r)} 0 0 1 ${at(wide)}`, 'none', { line: PINK, w: 3, o: clamp(s * 2) * clamp(k * 6) * clamp((1 - k) * 6) });
  });
};

/** The map: where Asha really is, and four satellites with their true distance on the map. */
const ASHA: Point = [180, 186];
const SATS: [Point, string][] = [
  [[62, 122], '#8a63d2'],
  [[300, 134], '#3f86d8'],
  [[288, 292], '#3a9d6a'],
  [[62, 282], '#d98a2b'],
];
const far = (i: number) => Math.hypot(SATS[i][0][0] - ASHA[0], SATS[i][0][1] - ASHA[1]);
const ring = (i: number, k: number, more = 0, o = 1) => {
  const [[x, y], c] = SATS[i];
  const r = (far(i) + more) * k;
  return r > 2 && `<circle cx="${x}" cy="${y}" r="${n(r)}" fill="${c}" fill-opacity=".06" stroke="${c}" stroke-width="3" opacity="${o}"/>`;
};
const ground = (o = 1) =>
  J(
    shape('M0 0H360V360H0Z', '#e5f3e6', { o }),
    shape('M-10 236C80 214 130 262 210 236S320 196 370 214V252C310 236 270 264 214 276S90 262 -10 276Z', '#bcd9f7', { o }),
    shape('M0 128L360 168M116 0L150 360M262 0L240 360', 'none', { line: '#fff', w: 9, o }),
  );
const plate = (x: number, y: number, t: string, a: number, s: number, color = '') => {
  const w = t.length * 8 + 26;
  return during(s, a, 99, `<rect x="${x - w / 2}" y="${y - 17}" width="${w}" height="34" rx="17" fill="var(--card)"/>${txt(x, y + 5.5, t, 16, color)}`);
};

const SCENES: Scene[] = [
  [
    'Who is asking whom?',
    9,
    'Asha’s phone shows where she is, even on a hill with no mobile network. At least 24 GPS satellites keep sending radio signals. The phone only listens.',
    (s) => {
      const spots = range(4).map((i): [Point, number] => {
        const a = ((133 - i * 30 + 0.9 * s) * Math.PI) / 180;
        return [[180 + 176 * Math.cos(a), 232 - 176 * Math.sin(a)], 90 - (a * 180) / Math.PI];
      });
      return J(
        shape('M0 360V318Q90 300 130 268Q180 232 230 268Q280 304 360 314V360Z', LAND),
        shape('M8 232A176 176 0 0 1 352 232', 'none', { line: 'line', w: 1.5, more: 'stroke-dasharray="3 7"' }),
        spots.flatMap(([p], i) => waves(s, p, [180, 212], i * 0.11)),
        spots.map(([p, turn]) => sat(p[0], p[1], 0.95, turn)),
        handset(180, 222, 0.95),
        s > 1 && pin(180, 236, PINK, 0.55, clamp((s - 1) * 2)),
        fade(s, 2.4, 180, 318, 'Signals come down', 17),
        fade(s, 4.4, 180, 343, 'Nothing goes back up', 17, 'fill:var(--hotink)'),
      );
    },
    'orbits',
  ],
  [
    'Time is distance',
    11,
    'Each signal says where the satellite is, and when it left. It travels at the speed of light, so the travel time tells the distance.',
    (s) => {
      const k = clamp((s - 0.8) / 4);
      const y = 88 + 146 * k;
      return J(
        shape('M0 360V286Q180 246 360 286V360Z', LAND),
        shape('M92 84V236', 'none', { line: 'line', w: 1.6, more: 'stroke-dasharray="3 7"' }),
        sat(92, 54, 1.5),
        handset(92, 262, 0.9),
        s > 0.8 && k < 1 && J(dot(92, y, 15, PINK, 0.25), dot(92, y, 8, PINK)),
        k >= 1 &&
          s < 5.6 &&
          `<circle cx="92" cy="234" r="${n(8 + (s - 4.8) * 40)}" fill="none" stroke="${PINK}" stroke-width="3" opacity="${n(1 - (s - 4.8) / 0.8)}"/>`,
        txt(252, 50, 'Travel time', 16),
        `<rect x="172" y="66" width="160" height="56" rx="16" fill="var(--card)"/>`,
        `<text x="252" y="103" text-anchor="middle" style="font-size:25px;font-weight:600">${(0.07 * k).toFixed(3)} s</text>`,
        fade(s, 5.2, 252, 152, '× 300,000 km/s', 18),
        s > 6.4 && during(s, 6.4, 99, J(shape('M252 168V186', 'none', { line: PINK, w: 3 }), head([252, 168], [252, 194], PINK, 11))),
        s > 6.8 && tag(s, 6.8, 252, 222, '21,000 km', 23),
      );
    },
  ],
  [
    'Circles that cross',
    11,
    `One distance puts Asha somewhere on ${term('gps-ring', 'a ring')} around that satellite. A second ring crosses it at two places. A third ring picks one of them.`,
    (s) => {
      // The other crossing of the first two rings.
      const [p, q] = [SATS[0][0], SATS[1][0]];
      const u = [q[0] - p[0], q[1] - p[1]];
      const t = ((ASHA[0] - p[0]) * u[0] + (ASHA[1] - p[1]) * u[1]) / (u[0] ** 2 + u[1] ** 2);
      const other: Point = [2 * (p[0] + t * u[0]) - ASHA[0], 2 * (p[1] + t * u[1]) - ASHA[1]];
      return J(
        ground(),
        ring(0, grow(s, 0.4, 2)),
        ring(1, grow(s, 2.8, 4.4)),
        ring(2, grow(s, 6, 7.6)),
        range(3).map((i) => s > [0, 2.4, 5.6][i] && during(s, [0, 2.4, 5.6][i], 99, sat(...SATS[i][0], 0.8))),
        s > 4.4 && s < 7.8 && J([ASHA, other].map((o) => dot(o[0], o[1], 8, PINK))),
        s > 7.6 && during(s, 7.6, 99, J(dot(...ASHA, 6, '#4b3a6b'), pin(ASHA[0], ASHA[1], PINK, 1.15))),
        plate(180, 335, s > 7.6 ? 'Only one place fits' : s > 4.4 ? 'Two places fit' : 'Drawn flat, as on a map', s > 7.6 ? 7.6 : s > 4.4 ? 4.4 : 0, s),
      );
    },
  ],
  [
    'The cheap clock',
    10,
    `Satellites carry ${term('gps-atomic', 'atomic clocks')}. A phone has a cheap one. If it is wrong by only a millionth of a second, each distance is wrong by 300 metres.`,
    (s) => {
      const late = grow(s, 2.2, 5);
      const clock = (x: number, turn: number, c: string) =>
        J(
          dot(x, 78, 44, '#fff'),
          `<circle cx="${x}" cy="78" r="44" fill="none" stroke="${c}" stroke-width="4"/>`,
          range(12).map((i) =>
            shape(
              `M${n(x + 36 * Math.sin((i * Math.PI) / 6))} ${n(78 - 36 * Math.cos((i * Math.PI) / 6))}L${n(x + 39 * Math.sin((i * Math.PI) / 6))} ${n(78 - 39 * Math.cos((i * Math.PI) / 6))}`,
              'none',
              { line: LINE, w: 2 },
            ),
          ),
          shape(`M${x} 78L${n(x + 32 * Math.sin(turn))} ${n(78 - 32 * Math.cos(turn))}`, 'none', { line: c, w: 4 }),
          dot(x, 78, 4, c),
        );
      const tick = s * 0.7;
      return J(
        clock(94, tick, LINE),
        clock(266, tick + 0.55 * late, PINK),
        txt(94, 150, 'Satellite', 16),
        txt(266, 150, 'Phone', 16),
        fade(s, 3, 180, 176, '0.000001 s ahead (drawn larger)', 15, 'fill:var(--hotink)'),
        shape('M0 190H360V360H0Z', '#e5f3e6'),
        shape('M0 284H360', 'none', { line: '#fff', w: 26 }),
        shape('M0 284H360', 'none', { line: 'line', w: 1.6, more: 'stroke-dasharray="10 10"' }),
        shape('M28 206h40v46h-40zM150 212h54v40h-54zM300 204h40v48h-40z', '#cfe3d2'),
        dot(88, 284, 7, '#4b3a6b'),
        late > 0 && shape(`M88 312H${n(88 + 184 * late)}`, 'none', { line: PINK, w: 3 }),
        late > 0.1 && head([88, 312], [88 + 184 * late + 4, 312], PINK, 11),
        pin(88 + 184 * late, 282, PINK, 1),
        fade(s, 5.2, 180, 340, 'Distance: 300 metres too long', 18, 'fill:var(--hotink)'),
      );
    },
  ],
  [
    'Why a fourth satellite',
    12,
    'The phone must find four things: three for its place, and its clock error. Four signals give enough to solve that. It shifts its clock until everything fits.',
    (s) => {
      const off = 44 * (1 - grow(s, 3.6, 7.6));
      const k = grow(s, 0.3, 1.7);
      return J(
        ground(),
        range(4).map((i) => ring(i, k, off)),
        range(4).map((i) => sat(...SATS[i][0], 0.75)),
        s > 7.6 && during(s, 7.6, 99, J(dot(...ASHA, 6, '#4b3a6b'), pin(ASHA[0], ASHA[1], PINK, 1.15))),
        during(s, 1.6, 3.5, `<rect x="82" y="318" width="196" height="34" rx="17" fill="var(--card)"/>${txt(180, 340.5, 'The rings do not meet', 16)}`),
        s > 3.6 && plate(180, 335, `Clock error: ${(1.5 * (off / 44)).toFixed(1)} µs`, 3.6, s),
        s > 8.2 && plate(180, 24, '3 for place, 1 for time', 8.2, s, 'fill:var(--hotink)'),
      );
    },
  ],
  [
    'Bounced between buildings',
    9.5,
    'In the open, a phone is usually right to about five metres. Between tall buildings, signals bounce off walls. The longer path looks like a longer distance.',
    (s) => {
      const k = grow(s, 0.6, 2);
      const a = grow(s, 2.8, 4.2);
      const b = grow(s, 4.2, 5.2);
      const block = (x: number, y: number, w: number, c: string) =>
        J(
          shape(`M${x} ${y}h${w}V318h${-w}z`, c),
          range(Math.floor((306 - y) / 26))
            .map((r) => range(Math.floor((w - 8) / 24)).map((i) => shape(`M${x + 11 + i * 24} ${y + 12 + r * 26}h13v13h-13z`, '#fff', { o: 0.65 })))
            .flat(),
        );
      const from: Point = [66, 40];
      const wall: Point = [262, 214];
      const end: Point = [192, 276];
      return J(
        shape('M0 318H360V360H0Z', '#dcd3ee'),
        block(64, 150, 92, '#b9a7e6'),
        block(262, 92, 82, '#cdbff0'),
        // The straight way is blocked by the first building.
        shape(`M${from}L${n(from[0] + 51 * k)} ${n(from[1] + 110 * k)}`, 'none', { line: LINE, w: 3.5, more: 'stroke-dasharray="7 8"' }),
        s > 2 && during(s, 2, 99, shape('M108 141l18 18M126 141l-18 18', 'none', { line: '#a83a74', w: 5 })),
        a > 0 && shape(`M${from}L${n(from[0] + (wall[0] - from[0]) * a)} ${n(from[1] + (wall[1] - from[1]) * a)}`, 'none', { line: PINK, w: 4 }),
        b > 0 && shape(`M${wall}L${n(wall[0] + (end[0] - wall[0]) * b)} ${n(wall[1] + (end[1] - wall[1]) * b)}`, 'none', { line: PINK, w: 4 }),
        b >= 1 && head(wall, end, PINK, 13),
        sat(...from, 1.1, -30),
        handset(182, 290, 0.8),
        fade(s, 2.2, 42, 128, 'blocked', 15),
        fade(s, 4.6, 216, 92, 'bounced', 16, 'fill:var(--hotink)'),
        fade(s, 6, 180, 345, 'Longer path, wrong place', 17, 'fill:var(--hotink)'),
      );
    },
  ],
  [
    'Recap',
    9.5,
    'On a trek, download the map before you go. GPS works without a network, but the map picture itself usually comes from the internet.',
    recap([
      ['The phone', 'only listens'],
      ['Travel time', 'times light speed: distance'],
      ['Three distances', 'give a place'],
      ['The fourth', 'corrects the phone’s clock'],
      ['One microsecond', '300 metres'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'GPS',
    summary: 'Four satellites and very good clocks',
    scenes: SCENES,
    more: [
      ['#orbits', 'Why satellites do not fall'],
      ['#geo', 'Finding things nearby'],
    ],
  },
  words: {
    'gps-ring': [
      'Ring or sphere',
      'On a flat map, all places at one distance form a ring. In space they form a sphere, like the skin of a ball, with the satellite in the middle.',
    ],
    'gps-atomic': [
      'Atomic clock',
      'A clock that counts the very steady waves that atoms take in or give off. Ground stations check every GPS clock and send up small corrections, which the satellite passes on to your phone.',
      'orbits',
    ],
  },
  questions: [
    [
      'Three distances can give a place. Why does a phone need four satellites?',
      [
        'The phone’s own clock is not exact, so all its distances are wrong by the same amount.',
        'That makes four unknowns: three for the place, one for the clock.',
        'Four signals give four equations, enough to solve them all.',
        'So the phone also gets very exact time for free.',
        'In three dimensions the rings are spheres. Three of them still leave two points, but one is usually far from Earth.',
      ],
    ],
    [
      'Can a GPS satellite see where you are?',
      [
        'No. The satellite only sends. It does not know who is listening.',
        'The phone works out the place by itself.',
        'Apps on the phone can then send that place over the internet. That is a different step, and you can switch it off in the settings.',
      ],
    ],
    [
      'What does Einstein have to do with GPS?',
      [
        'Gravity is weaker up there, so the clocks run faster, by about 45 microseconds a day.',
        'The satellites move fast, which slows the clocks by about 7 microseconds a day.',
        'Together they gain about 38 microseconds a day. Light travels over 11 km in that time.',
        'So the clocks are set to tick slightly slow before launch.',
      ],
    ],
    [
      'Why is the first fix sometimes slow?',
      [
        'The phone needs the exact orbits of the satellites. They send this data slowly, over about 30 seconds.',
        'With a network, the phone downloads the same data in a moment. This is called assisted GPS.',
        'Most phones also listen to other systems, such as Galileo, GLONASS or BeiDou.',
      ],
    ],
  ],
};
