import { bob, clamp, ease, face, go, seg, txt, type Draw, type Mood, type Point } from '../draw';

/** Shapes and moves that most stories share. */

/** Joins the parts of a picture and skips the ones that are switched off. */
export const J = (...parts: (string | false | (string | false)[])[]) => parts.flat().filter(Boolean).join('');
export const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const PINK = '#d9578f';
/** A small arrowhead at `b`, pointing away from `a`. */
export const head = (a: Point, b: Point, color = PINK, size = 9) => {
  const t = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const corner = (side: number) => `${b[0] - size * Math.cos(t + side * 0.5)} ${b[1] - size * Math.sin(t + side * 0.5)}`;
  return `<path d="M${b}L${corner(1)}L${corner(-1)}Z" fill="${color}"/>`;
};
/** A line between two points. When it is on, it is pink and has an arrow at the end. */
export const wire = (a: Point, b: Point, on = false) => {
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]) > 16;
  return `<path class="wire" d="M${a}L${b}" stroke="${on ? PINK : 'var(--line)'}" stroke-width="${on ? 2.5 : 1.6}"/>${on && long ? head(a, b) : ''}`;
};

type NodeLook = { c?: string; w?: number; h?: number; sub?: string; o?: number; z?: number };
/** A labelled box, centred on x and y. */
export const node = (x: number, y: number, label: string, { c = 'lav', w = 96, h = 46, sub = '', o = 1, z = 15 }: NodeLook = {}) =>
  `<g class="box" opacity="${o}"><rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${Math.min(16, h / 2)}" fill="var(--${c})"/>${txt(x, y + (sub ? -3 : z * 0.35), label, z)}${sub ? txt(x, y + 15, sub, 13) : ''}</g>`;

/** Text that fades in at second `a`. */
export const fade = (s: number, a: number, x: number, y: number, t: string, z = 16, more = '') =>
  s < a ? '' : `<g opacity="${ease(clamp((s - a) / 0.4))}">${txt(x, y, t, z, more)}</g>`;
export const ALERT = 'fill:var(--hotink)';

/** One message that visits each point in turn, `d` seconds for each hop. */
export const trip = (s: number, start: number, points: Point[], label: string, hot?: unknown, d = 0.8) =>
  points
    .slice(1)
    .map((p, i) => go(s, start + i * (d + 0.1), start + i * (d + 0.1) + d, points[i], p, label, hot))
    .join('');

export const dot = (x: number, y: number, r = 5, color = '#ec7fae', o = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" opacity="${o}"/>`;
export const bar = (x: number, y: number, w: number, h: number, c: string, o = 1) =>
  `<rect x="${x}" y="${y}" width="${Math.max(0, w)}" height="${h}" rx="${Math.max(0, Math.min(10, h / 2, w / 2))}" fill="var(--${c})" opacity="${o}"/>`;
export const left = (x: number, y: number, t: string, z = 15, more = '') =>
  `<text x="${x}" y="${y}" style="font-size:${z}px;font-weight:500;${more}">${t}</text>`;
/** Grows from 0 to 1 between two moments, with a soft start and end. */
export const grow = (s: number, a: number, b: number) => ease(seg(s, a, b));

export type Look = { v?: string; label?: string; mood?: Mood; color?: string; side?: boolean; o?: number };
/** A small database. `v` is the value it holds, `side` puts its label on the right. */
export const store = (x: number, y: number, s: number, { v = '', label = '', mood = 'ok', color = 'butter', side = false, o = 1 }: Look = {}) => {
  const bad = mood === 'stress';
  const shake = bad ? Math.sin(s * 50) * 2 : 0;
  const top = bad ? '#fab3cc' : color === 'butter' ? '#fff1c9' : '#e8dffd';
  return (
    `<g class="box" transform="translate(${x + shake} ${y + bob(s, x) * 0.7})" opacity="${mood === 'dead' ? 0.4 : o}"><path d="M-38 10v44a38 10 0 0 0 76 0v-44" fill="var(--${bad ? 'alarm' : color})" stroke="var(--line)" stroke-width="1.5"/><ellipse cy="10" rx="38" ry="10" stroke="var(--line)" stroke-width="1.5" fill="${top}"/>${v ? txt(0, 44, v, 14) : face(0, 36, mood, s)}</g>` +
    (label ? (side ? `<text x="${x + 46}" y="${y + 38}" style="font-size:14px;font-weight:500">${label}</text>` : txt(x, y + 84, label, 14)) : '')
  );
};

/** Parts of a whole system: where each one sits, its name and colour. */
export type Parts = Record<string, [x: number, y: number, label: string, c: string, w?: number]>;
/** A line of the system. `via` lists corners, for a line that has to go around something. */
export type Link = [from: string, to: string, via?: Point[]];
/** One step of a path, and what happens in it. */
export type Step = [from: string, to: string, text: string];
const H = 38;
const width = (parts: Parts, id: string) => parts[id][4] ?? 88;
/** Where the line from the middle of a box towards `to` leaves the box. */
const edge = (parts: Parts, id: string, to: Point): Point => {
  const [x, y] = parts[id];
  const dx = to[0] - x,
    dy = to[1] - y;
  const k = Math.min(dx ? (width(parts, id) / 2 + 2) / Math.abs(dx) : Infinity, dy ? (H / 2 + 2) / Math.abs(dy) : Infinity);
  return [x + dx * k, y + dy * k];
};
const route = (parts: Parts, [from, to, via = []]: Link): Point[] => {
  const spot = (id: string): Point => [parts[id][0], parts[id][1]];
  return [edge(parts, from, via[0] ?? spot(to)), ...via, edge(parts, to, via.at(-1) ?? spot(from))];
};
const along = (points: Point[], k: number): Point => {
  const sizes = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]));
  let left = k * sizes.reduce((a, b) => a + b, 0);
  for (let i = 0; i < sizes.length; i++) {
    if (left <= sizes[i] || i === sizes.length - 1) {
      const q = sizes[i] ? left / sizes[i] : 0;
      return [points[i][0] + (points[i + 1][0] - points[i][0]) * q, points[i][1] + (points[i + 1][1] - points[i][1]) * q];
    }
    left -= sizes[i];
  }
  return points[0];
};
const STEP = 2.3;
/** Seconds a path needs, so that no step is rushed. */
export const pathTime = (steps: Step[]) => 0.8 + steps.length * STEP + 1;
const system = (parts: Parts, links: Link[], lit: (id: string) => boolean, more: string) =>
  J(
    links.map((link) => {
      const points = route(parts, link);
      return `<g opacity="${lit(link[0]) && lit(link[1]) ? 1 : 0.3}"><path d="M${points.join('L')}" fill="none" stroke="var(--line)" stroke-width="1.6"/>${head(points.at(-2)!, points.at(-1)!, 'var(--line)', 8)}</g>`;
    }),
    Object.entries(parts).map(([id, [x, y, label, c]]) => node(x, y, label, { c, w: width(parts, id), h: H, z: 13.5, o: lit(id) ? 1 : 0.3 })),
    more,
  );
