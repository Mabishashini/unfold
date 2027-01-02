import { streak, today } from './days';
import { $, all, still } from './dom';
import { badges, cheer, dayCheer, drawing, level, points, shapeDays } from './game';
import { AREA_STORIES, DESIGNS, following, ORDER, skyFolds } from './home';
import { questionsName } from './player';
import { folds, FOLDS, type Progress } from './progress';
import { constellation, gem, shape, star } from './sky';
import { applause, chime, hush, setSound, soundOn } from './sound';
import { title } from './library';
import { PARENT } from './reading';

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

/** Counts a number up on the screen. */
function countUp(el: HTMLElement, from: number, to: number, wait: number) {
  if (still || from === to) return void (el.textContent = String(to));
  el.textContent = String(from);
  const begin = performance.now() + wait;
  const time = Math.min(900, 250 + (to - from) * 30);
  const tick = (now: number) => {
    const k = Math.min(1, Math.max(0, (now - begin) / time));
    el.textContent = String(Math.round(from + (to - from) * (1 - (1 - k) ** 2)));
    if (k < 1 && $('party').open) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/** The new stars fly from where they were earned to the count in the corner, which goes up as each one lands. */
const MOST = 12;
function collect(from: number, to: number) {
  const count = $('pt-count').lastElementChild as HTMLElement;
  const start = $('pt-gain')?.getBoundingClientRect();
  if (still || !start?.width || !$('party').open) return void (count.textContent = String(to));
  const end = $('pt-count').firstElementChild!.getBoundingClientRect();
  const n = Math.min(MOST, to - from);
  for (let i = 0; i < n; i++) {
    const el = document.createElement('i');
    el.className = 'fly';
    el.innerHTML = `<svg viewBox="-12 -12 24 24" width="24" height="24">${star(0, 0, 10, 'var(--s3)')}</svg>`;
    const x = start.left + start.width / 2 - 12;
    const y = start.top + start.height / 2 - 12;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    $('party').append(el);
    const [dx, dy] = [end.left + end.width / 2 - 12 - x, end.top + end.height / 2 - 12 - y];
    // Each one first spreads out a little, and then curves up to the corner.
    const [sx, sy] = [(Math.random() - 0.5) * 150, 20 + Math.random() * 40];
    const flight = el.animate(
      [
        { transform: 'translate(0, 0) scale(0)' },
        { transform: `translate(${sx}px, ${sy}px) scale(1.15) rotate(40deg)`, offset: 0.3, easing: 'cubic-bezier(.5,0,.8,.5)' },
        { transform: `translate(${dx}px, ${dy}px) scale(.8) rotate(360deg)` },
      ],
      { duration: 950, delay: i * 75, fill: 'both', easing: 'ease-out' },
    );
    flight.onfinish = () => {
      el.remove();
      count.textContent = String(Math.round(from + ((to - from) * (i + 1)) / n));
      $('pt-count').animate([{ transform: 'scale(1.25)' }, { transform: 'scale(1)' }], 180);
    };
  }
}

const HANDS = [6, 20, 34, 62, 78, 92, 48];
/** Clapping hands that float up from below. */
const claps = () =>
  ($('pt-claps').innerHTML = still ? '' : HANDS.map((x, i) => `<i style="left:${x}%;animation-delay:${((i * 5) % 7) * 0.16}s">👏</i>`).join(''));

const SPEAKER = '<path d="M4 9.5v5h3.500l4.500 4v-13l-4.500 4z"/>';
function drawMute() {
  const on = soundOn();
  $('pt-mute').innerHTML =
    `<svg viewBox="0 0 24 24" aria-hidden="true">${SPEAKER}<path d="${on ? 'M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11' : 'M16 9.500l5 5M21 9.500l-5 5'}"/></svg>`;
  $('pt-mute').setAttribute('aria-pressed', String(on));
}

/** Seven stars for this week's shape, with the day each one was lit. */
function weekRow(after: Progress, now: string) {
  const { stars } = drawing(after.days, now);
  const week = shapeDays(after.days, now).at(-1)!;
  return Array.from({ length: 7 }, (_, i) => {
    const day = week[i];
    const name = day ? new Date(`${day}T00:00:00Z`).toLocaleDateString('en', { weekday: 'narrow', timeZone: 'UTC' }) : '';
    const picture = i < stars ? gem(0, 0, 13, ['var(--s1)', 'var(--s2)', 'var(--s3)'][i % 3], day ? folds(after, day) : 1) : gem(0, 0, 7, 'var(--s-off)', 1);
    return `<div${i === stars - 1 ? ' class="new"' : ''}><svg viewBox="-20 -20 40 40" fill="none">${picture}</svg><small>${name}</small></div>`;
  }).join('');
}

/** After a finished lesson: first the applause for it, and then, once a day, the day it adds to the streak. */
export function celebrate(before: Progress, after: Progress, story: string) {
  const now = today();
  const newDay = after.days.length > before.days.length;
  const days = streak(after.days, now);
  const was = level(points(before));
  const is = level(points(after));
  const had = new Set(badges(before, AREA_STORIES, DESIGNS).flatMap((b) => (b.got ? b.id : [])));
  const won = badges(after, AREA_STORIES, DESIGNS).filter((b) => b.got && !had.has(b.id));
  const everything = ORDER.every((id) => after.done.includes(id));
  const count = folds(after, now);

  const next = following(story);
  $('pt-next').href = `#${next}`;
  $('pt-next').textContent = `Next: ${title(next)}`;
  $('pt-quiz').textContent = questionsName(story);
  $('pt-quiz').href = `#${PARENT[story] ?? story}-interview`;

  const show = (step: 'lesson' | 'day') => {
    $('pt-in').dataset.step = step;
    for (const el of all('#pt-in > *')) el.hidden = !(el.dataset.on ?? 'lesson day').includes(step);
    for (const id of ['pt-next', 'pt-quiz', 'pt-x']) $(id).hidden = step === 'lesson' && newDay;
    $('pt-go').hidden = step === 'day' || !newDay;
    $('party').scrollTop = 0;
  };

  // The lesson.
  show('lesson');
  $('pt-h').textContent = cheer(after, false, now, everything);
  $('pt-s').textContent = title(story);
  $('pt-f').innerHTML =
    `<svg class="stars" viewBox="-50 -50 100 100" width="210" height="203" fill="none" aria-hidden="true">${newDay ? '' : `<g class="fold-a">${gem(0, 0, 30, 'var(--s3)', folds(before, now))}</g>`}<g class="fold-b">${gem(0, 0, 30, 'var(--s3)', count)}</g></svg>`;
  $('pt-d').textContent = newDay ? '' : count >= FOLDS ? 'Your star shines like a diamond' : `${count} lessons today, so your star has ${count} folds`;
  const gained = points(after) - points(before);
  const notes = gained
    ? [
        `<i id="pt-gain">+<b id="pt-p">${gained}</b><svg viewBox="-12 -12 24 24" width="16" height="16" aria-label="stars">${star(0, 0, 10, '#e09a1c')}</svg></i>`,
      ]
    : [];
  const score = after.quiz[story];
  if (score && before.quiz[story] !== score) notes.push(`Quiz: ${score[0]} of ${score[1]}`);
  if (is.number > was.number) notes.push(`Level ${is.number}: ${is.name}`);
  notes.push(...won.map((b) => `Badge: ${b.name}`));
  $('pt-n').innerHTML = notes.map((n) => `<span>${n}</span>`).join('');
  drawMute();
  claps();
  if (!$('party').open) $('party').showModal();
  $('pt-count').lastElementChild!.textContent = String(points(before));
  if (gained) {
    countUp($('pt-p'), 0, gained, 300);
    setTimeout(() => collect(points(before), points(after)), still ? 0 : 1500);
  }
  confetti($('pt-c'));
  applause();
  if (!still) navigator.vibrate?.([30, 60, 30]);

  // The day.
  $('pt-go').onclick = () => {
    const { index, stars } = drawing(after.days, now);
    const { name } = shape(index);
    const left = 7 - stars;
    show('day');
    $('pt-claps').innerHTML = '';
    countUp($('pt-day'), days - 1, days, 700);
    $('pt-dh').textContent = dayCheer(days);
    $('pt-f').innerHTML = constellation(shape(index), stars, { size: 190, grow: true, folds: skyFolds(after).at(-1) });
    $('pt-week').innerHTML = weekRow(after, now);
    $('pt-d').textContent = left ? `${left} more ${left === 1 ? 'day' : 'days'} to finish the ${name}` : `You finished the ${name}`;
    chime(left ? [523, 659, 784] : [523, 659, 784, 1047, 1319], 0.13);
    if (!left) {
      confetti($('pt-c'));
      applause();
    }
    if (!still) navigator.vibrate?.(left ? 40 : [40, 50, 40, 50, 80]);
  };
}

export function setupParty() {
  const close = () => $('party').close();
  for (const id of ['pt-next', 'pt-quiz', 'pt-x']) $(id).onclick = close;
  $('party').addEventListener('close', () => {
    hush();
    all('.fly').forEach((el) => el.remove());
  });
  $('pt-mute').onclick = () => {
    setSound(!soundOn());
    drawMute();
  };
}
