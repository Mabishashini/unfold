import { $, all, clock, still } from './dom';
import { clamp, ease, seg, type Scene } from './draw';
import { askToSignIn, canSignIn } from './account';
import { streak, today } from './days';
import { following, isPrep } from './home';
import { check } from './check';
import { paint } from './film';
import { celebrate } from './party';
import { load, missing, played, save, visit } from './progress';
import { CATALOG, fetchSoon, hasCheck, pack, title } from './library';
import { PARENT, readTime } from './reading';

/**
 * Plays a story. The picture is always drawn from the current time, so
 * pausing, slowing down and jumping around all work the same way.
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
/** The end of a scene that waits for a tap, if `t` is in one. */
const holdAt = (t: number) => {
  const i = sceneAt(t);
  return scenes[i][3].hold ? starts[i] + reads[i] + scenes[i][1] - 0.02 : Infinity;
};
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
  const { scenes: list, more } = pack(story).story;
  scenes = list;
  total = 0;
  reads = scenes.map((scene) => readTime(scene[2]));
  starts = scenes.map((scene, i) => {
    const start = total;
    total += reads[i] + scene[1];
    return start;
  });
  // Come back to the scene where they stopped.
  at = from ?? starts[load().part[story] ?? 0] ?? 0;
  // Scenes that have a story of their own, as far as it exists.
  deeper = scenes.map((scene) => (scene[4] && scene[4] !== story && CATALOG[scene[4]] ? scene[4] : ''));
  $('deeper').hidden = !deeper.some(Boolean);
  shown = -1;
  $('bar').max = total;
  const chapters = scenes.map((scene, i) => [scene[0], i] as const).filter(([name]) => name);
  $('chaps').innerHTML = chapters.map(([name, i]) => `<button data-c="${i}">${name}</button>`).join('');
  $('chaps').scrollLeft = 0;
  $('script').innerHTML = chapters.map(([name, first], k) => chapterText(name, first, chapters[k + 1]?.[1] ?? scenes.length)).join('');
  const next = following(story);
  const links = [...deeper.filter(Boolean).map((to) => [`#${to}`, title(to)] as const), ...more];
  const extras = links.filter(
    ([href], i) =>
      !/-interview$/.test(href) && href !== `#${next}` && (/^#caching-/.test(href) || CATALOG[href.slice(1)]) && links.findIndex((l) => l[0] === href) === i,
  );
  drawNext();
  $('more').hidden = !extras.length;
  $('opt').innerHTML = extras.map(([href, label]) => `<a class="btn" href="${href}">${CATALOG[href.slice(1)]?.title ?? label}</a>`).join('');
  $('words').hidden = story !== 'caching-deep';
  if (story === 'caching-deep') showCachingWords();
  fetchSoon([following(story)]);
  draw();
}

