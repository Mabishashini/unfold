import type { Check } from './checks';
import { $, still } from './dom';
import { DONE, face, NEXT, PAUSE, PLAY, REPLAY } from './icons';
import { paint } from './film';
import { today } from './days';
import { celebrate } from './party';
import { answered, learned, load, save } from './progress';
import { star } from './sky';
import { chime } from './sound';
import { pack, title } from './library';

/** The quiz after a story: one question at a time, and the scene plays again when it helps. */
const SIGNS = {
  yes: '<svg viewBox="0 0 24 24" role="img" aria-label="Right answer"><path d="M5 13l4.500 4.500L19 7.500"/></svg>',
  no: '<svg viewBox="0 0 24 24" role="img" aria-label="Your answer, not right"><path d="M6 6l12 12M18 6L6 18"/></svg>',
};
let story = '';
let at = 0;
let right = 0;
/** The questions still to come, in order. One that was missed comes back once at the end. */
let queue: number[] = [];
/** How each question went the first time, which is what counts, and those that were right the second time. */
let marks: boolean[] = [];
let fixed = new Set<number>();
let replied = false;
let order: number[] = [];
let playing = 0;

/** SVG has no `hidden` property, only the attribute. */
const film = (on: boolean) => $('ck-film').toggleAttribute('hidden', !on);
const list = (): Check[] => pack(story).quiz;
const current = () => list()[queue[at]];

function shuffled(n: number) {
  const all = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  return all;
}

function progress() {
  const gap = 34;
  const n = list().length;
  const stars = list()
    .map((_, i) => {
      const x = 17 + i * gap;
      if (i >= marks.length) return `<circle cx="${x}" cy="17" r="6" fill="none" stroke="var(--faint)" stroke-width="2.5"/>`;
      if (marks[i]) return star(x, 17, 12, 'var(--gold)');
      if (fixed.has(i)) return star(x, 17, 10, 'none', { more: 'style="stroke:var(--gold);stroke-width:2.5"' });
      return `<path d="M${x - 6} 11l12 12M${x + 6} 11l-12 12" stroke="var(--hotink)" stroke-width="3" stroke-linecap="round"/>`;
    })
    .join('');
  $('ck-n').innerHTML = `<svg viewBox="0 0 ${n * gap} 34" width="${n * gap}" height="34" aria-hidden="true">${stars}</svg>`;
  $('ck-n').ariaLabel = at < n ? `Question ${at + 1} of ${n}` : 'Once more, a question you missed';
}

function ask() {
  stop();
  replied = false;
  const [question, answers] = current();
  order = shuffled(answers.length);
  progress();
  $('ck-q').textContent = question;
  $('ck-a').innerHTML = order.map((i) => `<button data-a="${i}"></button>`).join('');
  [...$('ck-a').children].forEach((b, k) => (b.textContent = answers[order[k]]));
  $('ck-r').hidden = true;
  $('check').scrollTop = 0;
}

function answer(choice: number) {
  if (replied) return;
  replied = true;
  const ok = choice === 0;
  if (at < list().length) {
    marks.push(ok);
    if (ok) right++;
    else queue.push(queue[at]);
  } else if (ok) fixed.add(queue[at]);
  if (ok) {
    chime([659, 880], 0.09, 0.1);
  }
  for (const b of $('ck-a').children as HTMLCollectionOf<HTMLButtonElement>) {
    b.disabled = true;
    const sign = b.dataset.a === '0' ? 'yes' : +b.dataset.a! === choice ? 'no' : '';
    if (!sign) continue;
    b.className = sign;
    b.insertAdjacentHTML('beforeend', SIGNS[sign]);
  }
  progress();
  $('ck-h').textContent = ok ? ['Yes, exactly', 'Right', 'You have it', 'Correct'][at % 4] : 'Not quite';
  $('ck-w').textContent = current()[2];
  film(false);
  $('ck-again').hidden = $('ck-next').hidden = false;
  face($('ck-again'), PLAY, 'Play the scene with the answer');
  face($('ck-next'), NEXT, at + 1 < queue.length ? 'Next question' : 'Result');
  $('ck-r').hidden = false;
  $('ck-r').scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' });
  $('ck-next').focus({ preventScroll: true });
}

/** How much of the scene has played, in seconds, and whether it is playing now. */
let spent = 0;
let running = false;
/** While a scene plays there is only Pause, like in a lesson. Next comes back at the end. */
function buttons(name: string, icon: string, next: boolean) {
  face($('ck-again'), icon, name);
  $('ck-next').hidden = !next;
}
function stop() {
  cancelAnimationFrame(playing);
  running = false;
  spent = 0;
}
/** Plays the scene the question is about, here in the quiz, as often as they like. A second tap pauses it. */
function again() {
  const [, seconds, , picture] = pack(story).story.scenes[current()[3] - 1];
  const end = seconds - 0.02;
  if (running) {
    cancelAnimationFrame(playing);
    running = false;
    return buttons('Play', PLAY, true);
  }
  if (spent >= end) spent = 0;
  const first = $('ck-film').hasAttribute('hidden');
  film(true);
  if (still) {
    paint($('ck-film'), picture(seconds * 0.62));
    buttons('Play it again', REPLAY, true);
  } else {
    running = true;
    buttons('Pause', PAUSE, false);
    let last = performance.now();
    const tick = (now: number) => {
      spent = Math.min(end, spent + Math.max(0, now - last) / 1000);
      last = now;
      paint($('ck-film'), picture(spent));
      if (spent < end) return void (playing = requestAnimationFrame(tick));
      running = false;
      buttons('Play it again', REPLAY, true);
    };
    tick(last);
  }
  if (first) $('ck-film').scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' });
}

function result(total: number) {
  stop();
  $('ck-q').textContent = right === total ? `All ${total} right` : `${right} of ${total} right`;
  $('ck-a').innerHTML = '';
  $('ck-h').textContent = '';
  $('ck-w').textContent = '';
  film(false);
  $('ck-again').hidden = false;
  face($('ck-again'), REPLAY, 'Try again');
  face($('ck-next'), DONE, 'Done');
}

/** Opens the quiz of a story. Answering all of it finishes the lesson. */
export function check(id: string) {
  const total = pack(id).quiz.length;
  // Someone who closed it halfway goes on with the next question.
  if (id !== story || !marks.length || at >= queue.length) {
    at = right = 0;
    marks = [];
    fixed = new Set();
    queue = Array.from({ length: total }, (_, i) => i);
    replied = false;
  }
  story = id;
  const all = replied && at === queue.length - 1;
  if (replied && !all) at++;
  $('ck-t').textContent = title(id);
  ask();
  if (!$('check').open) $('check').showModal();
  // Everything was answered already, and only the result is missing.
  if (all) $('ck-next').click();
}

export function setupCheck() {
  $('ck-a').onclick = (e: MouseEvent) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-a]');
    if (b) answer(+b.dataset.a!);
  };
  $('ck-film').onclick = again;
  $('ck-again').onclick = () => (at < queue.length ? again() : check(story));
  $('ck-next').onclick = () => {
    const total = list().length;
    if (++at < queue.length) return ask();
    // On the result screen this button only closes.
    if (at > queue.length) return $('check').close();
    const before = load();
    save(learned(answered(before, story, right, total), story, today()));
    // A new lesson for today lights the star or folds it. Practising the same one again only shows the result.
    if (before.lessons[today()]?.includes(story)) return result(total);
    $('check').close();
    celebrate(before, load(), story);
  };
  $('ck-x').onclick = () => $('check').close();
  $('check').onclose = stop;
}
