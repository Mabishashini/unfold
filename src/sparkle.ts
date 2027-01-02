import { still } from './dom';
import { star } from './sky';

/** A tap anywhere scatters a few small stars from the finger. They never catch a tap themselves. */
const COLORS = ['var(--s1)', 'var(--s2)', 'var(--s3)'];
const COUNT = 7;
const LIFE = 800;

function burst(x: number, y: number) {
  const box = document.createElement('div');
  box.className = 'sparks';
  box.ariaHidden = 'true';
  // An open pop-up covers the page, so the stars go inside it.
  ([...document.querySelectorAll('dialog[open]')].at(-1) ?? document.body).append(box);
  const turn = Math.random() * Math.PI;
  for (let i = 0; i < COUNT; i++) {
    const a = turn + (i * 2 * Math.PI) / COUNT;
    const far = 26 + Math.random() * 34;
    const size = 9 + Math.random() * 11;
    const el = document.createElement('i');
    el.innerHTML = `<svg viewBox="-12 -12 24 24" width="${size}" height="${size}">${star(0, 0, 10, COLORS[i % 3], { inner: 0.35 })}</svg>`;
    el.style.left = `${x - size / 2}px`;
    el.style.top = `${y - size / 2}px`;
    box.append(el);
    const [dx, dy] = [Math.cos(a) * far, Math.sin(a) * far];
    el.animate(
      [
        { transform: 'translate(0, 0) scale(0)', opacity: 1 },
        { transform: `translate(${dx * 0.8}px, ${dy * 0.8}px) scale(1) rotate(50deg)`, opacity: 1, offset: 0.45 },
        { transform: `translate(${dx}px, ${dy + 16}px) scale(0) rotate(110deg)`, opacity: 0 },
      ],
      { duration: LIFE, easing: 'ease-out', fill: 'both', delay: i * 12 },
    );
  }
  setTimeout(() => box.remove(), LIFE + 200);
}

export function setupSparkle() {
  if (still) return;
  let down: PointerEvent | undefined;
  addEventListener('pointerdown', (e) => (down = e), { passive: true });
  // Only a real tap: scrolling moves the finger away.
  addEventListener(
    'pointerup',
    (e) => {
      if (down && Math.hypot(e.clientX - down.clientX, e.clientY - down.clientY) < 10) burst(e.clientX, e.clientY);
      down = undefined;
    },
    { passive: true },
  );
}