function draw() {
  const i = sceneAt(at);
  const [, seconds, caption, picture] = scenes[i];
  const s = still ? seconds * 0.62 : at - starts[i] - reads[i];
  const reading = s < 0;
  // The words leave before the picture arrives, so they never compete.
  const words = still ? 0 : 1 - seg(s, -0.3, 0);
  paint($('film'), reading ? '' : `<g opacity="${still ? 1 : ease(clamp(s / 0.45))}">${picture(s)}</g>`);
  $('card').hidden = !reading;
  $('card').style.opacity = String(words);
  $('cap').classList.toggle('wait', reading);
  if (i !== shown) {
    shown = i;
    const chapter = scenes
      .slice(0, i + 1)
      .filter(([name]) => name)
      .pop()![0];
    $('card-h').textContent = chapter;
    $('card-p').innerHTML = $('cap').innerHTML = caption;
    keepMarks($('card-p'));
    keepMarks($('cap'));
    markCurrent(i);
    // The link stays after its scene, so there is time to tap it.
    const to = deeper
      .slice(0, i + 1)
      .filter(Boolean)
      .pop();
    $('deeper').style.visibility = to ? '' : 'hidden';
    if (to) {
      $('deeper').href = `#${to}`;
      $('deeper').innerHTML = `Go deeper: <b>${title(to)}</b>`;
    }
    save(visit(load(), id, i, scenes.length));
  }
  if (atEnd() && $('end').hidden) offerAccount();
  $('end').hidden = !atEnd();
  $('cap').hidden = atEnd();
  $('bar').value = at;
  $('clock').textContent = `${clock(at)} / ${clock(total)}`;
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
  const row = $('chaps');
  row.scrollTo({ left: current.offsetLeft - (row.clientWidth - current.offsetWidth) / 2, behavior: still ? 'auto' : 'smooth' });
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

/** Counts scene `i` as watched, because it has just played to its end. */
function finish(i: number) {
  const before = load();
  const quiz = hasCheck(id);
  const after = played(before, id, i, scenes.length, today(), quiz);
  if (after === before) return;
  save(after);
  drawNext();
  const open = after.watched.length > before.watched.length;
  const gained = after.done.length > before.done.length || after.days.length > before.days.length;
  if (!open && !gained) return;
  const story = id;
  setTimeout(() => {
    if (story !== id || $('topic').hidden) return;
    open ? check(story) : celebrate(before, load(), story);
  }, 700);
}
const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z"/></svg>';
/** The buttons after a story. The quiz stays locked until every scene has played, and its button goes to the first one missing. */
function drawNext() {
  const next = following(id);
  const onward = `<a class="btn" href="#${next}">Next: ${title(next)}</a>`;
  const questions = (main: string) => `<a class="btn${main}" href="#${PARENT[id] ?? id}-interview">${questionsName(id)}</a>`;
  const gap = hasCheck(id) && missing(load(), id, scenes.length);
  const ask = !hasCheck(id)
    ? ''
    : gap
      ? `<button class="btn lock" data-miss="${gap.first}">${LOCK}Quiz: ${gap.left} ${gap.left === 1 ? 'scene' : 'scenes'} left</button>`
      : '<button class="btn go" data-check>Quick quiz</button>';
  $('end-b').innerHTML = (ask || questions(' go')) + onward;
  $('onward').innerHTML = ask + questions(ask ? '' : ' go') + onward;
}
const label = () => (atEnd() ? 'Replay' : at >= holdAt(at) ? 'Go on' : 'Play');

export function setPlay(on: boolean) {
  if (on && atEnd()) at = 0;
  // A tap on the finished diagram moves on to the next scene.
  if (on && at >= holdAt(at)) at = starts[sceneAt(at) + 1];
  if (on && !playing) {
    lastTick = performance.now();
    requestAnimationFrame(tick);
  }
  playing = on;
  $('playb').textContent = on ? 'Pause' : label();
}

function tick(now: number) {
  if (!playing) return;
  const before = sceneAt(at);
  const hold = holdAt(at);
  at += Math.min(0.1, Math.max(0, (now - lastTick) / 1000)) * rate;
  lastTick = now;
  if (at >= hold) {
    at = hold;
    finish(before);
    draw();
    setPlay(false);
    return;
  }
  if (at < total && sceneAt(at) !== before) finish(before);
  if (at >= total) {
    at = total - 0.01;
    finish(before);
    draw();
    setPlay(false);
    return;
  }
  draw();
  requestAnimationFrame(tick);
}

function seek(t: number) {
  at = Math.max(0, Math.min(total - 0.01, t));
  draw();
  if (!playing) $('playb').textContent = label();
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
  $('s-watch').addEventListener('click', (e: MouseEvent) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-miss]');
    if (!b) return;
    seek(starts[+b.dataset.miss!]);
    setPlay(true);
    $('stage').scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' });
  });
  $('keep').onclick = () => askToSignIn(id);
  $('bar').oninput = () => seek(+$('bar').value);
  $('playb').onclick = $('film').onclick = () => setPlay(!playing);
  // Fast readers can tap the words to start the picture straight away.
  $('card').onclick = (e: MouseEvent) => {
    if ((e.target as HTMLElement).closest('.t')) return;
    const i = sceneAt(at);
    seek(starts[i] + reads[i]);
    setPlay(true);
  };
  $('nextb').onclick = () => seek(starts[Math.min(scenes.length - 1, sceneAt(at) + 1)]);
  $('prevb').onclick = () => {
    const i = sceneAt(at);
    seek(starts[at - starts[i] > 1.5 ? i : Math.max(0, i - 1)]);
  };
  $('speed').onchange = () => setRate(+$('speed').value);
  $('chaps').onclick = $('script').onclick = (e: MouseEvent) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-c]');
    if (!b) return;
    seek(starts[+b.dataset.c!]);
    setPlay(true);
    if ($('stage').getBoundingClientRect().top < 0) $('stage').scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' });
  };
  let saved = 1;
  try {
    saved = Number(localStorage.getItem('unfold-speed'));
  } catch {
    // No saved speed.
  }
  if ([0.5, 0.75, 1.5, 2].includes(saved)) setRate(saved);
}
