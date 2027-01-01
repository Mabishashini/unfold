import { AREAS, type Topic } from './content/topics';
import { letter, pickFor, streak, today, week } from './days';
import { $, all, clock } from './dom';
import { load, next } from './progress';
import { length, PARENT, STORIES } from './stories';

/** The home page: areas to choose from, a list of topics, and how far you are. */
const ready = (topics: Topic[]) => topics.map(([id]) => id).filter((id) => STORIES[id]);
const inArea = (area: (typeof AREAS)[number]) => area.sections.flatMap((section) => ready(section[2]));
const ORDER = AREAS.flatMap(inArea);
/** The story that comes after this one in the list. */
export const following = (id: string) => ORDER[(ORDER.indexOf(PARENT[id] ?? id) + 1) % ORDER.length];

function sectionHtml([name, color, topics]: (typeof AREAS)[number]['sections'][number]) {
  const cards = ready(topics).map((id) => {
    const story = STORIES[id];
    return `<a class="card" id="t-${id}" href="#${id}"><b>${story.title}</b><span>${story.summary}</span><u data-time="${clock(length(story))}"></u></a>`;
  });
  const soon = topics
    .filter(([id]) => !STORIES[id])
    .map(([id, title]) => `<button id="t-${id}" data-topic="${id}">${title}</button>`)
    .map((b, i, list) => `<span>${b}${i < list.length - 1 ? ',' : ''}</span>`);
  const line = soon.length ? `<p class="soon">Coming soon: ${soon.join(' ')}</p>` : '';
  return `<section class="grp" style="--c:var(--${color})"><h2>${name}</h2>${cards.join('')}${line}</section>`;
}

export function showArea(id: string) {
  for (const b of all('#areas button')) b.setAttribute('aria-pressed', String(b.dataset.area === id));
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

/** The concept of the day, and the streak it helps to keep. */
function refreshToday(days: string[]) {
  const now = today();
  const id = pickFor(now, ORDER);
  const done = days.includes(now);
  const count = streak(days, now);
  $('today').href = `#${id}`;
  $('today-t').textContent = STORIES[id].title;
  $('today-s').textContent = STORIES[id].summary;
  $('today-c').textContent = clock(length(STORIES[id]));
  $('streak').hidden = !days.length;
  $('st-n').textContent = count ? `${count}-day streak` : 'Start a new streak';
  $('st-p').textContent = done ? 'Done for today' : count ? 'Finish any story today to keep it' : 'Finish any story today';
  $('st-d').innerHTML = week(now)
    .map((day) => `<i class="${days.includes(day) ? 'on' : ''}${day === now ? ' now' : ''}">${letter(day)}</i>`)
    .join('');
}

/** The concept of the day, ticks, the progress line and the suggestion. Call it each time the home page opens. */
export function refreshHome() {
  const progress = load();
  refreshToday(progress.days);
  for (const id of ORDER) {
    const el = $(`t-${id}`).querySelector('u');
    const done = progress.done.includes(id);
    el.textContent = done ? 'Watched' : el.dataset.time;
    el.classList.toggle('done', done);
  }
  const count = ORDER.filter((id) => progress.done.includes(id)).length;
  const offer = next(progress, ORDER);
  $('progress').hidden = !progress.last;
  $('p-count').textContent = count === ORDER.length ? `You have watched all ${count}` : `${count} of ${ORDER.length} watched`;
  $('p-bar').style.width = `${(count / ORDER.length) * 100}%`;
  $('p-next').hidden = !offer;
  if (offer) {
    $('p-next').href = `#${offer.id}`;
    $('p-next').textContent = `${offer.resume ? 'Continue' : 'Next'}: ${STORIES[offer.id].title}`;
  }
}

export function setupHome() {
  $('areas').innerHTML = AREAS.map(({ id, name }) => `<button data-area="${id}">${name}</button>`).join('');
  $('cats').innerHTML = AREAS.map(({ id, sections }) => `<div data-area="${id}">${sections.map(sectionHtml).join('')}</div>`).join('');
  $('areas').onclick = (e: MouseEvent) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-area]');
    if (b) showArea(b.dataset.area!);
  };
  let saved: string | null = null;
  try {
    saved = localStorage.getItem('unfold-area');
  } catch {
    // Start with the first area.
  }
  showArea(AREAS.some((a) => a.id === saved) ? saved! : AREAS[0].id);
}
