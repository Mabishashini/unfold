import { $, all, still } from './dom';
import { clamp, ease, type Scene } from './draw';
import { askToSignIn, canSignIn } from './account';
import { streak, today } from './days';
import { following, isPrep } from './home';
import { paint } from './film';
import { DONE, face, NEXT, PAUSE, PLAY, REPLAY } from './icons';
import { celebrate } from './party';
import { load, missing, played, save, visit, type Progress } from './progress';
import { CATALOG, fetchSoon, hasCheck, pack, title } from './library';
import { PARENT, readTime } from './reading';
import { star } from './sky';

/**
 * Plays a story, one scene at a time and never by itself: people read the words, press Play, watch, and press Next.
 * The picture is always drawn from the current time, so pausing, slowing down and replaying all work the same way.
 */
let id = '';
let scenes: Scene[] = [];
/** When each scene starts, and how long its caption stands alone before the picture plays. */
let starts: number[] = [];
let reads: number[] = [];
let total = 0;
let at = 0;
let rate = 1;
let playing = false;
let shown = -1;
let lastTick = 0;
let deeper: string[] = [];

/** What the questions are called. */
export const questionsName = (story: string) => (isPrep(story) ? 'Interview questions' : 'Test yourself');

export const isPlaying = () => playing;
export const where = () => at;

const sceneAt = (t: number) => {
  let i = scenes.length - 1;
  while (i > 0 && starts[i] > t + 1e-6) i--;
  return i;
};
/** The last moment of scene `i`. Its finished picture stays there until someone goes on. */
const endOf = (i: number) => starts[i] + reads[i] + scenes[i][1] - 0.02;
/** People who asked for less motion see each scene as one still picture, so it is complete from the start. */
const sceneDone = () => still || at >= endOf(sceneAt(at)) - 1e-6;
const reading = () => at < starts[sceneAt(at)] + reads[sceneAt(at)];
const atEnd = () => at >= total - 0.05;

async function showCachingWords() {
  const { CACHING_WORDS } = await import('./content/caching-words');
  $('words').innerHTML =
    '<h2>More caching words</h2><p>Dip in when you want to go deeper.</p>' +
    CACHING_WORDS.map(([group, words]) => `<h3>${group}</h3><dl>${words.map(([w, m]) => `<dt>${w}</dt><dd>${m}</dd>`).join('')}</dl>`).join('');
}

