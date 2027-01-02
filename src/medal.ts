import { star } from './sky';

/** The symbols inside the badges, as folded paper on a 100 by 100 square: colour, then corners. */
type Side = [color: string, points: string];
const paper = ([color, points]: Side) => `<path d="M${points}Z" fill="${color}"/>`;
const spark = (x: number, y: number, r: number) => `<g transform="translate(${x} ${y})">${star(0, 0, r, '#fff')}</g>`;
const SYMBOLS: Record<string, string> = {
  streak: (
    [
      ['#fff', '50 26L34 50L38 66L50 74'],
      ['#ffe3ee', '50 26L58 42L50 74'],
      ['#ffd0e1', '58 42L66 54L62 68L50 74'],
      ['#f5b92e', '50 54L44 64L50 73L56 64'],
    ] as Side[]
  )
    .map(paper)
    .join(''),
  lessons: (
    [
      ['#fff', '50 36L28 31L28 63L50 69'],
      ['#e6f0ff', '50 36L72 31L72 63L50 69'],
      ['#9db9e8', '33 40L45 43L45 46L33 43'],
      ['#9db9e8', '33 48L45 51L45 54L33 51'],
      ['#9db9e8', '67 40L55 43L55 46L67 43'],
      ['#9db9e8', '67 48L55 51L55 54L67 51'],
    ] as Side[]
  )
    .map(paper)
    .join(''),
  quizzes: (
    [
      ['#fff', '36 34L64 34L74 47L26 47'],
      ['#e9fbf3', '26 47L42 47L50 73'],
      ['#fff', '42 47L58 47L50 73'],
      ['#c6eede', '58 47L74 47L50 73'],
      ['#d9f5ea', '42 47L50 34L58 47'],
    ] as Side[]
  )
    .map(paper)
    .join(''),
  shapes: `<path d="M30 60L44 42L58 52L70 34" stroke="#fff" stroke-width="2.4" fill="none" opacity=".8"/>${spark(30, 60, 7)}${spark(44, 42, 7)}${spark(58, 52, 7)}${spark(70, 34, 7)}`,
  subjects: `<circle cx="50" cy="50" r="23" fill="none" stroke="#fff" stroke-width="3.4"/>${paper(['#fff', '61 37L53.5 54L46 46'])}${paper(['#ffe1b8', '39 63L53.5 54L46 46'])}`,
  designs: (
    [
      ['#fff', '50 28L27 46L73 46'],
      ['#fff', '33 48L50 48L50 72L33 72'],
      ['#eadfff', '50 48L67 48L67 72L50 72'],
      ['#a98be8', '45 58L55 58L55 72L45 72'],
    ] as Side[]
  )
    .map(paper)
    .join(''),
};
const COLORS: Record<string, [light: string, dark: string]> = {
  streak: ['#f48fb6', '#d6447f'],
  lessons: ['#a9c9f7', '#6f9ce0'],
  quizzes: ['#8fdcb9', '#4fb389'],
  shapes: ['#bda6f2', '#9a7be0'],
  subjects: ['#f8cf7a', '#e8a21c'],
  designs: ['#d9a6f0', '#b06fd6'],
};
const corner = (k: number) => `${(50 + 38 * Math.sin(k)).toFixed(1)} ${(50 - 38 * Math.cos(k)).toFixed(1)}`;

/** A badge: eight folds and a symbol, inside a ring that fills up on the way to the next level. */
export function medal(id: string, part: number, size = 92, got = true) {
  const [light, dark] = COLORS[id];
  const eighth = Math.PI / 4;
  const folds = (even: string, odd: string) =>
    Array.from({ length: 8 }, (_, k) => {
      const color = k % 2 ? odd : even;
      return `<path d="M50 50L${corner((k - 0.5) * eighth)}L${corner((k + 0.5) * eighth)}Z" fill="${color}" stroke="${color}" stroke-width=".6"/>`;
    }).join('');
  // Before the first level, the paper is pale, and takes on a little colour as soon as something is done.
  const sides = got ? folds(light, dark) : folds('var(--pale-1)', 'var(--pale-2)') + (part > 0 ? `<g opacity=".5">${folds(light, dark)}</g>` : '');
  const round = 2 * Math.PI * 46;
  const ring =
    part > 0
      ? `<circle cx="50" cy="50" r="46" stroke="${dark}" stroke-linecap="round" stroke-dasharray="${(round * Math.min(1, part)).toFixed(1)} 400" transform="rotate(-90 50 50)"/>`
      : '';
  return `<svg class="medal" viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true"><g fill="none" stroke-width="5"><circle cx="50" cy="50" r="46" stroke="var(--track)"/>${ring}</g>${sides}<g${got ? '' : ` class="${part > 0 ? 'soft' : 'pale'}"`}>${SYMBOLS[id]}</g></svg>`;
}
/** The levels a badge has reached, as small stars. */
export const ranks = (level: number, of = 3) =>
  `<svg viewBox="0 0 ${of * 20} 20" width="${of * 16}" height="16" aria-hidden="true">${Array.from({ length: of }, (_, i) => star(10 + i * 20, 10, 8, i < level ? 'var(--gold-star)' : 'var(--track)')).join('')}</svg>`;
