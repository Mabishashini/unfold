import { today } from './days';

/** Stars and constellations: the streak, the month, the badges and the celebration all use these. */
/** The colours are in style.css, one set for the light sky and one for the night. */
const COLORS = ['var(--s1)', 'var(--s2)', 'var(--s3)'];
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

type Look = { size?: number; /** Today's star is still waiting. */ wait?: boolean; /** The newest star lights up now. */ grow?: boolean };
/** A constellation with the first `lit` stars on. */
export function constellation({ stars, lines }: Shape, lit: number, { size = 240, wait = false, grow = false }: Look = {}) {
  const newest = grow ? lit - 1 : -1;
  const edges = lines.map(([a, b]) => {
    const on = Math.max(a, b) < lit;
    const fresh = on && Math.max(a, b) === newest ? ' class="draw" pathLength="1"' : '';
    return `<path${fresh} d="M${stars[a]}L${stars[b]}" stroke="${on ? LINE : OFF}" stroke-width="1.3" stroke-linecap="round"${on ? '' : ' stroke-dasharray=".1 3.6"'}/>`;
  });
  const dots = stars.map(([x, y], i) => {
    if (i < lit) return star(x, y, 8, COLORS[i % 3], { more: i === newest ? 'class="light"' : '' });
    const next = wait && i === lit;
    return (
      (next ? `<circle class="next" cx="${x}" cy="${y}" r="8" stroke="var(--s3)" stroke-width="1.1" stroke-dasharray="2.5 2"/>` : '') + star(x, y, 4.4, OFF)
    );
  });
  return `<svg class="stars" viewBox="-4 0 108 104" width="${size}" height="${Math.round((size * 104) / 108)}" fill="none" aria-hidden="true">${edges.join('')}${dots.join('')}</svg>`;
}

/** Tiny stars for the background, always in the same places. */
export const dust = Array.from({ length: 46 }, (_, i) => {
  const at = (k: number) => ((Math.sin((i + 1) * k) * 43758.5453) % 1) + 1;
  return `<circle cx="${((at(12.9898) % 1) * 300).toFixed(0)}" cy="${((at(78.233) % 1) * 300).toFixed(0)}" r="${(0.6 + (i % 4) * 0.3).toFixed(1)}" fill="var(--s-dust)" opacity="${0.2 + (i % 5) * 0.1}"/>`;
}).join('');

/** A month as a sky: each day with a finished story is a star, and days in a row are joined. */
export function monthSky(cells: (string | null)[], days: string[]) {
  const have = new Set(days);
  const now = today();
  const spot = (i: number): Point => {
    const wave = cells[i] && have.has(cells[i]!) ? [-5, 4, -2, 6, -6, 3, -3][(i * 3) % 7] : 0;
    return [22 + (i % 7) * 44, 26 + Math.floor(i / 7) * 45 + wave];
  };
  const parts = cells.map((day, i) => {
    if (!day) return '';
    const [x, y] = spot(i);
    const ring = day === now ? `<circle cx="${x}" cy="${y}" r="18" stroke="var(--s3)" stroke-width="2"/>` : '';
    if (have.has(day)) return ring + star(x, y, 12, COLORS[i % 3]);
    return `${ring}<text x="${x}" y="${y + 5}" text-anchor="middle" opacity="${day > now ? 0.5 : 1}">${+day.slice(8)}</text>`;
  });
  const joined = cells.map((day, i) => {
    const next = cells[i + 1];
    return day && next && i % 7 < 6 && have.has(day) && have.has(next) ? `<path d="M${spot(i)}L${spot(i + 1)}" stroke="${LINE}" stroke-width="2"/>` : '';
  });
  return `<svg viewBox="0 0 308 ${Math.ceil(cells.length / 7) * 45 + 8}" width="100%" fill="none" aria-hidden="true">${joined.join('')}${parts.join('')}</svg>`;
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
