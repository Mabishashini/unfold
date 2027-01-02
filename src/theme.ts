import { all } from './dom';

/** Light sky or night sky. Until someone chooses, it follows the time of day where they are. */
const KEY = 'unfold-sky';
export type Sky = 'light' | 'night';
export const skyAt = (hour: number): Sky => (hour >= 6 && hour < 18 ? 'light' : 'night');

let chosen: Sky | undefined;
const current = () => chosen ?? skyAt(new Date().getHours());
export function applySky() {
  const sky = current();
  document.documentElement.dataset.sky = sky;
  for (const b of all('[data-pick-sky]')) b.setAttribute('aria-pressed', String(b.dataset.pickSky === sky));
  document.querySelector('meta[name=theme-color]')!.setAttribute('content', sky === 'night' ? '#2b1530' : '#fff3f7');
}
export function setupSky() {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'light' || saved === 'night') chosen = saved;
  } catch {
    // Follow the time of day.
  }
  for (const b of all('[data-pick-sky]'))
    b.onclick = () => {
      chosen = b.dataset.pickSky;
      try {
        localStorage.setItem(KEY, chosen!);
      } catch {
        // It lasts until the page closes.
      }
      applySky();
    };
  applySky();
}
