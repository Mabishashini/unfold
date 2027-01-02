import './style.css';
import { askToSignIn, mayWatch, setupAccount } from './account';
import { TERMS } from './content/terms';
import { TOPICS } from './content/topics';
import { QUESTIONS } from './content/questions';
import { $, all, still } from './dom';
import { isPrep, refreshHome, setupHome, showAreaOf, TABS } from './home';
import { setupInstall } from './install';
import { setupParty } from './party';
import { pick } from './play/break';
import { drawMem } from './play/inside';
import { why } from './play/why';
import { isPlaying, open, setPlay, setupPlayer, where } from './player';
import { setupQuiz, showQuiz } from './quiz';
import { check, setupCheck } from './check';
import { STORIES } from './stories';
import { applySky, setupSky } from './theme';

const titleOf = (id: string) => TOPICS.flatMap((section) => section[2]).find((t) => t[0] === id)?.[1];

// ---------- pop-up for words and topics ----------
let resume = false;
function popup(title: string, text: string, topic?: string) {
  $('d-h').textContent = title;
  $('d-p').textContent = text;
  const watch = !!topic && !!STORIES[topic] && topic !== page?.story;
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
  popup(...TERMS[b.dataset.t!]);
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
  if (STORIES[hash]) return { story: hash, step: 'watch' };
  if (hash === 'caching-evict') {
    pick('memory');
    return { story: 'caching', step: 'break' };
  }
  const play = hash.match(/^caching-(why|inside|break)$/);
  if (play) return { story: 'caching', step: play[1] as Page['step'] };
  const quiz = hash.match(/^(.+)-interview$/);
  if (quiz && QUESTIONS[quiz[1]]) return { story: quiz[1], step: 'interview' };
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
let tab = 'home';
let pathY = 0;
history.scrollRestoration = 'manual';
addEventListener('scroll', () => {
  if (!$('learn').hidden) pathY = scrollY;
});
function route() {
  if ($('menu').open) $('menu').close();
  const hash = location.hash.slice(1);
  const before = page;
  const from = before?.step === 'watch' ? { story: before.story, at: where() } : undefined;
  page = readPage(hash);
  if (page && !mayWatch(page.story)) {
    askToSignIn(hash, true);
    history.replaceState(null, '', `#${tab}`);
    page = null;
  }
  let at: number | undefined;
  if (!page) trail = [];
  else if (page.story === trail.at(-1)?.story) at = page.step === 'watch' ? trail.pop()!.at : undefined;
  else if (branch && from && from.story !== page.story) trail.push(from);
  else if (page.story !== before?.story) trail = [];
  branch = false;
  if (!page) tab = hash.startsWith('t-') ? 'learn' : TABS.includes(hash) ? hash : tab;
  for (const name of TABS) $(name).hidden = !!page || name !== tab;
  $('tabs').hidden = !!page;
  for (const a of all('#tabs a')) a.hash === `#${tab}` ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  $('topic').hidden = !page;
  if (!page) {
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
  document.title = `${STORIES[story].title} | Unfold`;
  $('tt').textContent = STORIES[story].title;
  $('back').href = !watching ? `#${story}` : parent ? `#${parent}` : `#${tab}`;
  $('back').ariaLabel = !watching ? 'Back to the animation' : parent ? `Back to ${STORIES[parent].title}` : 'Close this story';
  $('qback').href = `#${story}`;
  $('steps').hidden = watching || story !== 'caching';
  all('.step').forEach((el) => (el.hidden = el.id !== `s-${step}`));
  all('#steps a').forEach((a) => (a.hash === `#caching-${step}` ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current')));
  if (step === 'interview') {
    $('q-h').textContent = isPrep(story) ? 'Say it out loud first' : 'What do you remember?';
    showQuiz(story);
  }
  if (watching) {
    open(story, at);
    if (!still) setPlay(true);
  } else setPlay(false);
  scrollTo(0, 0);
}

setupSky();
setupHome();
setupInstall();
setupPlayer();
setupParty();
setupQuiz();
setupCheck();
why();
drawMem();
$('i-say').textContent = 'Pick a user above.';
pick('stampede');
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