/** Opens a story where they stopped, or at second `from`. */
export function open(story: string, from?: number) {
  if (story === id) return;
  id = story;
  complete = false;
  guessed = undefined;
  told = false;
  capShows = '';
  const { scenes: list, more } = pack(story).story;
  scenes = list;
  total = 0;
  reads = scenes.map((scene) => readTime(scene[2]));
  starts = scenes.map((scene, i) => {
    const start = total;
    total += reads[i] + scene[1];
    return start;
  });
  // Come back to the scene where they stopped, or to the end if only the quiz is left.
  at = from ?? (load().watched.includes(story) ? total - 0.01 : (starts[load().part[story] ?? 0] ?? 0));
  // Scenes that have a story of their own, as far as it exists.
  deeper = scenes.map((scene) => (scene[4] && scene[4] !== story && CATALOG[scene[4]] ? scene[4] : ''));
  shown = -1;
  $('parts').innerHTML = scenes.map(() => '<i></i>').join('');
  const chapters = scenes.map((scene, i) => [scene[0], i] as const).filter(([name]) => name);
  $('chaps').innerHTML = chapters.map(([name, i]) => `<button data-c="${i}">${name}</button>`).join('');
  $('script').innerHTML = chapters.map(([name, first], k) => chapterText(name, first, chapters[k + 1]?.[1] ?? scenes.length)).join('');
  const next = following(story);
  const links = [...deeper.filter(Boolean).map((to) => [`#${to}`, title(to)] as const), ...more];
  const extras = links.filter(
    ([href], i) =>
      !/-interview$/.test(href) && href !== `#${next}` && (/^#caching-/.test(href) || CATALOG[href.slice(1)]) && links.findIndex((l) => l[0] === href) === i,
  );
  drawNext();
  const practice = CATALOG[PARENT[story] ?? story]?.questions ? `<a class="btn" href="#${PARENT[story] ?? story}-interview">${questionsName(story)}</a>` : '';
  $('more').hidden = !extras.length && !practice;
  $('opt').innerHTML = practice + extras.map(([href, label]) => `<a class="btn" href="${href}">${CATALOG[href.slice(1)]?.title ?? label}</a>`).join('');
  $('words').hidden = story !== 'caching-deep';
  if (story === 'caching-deep') showCachingWords();
  fetchSoon([following(story)]);
  draw();
}

function draw() {
  const i = sceneAt(at);
  const [, seconds, , picture] = scenes[i];
  const s = still ? seconds * 0.62 : at - starts[i] - reads[i];
  const reading = s < 0;
  const recap = picture.lines;
  $('recap').hidden = !recap || reading;
  $('film').toggleAttribute('hidden', !!recap && !reading);
  if (recap && !reading) drawRecap(recap, s);
  else paint($('film'), reading ? '' : `<g opacity="${still ? 1 : ease(clamp(s / 0.45))}">${picture(s)}</g>`);
  $('card').hidden = !reading;
  $('cap').classList.toggle('wait', reading);
  if (i !== shown) {
    shown = i;
    $('parts').ariaLabel = `Scene ${i + 1} of ${scenes.length}`;
    const p = load();
    const seen = (k: number) => p.done.includes(id) || p.watched.includes(id) || !!p.seen[id]?.includes(k);
    [...$('parts').children].forEach((el, k) => (el.className = k === i ? 'now' : k < i && seen(k) ? 'past' : ''));
    const chapter = scenes
      .slice(0, i + 1)
      .filter(([name]) => name)
      .pop()![0];
    $('card-h').textContent = chapter;
    $('card-t').textContent = i ? '' : title(id);
    drawGuess(i);
    markCurrent(i);
    save(visit(load(), id, i, scenes.length));
  }
  drawCap(i, reading);
  if (atEnd() && $('end').hidden) offerAccount();
  $('end').hidden = !atEnd();
  // What to do next only shows at the end of a story that has been watched.
  const known = [...load().done, ...load().watched].includes(id);
  $('after').hidden = !known || !atEnd();
  $('l-quiz').hidden = !known || !hasCheck(id);
  $('cap').hidden = atEnd();
}

const STAR = `<svg viewBox="-12 -12 24 24" aria-hidden="true">${star(0, 0, 9, '#e77fab')}</svg>`;
/** The closing list. It is normal text, so it grows with the letters someone has chosen on their phone. */
function drawRecap(lines: [string, string][], s: number) {
  const list = $('recap') as HTMLElement;
  if (list.dataset.of !== id) {
    list.dataset.of = id;
    list.innerHTML = lines.map(([word, meaning]) => `<li>${STAR}<b>${word}</b><span>${meaning}</span></li>`).join('');
  }
  [...list.children].forEach((li, k) => li.classList.toggle('on', still || s > 0.3 + k * 0.9));
}

/** At the end of a story, visitors can save their streak. It is only an offer. */
function offerAccount() {
  const days = streak(load().days, today());
  $('keep').hidden = !canSignIn() || !days;
  $('keep').textContent = `Sign in to keep your ${days}-day streak`;
}

/** One chapter of the transcript: its captions as plain text, plus the lines of the recap. */
function chapterText(name: string, first: number, end: number) {
  const paragraphs = scenes.slice(first, end).map(([, , caption, picture], k) => {
    const list = picture.lines?.map(([word, meaning]) => `<li><b>${word}:</b> ${meaning}</li>`).join('');
    return `<p data-line="${first + k}">${caption}</p>${list ? `<ul>${list}</ul>` : ''}`;
  });
  return `<section><h3><button data-c="${first}">${name}</button></h3>${paragraphs.join('')}</section>`;
}

/** Highlights the chapter and transcript line for the scene on screen. */
function markCurrent(i: number) {
  const buttons = all('#chaps button');
  const current = buttons.filter((b) => +b.dataset.c <= i).pop();
  for (const b of buttons) {
    if (b === current) b.setAttribute('aria-current', 'true');
    else b.removeAttribute('aria-current');
  }
  for (const p of all('#script p')) p.classList.toggle('now', +p.dataset.line === i);
}

/** Keeps a full stop or comma on the same line as the tappable word before it. */
function keepMarks(el: HTMLElement) {
  for (const word of el.querySelectorAll('.t')) {
    const next = word.nextSibling;
    const mark = next instanceof Text && next.data.match(/^[.,?:]+/)?.[0];
    if (!mark) continue;
    const pair = document.createElement('span');
    pair.style.whiteSpace = 'nowrap';
    word.replaceWith(pair);
    pair.append(word, mark);
    (next as Text).data = (next as Text).data.slice(mark.length);
  }
}

/** A lesson without a quiz that has just been finished. Its celebration waits for a tap. */
let complete = false;
let won: { before: Progress; story: string } | undefined;
/** Counts scene `i` as watched, because it has just played to its end. */
function finish(i: number) {
  const before = load();
  const quiz = hasCheck(id);
  const after = played(before, id, i, scenes.length, today(), quiz);
  if (after === before) return;
  save(after);
  if (after.done.length > before.done.length || after.days.length > before.days.length) won = { before, story: id };
  // That was the last missing scene, so Next now leads to the end.
  if (after.done.includes(id) || after.watched.includes(id)) complete = true;
  drawNext();
}
const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z"/></svg>';
/** The main button of the end goes to the bottom bar, where the main button always is. */
function raise() {
  const main = $('end-b').querySelector('.go, .lock') as HTMLElement;
  if (main instanceof HTMLAnchorElement) {
    main.ariaLabel = main.textContent;
    main.innerHTML = NEXT;
  }
  $('slot').replaceChildren(main);
}
/** The buttons after a story. The quiz stays locked until every scene has played, and its button goes to the first one missing. */
function drawNext() {
  const next = following(id);
  const done = load().done.includes(id);
  const onward = `<a class="btn${done ? ' go' : ''}" href="#${next}">${title(next)}</a>`;
  const questions = (main: string) => `<a class="btn${main}" href="#${PARENT[id] ?? id}-interview">${questionsName(id)}</a>`;
  const gap = hasCheck(id) && missing(load(), id, scenes.length);
  const ask = !hasCheck(id)
    ? ''
    : gap
      ? `<button class="btn lock" data-miss="${gap.first}" aria-label="Quiz, ${gap.left} ${gap.left === 1 ? 'scene' : 'scenes'} left">${LOCK}Quiz</button>`
      : `<button class="btn${done ? '' : ' go'}" data-check>Quiz</button>`;
  // One pink button: the quiz while it is open, and the next story after that.
  if (won?.story === id) {
    $('end-b').innerHTML = `<button class="btn go" data-won aria-label="Finish">${DONE}</button>`;
    return raise();
  }
  $('end-b').innerHTML = done ? onward + (ask || questions('')) : (ask || questions(' go')) + onward;
  $('onward').innerHTML = done ? onward + ask + questions('') : ask + questions(ask ? '' : ' go') + onward;
  raise();
}
/** What they guessed in this lesson, if they were asked, and whether the scene has shown the answer. */
let guessed: string | undefined;
let told = false;
let capShows = '';
const guessAt = (i: number) => (pack(id).guess?.[0] === i + 1 ? pack(id).guess : undefined);
const answer = (text: string, ok: boolean) => `<span class="${ok ? 'yes' : 'no'}">${ok ? DONE : ''}${text}</span>`;
/** Before one key scene, the card asks what will happen. A tap on an answer plays the scene. */
function drawGuess(i: number) {
  const guess = guessAt(i);
  const open = !!guess && !told;
  $('card').classList.toggle('asks', open);
  // The title of the scene often gives the answer away.
  $('card-h').hidden = open;
  $('guess').hidden = !open;
  if (!open) {
    $('card-p').innerHTML = scenes[i][2];
    return keepMarks($('card-p'));
  }
  const [, question, right, wrong] = guess!;
  $('card-p').textContent = question;
  const order = question.length % 2 ? [right, wrong] : [wrong, right];
  $('guess').innerHTML = order.map((a) => `<button data-guess="${a}" aria-pressed="${a === guessed}">${a}</button>`).join('');
}
/** The words under the picture. After a guess they wait for the end of the scene, and then say who was right. */
function drawCap(i: number, reading: boolean) {
  const guess = guessAt(i);
  if (guess && !told && !reading && sceneDone()) {
    told = true;
    drawGuess(i);
  }
  const now = !guess || (!guessed && !reading) ? 'words' : told ? 'told' : 'asked';
  const key = `${i}${now}${guessed}`;
  if (capShows === key) return;
  capShows = key;
  const [, question, right] = guess ?? [0, '', ''];
  const answers = guessed ? (guessed === right ? '' : answer(guessed, false)) + answer(right, true) : '';
  $('cap').innerHTML =
    now === 'asked'
      ? `${question}<span class="said">${guessed ? answer(guessed, false) : ''}</span>`
      : (now === 'told' && answers ? `<span class="said">${answers}</span>` : '') + scenes[i][2];
  keepMarks($('cap'));
}
/** The buttons follow the scene: Play, then Pause, then Replay and Next. */
function drawButtons() {
  const inside = $('ctl').contains(document.activeElement);
  const done = sceneDone() && !playing;
  $('playb').hidden = done;
  face($('playb'), playing ? PAUSE : PLAY, playing ? 'Pause' : 'Play');
  $('againb').hidden = !done || still;
  $('nextb').hidden = !done || atEnd();
  $('prevb').disabled = sceneAt(at) === 0;
  $('slot').hidden = !atEnd();
  $('againb').classList.toggle('small', atEnd());
  // The button that was just used may be gone. Keyboards and screen readers then go on with the next one.
  if (inside && !$('ctl').contains(document.activeElement?.closest('button:not([hidden]):not(:disabled)') ?? null))
    (done ? ($('nextb').hidden ? $('againb') : $('nextb')) : $('playb')).focus({ preventScroll: true });
}

/** Starts or stops the picture of this scene. */
export function setPlay(on: boolean) {
  if (!scenes.length || (on && sceneDone())) on = false;
  if (on && reading()) at = starts[sceneAt(at)] + reads[sceneAt(at)];
  if (on && !playing) {
    lastTick = performance.now();
    requestAnimationFrame(tick);
  }
  playing = on;
  if (scenes.length) drawButtons();
}

function tick(now: number) {
  if (!playing) return;
  const i = sceneAt(at);
  at += Math.min(0.1, Math.max(0, (now - lastTick) / 1000)) * rate;
  lastTick = now;
  if (at < endOf(i)) {
    draw();
    requestAnimationFrame(tick);
    return;
  }
  at = endOf(i);
  playing = false;
  finish(i);
  draw();
  drawButtons();
}

/** Shows scene `i` from its words, and waits. */
function goTo(i: number) {
  playing = false;
  at = starts[i];
  draw();
  drawButtons();
}
function replay() {
  const i = sceneAt(at);
  at = starts[i] + reads[i];
  setPlay(true);
}
function goOn() {
  const i = sceneAt(at);
  if (still) finish(i);
  if (i < scenes.length - 1 && !complete) return goTo(i + 1);
  complete = false;
  at = total - 0.01;
  draw();
  drawButtons();
}

function setRate(value: number) {
  rate = value;
  $('speed').value = String(value);
  try {
    localStorage.setItem('unfold-speed', String(value));
  } catch {
    // Saving is only a convenience, so carry on without it.
  }
}

export function setupPlayer() {
  const toFilm = () => $('stage').getBoundingClientRect().top < 0 && $('stage').scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' });
  $('s-watch').addEventListener('click', (e: MouseEvent) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-miss]');
    if (!b) return;
    goTo(+b.dataset.miss!);
    toFilm();
  });
  $('more-b').onclick = () => {
    setPlay(false);
    $('l-t').textContent = title(id);
    $('lesson').showModal();
  };
  $('slot').addEventListener('click', (e: MouseEvent) => {
    if (!won || !(e.target as HTMLElement).closest('[data-won]')) return;
    const { before, story } = won;
    won = undefined;
    celebrate(before, load(), story);
  });
  for (const id of ['check', 'party']) $(id).addEventListener('close', () => scenes.length && drawNext());
  $('keep').onclick = () => askToSignIn(id);
  $('playb').onclick = () => setPlay(!playing);
  $('film').onclick = () => (sceneDone() && !still ? replay() : setPlay(!playing));
  $('card').onclick = (e: MouseEvent) => {
    const choice = (e.target as HTMLElement).closest<HTMLElement>('[data-guess]');
    if (choice) {
      guessed = choice.dataset.guess;
      setPlay(true);
      return $('playb').focus({ preventScroll: true });
    }
    if (!(e.target as HTMLElement).closest('.t')) setPlay(true);
  };
  face($('againb'), REPLAY, 'Replay');
  face($('nextb'), NEXT, 'Next');
  $('againb').onclick = replay;
  $('nextb').onclick = goOn;
  // Back goes to the words of this scene first, and then to the scene before.
  $('prevb').onclick = () => {
    const i = sceneAt(at);
    goTo(at > starts[i] && !still ? i : Math.max(0, i - 1));
  };
  $('speed').onchange = () => setRate(+$('speed').value);
  $('chaps').onclick = $('script').onclick = (e: MouseEvent) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-c]');
    if (!b) return;
    $('lesson').close();
    goTo(+b.dataset.c!);
    toFilm();
  };
  let saved = 1;
  try {
    saved = Number(localStorage.getItem('unfold-speed'));
  } catch {
    // No saved speed.
  }
  if ([0.5, 0.75, 1.5, 2].includes(saved)) setRate(saved);
}
