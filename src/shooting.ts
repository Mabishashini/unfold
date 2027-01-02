import { $, all, still } from './dom';
import { star } from './sky';

/** Now and then a shooting star crosses the sky behind the page. Never in a lesson, where it would pull the eyes away. */
const FIRST = 1600;
const PAUSE = [7000, 15000];
const TAIL = 150;

/** One star, from the upper right down to the left, with a tail that fades behind it. */
export function shoot(into: HTMLElement) {
  if (still) return;
  const el = document.createElement('i');
  el.className = 'shoot';
  el.ariaHidden = 'true';
  el.innerHTML = `<svg viewBox="-12 -12 24 24" width="18" height="18">${star(0, 0, 9, 'var(--shoot)', { inner: 0.34 })}</svg>`;
  const w = innerWidth;
  const turn = 148 + Math.random() * 14;
  const way = Math.max(w, 420) * 1.25 + TAIL;
  el.style.left = `${w * (0.55 + Math.random() * 0.5)}px`;
  el.style.top = `${innerHeight * Math.random() * 0.38 - 30}px`;
  into.append(el);
  const at = (part: number) => `rotate(${turn}deg) translateX(${way * part}px)`;
  const flight = el.animate(
    [
      { transform: at(0), opacity: 0 },
      { transform: at(0.18), opacity: 1, offset: 0.18 },
      { transform: at(0.7), opacity: 1, offset: 0.7 },
      { transform: at(1), opacity: 0 },
    ],
    { duration: 1300 + Math.random() * 500, easing: 'cubic-bezier(.3,.1,.6,1)' },
  );
  flight.onfinish = flight.oncancel = () => el.remove();
}

/** A few, one after the other, for a celebration. */
export const shower = (into: HTMLElement, count = 4) => {
  for (let i = 0; i < count; i++) setTimeout(() => shoot(into), 250 + i * 420);
};

export function setupShooting() {
  if (still) return;
  const next = (wait: number) =>
    setTimeout(() => {
      if (!document.hidden && $('topic').hidden && !all('dialog[open]').length) shoot(document.body);
      next(PAUSE[0] + Math.random() * (PAUSE[1] - PAUSE[0]));
    }, wait);
  next(FIRST);
}
