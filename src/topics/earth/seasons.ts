import { term } from '../../content/terms';
import { recap, type Point, type Scene } from '../../draw';
import { dot, fade, grow, head, J, range } from '../../stories/kit';
import { shape } from '../../stories/shapes';
import type { Page } from '..';

const PINK = '#d9578f';
const SUN = '#f5c95e';
const RAY = '#e0a92e';
const DAY = '#a9cdf7';
const NIGHT = '#4a5590';
const TILT = (23.4 * Math.PI) / 180;
const DELHI = (28.6 * Math.PI) / 180;
const SYDNEY = (-33.9 * Math.PI) / 180;
const n = (v: number) => v.toFixed(1);
/** A place on the tilted globe, seen from the side. `turn` is its angle round the axis: 0 is the right edge, half a turn is the left edge. */
const place = (x: number, y: number, r: number, lat: number, turn: number): Point => {
  const up = Math.sin(lat) * r;
  const out = Math.cos(lat) * r * Math.cos(turn);
  return [x + Math.sin(TILT) * up + Math.cos(TILT) * out, y - Math.cos(TILT) * up + Math.sin(TILT) * out];
};
const latitude = (x: number, y: number, r: number, lat: number, color = '#fff', w = 1.5, o = 0.7) => {
  const [a, b] = [place(x, y, r, lat, Math.PI), place(x, y, r, lat, 0)];
  return shape(`M${a.map(n)}L${b.map(n)}`, 'none', { line: color, w, o });
};
/** The line Earth spins around. It always leans to the right by 23.4 degrees. */
const axis = (x: number, y: number, r: number, more = 1.28) => {
  const dx = Math.sin(TILT) * r * more;
  const dy = Math.cos(TILT) * r * more;
  return shape(`M${n(x - dx)} ${n(y + dy)}L${n(x + dx)} ${n(y - dy)}`, 'none', { line: PINK, w: r > 40 ? 3.5 : 2.5 });
};
/** Earth from the side. `sun` is the side the light comes from: 1 is right, -1 is left. */
const globe = (x: number, y: number, r: number, sun: 1 | -1) =>
  J(axis(x, y, r), dot(x, y, r, NIGHT), shape(`M${x} ${y - r}A${r} ${r} 0 0 ${sun > 0 ? 1 : 0} ${x} ${y + r}Z`, DAY), latitude(x, y, r, 0, '#fff', 2, 0.9));
const rays = (s: number, ys: number[], from: number, to: number) =>
  ys.map(
    (y) =>
      shape(`M${from} ${y}H${to}`, 'none', { line: RAY, w: 3, more: `stroke-dasharray="12 9" stroke-dashoffset="${n(-s * 26)}"` }) +
      head([from, y], [to + Math.sign(to - from) * 4, y], RAY, 10),
  );

