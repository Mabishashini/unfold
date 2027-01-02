import { AREAS as ALL, TOPICS, type Topic } from './content/topics';
import { greeting, monthCells, monthName, moveMonth, streak, today } from './days';
import { WORDS } from './content/office';
import { $, all, still } from './dom';
import type { Scene } from './draw';
import { paint } from './film';
import { firstName } from './account';
import { daily } from './daily';
import { badges, best, drawing, level, points, shapeDays } from './game';
import { folds, load, next, picture as myPicture, save, started, type Progress } from './progress';
import { BACKS, face, FACES } from './faces';
import { plain, search } from './search';
import { badgeStar, constellation, monthSky, shape, gem } from './sky';
import { CATALOG, fetchSoon, fetchStory, length, title } from './library';

/** The three tabs: today, the learning path, and you. */
export const TABS = ['home', 'learn', 'you'];
const ready = (topics: Topic[]) => topics.map(([id]) => id).filter((id) => CATALOG[id]);
/** Subjects and sections that have something to watch. */
export const AREAS = ALL.map((area) => ({ ...area, sections: area.sections.filter((section) => ready(section[2]).length) })).filter(
  (area) => area.sections.length,
);
/** The stories of each subject. */
export const AREA_STORIES = AREAS.map((area) => area.sections.flatMap((section) => ready(section[2])));
export const ORDER = AREA_STORIES.flat();
export const DESIGNS = ready(AREAS[0].sections.at(-1)![2]);
/** Whether the questions of this topic come up in job interviews. */
export const isPrep = (id: string) => !!AREAS.find((area) => area.sections.some((section) => section[2].some((topic) => topic[0] === id)))?.prep;
/** The story that comes after this one in the list. */
export const following = (id: string) => ORDER[(ORDER.indexOf(id) + 1) % ORDER.length];

/** About how long a story takes. Everyone goes at their own pace, so this is only a guide. */
const minutes = (id: string) => `${Math.max(1, Math.round(length(id) / 60))} min`;

const ROW = 96;
/** The path swings gently from side to side. */
const swing = (i: number) => 44 + Math.round(30 * (1 + Math.sin(i * 1.15 - 1.2)));
const TICK = '<svg viewBox="0 0 24 24"><path d="M5 13l4.5 4.5L19 7.5"/></svg>';
const PLAY = '<svg viewBox="0 0 24 24"><path d="M9 6.5v11l9-5.5z" fill="currentColor"/></svg>';

function sectionHtml([name, color, topics]: (typeof AREAS)[number]['sections'][number]) {
  const ids = ready(topics);
  const trail = ids
    .slice(1)
    .map((_, i) => {
      const y = i * ROW + ROW / 2;
      return `<path data-from="${ids[i]}" d="M${swing(i)} ${y}C${swing(i)} ${y + 52} ${swing(i + 1)} ${y + 44} ${swing(i + 1)} ${y + ROW}"/>`;
    })
    .join('');
  const stops = ids.map((id, i) => {
    return `<a class="stop" id="t-${id}" href="#${id}" style="padding-left:${swing(i) - 34}px"><i></i><span><b>${title(id)}</b><small data-time="${minutes(id)}"></small></span></a>`;
  });
  return `<section class="grp" style="--c:var(--${color})"><h2>${name}<em data-ids="${ids.join(' ')}"></em></h2><div class="path"><svg width="160" height="${ids.length * ROW}" aria-hidden="true">${trail}</svg>${stops.join('')}</div></section>`;
}

export function showArea(id: string) {
  for (const b of all('#areas button')) b.setAttribute('aria-pressed', String(b.dataset.area === id));
  $('area-name').textContent = AREAS.find((area) => area.id === id)!.name;
  for (const el of all('#cats > div')) el.hidden = el.dataset.area !== id;
  try {
    localStorage.setItem('unfold-area', id);
  } catch {
    // Only a convenience.
  }
}
/** Opens the area that holds this topic. */
export function showAreaOf(topic: string) {
  const area = AREAS.find((a) => a.sections.some((section) => section[2].some(([id]) => id === topic)));
  if (area) showArea(area.id);
}

/** The folds of every star, one list for each shape. */
export const skyFolds = (p: Progress) => shapeDays(p.days, today()).map((week) => week.map((day) => folds(p, day)));

/** The concept of the day shows a silent piece of its own animation, again and again, while the Today tab is open. */
let film: { id: string; scene?: Scene } | undefined;
let frame = 0;
/** Scenes begin empty, so each round starts a little later, when there is something to see. */
const BEGIN = 1.8;
function preview(id: string) {
  if (film?.id === id) return film.scene && animate(film.scene);
  const mine: typeof film = (film = { id });
  cancelAnimationFrame(frame);
  frame = 0;
  // A star waits here until the film has arrived.
  $('today-film').innerHTML = `<g class="soon">${gem(180, 155, 44, 'var(--s2)', 3)}</g>`;
  fetchStory(id)
    .then(({ story }) => {
      mine.scene = story.scenes[1];
      if (film === mine) animate(mine.scene);
    })
    .catch(() => film === mine && (film = undefined));
}
function animate([, seconds, , picture]: Scene) {
  if (still) return paint($('today-film'), picture(seconds * 0.7));
  // Every return to this tab starts it again, if it has stopped.
  if (frame || $('home').hidden) return;
  const start = Math.min(BEGIN, seconds / 3);
  const begin = performance.now();
  const tick = (now: number) => {
    if ($('home').hidden) return void (frame = 0);
    const t = ((now - begin) / 1000) % (seconds - start + 1.5);
    paint($('today-film'), picture(Math.min(seconds - 0.05, start + t)));
    frame = requestAnimationFrame(tick);
  };
  paint($('today-film'), picture(start));
  frame = requestAnimationFrame(tick);
}

