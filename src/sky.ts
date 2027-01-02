import { today } from './days';

/** Stars and constellations: the streak, the month, the badges and the celebration all use these. */
/** The colours are in style.css, one set for the light sky and one for the night. */
const STAR = 'var(--s1)';
const LINE = 'var(--s-line)';
const OFF = 'var(--s-off)';
type Point = [x: number, y: number];
type Shape = { name: string; stars: Point[]; lines: [number, number][] };
const loop = (n: number): [number, number][] => Array.from({ length: n }, (_, i) => [i, (i + 1) % n]);

/** One shape for each finished week. Stars light up in this order, one a day. After the last shape, the first comes again. */
export const SHAPES: Shape[] = [
  { name: 'Big Dipper', stars: [[6, 30], [26, 25], [43, 36], [60, 45], [64, 70], [90, 73], [94, 48]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]] },
  { name: 'Crown', stars: [[14, 76], [10, 30], [32, 52], [50, 18], [68, 52], [90, 30], [86, 76]], lines: loop(7) },
  { name: 'Heart', stars: [[50, 88], [14, 50], [28, 18], [50, 34], [72, 18], [86, 50], [50, 60]], lines: loop(6) },
  { name: 'Gem', stars: [[50, 90], [8, 42], [30, 16], [70, 16], [92, 42], [36, 42], [64, 42]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [1, 5], [5, 6], [6, 4], [5, 0], [6, 0]] },
  { name: 'Butterfly', stars: [[50, 50], [18, 16], [9, 50], [28, 82], [72, 82], [91, 50], [82, 16]], lines: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [4, 5], [5, 6], [6, 0]] },
  { name: 'Bow', stars: [[50, 44], [12, 20], [12, 70], [88, 20], [88, 70], [34, 90], [66, 90]], lines: [[0, 1], [1, 2], [2, 0], [0, 3], [3, 4], [4, 0], [0, 5], [0, 6]] },
  { name: 'Kite', stars: [[50, 6], [80, 36], [50, 62], [20, 36], [58, 76], [44, 86], [56, 96]], lines: [[0, 1], [1, 2], [2, 3], [3, 0], [2, 4], [4, 5], [5, 6]] },
]; // prettier-ignore
export const shape = (n: number) => SHAPES[n % SHAPES.length];

/** A star with `points` tips. */
export function star(x: number, y: number, r: number, fill: string, { points = 4, inner = 0.4, more = '' } = {}) {
  const tips = Array.from({ length: points * 2 }, (_, k) => {
    const size = k % 2 ? r * inner : r;
    const turn = (k * Math.PI) / points;
    return `${(x + size * Math.sin(turn)).toFixed(1)} ${(y - size * Math.cos(turn)).toFixed(1)}`;
  });
  return `<path ${more} d="M${tips.join('L')}Z" fill="${fill}" stroke="${fill}" stroke-width="${(r * 0.22).toFixed(1)}" stroke-linejoin="round"/>`;
}

/**
 * The star of a day. Every finished lesson adds a fold: first the edges, then points behind it, then a cut in the middle, and at last it shines like a diamond.
 */
export function gem(x: number, y: number, r: number, fill: string, folds: number, more = '') {
  if (folds < 2) return star(x, y, r, fill, { more });
  const at = (a: number, size: number) => `${(x + r * size * Math.sin(a)).toFixed(2)} ${(y - r * size * Math.cos(a)).toFixed(2)}`;
  const mid = `${x} ${y}`;
  /** One flat side of the fold: the colour of the star, made lighter (above 0) or darker (below 0). */
  const face = (points: string[], light: number, tint = '') => {
    const d = `M${points.join('L')}Z`;
    const edge = `stroke-width="${(r * 0.05).toFixed(2)}" stroke-linejoin="round"`;
    const over = tint || (light > 0 ? '#fff' : '#4b2340');
    return `<path d="${d}" fill="${fill}" stroke="${fill}" ${edge}/><path d="${d}" fill="${over}" opacity="${Math.abs(light)}"/>`;
  };
  const shines = folds >= 5;
  const turns = [0, 1, 2, 3].map((k) => (k * Math.PI) / 2);
  const eighth = Math.PI / 4;
  // The long points reach further than a flat star, because a fold has no thick rounded edge.
  const tip = 1.12;
  const valley = 0.4;
  let out = '';
  if (shines)
    for (let k = 18; k > 0; k--) out += `<circle class="glow" cx="${x}" cy="${y}" r="${(r * (0.75 + k * 0.05)).toFixed(2)}" fill="${fill}" opacity=".03"/>`;
  // Points behind, between the long ones.
  if (folds >= 3)
    for (const a of turns) {
      const long = at(a + eighth, folds >= 4 ? 0.9 : 0.74);
      out += face([mid, at(a + eighth * 0.35, 0.5), long], 0.12) + face([mid, long, at(a + eighth * 1.65, 0.5)], -0.34);
    }
  // The long points, each with a bright and a dark side.
  turns.forEach((a, k) => {
    const tints = ['#d5c4fb', '#c9f0df', '#ffd9ea', '#cde2ff'];
    out += face([mid, at(a - eighth, valley), at(a, tip)], 0.42) + face([mid, at(a, tip), at(a + eighth, valley)], -0.16);
    // A diamond throws back other colours too.
    if (shines) out += face([at(a, 0.36), at(a, tip), at(a + eighth, valley), at(a + eighth, 0.3)], 0.72, tints[k]);
  });
  // The flat cut in the middle.
  if (folds >= 4) turns.forEach((a, k) => (out += face([mid, at(a - eighth, 0.3), at(a, 0.36), at(a + eighth, 0.3)], [0.85, 0.5, 0.18, 0.62][k])));
  if (shines)
    out += [[0.92, -0.86, 0.2], [-0.98, 0.74, 0.14]].map(([dx, dy, size]) => star(x + dx * r, y + dy * r, size * r, '#fff', { inner: 0.25, more: 'class="glow"' })).join(''); // prettier-ignore
  return `<g ${more}>${out}</g>`;
}

