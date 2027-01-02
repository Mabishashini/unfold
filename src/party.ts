import { streak, today } from './days';
import { $, still } from './dom';
import { badges, cheer, drawing, level, points } from './game';
import { AREA_STORIES, DESIGNS, following, ORDER, skyFolds } from './home';
import { questionsName } from './player';
import { folds, FOLDS, type Progress } from './progress';
import { constellation, gem, shape } from './sky';
import { PARENT, STORIES } from './stories';

const PASTELS = ['#f7a8c8', '#d5c4fb', '#f5c95e', '#fff3f7', '#c9f0df', '#cde2ff'];
type Bit = { x: number; y: number; vx: number; vy: number; turn: number; spin: number; size: number; color: string; star: boolean };
/** Stars and dots, for about three seconds. */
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
      star: i % 3 > 0,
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
      if (b.star) {
        for (let k = 0; k < 8; k++) {
          const r = k % 2 ? b.size * 0.4 : b.size;
          pen.lineTo(r * Math.sin((k * Math.PI) / 4), r * Math.cos((k * Math.PI) / 4));
        }
      } else pen.arc(0, 0, b.size * 0.45, 0, 7);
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

  $('pt-h').textContent = cheer(
    after,
    newDay,
    now,
    ORDER.every((id) => after.done.includes(id)),
  );
  $('pt-s').textContent = STORIES[story].title;
  const { index, stars } = drawing(after.days, now);
  const count = folds(after, now);
  // The first lesson of a day lights its star. The next ones fold that star, shown large.
  $('pt-f').innerHTML = newDay
    ? constellation(shape(index), stars, { size: 230, grow: true, folds: skyFolds(after).at(-1) })
    : `<svg class="stars" viewBox="-50 -50 100 100" width="230" height="222" fill="none" aria-hidden="true"><g class="fold-a">${gem(0, 0, 30, 'var(--s3)', folds(before, now))}</g><g class="fold-b">${gem(0, 0, 30, 'var(--s3)', count)}</g></svg>`;
  $('pt-d').textContent = newDay && stars === 7 ? `${days}-day streak. You completed the ${shape(index).name}` : `${days}-day streak`;
  if (!newDay) $('pt-d').textContent = count >= FOLDS ? 'Your star shines like a diamond' : `${count} lessons today, so your star has ${count} folds`;
  const notes = gained ? [`+${gained} points`] : [];
  const score = after.quiz[story];
  if (score && before.quiz[story] !== score) notes.push(`Quiz: ${score[0]} of ${score[1]}`);
  if (is.number > was.number) notes.push(`Level ${is.number}: ${is.name}`);
  notes.push(...won.map((b) => `Badge: ${b.name}`));
  $('pt-n').innerHTML = notes.map((n) => `<span>${n}</span>`).join('');
  const next = following(story);
  $('pt-next').href = `#${next}`;
  $('pt-next').textContent = `Next: ${STORIES[next].title}`;
  $('pt-quiz').textContent = questionsName(story);
  $('pt-quiz').href = `#${PARENT[story] ?? story}-interview`;
  $('party').showModal();
  confetti($('pt-c'));
  if (!still) navigator.vibrate?.([30, 60, 30]);
}

export function setupParty() {
  const close = () => $('party').close();
  for (const id of ['pt-next', 'pt-quiz', 'pt-x']) $(id).onclick = close;
}
