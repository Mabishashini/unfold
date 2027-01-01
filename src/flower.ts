import { PETALS } from './game';

const COLORS = ['hot', 'lav', 'butter', 'mint', 'sky', 'peach', 'hot'];
type Look = {
  size?: number;
  label?: string;
  /** The petal for today is still waiting. */ wait?: boolean;
  /** The last petal opens now. */ grow?: boolean;
  color?: string;
  of?: number;
};
/** The streak flower. Open petals have colour, and the rest are small and pale. */
export function flower(open: number, { size = 200, label = '', wait = false, grow = false, color = '', of = PETALS }: Look = {}) {
  const petals = Array.from({ length: of }, (_, i) => {
    const on = i < open;
    const kind = on ? `on${grow && i === open - 1 ? ' grow' : ''}` : wait && i === open ? 'wait' : 'off';
    const fill = on ? `var(--${color || COLORS[i % COLORS.length]})` : 'none';
    return `<g transform="rotate(${(360 / of) * i})"><path class="petal ${kind}" d="M0-20C-27-42-25-76 0-94C25-76 27-42 0-20Z" fill="${fill}"/></g>`;
  });
  const middle = `<circle r="23" fill="var(--ink)"/>${label ? `<text y="8" text-anchor="middle" style="font-size:23px;font-weight:600;fill:#fff">${label}</text>` : ''}`;
  return `<svg class="flower" viewBox="-100 -100 200 200" width="${size}" height="${size}" aria-hidden="true">${petals.join('')}${middle}</svg>`;
}