type Look = {
  /** How many folds each lit star has. */ folds?: number[];
  size?: number;
  /** Today's star is still waiting. */ wait?: boolean;
  /** The newest star lights up now. */ grow?: boolean;
};
/** A constellation with the first `lit` stars on. */
export function constellation({ stars, lines }: Shape, lit: number, { folds = [], size = 240, wait = false, grow = false }: Look = {}) {
  const newest = grow ? lit - 1 : -1;
  const edges = lines.map(([a, b]) => {
    const on = Math.max(a, b) < lit;
    const fresh = on && Math.max(a, b) === newest ? ' class="draw" pathLength="1"' : '';
    return `<path${fresh} d="M${stars[a]}L${stars[b]}" stroke="${on ? LINE : OFF}" stroke-width="1.3" stroke-linecap="round"${on ? '' : ' stroke-dasharray=".1 3.6"'}/>`;
  });
  const dots = stars.map(([x, y], i) => {
    if (i < lit) return gem(x, y, 8, STAR, folds[i] ?? 1, i === newest ? 'class="light"' : '');
    const next = wait && i === lit;
    return (
      (next ? `<circle class="next" cx="${x}" cy="${y}" r="8" stroke="var(--s-line)" stroke-width="1.1" stroke-dasharray="2.5 2"/>` : '') + star(x, y, 4.4, OFF)
    );
  });
  return `<svg class="stars" viewBox="-4 0 108 104" width="${size}" height="${Math.round((size * 104) / 108)}" fill="none" aria-hidden="true">${edges.join('')}${dots.join('')}</svg>`;
}

/** A month as a sky: each day with a finished story is a star, and days in a row are joined. */
export function monthSky(cells: (string | null)[], days: string[], folds: (day: string) => number) {
  const have = new Set(days);
  const now = today();
  const spot = (i: number): Point => {
    const wave = cells[i] && have.has(cells[i]!) ? [-5, 4, -2, 6, -6, 3, -3][(i * 3) % 7] : 0;
    return [22 + (i % 7) * 44, 26 + Math.floor(i / 7) * 45 + wave];
  };
  const parts = cells.map((day, i) => {
    if (!day) return '';
    const [x, y] = spot(i);
    const ring = day === now ? `<circle cx="${x}" cy="${y}" r="18" stroke="var(--s-line)" stroke-width="2"/>` : '';
    if (have.has(day)) return ring + gem(x, y, 12, STAR, folds(day));
    return `${ring}<text x="${x}" y="${y + 5}" text-anchor="middle" >${+day.slice(8)}</text>`;
  });
  const joined = cells.map((day, i) => {
    const next = cells[i + 1];
    return day && next && i % 7 < 6 && have.has(day) && have.has(next) ? `<path d="M${spot(i)}L${spot(i + 1)}" stroke="${LINE}" stroke-width="2"/>` : '';
  });
  return `<svg viewBox="0 0 308 ${Math.ceil(cells.length / 7) * 45 + 8}" width="100%" fill="none" aria-hidden="true">${joined.join('')}${parts.join('')}</svg>`;
}

/** The star of a lesson that is not finished yet: 16 folds, and the part that is done is coloured. */
export function foldingStar(part: number, size: number) {
  const r = 62;
  const lit = Math.round(Math.min(1, Math.max(0, part)) * 16);
  const at = (i: number) => {
    const long = i % 4 === 0 ? r : i % 4 === 2 ? r * 0.74 : r * 0.42;
    const turn = (i * Math.PI) / 8;
    return `${(long * Math.sin(turn)).toFixed(1)} ${(-long * Math.cos(turn)).toFixed(1)}`;
  };
  const pinks = ['#fbd3e2', '#e0578f', '#f48fb6', '#c73672'];
  const folds = Array.from({ length: 16 }, (_, i) => {
    const [fill, edge] = i < lit ? [pinks[i % 4], '#a83a74'] : [i % 2 ? '#fde6ef' : '#fff', '#d77fa6'];
    return `<path d="M0 0L${at(i)}L${at(i + 1)}Z" fill="${fill}" stroke="${edge}" stroke-linejoin="round"/>`;
  });
  return `<svg viewBox="-64 -64 128 128" width="${size}" height="${size}" aria-hidden="true">${folds.join('')}</svg>`;
}

/** A badge: a folded star. Badges still to earn are pale. */
export function badgeStar(points: number, color: string, got: boolean) {
  const fill = got ? color : 'var(--s-none)';
  const shade = Array.from({ length: points }, (_, k) => {
    const turn = (k * 2 * Math.PI) / points;
    const half = turn + Math.PI / points;
    const inner = points > 6 ? 0.68 : 0.5;
    return `<path d="M0 0L${(40 * Math.sin(turn)).toFixed(1)} ${(-40 * Math.cos(turn)).toFixed(1)}L${(40 * inner * Math.sin(half)).toFixed(1)} ${(-40 * inner * Math.cos(half)).toFixed(1)}Z" fill="#4b2340" opacity="${got ? 0.16 : 0.05}"/>`;
  });
  return `<svg viewBox="-46 -46 92 92" width="74" height="74" aria-hidden="true">${star(0, 0, 40, fill, { points, inner: points > 6 ? 0.68 : 0.5 })}${shade.join('')}</svg>`;
}