/** Seven small stars, one for each day of this shape. The star of today has a ring while it waits. */
function weekRow(p: Progress, wait: boolean) {
  const { stars } = drawing(p.days, today());
  const look = skyFolds(p).at(-1) ?? [];
  return Array.from({ length: 7 }, (_, i) => {
    const ring = wait && i === stars ? '<circle r="15" stroke="var(--s3)" stroke-width="2" stroke-dasharray="4 3.500"/>' : '';
    const star = i < stars ? gem(0, 0, 13, ['var(--s1)', 'var(--s2)', 'var(--s3)'][i % 3], look[i] ?? 1) : gem(0, 0, 8, 'var(--s-off)', 1);
    return `<svg viewBox="-17 -17 34 34" fill="none">${ring}${star}</svg>`;
  }).join('');
}

/** The streak, the concept of the day and the next story. */
function refreshToday(p: Progress) {
  const now = today();
  const id = CATALOG[daily('concepts', now)] ? daily('concepts', now) : ORDER[0];
  const done = p.days.includes(now);
  const days = streak(p.days, now);
  // Newcomers have no streak yet, so there is nothing to show them.
  $('streak').hidden = !days;
  $('st-f').innerHTML = weekRow(p, !done);
  $('st-n').textContent = `${days}-day streak`;

  preview(id);
  const todays = daily('words', now);
  const [word, kind, meaning, example] = WORDS.find((w) => w[0] === todays) ?? WORDS[0];
  $('w-w').textContent = word;
  $('w-k').textContent = kind;
  $('w-m').textContent = meaning;
  $('w-e').textContent = example;

  $('today').href = `#${id}`;
  $('today-t').textContent = title(id);
  $('today-c').textContent = p.done.includes(id) ? 'Learned' : p.watched.includes(id) ? 'Quiz left' : minutes(id);

  // Only something they have already begun. Everything else is in the Learn tab.
  const open = next(p, ORDER);
  const begun = open?.resume ? open.id : p.watched.find((x) => CATALOG[x]);
  $('p-next').hidden = !begun || begun === id;
  if (begun) {
    fetchSoon([begun]);
    $('p-next').href = `#${begun}`;
    $('p-what').textContent = p.watched.includes(begun) ? 'Take the quiz' : 'Continue';
    $('p-title').textContent = title(begun);
  }
}

function refreshPath(p: Progress) {
  const begun = started(p);
  const current = next(p, ORDER)?.id;
  for (const id of ORDER) {
    const el = $(`t-${id}`);
    const done = p.done.includes(id);
    el.classList.toggle('done', done);
    el.classList.toggle('now', id === current);
    el.querySelector('i').innerHTML = done ? TICK : PLAY;
    el.ariaLabel = `${title(id)}${done ? ', learned' : ''}`;
    const time = el.querySelector('small');
    time.textContent = done ? '' : p.watched.includes(id) ? 'Quiz left' : begun.has(id) ? 'Continue' : id === current ? 'Start' : time.dataset.time;
  }
  for (const line of all('.path path')) line.classList.toggle('done', p.done.includes(line.dataset.from));
  all('#areas small').forEach((el, i) => (el.textContent = `${AREA_STORIES[i].filter((id) => p.done.includes(id)).length} of ${AREA_STORIES[i].length}`));
  for (const el of all('.grp em')) {
    const ids = el.dataset.ids.split(' ');
    el.textContent = `${ids.filter((id: string) => p.done.includes(id)).length} of ${ids.length}`;
  }
}

/** The month on screen in the You tab. Empty means this month. */
let month = '';
function refreshMonth(p: Progress) {
  const { days } = p;
  const current = today().slice(0, 7);
  const shown = month || current;
  const first = [...days].sort()[0]?.slice(0, 7) ?? current;
  const count = days.filter((day) => day.startsWith(shown)).length;
  $('m-name').textContent = monthName(shown);
  $('m-sky').innerHTML = monthSky(monthCells(shown), days, (day) => folds(p, day));
  $('m-sky').ariaLabel = `${count} ${count === 1 ? 'day' : 'days'} with a finished story`;
  $('m-prev').disabled = shown <= first;
  $('m-next').disabled = shown >= current;
  $('m-count').textContent = count;
  $('m-label').textContent = shown === current ? 'this month' : `in ${monthName(shown).split(' ')[0]}`;
}

