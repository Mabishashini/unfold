import { $, all, still } from './dom';
import { star } from './sky';

/**
 * The sky behind the tabs: a few dim stars, and every few seconds one folded star that flies across and leaves small stars behind.
 * Never in a lesson, where it would pull the eyes away, and never for people who asked for less motion.
 */
const EVERY = 4000;
const FIRST = 1200;
const turn = Math.PI / 4;
const between = (a: number, b: number) => a + Math.random() * (b - a);

type Look = { trail: number[]; end: number[]; dust: string[]; folds: string[] };
const NIGHT: Look = {
  trail: [255, 176, 212],
  end: [201, 178, 255],
  dust: ['#fff', '#f7a8c8', '#d5c4fb', '#f5c95e'],
  folds: ['#fff', '#f48fb6', '#ffd9ea', '#d5c4fb', '#fff', '#f7a8c8', '#ffe6a6', '#e77fab'],
};
const LIGHT: Look = {
  trail: [224, 87, 143],
  end: [154, 123, 224],
  dust: ['#e0578f', '#9a7be0', '#eeb02f', '#e77fab'],
  folds: ['#f9bcd5', '#d6447f', '#fbd3e2', '#9a7be0', '#f9bcd5', '#e0578f', '#ffd873', '#c73672'],
};

type Dust = { born: number; dx: number; dy: number; size: number; color: number; phase: number };
type Flight = { from: number; lasts: number; path: number[]; size: number; spin: number; dust: Dust[] };

/** Starts anywhere in the upper part, and flies left or right in a gentle curve. */
function flight(w: number, h: number, from: number): Flight {
  const side = Math.random() < 0.5 ? -1 : 1;
  const width = Math.min(w, 620);
  const x = side < 0 ? between(0.35, 1.05) * w : between(-0.05, 0.65) * w;
  const y = between(0, 0.55) * h;
  const far = between(0.75, 1.15) * width;
  const down = between(22, 48) * (Math.PI / 180);
  const [x2, y2] = [x + side * far * Math.cos(down), y + far * Math.sin(down)];
  const count = Math.round(far / 11);
  const dust = Array.from({ length: count }, (_, i) => ({
    born: (i + Math.random()) / count,
    dx: between(-9, 9),
    dy: between(-7, 7),
    size: between(2.6, 7),
    color: i % 4,
    phase: between(0, 6),
  }));
  const path = [x, y, (x + x2) / 2, (y + y2) / 2 - far * 0.07, x2, y2];
  return { from, lasts: between(1150, 1650), path, size: between(8.5, 11.5), spin: between(5, 8) * side, dust };
}
const at = ([x, y, cx, cy, x2, y2]: number[], t: number) => {
  const u = 1 - t;
  return [u * u * x + 2 * u * t * cx + t * t * x2, u * u * y + 2 * u * t * cy + t * t * y2];
};

/** Draws one moment of a flight. Returns false when its last small star has faded. */
function draw(pen: CanvasRenderingContext2D, one: Flight, now: number, look: Look) {
  const q = (now - one.from) / one.lasts;
  if (q < 0) return true;
  if (q > 1.55) return false;
  for (const d of one.dust) {
    const age = (q - d.born) / 0.55;
    if (age < 0 || age > 1) continue;
    const [x, y] = at(one.path, d.born);
    pen.globalAlpha = Math.min(1, (1 - age) * 1.5) * (0.6 + 0.4 * Math.sin(age * 16 + d.phase));
    pen.fillStyle = look.dust[d.color];
    pen.beginPath();
    for (let k = 0; k < 8; k++) {
      const r = d.size * (1 - age * 0.5) * (k % 2 ? 0.36 : 1);
      const a = age * 3 + d.phase + k * turn;
      pen.lineTo(x + d.dx * age * 1.6 + r * Math.sin(a), y + d.dy * age + 26 * age * age - r * Math.cos(a));
    }
    pen.fill();
  }
  pen.globalAlpha = 1;
  if (q >= 1) return true;
  const shows = Math.min(1, q / 0.12) * (q > 0.78 ? (1 - q) / 0.22 : 1);
  const pieces = 26;
  for (let k = 0; k < pieces; k++) {
    const p = k / pieces;
    const t = q - 0.26 * p;
    if (t < 0) break;
    const color = look.trail.map((c, i) => Math.round(c + (look.end[i] - c) * p));
    pen.strokeStyle = `rgba(${color},${shows * (1 - p) ** 1.5 * 0.85})`;
    pen.lineWidth = Math.max(0.3, one.size * 0.42 * (1 - p));
    pen.beginPath();
    pen.moveTo(...(at(one.path, t) as [number, number]));
    pen.lineTo(...(at(one.path, Math.max(0, t - 0.0102)) as [number, number]));
    pen.stroke();
  }
  const [x, y] = at(one.path, q);
  const glow = pen.createRadialGradient(x, y, 0, x, y, one.size * 2.1);
  glow.addColorStop(0, `rgba(${look.trail},${0.5 * shows})`);
  glow.addColorStop(1, `rgba(${look.trail},0)`);
  pen.fillStyle = glow;
  pen.fillRect(x - 30, y - 30, 60, 60);
  pen.globalAlpha = shows;
  const tip = (i: number): [number, number] => {
    const r = i % 2 ? one.size * 0.38 : one.size;
    const a = q * one.spin + i * turn;
    return [x + r * Math.sin(a), y - r * Math.cos(a)];
  };
  look.folds.forEach((fill, k) => {
    pen.fillStyle = fill;
    pen.beginPath();
    pen.moveTo(x, y);
    pen.lineTo(...tip(k));
    pen.lineTo(...tip(k + 1));
    pen.fill();
  });
  pen.globalAlpha = 1;
  return true;
}

