import { clamp, ease, mix, seg, txt, type Point } from '../draw';

/** More shapes, for algorithms, charts and pictures of real things. Every one returns SVG text. */
const PINK = '#d9578f';
const fill = (c: string) => (c.startsWith('#') || c === 'none' ? c : `var(--${c})`);

/** Where something is at second `s`, when it moves from `p` to `q` between seconds `a` and `b`. */
export const move = (s: number, a: number, b: number, p: Point, q: Point): Point => {
  const k = ease(seg(s, a, b));
  return [mix(p[0], q[0], k), mix(p[1], q[1], k)];
};
/** Follows several points. `stops` are the seconds at which it is at each point. */
export const follow = (s: number, stops: number[], points: Point[]): Point => {
  let at = points[0];
  for (let i = 1; i < points.length; i++) if (s >= stops[i - 1]) at = move(s, stops[i - 1], stops[i], points[i - 1], points[i]);
  return at;
};
/** Shows `inside` softly from second `a`, and hides it again from second `b`. */
export const during = (s: number, a: number, b: number, inside: string) => {
  const o = Math.min(ease(clamp((s - a) / 0.4)), 1 - ease(clamp((s - b) / 0.4)));
  return o <= 0 ? '' : o === 1 ? inside : `<g opacity="${o.toFixed(3)}">${inside}</g>`;
};

type Cell = { c?: string; w?: number; h?: number; z?: number; o?: number; ring?: unknown };
/** One square of an array or a grid, centred on x and y. */
export const cell = (x: number, y: number, label: string | number, { c = 'card', w = 40, h = 40, z = 17, o = 1, ring = false }: Cell = {}) =>
  `<g class="box" opacity="${o}"><rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${Math.min(10, h / 3)}" fill="${fill(c)}"${ring ? ` stroke="${PINK}" stroke-width="3"` : ''}/>${label === '' ? '' : txt(x, y + z * 0.35, String(label), z)}</g>`;
/** The middle of square `i` in a centred row of `n` squares. */
export const spotX = (i: number, n: number, gap = 44, middle = 180) => middle + (i - (n - 1) / 2) * gap;
/** A row of squares. `look` decides how each one is drawn. */
export const cells = (y: number, values: (string | number)[], look: (i: number) => Cell = () => ({}), gap = 44, middle = 180) =>
  values.map((v, i) => cell(spotX(i, values.length, gap, middle), y, v, look(i))).join('');

/** A round node of a tree or graph. */
export const ball = (
  x: number,
  y: number,
  label: string | number,
  { c = 'lav', r = 20, z = 16, o = 1, ring = false }: { c?: string; r?: number; z?: number; o?: number; ring?: unknown } = {},
) =>
  `<g class="box" opacity="${o}"><circle cx="${x}" cy="${y}" r="${r}" fill="${fill(c)}"${ring ? ` stroke="${PINK}" stroke-width="3"` : ''}/>${label === '' ? '' : txt(x, y + z * 0.35, String(label), z)}</g>`;
/** A small marker with its word, pointing up at (x, y) from below. Use `down` to point down from above. */
export const mark = (x: number, y: number, label: string, down = false) => {
  const d = down ? -1 : 1;
  return `<path d="M${x} ${y}l7 ${11 * d}h-14z" fill="${PINK}"/>${txt(x, y + (down ? -17 : 28), label, 15, 'fill:var(--hotink)')}`;
};
/** A curved arrow. `bend` moves its middle sideways. `k` (0 to 1) draws only the first part. */
export const arc = (p: Point, q: Point, bend = 40, { color = PINK, w = 2.5, k = 1, tip = true, dash = '' } = {}) => {
  if (k <= 0) return '';
  const dx = q[0] - p[0];
  const dy = q[1] - p[1];
  const long = Math.hypot(dx, dy) || 1;
  const mid: Point = [(p[0] + q[0]) / 2 - (dy / long) * bend, (p[1] + q[1]) / 2 + (dx / long) * bend];
  const at = (t: number): Point => [
    (1 - t) ** 2 * p[0] + 2 * t * (1 - t) * mid[0] + t * t * q[0],
    (1 - t) ** 2 * p[1] + 2 * t * (1 - t) * mid[1] + t * t * q[1],
  ];
  const points = Array.from({ length: 25 }, (_, i) => at((i / 24) * k));
  const [u, v] = [points[22], points[24]];
  const turn = Math.atan2(v[1] - u[1], v[0] - u[0]);
  const corner = (side: number) => `${(v[0] - 10 * Math.cos(turn + side * 0.5)).toFixed(1)} ${(v[1] - 10 * Math.sin(turn + side * 0.5)).toFixed(1)}`;
  return `<path d="M${points.map((n) => n.map((m) => m.toFixed(1))).join('L')}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round"${dash && ` stroke-dasharray="${dash}"`}/>${tip ? `<path d="M${v}L${corner(1)}L${corner(-1)}Z" fill="${color}"/>` : ''}`;
};

/** The two axes of a chart. (x, y) is the bottom left corner. */
export const axes = (x: number, y: number, w: number, h: number, across = '', up = '') =>
  `<path d="M${x} ${y - h}V${y}H${x + w}" fill="none" stroke="var(--line)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>${across ? txt(x + w / 2, y + 24, across, 15) : ''}${up ? `<text x="${x}" y="${y - h - 10}" style="font-size:15px;font-weight:500">${up}</text>` : ''}`;
/** A curve inside those axes. `f` takes 0 to 1 and returns 0 to 1. `k` (0 to 1) draws only the first part. */
export const plot = (x: number, y: number, w: number, h: number, f: (t: number) => number, k = 1, color = PINK, width = 4) =>
  k <= 0
    ? ''
    : `<path d="M${Array.from({ length: 61 }, (_, i) => `${(x + (i / 60) * k * w).toFixed(1)} ${(y - clamp(f((i / 60) * k)) * h).toFixed(1)}`).join('L')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;

/** A person: head and shoulders, centred on x, with the top of the head at y. */
export const person = (x: number, y: number, label = '', c = 'mint', z = 1) =>
  `<g class="box" transform="translate(${x} ${y}) scale(${z})"><circle cy="17" r="17" fill="${fill(c)}"/><path d="M-30 74a30 32 0 0 1 60 0z" fill="${fill(c)}"/></g>${label ? txt(x, y + 74 * z + 20, label, 15) : ''}`;
/** Any SVG path, filled or as a line. */
export const shape = (d: string, c = 'lav', { line = '', w = 2.5, o = 1, more = '' } = {}) =>
  `<path d="${d}" fill="${fill(c)}"${line ? ` stroke="${fill(line)}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"` : ''} opacity="${o}" ${more}/>`;
/** Text on more than one line, centred. */
export const say = (x: number, y: number, rows: string[], z = 16, more = '') => rows.map((t, i) => txt(x, y + i * z * 1.35, t, z, more)).join('');
