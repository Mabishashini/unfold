import { AREAS as ALL, TOPICS, type Topic } from './content/topics';
import { PLAY, REPLAY } from './icons';
import { greeting, monthCells, monthName, moveMonth, streak, today } from './days';
import { WORDS } from './content/office';
import { $, all } from './dom';
import { flame } from './flame';
import { firstName } from './account';
import { daily } from './daily';
import { medal, ranks } from './medal';
import { badges, best, drawing, level, points, shapeDays } from './game';
import { drawFace } from './profile';
import { folds, load, next, shine, started, type Progress } from './progress';
import { plain, search } from './search';
import { constellation, foldingStar, gem, monthSky, shape } from './sky';
import { CATALOG, fetchSoon, length, title } from './library';

/** The two tabs: the learning path, which also holds the concept and the word of the day, and you. */
export const TABS = ['learn', 'you'];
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
export const following = (id: string) => {
  const done = load().done;
  const i = ORDER.indexOf(id);
  const area = AREA_STORIES.find((ids) => ids.includes(id)) ?? ORDER;
  // After a jump ahead, such as today's concept, they go back to where their own path waits.
  const jumped = area.indexOf(id) > 0 && !done.includes(ORDER[i - 1]);
  return (jumped && area.find((x) => x !== id && !done.includes(x))) || ORDER[(i + 1) % ORDER.length];
};
const NEWCOMER = 5;
/** Newcomers get an easy concept: the first lesson of another subject. */
function concept(p: Progress, now: string) {
  // Only what was done before today counts, so the concept stays the same all day.
  const done = p.done.filter((id) => !p.lessons[now]?.includes(id));
  const firsts = AREA_STORIES.slice(1).map((ids) => ids[0]);
  const turn = Math.floor(Date.parse(now) / 86_400_000) % firsts.length;
  const easy = [...firsts.slice(turn), ...firsts.slice(0, turn)].find((id) => !done.includes(id));
  if (easy && done.length < NEWCOMER) return easy;
  const pick = daily('concepts', now);
  return CATALOG[pick] ? pick : ORDER[0];
}

/** About how long a story takes. Everyone goes at their own pace, so this is only a guide. */
const minutes = (id: string) => `${Math.max(1, Math.round(length(id) / 60))} min`;

const ROW = 92;
/** The path swings from side to side, like a constellation. */
const swing = (i: number) => 44 + Math.round(34 * (1 + Math.sin(i * 1.15 - 1.2)));