/** Their picture, on the page and on the tab. */
function drawFace() {
  const mine = myPicture();
  $('y-face').innerHTML = $('tab-face').innerHTML = face(mine);
  const [animal, back] = mine.split('-');
  $('f-list').innerHTML = FACES.map(
    (x) => `<button data-face="${x}-${back}" aria-label="${x}" aria-pressed="${x === animal}">${face(`${x}-${back}`)}</button>`,
  ).join('');
  $('f-back').innerHTML = BACKS.map(
    (color, i) => `<button data-face="${animal}-${i}" aria-label="Background ${i + 1}" aria-pressed="${i === +back}" style="background:${color}"></button>`,
  ).join('');
}
export function setupFaces() {
  $('y-pic').onclick = () => $('faces').showModal();
  $('faces').onclick = (e: MouseEvent) => {
    const pick = (e.target as HTMLElement).closest<HTMLElement>('[data-face]')?.dataset.face;
    if (pick) {
      save({ ...load(), face: pick, faceAt: Date.now() });
      drawFace();
      all('#faces [data-face]')
        .find((b) => b.dataset.face === pick)
        ?.focus();
    } else if (e.target === $('faces') || (e.target as HTMLElement).closest('#f-x')) $('faces').close();
  };
}

function refreshYou(p: Progress) {
  const now = today();
  $('y-now').textContent = streak(p.days, now);
  $('y-best').textContent = best(p.days);
  refreshMonth(p);

  const { index, stars } = drawing(p.days, now);
  const all = skyFolds(p);
  const shapes = Array.from({ length: index + 1 }, (_, i) => [shape(i), i < index ? 7 : stars, all[i] ?? []] as const).slice(-9);
  $('y-sky').innerHTML = shapes
    .map(([s, n, f]) => `<div>${constellation(s, n, { size: 92, folds: f })}<b>${s.name}</b><span>${n} of 7 days</span></div>`)
    .join('');

  const score = points(p);
  const { number, left, part } = level(score);
  $('y-level').textContent = `Level ${number}`;
  $('y-bar').style.width = `${part * 100}%`;
  $('y-have').textContent = score;
  $('y-goal').hidden = !left;
  $('y-need').textContent = score + left;
  $('y-next').textContent = `Level ${number + 1}`;
  $('y-pic').ariaLabel = `Change your picture`;
  drawFace();
  $('y-badges').innerHTML = badges(p, AREA_STORIES, DESIGNS)
    .map((b) => `<li>${badgeStar(b.points, b.color, b.got)}<b>${b.name}</b>${b.got ? '' : `<span>${b.how}</span>`}</li>`)
    .join('');
}

/** Brings every tab up to date. Call it each time one of them opens. */
export function refreshHome() {
  const p = load();
  for (const el of all('.count')) {
    el.querySelector('b')!.textContent = String(points(p));
    el.ariaLabel = `${points(p)} stars`;
    el.hidden = !points(p);
  }
  $('hello').textContent = [greeting(new Date().getHours()), firstName()].filter(Boolean).join(', ');
  refreshToday(p);
  refreshPath(p);
  refreshYou(p);
}

/** Every topic that can be watched, and the words its story uses, for the search. */
const READY = TOPICS.flatMap((section) => section[2]).filter(([id]) => CATALOG[id]);
let said: Record<string, string> = {};
function showFound() {
  const text = $('find').value.trim();
  const list = search(text, READY, said).slice(0, 30);
  $('areas').hidden = !!text;
  $('found').hidden = !text;
  $('found').innerHTML = list.length
    ? list.map(([id, title, summary]) => `<a href="#${id}"><b>${title}</b><small>${summary}</small></a>`).join('')
    : text && `<p>Nothing for “${text.replace(/[<&]/g, '')}” yet.</p>`;
}

export function setupHome() {
  const turn = (by: number) => () => {
    month = moveMonth(month || today().slice(0, 7), by);
    refreshMonth(load());
  };
  $('m-prev').onclick = turn(-1);
  $('m-next').onclick = turn(1);
  $('areas').innerHTML = AREAS.map(({ id, name }) => `<button data-area="${id}">${name}<small></small></button>`).join('');
  $('cats').innerHTML = AREAS.map(({ id, sections }) => `<div data-area="${id}">${sections.map(sectionHtml).join('')}</div>`).join('');
  $('areas').onclick = (e: MouseEvent) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-area]');
    if (!b) return;
    showArea(b.dataset.area!);
    $('menu').close();
    scrollTo(0, 0);
  };
  $('menu-b').onclick = () => {
    import('virtual:search').then(
      ({ SAID }) => {
        said = Object.fromEntries(Object.entries(SAID).map(([id, words]) => [id, plain(words)]));
        showFound();
      },
      () => {},
    );
    $('find').value = '';
    showFound();
    $('menu').showModal();
  };
  $('find').oninput = showFound;
  $('found').onclick = () => $('menu').close();
  $('menu').onclick = (e: MouseEvent) => {
    if (e.target === $('menu')) $('menu').close();
  };
  let saved: string | null = null;
  try {
    saved = localStorage.getItem('unfold-area');
  } catch {
    // Start with the first area.
  }
  showArea(AREAS.some((a) => a.id === saved) ? saved! : AREAS[0].id);
}
