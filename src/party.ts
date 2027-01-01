import { streak, today } from './days';
import { $, still } from './dom';
import { flower } from './flower';
import { badges, cheer, level, petals, points } from './game';
import { AREA_STORIES, DESIGNS, following, ORDER } from './home';
import type { Progress } from './progress';
import { PARENT, STORIES } from './stories';

const PASTELS = ['#f7a8c8', '#d5c4fb', '#ffe6a6', '#c9f0df', '#cde2ff', '#ffd9bf', '#a83a74'];
type Bit = { x: number; y: number; vx: number; vy: number; turn: number; spin: number; size: number; color: string; petal: boolean };
/** Falling petals and dots, for about three seconds. */
function confetti(canvas: HTMLCanvasElement) {
  if (still) return;
  const ratio = Math.min(2, devicePixelRatio);
  const w = (canvas.width = innerWidth * ratio);
  const h = (canvas.height = innerHeight * ratio);
  const pen = canvas.getContext('2d')!;
  const bits: Bit[] = Array.from({ length: 110 }, (_, i) => {
    const side = i % 2 ? 1 : -1;
    return {
      x: w / 2 - (side * w) / 2,
      y: h * 0.62,
      vx: side * (0.25 + Math.random() * 0.75) * w * 0.019,
      vy: -(0.55 + Math.random() * 0.75) * h * 0.021,
      turn: Math.random() * 6,
      spin: (Math.random() - 0.5) * 0.25,
      size: (5 + Math.random() * 7) * ratio,
      color: PASTELS[i % PASTELS.length],
      petal: i % 3 > 0,
    };
  });
  const begin = performance.now();
  let last = begin;
  const tick = (now: number) => {
    const t = (now - begin) / 1000;
    const step = Math.min(3, (now - last) / 16.7);
    last = now;
    pen.clearRect(0, 0, w, h);
    if (t > 3.4 || !$('party').open) return;
    pen.globalAlpha = Math.min(1, (3.4 - t) / 0.8);
    for (const b of bits) {
      b.vy += h * 0.00036 * step;
      b.vx *= 0.985 ** step;
      b.vy *= 0.985 ** step;
      b.x += b.vx * step;
      b.y += b.vy * step;
      b.turn += b.spin * step;
      pen.save();
      pen.translate(b.x, b.y);
      pen.rotate(b.turn);
      pen.scale(1, 0.55 + 0.45 * Math.abs(Math.cos(b.turn * 2)));
      pen.fillStyle = b.color;
      pen.beginPath();
      if (b.petal) pen.ellipse(0, 0, b.size * 0.55, b.size, 0, 0, 7);
      else pen.arc(0, 0, b.size * 0.45, 0, 7);
      pen.fill();
      pen.restore();
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/** The screen after a finished story: what was gained, and where to go next. */
export function celebrate(before: Progress, after: Progress, story: string) {
  const now = today();
  const newDay = after.days.length > before.days.length;
  const days = streak(after.days, now);
  const gained = points(after) - points(before);
  const was = level(points(before));
  const is = level(points(after));
  const had = new Set(badges(before, AREA_STORIES, DESIGNS).flatMap((b) => (b.got ? b.id : [])));
  const won = badges(after, AREA_STORIES, DESIGNS).filter((b) => b.got && !had.has(b.id));

  $('pt-h').textContent = cheer(after, newDay, now, ORDER.length);
  $('pt-s').textContent = `You finished ${STORIES[story].title}`;
  $('pt-f').innerHTML = flower(petals(days), { size: 210, label: String(days), grow: newDay });
  const left = 7 - petals(days);
  $('pt-d').textContent = `${days}-day streak${left ? `. ${left} more ${left === 1 ? 'petal' : 'petals'} to a full flower` : ', and a full flower'}`;
  const notes = [`+${gained} points`];
  if (is.number > was.number) notes.push(`Level ${is.number}: ${is.name}`);
  notes.push(...won.map((b) => `Badge: ${b.name}`));
  $('pt-n').innerHTML = notes.map((n) => `<span>${n}</span>`).join('');
  const next = following(story);
  $('pt-next').href = `#${next}`;
  $('pt-next').textContent = `Next: ${STORIES[next].title}`;
  $('pt-quiz').href = `#${PARENT[story] ?? story}-interview`;
  $('party').showModal();
  confetti($('pt-c'));
  if (!still) navigator.vibrate?.([30, 60, 30]);
}

export function setupParty() {
  const close = () => $('party').close();
  for (const id of ['pt-next', 'pt-quiz', 'pt-x']) $(id).onclick = close;
}