function sectionHtml([name, , topics]: (typeof AREAS)[number]['sections'][number]) {
  const ids = ready(topics);
  const middle = (i: number) => `${swing(i)} ${i * ROW + ROW / 2}`;
  const lines = ids.slice(1).map((_, i) => `<path data-from="${ids[i]}" d="M${middle(i)}L${middle(i + 1)}"/>`);
  const stops = ids.map(
    (id, i) =>
      `<a class="stop" id="t-${id}" href="#${id}" style="padding-left:${swing(i) - 34}px"><i></i><span><b>${title(id)}</b><small></small></span><u></u></a>`,
  );
  return `<section class="grp"><h2>${name}<em data-ids="${ids.join(' ')}"></em></h2><div class="path"><svg width="160" height="${ids.length * ROW}" aria-hidden="true">${lines.join('')}</svg>${stops.join('')}</div></section>`;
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

/** Seven small stars, one for each day of this shape. The star of today has a ring while it waits. */
function weekRow(p: Progress, wait: boolean) {
  const { stars } = drawing(p.days, today());
  const look = skyFolds(p).at(-1) ?? [];
  return Array.from({ length: 7 }, (_, i) => {
    const ring = wait && i === stars ? '<circle r="15" stroke="var(--s-line)" stroke-width="2" stroke-dasharray="4 3.500"/>' : '';
    const star = i < stars ? gem(0, 0, 13, 'var(--s1)', look[i] ?? 1) : gem(0, 0, 8, 'var(--s-off)', 1);
    return `<svg viewBox="-17 -17 34 34" fill="none">${ring}${star}</svg>`;
  }).join('');
}

/** The flame beside the stars. Newcomers have no streak yet, so there is nothing to show them. */
function refreshStreak(p: Progress) {
  const now = today();
  const lit = p.days.includes(now);
  const days = streak(p.days, now);
  const longest = best(p.days);
  for (const b of all('.flames')) {
    b.hidden = !days;
    b.innerHTML = `${flame(lit)}<b>${days}</b>`;
    b.ariaLabel = `${days}-day streak${lit ? '' : ', today’s lesson is not done yet'}`;
  }
  $('st-flame').innerHTML = flame(lit);
  $('st-n').textContent = `${days}-day streak`;
  $('st-f').innerHTML = weekRow(p, !lit);
  $('st-b').textContent = days && !lit ? 'Today’s lesson lights it again' : `Best: ${longest} ${longest === 1 ? 'day' : 'days'}`;
}

/** How much of a story has been watched, from 0 to 1. */
const part = (p: Progress, id: string) => (p.done.includes(id) || p.watched.includes(id) ? 1 : (p.seen[id]?.length ?? 0) / CATALOG[id].scenes);
/** What tapping a story does for this person. */
/** The same as a picture. A quiz stays a word, because no picture says it. */
const mark = (p: Progress, id: string) => (p.done.includes(id) ? REPLAY : p.watched.includes(id) ? 'Quiz' : PLAY);
const verb = (p: Progress, id: string) =>
  p.done.includes(id) ? 'Watch again' : p.watched.includes(id) ? 'Take the quiz' : started(p).has(id) ? 'Continue' : 'Start';

/** The concept and the word of the day, and the story they have begun. */
function refreshToday(p: Progress) {
  const now = today();
  const id = concept(p, now);
  // So it opens at once, and also without internet.
  fetchSoon([id]);
  $('today').href = `#${id}`;
  $('today-t').textContent = title(id);
  // One very long word needs smaller letters to stay on one line.
  $('today-t').classList.toggle('long', /\S{15}/.test(title(id)));
  $('today-s').innerHTML = foldingStar(part(p, id), 40);
  $('today-b').innerHTML = mark(p, id);
  $('today').ariaLabel = `Today’s concept: ${title(id)}. ${verb(p, id)}`;

  const todays = daily('words', now);
  const [word, kind, meaning, example] = WORDS.find((w) => w[0] === todays) ?? WORDS[0];
  $('w-w').textContent = $('ws-w').textContent = word;
  $('w-m').textContent = $('ws-m').textContent = meaning;
  $('ws-k').textContent = kind;
  $('ws-e').textContent = example;
}
/** The way back to what they have begun, or to their next lesson when its star is further down than the screen. */
function refreshGoOn(p: Progress) {
  const open = next(p, ORDER);
  const begun = open?.resume ? open.id : p.watched.find((x) => CATALOG[x]);
  const star = begun ? undefined : all('#cats > div:not([hidden]) .now')[0];
  const low = star && p.done.length && star.getBoundingClientRect().top + scrollY > innerHeight - 170;
  const id = begun ?? (low ? star.id.slice(2) : '');
  const shown = !!id && $('today').hash !== `#${id}`;
  $('go-on').hidden = !shown;
  if (!shown) return;
  fetchSoon([id]);
  $('go-on').href = `#${id}`;
  $('go-star').innerHTML = foldingStar(part(p, id), 40);
  $('go-what').textContent = begun ? verb(p, id) : 'Next';
  $('go-t').textContent = title(id);
  $('go-i').innerHTML = PLAY;
}

/** The path. Finished lessons shine by how well their quiz went, and one star in each subject says where to go on. */
function refreshPath(p: Progress) {
  const begun = started(p);
  // In each subject: the one they have begun, or else the first one they have not done.
  const open = next(p, ORDER);
  const current = new Set(AREA_STORIES.map((ids) => ids.find((id) => open?.resume && id === open.id) ?? ids.find((id) => !p.done.includes(id))));
  const firsts = new Set(AREA_STORIES.map((ids) => ids.find((id) => !p.done.includes(id))));
  for (const id of ORDER) {
    const el = $(`t-${id}`);
    const done = p.done.includes(id);
    const now = current.has(id) && !done;
    el.classList.toggle('done', done);
    el.classList.toggle('now', now);
    // Someone who began a story further on still sees where the path itself goes on.
    const waits = firsts.has(id) && !now;
    el.classList.toggle('waits', waits);
    const star = done ? gem(0, 0, 25, 'var(--s1)', shine(p, id)) : now || waits ? gem(0, 0, 21, 'var(--s2)', 1) : gem(0, 0, 14, 'var(--s-off)', 1);
    el.querySelector('i').innerHTML = `<svg viewBox="-34 -34 68 68" aria-hidden="true">${star}</svg>`;
    const score = p.quiz[id];
    el.ariaLabel = title(id) + (now ? `. ${verb(p, id)}` : '') + (done ? ', learned' + (score ? `, ${score[0]} of ${score[1]} in the quiz` : '') : '');
    el.querySelector('small').textContent = done ? '' : p.watched.includes(id) ? 'Quiz left' : begun.has(id) ? 'Started' : now ? minutes(id) : '';
    el.querySelector('u').innerHTML = now ? mark(p, id) : '';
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
}

function refreshYou(p: Progress) {
  const now = today();
  $('y-now').textContent = streak(p.days, now);
  $('y-flame').innerHTML = flame(p.days.includes(now));
  $('y-name').textContent = [greeting(new Date().getHours()), firstName()].filter(Boolean).join(', ');
  $('y-done').textContent = p.done.length;
  $('y-what').textContent = p.done.length === 1 ? 'lesson' : 'lessons';
  refreshMonth(p);

  const { index, stars } = drawing(p.days, now);
  const all = skyFolds(p);
  const shapes = Array.from({ length: index + 1 }, (_, i) => [shape(i), i < index ? 7 : stars, all[i] ?? []] as const).slice(-9);
  $('y-sky').innerHTML = shapes
    .map(([s, n, f]) => `<div>${constellation(s, n, { size: 92, folds: f })}<b>${s.name}</b><span>${n} of 7 days</span></div>`)
    .join('');

  const score = points(p);
  const { number, left } = level(score);
  $('y-level').textContent = `Level ${number}`;
  $('y-bar').style.width = `${(score / (score + left)) * 100}%`;
  $('y-have').textContent = score;
  $('y-goal').hidden = !left;
  $('y-need').textContent = score + left;
  $('y-next').textContent = left ? `Level ${number + 1}` : '';
  drawFace();
  $('y-badges').innerHTML = badges(p, AREA_STORIES, DESIGNS)
    .map(
      (b) =>
        `<li><button data-badge="${b.id}" aria-haspopup="dialog" aria-label="${b.name}, level ${b.level} of 3, ${b.count} of ${b.goal}">${medal(b.id, b.count / b.goal, 92, !!b.level)}${ranks(b.level)}<b>${b.short}</b><span>${b.count}/${b.goal}</span></button></li>`,
    )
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
  refreshStreak(p);
  refreshToday(p);
  refreshPath(p);
  refreshGoOn(p);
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
  for (const b of [...all('.flames'), $('y-streak')]) b.onclick = () => $('streak').showModal();
  $('word').onclick = () => $('word-s').showModal();
  $('y-badges').onclick = (e: MouseEvent) => {
    const id = (e.target as HTMLElement).closest<HTMLElement>('[data-badge]')?.dataset.badge;
    const b = badges(load(), AREA_STORIES, DESIGNS).find((x) => x.id === id);
    if (!b) return;
    $('bs-m').innerHTML = medal(b.id, b.count / b.goal, 148, !!b.level) + ranks(b.level);
    $('bs-t').textContent = b.name;
    $('bs-h').textContent = b.how;
    $('bs-n').innerHTML = `${b.count}<i>/${b.goal}</i>`;
    $('badge-s').showModal();
  };
  for (const sheet of all('dialog.sheet')) sheet.addEventListener('click', (e: MouseEvent) => e.target === sheet && sheet.close());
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
    refreshGoOn(load());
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