/** Lets `count` stars fly over `into`, one after the other. The canvas goes away with the last one. */
export function shoot(into: HTMLElement, count = 1, look = document.documentElement.dataset.sky === 'night' ? NIGHT : LIGHT) {
  if (still) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'shoot';
  canvas.ariaHidden = 'true';
  const sharp = Math.min(2, devicePixelRatio);
  const [w, h] = [innerWidth, innerHeight];
  canvas.width = w * sharp;
  canvas.height = h * sharp;
  into.append(canvas);
  const pen = canvas.getContext('2d')!;
  pen.scale(sharp, sharp);
  const begin = performance.now();
  let flying = Array.from({ length: count }, (_, i) => flight(w, h, begin + i * 420));
  const tick = (now: number) => {
    pen.clearRect(0, 0, w, h);
    flying = flying.filter((one) => draw(pen, one, now, look));
    if (flying.length && canvas.isConnected) requestAnimationFrame(tick);
    else canvas.remove();
  };
  requestAnimationFrame(tick);
}
/** A few for a celebration, which is always dark. */
export const shower = (into: HTMLElement, count = 4) => shoot(into, count, NIGHT);

/** Where the dim stars are, on a screen of 390 by 800, and how large. */
const SKY: [x: number, y: number, size: number][] = [
  [176.7, 610.0, 2.4],
  [306.3, 74.3, 2.8],
  [58.9, 387.2, 2],
  [231.3, 286.9, 3.4],
  [253.5, 441.4, 2.4],
  [232.9, 555.8, 2.8],
  [256.7, 330.0, 2.8],
  [159.6, 396.1, 2],
  [274.0, 230.0, 2.4],
  [296.2, 289.9, 2.8],
  [86.1, 660.6, 2],
  [123.3, 18.7, 3.4],
  [273.7, 15.7, 3.4],
  [164.3, 278.2, 3.4],
  [333.4, 694.3, 4.4],
  [76.2, 709.1, 4.4],
  [248.9, 78.6, 2.4],
  [10.9, 267.5, 4.4],
  [65.2, 450.8, 4.4],
  [164.9, 645.0, 3.4],
  [112.1, 381.8, 2.4],
  [377.6, 470.5, 4.4],
  [356.0, 342.3, 2.8],
  [306.4, 652.2, 2.8],
  [336.0, 301.7, 2],
  [333.1, 411.3, 4.4],
];

export function setupShooting() {
  const dim = SKY.map(
    ([x, y, size], i) =>
      `<svg viewBox="-12 -12 24 24" style="left:${((x / 390) * 100).toFixed(1)}%;top:${(y / 8).toFixed(1)}%;width:${size * 2.4}px;animation-delay:${-i * 0.7}s">${star(0, 0, 9, i % 5 ? 'var(--dim-star)' : 'var(--dim-star-2)', { inner: 0.36 })}</svg>`,
  );
  $('sky').innerHTML = dim.join('');
  if (still) return;
  const next = (wait: number) =>
    setTimeout(() => {
      if (!document.hidden && $('topic').hidden && !all('dialog[open]').length) shoot(document.body);
      next(EVERY);
    }, wait);
  next(FIRST);
}
