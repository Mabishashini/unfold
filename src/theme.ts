import { all } from './dom';

/** Light sky or night sky. Until someone chooses, it follows the time of day where they are. */
const KEY = 'unfold-sky';
export type Sky = 'light' | 'night';
export const skyAt = (hour: number): Sky => (hour >= 6 && hour < 18 ? 'light' : 'night');

const SUN =
  '<circle cx="12" cy="12" r="4.4" fill="currentColor"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.400 1.400M18.400 5.600L17 7M7 17l-1.400 1.400"/>';
const MOON = '<path d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z" fill="currentColor"/>';

let chosen: Sky | undefined;
const current = () => chosen ?? skyAt(new Date().getHours());
export function applySky() {
  const sky = current();
  document.documentElement.dataset.sky = sky;
  for (const b of all('.sky-b')) {
    b.innerHTML = `<i><svg viewBox="0 0 24 24" aria-hidden="true">${sky === 'night' ? MOON : SUN}</svg></i>`;
    b.setAttribute('aria-checked', String(sky === 'night'));
  }
  document.querySelector('meta[name=theme-color]')!.setAttribute('content', sky === 'night' ? '#2b1530' : '#fff3f7');
}
export function setupSky() {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'light' || saved === 'night') chosen = saved;
  } catch {
    // Follow the time of day.
  }
  const swap = () => {
    chosen = current() === 'night' ? 'light' : 'night';
    try {
      localStorage.setItem(KEY, chosen);
    } catch {
      // It lasts until the page closes.
    }
    applySky();
  };
  for (const b of all('.sky-b')) b.onclick = swap;
  applySky();
}
