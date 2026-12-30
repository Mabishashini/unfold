import './style.css';
import { TERMS } from './content/terms';
import { FULL, TOPICS, type Topic } from './content/topics';
import { QUESTIONS } from './content/questions';
import { $, all, clock, still } from './dom';
import { pick } from './play/break';
import { drawMem } from './play/inside';
import { why } from './play/why';
import { isPlaying, open, setPlay, setupPlayer } from './player';
import { setupQuiz, showQuiz } from './quiz';
import { length, PARENT, STORIES } from './stories';

const findTopic = (id: string): Topic | undefined => TOPICS.flatMap((section) => section[2]).find((t) => t[0] === id);

// ---------- home ----------
const comingSoon = (items: string[]) => (items.length ? `<p class="soon">Coming soon: ${items.join(', ')}</p>` : '');
/** Finished topics are cards. The rest wait in one quiet line until their story exists. */
$('cats').innerHTML = TOPICS.map(([name, color, topics]) => {
  const cards = topics
    .filter(([id]) => STORIES[id])
    .map(([id]) => {
      const story = STORIES[id];
      return `<a class="card" id="t-${id}" href="#${id}"><b>${story.title}</b><span>${story.summary}</span><u>${clock(length(story))}</u></a>`;
    });
  const soon = topics.filter(([id]) => !STORIES[id]).map(([id, title]) => `<button id="t-${id}" data-topic="${id}">${title}</button>`);
  return `<section class="grp" style="--c:var(--${color})"><h2>${name}</h2>${cards.join('')}${comingSoon(soon)}</section>`;
}).join('');
$('cats').insertAdjacentHTML('beforeend', `<section class="grp"><h2>Full designs</h2>${comingSoon(FULL.map(([name]) => `<span>${name}</span>`))}</section>`);

// ---------- pop-up for words and topics ----------
let resume = false;
function popup(title: string, text: string, topic?: string) {
  $('d-h').textContent = title;
  $('d-p').textContent = text;
  $('d-a').hidden = !topic;
  if (topic) {
    $('d-a').href = STORIES[topic] ? `#${topic}` : `#t-${topic}`;
    $('d-a').textContent = `See topic: ${findTopic(topic)![1]}`;
  }
  if (!$('dlg').open) $('dlg').showModal();
}
function openTopic(id: string) {
  const topic = findTopic(id);
  if (!topic) return;
  resume = false;
  popup(topic[1], `${topic[2]} This story is not made yet.`);
}
$('cats').addEventListener('click', (e: MouseEvent) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-topic]');
  if (b) openTopic(b.dataset.topic!);
});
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
  const play = hash.match(/^caching-(why|inside|break)$/);
  if (play) return { story: 'caching', step: play[1] as Page['step'] };
  const quiz = hash.match(/^(.+)-interview$/);
  if (quiz && QUESTIONS[quiz[1]]) return { story: quiz[1], step: 'interview' };
  return null;
}
function route() {
  const hash = location.hash.slice(1);
  const page = readPage(hash);
  $('home').hidden = !!page;
  $('topic').hidden = !page;
  if (!page) {
    setPlay(false);
    document.title = 'Unfold';
    const chip = hash.startsWith('t-') && $(hash);
    if (chip) {
      chip.scrollIntoView({ block: 'center' });
      if (chip.dataset.topic) openTopic(chip.dataset.topic);
    } else scrollTo(0, 0);
    return;
  }
  const { story, step } = page;
  const watching = step === 'watch';
  const parent = PARENT[story];
  document.title = `${STORIES[story].title} | Unfold`;
  $('tt').textContent = STORIES[story].title;
  $('back').href = !watching ? `#${story}` : parent ? `#${parent}` : '#home';
  $('back').textContent = !watching ? 'Back to the animation' : parent ? `Back to ${STORIES[parent].title.toLowerCase()}` : 'All topics';
  $('qback').href = `#${story}`;
  $('steps').hidden = watching || story !== 'caching';
  all('.step').forEach((el) => (el.hidden = el.id !== `s-${step}`));
  all('#steps a').forEach((a) => (a.hash === `#caching-${step}` ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current')));
  if (step === 'interview') showQuiz(story);
  if (watching) {
    open(story);
    if (!still) setPlay(true);
  } else setPlay(false);
  scrollTo(0, 0);
}

setupPlayer();
setupQuiz();
why();
drawMem();
$('i-say').textContent = 'Pick a user above.';
pick('stampede');
addEventListener('hashchange', route);
route();