/** One path through the system. The other parts stay pale. Each step gets a number, an arrow and a line of text. */
export const path =
  (parts: Parts, links: Link[], steps: Step[]): Draw =>
  (s) => {
    const used = new Set(steps.flatMap(([a, b]) => [a, b]));
    const now = Math.min(steps.length - 1, Math.floor((s - 0.8) / STEP));
    return system(
      parts,
      links,
      (id) => used.has(id),
      J(
        steps.map(([a, b], i) => {
          const k = ease(clamp((s - 0.8 - i * STEP) / 1));
          if (k <= 0) return '';
          const points = route(
            parts,
            links.find(([x, y]) => x === a && y === b)!,
          );
          const [x, y] = along(points, k);
          // The number sits on the line, or beside it when the line is too short to share.
          const [dx, dy] = [Math.abs(points[1][0] - points[0][0]), Math.abs(points[1][1] - points[0][1])];
          const long = points.length > 2 || Math.hypot(dx, dy) > 56 || (dx > 8 && dy > 8);
          const [mx, my] = along(points, 0.5);
          const [u, v] = long ? [Math.max(13, mx), my] : dy < 8 ? [mx, my < 60 ? 11 : my + (my > 250 ? -29 : 29)] : [mx + 17, my];
          const [px, py, , , w = 88] = parts[b];
          return J(
            k < 1
              ? dot(x, y, 7, PINK)
              : J(`<path d="M${points.join('L')}" fill="none" stroke="${PINK}" stroke-width="2.5"/>`, head(points.at(-2)!, points.at(-1)!)),
            i === now &&
              k > 0.9 &&
              `<rect x="${px - w / 2 - 3}" y="${py - H / 2 - 3}" width="${w + 6}" height="${H + 6}" rx="19" fill="none" stroke="${PINK}" stroke-width="2.5"/>`,
            k >= 1 && `<circle cx="${u}" cy="${v}" r="10" fill="#a83a74"/>${txt(u, v + 4.5, `${i + 1}`, 13, 'fill:#fff')}`,
          );
        }),
        now >= 0 && fade(s, 0.8 + now * STEP, 180, 338, `${now + 1}. ${steps[now][2]}`, 16),
      ),
    );
  };
/** The finished system. It stays on screen until the viewer taps. */
export const whole = (parts: Parts, links: Link[], seconds: number): Draw =>
  Object.assign(
    (s: number) => {
      const ids = Object.keys(parts);
      const seen = (id: string) => s > 0.1 + ids.indexOf(id) * 0.15;
      return system(parts, links, seen, fade(s, seconds - 1.2, 180, 338, 'Look as long as you like.', 15, 'fill:var(--hotink)'));
    },
    { hold: true },
  );
/** Rows of question and answer, appearing one by one. */
export const asks = (s: number, rows: [string, string][]) =>
  J(
    rows.map(([q, a], i) => {
      const o = ease(clamp((s - 0.3 - i * 1.4) / 0.4)),
        y = 58 + i * 66;
      return `<g opacity="${o}">${bar(16, y - 26, 200, 52, 'card')}${txt(116, y + 5, q, 15)}</g>${s > 0.9 + i * 1.4 ? node(286, y, a, { c: ['mint', 'lav', 'butter', 'peach'][i % 4], w: 116, h: 52 }) : ''}`;
    }),
  );
/** One line of a sum: what it is on the left, the number on the right. */
export const sums = (s: number, rows: [string, string][]) =>
  J(
    rows.map(([a, b], i) => {
      const last = i === rows.length - 1;
      return `<g opacity="${ease(clamp((s - 0.3 - i * 1.5) / 0.5))}">${bar(16, 34 + i * 66, 328, 52, last ? 'butter' : 'card')}${left(32, 65 + i * 66, a, 15)}<text x="328" y="${66 + i * 66}" text-anchor="end" style="font-size:${last ? 21 : 18}px;font-weight:600">${b}</text></g>`;
    }),
  );