const SCENES: Scene[] = [
  [
    'Not the distance',
    11,
    'Many people think it is summer when Earth is close to the Sun. But Earth is closest in early January, in the middle of India’s winter.',
    (s) => {
      // Drawn with the true shape: almost a circle, with the Sun only a little off the middle.
      const a = Math.PI * (1 + grow(s, 3.6, 7)) - 1.1 * (1 - grow(s, 0.1, 1.3));
      const c: Point = [180, 168];
      const jan: Point = [c[0] - 128, c[1]];
      const jul: Point = [c[0] + 128, c[1]];
      return J(
        `<circle cx="${c[0]}" cy="${c[1]}" r="128" fill="none" stroke="var(--line)" stroke-width="1.6" stroke-dasharray="3 6"/>`,
        dot(c[0] - 2, c[1], 32, SUN, 0.3),
        dot(c[0] - 2, c[1], 24, SUN),
        s > 1.4 && shape(`M${jan[0] + 18} ${jan[1]}H${n(jan[0] + 18 + 78 * grow(s, 1.4, 2.3))}`, 'none', { line: PINK, w: 2.5 }),
        s > 7 && shape(`M${jul[0] - 18} ${jul[1]}H${n(jul[0] - 18 - 82 * grow(s, 7, 8))}`, 'none', { line: '#8d76c4', w: 2.5 }),
        dot(c[0] + 128 * Math.cos(a), c[1] - 128 * Math.sin(a), 14, '#6fa3ea'),
        fade(s, 1.8, 104, 148, 'January', 16, 'fill:var(--hotink)'),
        fade(s, 1.8, 104, 198, '147 million', 14.5),
        fade(s, 7.4, 260, 148, 'July', 16),
        fade(s, 7.4, 260, 198, '152 million', 14.5),
        fade(s, 1.8, 180, 338, 'Distance in km. Sizes not to scale', 15),
      );
    },
  ],
  [
    'Earth leans',
    9,
    `Earth spins once a day around a line from pole to pole. This line, the ${term('seasons-axis', 'axis')}, does not stand straight. It leans by 23.4 degrees.`,
    (s) => {
      const k = grow(s, 1, 2.6);
      const r = 108;
      const c: Point = [180, 185];
      return J(
        shape('M180 32V340', 'none', { line: 'line', w: 2, more: 'stroke-dasharray="4 7"' }),
        `<g transform="rotate(${n(23.4 * k)} 180 185)">${J(
          shape('M180 40V330', 'none', { line: PINK, w: 4 }),
          dot(c[0], c[1], r, DAY),
          // Lines from pole to pole move to show the spin: towards the east, so left to right.
          range(6).map((i) => {
            const t = Math.cos(Math.PI - (((i / 6) * Math.PI + s * 0.55) % Math.PI));
            return shape(`M180 ${c[1] - r}A${n(Math.abs(t) * r)} ${r} 0 0 ${t > 0 ? 1 : 0} 180 ${c[1] + r}`, 'none', { line: '#fff', w: 2, o: 0.8 });
          }),
          shape(`M${c[0] - r} 185H${c[0] + r}`, 'none', { line: '#8d76c4', w: 2.5 }),
          dot(180, c[1] - r, 5, PINK),
        )}</g>`,
        s > 2.8 &&
          shape(`M180 52A133 133 0 0 1 ${n(180 + 133 * Math.sin(TILT * grow(s, 2.8, 3.8)))} ${n(185 - 133 * Math.cos(TILT * grow(s, 2.8, 3.8)))}`, 'none', {
            line: '#a83a74',
            w: 3,
          }),
        fade(s, 3.4, 290, 48, '23.4°', 20, 'fill:var(--hotink)'),
        fade(s, 4.8, 323, 238, 'Equator', 15),
      );
    },
  ],
  [
    'The same lean all year',
    13.6,
    'Going round the Sun, the axis keeps pointing the same way. The north leans towards the Sun in June, and away in December.',
    (s) => {
      const a = Math.PI + Math.PI * (grow(s, 2.3, 5.7) + grow(s, 8.1, 11.3));
      const at = (q: number): Point => [180 + 126 * Math.cos(q), 160 - 92 * Math.sin(q)];
      const ball = (q: number, r: number) => {
        const [x, y] = at(q);
        // How much of the sunlit half we see depends on where Earth is: all of it at the back, none at the front.
        const c = Math.sin(q);
        const right = Math.cos(q) < 0;
        const lit = `M${n(x)} ${n(y - r)}A${r} ${r} 0 0 ${right ? 1 : 0} ${n(x)} ${n(y + r)}A${n(Math.abs(c) * r)} ${r} 0 0 ${c < 0 === right ? 0 : 1} ${n(x)} ${n(y - r)}Z`;
        return J(axis(x, y, r, 1.55), dot(x, y, r, NIGHT), shape(lit, DAY));
      };
      const front = Math.sin(a) < 0;
      const sun = J(dot(180, 160, 42, SUN, 0.3), dot(180, 160, 33, SUN));
      const june = s < 2.5 || s > 11.3;
      const december = s > 5.7 && s < 8.3;
      return J(
        `<ellipse cx="180" cy="160" rx="126" ry="92" fill="none" stroke="var(--line)" stroke-width="1.6" stroke-dasharray="3 6"/>`,
        !front && ball(a, 27),
        sun,
        front && ball(a, 27),
        (june || december) &&
          shape(june ? 'M138 160H96' : 'M222 160H264', 'none', { line: RAY, w: 3, more: `stroke-dasharray="9 8" stroke-dashoffset="${n(-s * 26)}"` }) +
            head([180, 160], [june ? 88 : 272, 160], RAY, 11),
        june && fade(s, s > 5 ? 11.3 : 0, 50, 242, 'June', 17, 'fill:var(--hotink)') + fade(s, s > 5 ? 11.3 : 0, 180, 322, 'North leans towards the Sun', 17),
        december && fade(s, 5.7, 306, 242, 'December', 17, 'fill:var(--hotink)') + fade(s, 5.7, 180, 322, 'North leans away', 17),
        fade(s, 0, 58, 28, 'Not to scale', 14),
      );
    },
  ],
  [
    'Steep light is strong',
    9,
    'Where the Sun stands high, its light lands on a small patch of ground. Low light is spread out, and warms less.',
    (s) => {
      // Two equal beams, 52 wide, that hit flat ground at different angles.
      const beam = (mid: number, deg: number, a: number, high: number) => {
        const t = (deg * Math.PI) / 180;
        const half = 26 / Math.sin(t);
        const k = grow(s, a, a + 1.4);
        const long = high / Math.sin(t);
        const from: Point = [mid - Math.cos(t) * long, 250 - high];
        const w = (x: number, y: number) => `${n(x)} ${n(y)}`;
        const end: Point = [from[0] + (mid - from[0]) * k, from[1] + (250 - from[1]) * k];
        return J(
          shape(`M${w(from[0] - half, from[1])}L${w(from[0] + half, from[1])}L${w(end[0] + half, end[1])}L${w(end[0] - half, end[1])}Z`, SUN, { o: 0.55 }),
          // The same five rays in both beams: close together, or spread out.
          range(5).map((i) => {
            const off = ((i - 2) / 2.6) * half;
            return shape(`M${w(from[0] + off, from[1])}L${w(end[0] + off, end[1])}`, 'none', {
              line: RAY,
              w: 2.5,
              more: `stroke-dasharray="9 9" stroke-dashoffset="${n(-s * 26)}"`,
            });
          }),
          k >= 1 && shape(`M${w(mid - half + 4, 254)}H${n(mid + half - 4)}`, 'none', { line: '#f08c3a', w: 8 }),
        );
      };
      return J(
        shape('M8 250H352V272H8Z', 'mint'),
        beam(86, 79, 0.4, 176),
        beam(276, 38, 3, 100),
        fade(s, 2, 86, 300, 'Small patch', 16),
        fade(s, 2, 86, 324, 'more heat', 16, 'fill:var(--hotink)'),
        fade(s, 4.8, 276, 300, 'Wide patch', 16),
        fade(s, 4.8, 276, 324, 'less heat', 16, 'fill:var(--hotink)'),
        fade(s, 0.6, 68, 52, 'High Sun', 16),
        fade(s, 3.4, 172, 134, 'Low Sun', 16),
      );
    },
  ],
  [
    'Longer days too',
    12,
    'As Earth turns, leaning towards the Sun also gives longer days. Delhi has about 14 hours of daylight in June, and 10 in December.',
    (s) => {
      const june = s < 6;
      const sun = june ? 1 : -1;
      const [x, y, r] = [180, 172, 104];
      const c: Point = [x, y];
      const a = place(...c, r, DELHI, Math.PI);
      const b = place(...c, r, DELHI, 0);
      const t = (x - a[0]) / (b[0] - a[0]);
      const m: Point = [x, a[1] + (b[1] - a[1]) * t];
      const turn = s * 1.5;
      const p = place(...c, r, DELHI, turn);
      const inSun = june ? p[0] > x : p[0] < x;
      const line = (u: Point, v: Point, color: string) => shape(`M${u.map(n)}L${v.map(n)}`, 'none', { line: color, w: 6 });
      return J(
        rays(s, [102, 137, 172, 207, 242], june ? 352 : 8, june ? 304 : 56),
        globe(x, y, r, sun),
        line(a, m, june ? '#1f1838' : SUN),
        line(m, b, june ? SUN : '#1f1838'),
        dot(p[0], p[1], 9, '#fff', Math.sin(turn) < 0 ? 1 : 0.45),
        dot(p[0], p[1], 6, inSun ? PINK : '#8d76c4', Math.sin(turn) < 0 ? 1 : 0.45),
        june ? fade(s, 1.6, 180, 334, 'June: about 14 hours of day', 17) : fade(s, 7, 180, 334, 'December: about 10 hours', 17),
      );
    },
  ],
  [
    'Opposite halves',
    9.5,
    'When the north leans away, the south leans in. In December the noon Sun is low in Delhi, but high in Sydney. It is summer there.',
    (s) => {
      const c: Point = [222, 184];
      const r = 104;
      const spot = (lat: number, a: number, color: string) => {
        if (s < a) return '';
        const p = place(...c, r, lat, Math.PI);
        const t = Math.atan2(p[1] - c[1], p[0] - c[0]);
        const g = 40;
        const k = grow(s, a, a + 1.2);
        const x = 8 + (p[0] - 12) * k;
        return J(
          shape(`M${n(p[0] - g * Math.sin(t))} ${n(p[1] + g * Math.cos(t))}L${n(p[0] + g * Math.sin(t))} ${n(p[1] - g * Math.cos(t))}`, 'none', {
            line: '#4caf72',
            w: 6,
          }),
          shape(`M8 ${n(p[1])}H${n(x - 6)}`, 'none', { line: RAY, w: 4, more: `stroke-dasharray="12 9" stroke-dashoffset="${n(-s * 26)}"` }),
          head([0, p[1]], [x, p[1]], RAY, 12),
          dot(p[0], p[1], 7, color),
        );
      };
      return J(
        globe(c[0], c[1], r, -1),
        spot(DELHI, 0.5, PINK),
        spot(SYDNEY, 3.6, PINK),
        fade(s, 1.6, 74, 52, 'Delhi: 38° high', 16),
        fade(s, 1.6, 74, 76, 'winter', 16, 'fill:var(--hotink)'),
        fade(s, 4.8, 70, 282, 'Sydney: 80° high', 16),
        fade(s, 4.8, 70, 306, 'summer', 16, 'fill:var(--hotink)'),
      );
    },
    'monsoon',
  ],
  [
    'Recap',
    9,
    'Near the equator the noon Sun is always high, so the year has little winter. In India, wind and rain then shape the seasons more.',
    recap([
      ['The cause', 'a lean of 23.4 degrees'],
      ['All year', 'it points the same way'],
      ['Summer', 'high Sun and long days'],
      ['North and south', 'opposite seasons'],
      ['Distance', 'closest in January'],
    ]),
  ],
];

export const page: Page = {
  story: { title: 'Why we have seasons', summary: 'It is the tilt, not the distance', scenes: SCENES, more: [['#monsoon', 'The monsoon']] },
  words: {
    'seasons-axis': ['Axis', 'The line through the North Pole and the South Pole that Earth spins around. It points near the star Polaris all year.'],
  },
  questions: [
    [
      'How would you show that distance from the Sun does not cause the seasons?',
      [
        'Earth is closest in early January, when it is winter in the north.',
        'The north and the south have opposite seasons at the same time, at the same distance.',
        'The distance changes by only about 3% in a year.',
      ],
    ],
    [
      'What would happen with no tilt at all?',
      [
        'Every place would have about 12 hours of day, all year.',
        'The noon Sun would stand at the same height every day.',
        'There would be almost no seasons. The poles would stay cold, and the equator warm.',
      ],
    ],
    [
      'June has the longest day in Delhi. Why is May often hotter?',
      [
        'By June, clouds and rain of the monsoon begin to arrive.',
        'Clouds block sunlight, and rain cools the ground.',
        'The tilt sets the sunlight, but wind and water also shape the weather.',
      ],
    ],
  ],
};
