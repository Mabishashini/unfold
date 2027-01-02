import './style.css';
import { askToSignIn, mayWatch, setupAccount } from './account';
import { TOPICS } from './content/topics';
import { $, all } from './dom';
import { isPrep, refreshHome, setupHome, showAreaOf, TABS } from './home';
import { setupFit } from './fit';
import { setupInstall } from './install';
import { setupParty } from './party';
import { pick } from './play/break';
import { drawMem } from './play/inside';
import { why } from './play/why';
import { isPlaying, open, setPlay, setupPlayer, where } from './player';
import { setupProfile } from './profile';
import { setupQuiz, showQuiz } from './quiz';
import { check, setupCheck } from './check';
import { CATALOG, fetchStory, isHere, TERMS, title } from './library';
import { setupOffline } from './offline';
import { applySky, setupSky } from './theme';
import { setupSparkle } from './sparkle';
import { setupTour } from './tour';

const titleOf = (id: string) => TOPICS.flatMap((section) => section[2]).find((t) => t[0] === id)?.[1];

// ---------- pop-up for words and topics ----------
let resume = false;
function popup(title: string, text: string, topic?: string) {
  $('d-h').textContent = title;
  $('d-p').textContent = text;
  const watch = !!topic && !!CATALOG[topic] && topic !== page?.story;
  $('d-a').hidden = !watch;
  if (watch) {
    $('d-a').href = `#${topic}`;
    $('d-a').textContent = `Watch: ${titleOf(topic)}`;
  }
  if (!$('dlg').open) $('dlg').showModal();
}
document.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-t]');
  if (!b) return;
  e.preventDefault();
  resume = isPlaying();
  setPlay(false);
  const word = TERMS[b.dataset.t!];
  if (word) popup(...word);
});
$('d-x').onclick = () => $('dlg').close();
$('d-a').onclick = () => {
  branch = true;
  resume = false;
  $('dlg').close();
};
$('dlg').onclose = () => {
  if (resume && !$('s-watch').hidden && !$('topic').hidden) setPlay(true);
};
$('dlg').onclick = (e: MouseEvent) => {
  if (e.target === $('dlg')) $('dlg').close();
};

// ---------- pages, chosen by the part of the address after # ----------
type Page = { story: string; step: 'watch' | 'why' | 'inside' | 'break' | 'interview' };
function readPage(hash: string): Page | null {
  if (CATALOG[hash]) return { story: hash, step: 'watch' };
  if (hash === 'caching-evict') {
    pick('memory');
    return { story: 'caching', step: 'break' };
  }
  const play = hash.match(/^caching-(why|inside|break)$/);
  if (play) return { story: 'caching', step: play[1] as Page['step'] };
  const quiz = hash.match(/^(.+)-interview$/);
  if (quiz && CATALOG[quiz[1]]?.questions) return { story: quiz[1], step: 'interview' };
  return null;
}
/** The stories someone branched off from, with the second they were at, so Back returns to the same moment. */
let trail: { story: string; at: number }[] = [];
let branch = false;
$('s-watch').addEventListener('click', (e: MouseEvent) => {
  if ((e.target as HTMLElement).closest('#deeper, #opt a')) branch = true;
});
document.addEventListener('click', (e) => {
  if ((e.target as HTMLElement).closest('[data-check]') && page) check(page.story);
});
let page: Page | null = null;
/** The tab to go back to, and where the path was, so nobody loses their place. */
let tab = 'learn';
let pathY = 0;
history.scrollRestoration = 'manual';
addEventListener('scroll', () => {
  if (!$('learn').hidden) pathY = scrollY;
});
/**
 * Each page knows its place in the history, and the place of the last tab before it.
 * Closing a story then really goes back to that tab, so the Back button never opens the story again.
 */
