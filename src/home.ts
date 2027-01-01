import { AREAS, type Topic } from './content/topics';
import { letter, pickFor, streak, today, week } from './days';
import { $, all, clock } from './dom';
import { flower } from './flower';
import { badges, best, level, petals, points } from './game';
import { load, next, started, type Progress } from './progress';
import { length, PARENT, STORIES } from './stories';

/** The three tabs: today, the learning path, and you. */
export const TABS = ['home', 'learn', 'you'];
const ready = (topics: Topic[]) => topics.map(([id]) => id).filter((id) => STORIES[id]);
/** The finished stories of each subject. */
export const AREA_STORIES = AREAS.map((area) => area.sections.flatMap((section) => ready(section[2])));
export const ORDER = AREA_STORIES.flat();
export const DESIGNS = ready(AREAS[0].sections.at(-1)![2]);
/** The story that comes after this one in the list. */
export const following = (id: string) => ORDER[(ORDER.indexOf(PARENT[id] ?? id) + 1) % ORDER.length];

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
    const story = STORIES[id];
    return `<a class="stop" id="t-${id}" href="#${id}" style="padding-left:${swing(i) - 34}px"><i></i><span><b>${story.title}</b><small data-time="${clock(length(story))}"></small></span></a>`;
  });
  const soon = topics
    .filter(([id]) => !STORIES[id])
    .map(([id, title]) => `<button id="t-${id}" data-topic="${id}">${title}</button>`)
    .map((b, i, list) => `<span>${b}${i < list.length - 1 ? ',' : ''}</span>`);
  const line = soon.length ? `<p class="soon">Coming soon: ${soon.join(' ')}</p>` : '';
  const path = ids.length ? `<div class="path"><svg width="160" height="${ids.length * ROW}" aria-hidden="true">${trail}</svg>${stops.join('')}</div>` : '';
  return `<section class="grp" style="--c:var(--${color})"><h2>${name}${ids.length ? `<em data-ids="${ids.join(' ')}"></em>` : ''}</h2>${path}${line}</section>`;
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

/** The streak flower, the concept of the day and the next story. */
function refreshToday(p: Progress) {
  const now = today();
  const id = pickFor(now, ORDER);
  const done = p.days.includes(now);
  const days = streak(p.days, now);
  // After a full flower, the next petal starts a new one.
  const open = done ? petals(days) : petals(days) % 7;
  $('st-f').innerHTML = flower(open, { size: 232, label: String(days), wait: !done });
  $('st-n').textContent = done ? (open === 7 ? 'A full flower!' : `${days}-day streak`) : days || !p.days.length ? 'Open today’s petal' : 'Start a new flower';

  $('today').href = `#${id}`;
  $('today-t').textContent = STORIES[id].title;
  $('today-c').textContent = p.done.includes(id) ? 'Watched' : clock(length(STORIES[id]));

  const offer = next(p, ORDER);
  $('p-next').hidden = !offer || offer.id === id;
  if (offer) {
    $('p-next').href = `#${offer.id}`;
    $('p-next').innerHTML = `${offer.resume ? 'Continue' : 'Next'}: <b>${STORIES[offer.id].title}</b>`;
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
    el.ariaLabel = `${STORIES[id].title}${done ? ', watched' : ''}`;
    const time = el.querySelector('small');
    time.textContent = done ? '' : begun.has(id) ? 'Continue' : id === current ? 'Start' : time.dataset.time;
  }
  for (const line of all('.path path')) line.classList.toggle('done', p.done.includes(line.dataset.from));
  all('#areas small').forEach((el, i) => (el.textContent = `${AREA_STORIES[i].filter((id) => p.done.includes(id)).length} of ${AREA_STORIES[i].length}`));
  for (const el of all('.grp em')) {
    const ids = el.dataset.ids.split(' ');
    el.textContent = `${ids.filter((id: string) => p.done.includes(id)).length} of ${ids.length}`;
  }
}

function refreshYou(p: Progress) {
  const now = today();
  const score = points(p);
  const { number, name, next: up, left, part } = level(score);
  const watched = ORDER.filter((id) => p.done.includes(id)).length;
  $('y-level').textContent = `Level ${number}: ${name}`;
  $('y-points').textContent = up ? `${score} of ${score + left} points` : `${score} points`;
  $('y-bar').style.width = `${part * 100}%`;
  $('y-stats').innerHTML = [
    [streak(p.days, now), 'day streak'],
    [best(p.days), 'best streak'],
    [`${watched}/${ORDER.length}`, 'stories'],
  ]
    .map(([n, t]) => `<div><b>${n}</b><span>${t}</span></div>`)
    .join('');
  $('y-week').innerHTML = week(now)
    .map((day) => `<i class="${p.days.includes(day) ? 'on' : ''}${day === now ? ' now' : ''}">${letter(day)}</i>`)
    .join('');
  $('y-badges').innerHTML = badges(p, AREA_STORIES, DESIGNS)
    .map(
      (b) =>
        `<li class="${b.got ? 'got' : ''}">${flower(b.got ? b.petals : 0, { size: 84, color: b.color, of: b.petals })}<b>${b.name}</b>${b.got ? '' : `<span>${b.how}</span>`}</li>`,
    )
    .join('');
}

/** Brings every tab up to date. Call it each time one of them opens. */
export function refreshHome() {
  const p = load();
  refreshToday(p);
  refreshPath(p);
  refreshYou(p);
}

export function setupHome() {
  $('areas').innerHTML = AREAS.map(({ id, name }) => `<button data-area="${id}">${name}<small></small></button>`).join('');
  $('cats').innerHTML = AREAS.map(({ id, sections }) => `<div data-area="${id}">${sections.map(sectionHtml).join('')}</div>`).join('');
  $('areas').onclick = (e: MouseEvent) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-area]');
    if (!b) return;
    showArea(b.dataset.area!);
    $('menu').close();
    scrollTo(0, 0);
  };
  $('menu-b').onclick = () => $('menu').showModal();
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