type Place = { n: number; home?: number };
let last: Place | undefined;
function place(): Place {
  const known = history.state as Place | null;
  const here = typeof known?.n === 'number' ? known : { n: (last?.n ?? -1) + 1, home: last?.home };
  history.replaceState(here, '');
  return here;
}
$('back').addEventListener('click', (e: MouseEvent) => {
  const to = trail.length || page?.step !== 'watch' ? undefined : last?.home;
  e.preventDefault();
  if (to !== undefined && to < last!.n) history.go(to - last!.n);
  else location.replace($('back').hash);
});
function route() {
  const here = place();
  const open = all('dialog[open]');
  for (const dialog of open) dialog.close();
  // Back closes what is on top, and stays on the page below it.
  if (open.length && last && here.n < last.n) return history.go(last.n - here.n);
  last = here;
  const hash = location.hash.slice(1);
  const before = page;
  const from = before?.step === 'watch' ? { story: before.story, at: where() } : undefined;
  page = readPage(hash);
  if (page && !mayWatch(page.story)) {
    askToSignIn(hash, true);
    history.replaceState(here, '', `#${tab}`);
    page = null;
  }
  let at: number | undefined;
  if (!page) trail = [];
  else if (page.story === trail.at(-1)?.story) at = page.step === 'watch' ? trail.pop()!.at : undefined;
  else if (branch && from && from.story !== page.story) trail.push(from);
  else if (page.story !== before?.story) trail = [];
  branch = false;
  if (!page) tab = !hash || hash.startsWith('t-') ? 'learn' : TABS.includes(hash) ? hash : tab;
  for (const name of TABS) $(name).hidden = !!page || name !== tab;
  $('tabs').hidden = !!page;
  for (const a of all('#tabs a')) a.hash === `#${tab}` ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  $('topic').hidden = !page;
  if (!page) {
    last = { n: here.n, home: here.n };
    history.replaceState(last, '');
    setPlay(false);
    document.title = 'Unfold';
    refreshHome();
    if (hash.startsWith('t-')) showAreaOf(hash.slice(2));
    const chip = hash.startsWith('t-') && $(hash);
    if (chip) chip.scrollIntoView({ block: 'center' });
    else scrollTo(0, tab === 'learn' ? pathY : 0);
    return;
  }
  const { story, step } = page;
  const watching = step === 'watch';
  const parent = trail.at(-1)?.story;
  document.title = `${title(story)} | Unfold`;
  $('tt').textContent = title(story);
  $('back').href = !watching ? `#${story}` : parent ? `#${parent}` : `#${tab}`;
  $('back').ariaLabel = !watching ? 'Back to the animation' : parent ? `Back to ${title(parent)}` : 'Close this story';
  $('back').innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${watching && !parent ? 'M6 6l12 12M18 6L6 18' : 'M15 5l-7 7 7 7'}"/></svg>`;
  $('topic').classList.toggle('watching', watching);
  $('parts').hidden = $('more-b').hidden = !watching;
  $('qback').href = `#${story}`;
  $('steps').hidden = watching || story !== 'caching';
  all('.step').forEach((el) => (el.hidden = el.id !== `s-${step}`));
  all('#steps a').forEach((a) => (a.hash === `#caching-${step}` ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current')));
  $('wait').hidden = true;
  if (isHere(story)) return showStory(page, at);
  // The story is its own small file. Until it is here, the page shows its title.
  setPlay(false);
  all('.step').forEach((el) => (el.hidden = true));
  scrollTo(0, 0);
  const asked = page;
  const slow = setTimeout(() => asked === page && waiting('One moment...'), 400);
  fetchStory(story)
    .then(() => asked === page && ($('wait').hidden = true) && showStory(asked, at))
    .catch(() => asked === page && missed())
    .finally(() => clearTimeout(slow));
}
function waiting(text: string, retry = false) {
  $('wait').hidden = false;
  $('wait-p').textContent = text;
  $('wait-b').hidden = !retry;
}
/** A story did not arrive. Either there is no connection, or a newer version is online and this file is gone: then a fresh start helps. */
function missed() {
  const last = Number(sessionStorage.getItem('unfold-fresh') ?? 0);
  if (navigator.onLine && Date.now() - last > 60_000) {
    sessionStorage.setItem('unfold-fresh', String(Date.now()));
    return location.reload();
  }
  waiting(navigator.onLine ? 'This story did not load.' : 'You are offline, and this story is not saved on this device yet.', true);
}
function showStory({ story, step }: Page, at?: number) {
  const watching = step === 'watch';
  all('.step').forEach((el) => (el.hidden = el.id !== `s-${step}`));
  if (step === 'interview') {
    $('q-h').textContent = isPrep(story) ? 'Say it out loud first' : 'What do you remember?';
    showQuiz(story);
  }
  if (watching) {
    open(story, at);
    setPlay(false);
  } else setPlay(false);
  scrollTo(0, 0);
}

setupFit();
setupSky();
setupSparkle();
setupHome();
setupInstall();
setupOffline();
setupPlayer();
setupProfile(refreshHome);
setupParty();
setupQuiz();
setupCheck();
why();
drawMem();
$('i-say').textContent = 'Pick a user above.';
pick('stampede');
$('wait-b').onclick = route;
addEventListener('hashchange', route);
route();
const refreshIfHome = () => {
  if ($('topic').hidden) refreshHome();
};
// The app may stay open overnight, and the day changes.
document.addEventListener('visibilitychange', () => {
  applySky();
  refreshIfHome();
});
setupAccount(refreshIfHome);
setupTour(refreshIfHome);
