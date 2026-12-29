import { CACHING_WORDS } from './content/caching-words';
import { $, all, clock, still } from './dom';
import { clamp, ease, mix, txt, type Scene } from './draw';
import { STORIES } from './stories';

/**
 * Plays a story. The picture is always drawn from the current time, so
 * pausing, slowing down and jumping around all work the same way.
 */
let id = '';
let scenes: Scene[] = [];
let starts: number[] = [];
let total = 0;
let at = 0;
let rate = 1;
let playing = false;
let shown = -1;
let lastTick = 0;

export const isPlaying = () => playing;

const sceneAt = (t: number) => {
  let i = scenes.length - 1;
  while (i > 0 && starts[i] > t + 1e-6) i--;
  return i;
};
const atEnd = () => at >= total - 0.05;

export function open(story: string) {
  if (story === id) return;
  id = story;
  const { scenes: list, covers, more } = STORIES[story];
  scenes = list;
  total = 0;
  starts = scenes.map((scene) => {
    const start = total;
    total += scene[1];
    return start;
  });
  at = 0;
  shown = -1;
  $('bar').max = total;
  const chapters = scenes.map((scene, i) => [scene[0], i] as const).filter(([name]) => name);
  $('chaps').innerHTML = chapters
    .map(([name, i], k) => `<li><button data-c="${i}"><b><span>${name}</span></b><u>${clock(starts[i])}</u><small>${covers[k]}</small></button></li>`)
    .join('');
  $('opt').innerHTML = more.map(([href, label]) => `<a class="btn" href="${href}">${label}</a>`).join('');
  $('words').hidden = story !== 'caching-deep';
  draw();
}

function draw() {
  const i = sceneAt(at);
  const [chapter, seconds, caption, picture] = scenes[i];
  const s = still ? seconds * 0.62 : at - starts[i];
  const last = i === scenes.length - 1;
  const enter = still ? 1 : ease(clamp(s / 0.45));
  const opacity = mix(chapter ? 0 : 0.55, 1, enter);
  const scale = mix(chapter ? 0.8 : 0.96, 1, enter);
  $('film').innerHTML =
    `<g opacity="${opacity}" transform="translate(180 180) scale(${scale}) translate(-180 -180)">${picture(s)}</g>` +
    (chapter && !last && !still && s < 1.9 ? ribbon(chapter, s) : '');
  if (i !== shown) {
    shown = i;
    $('cap').innerHTML = caption;
    revealWords($('cap'));
    all('#chaps button').forEach((b, k, list) => {
      const next = list[k + 1];
      const current = +b.dataset.c <= i && (!next || +next.dataset.c > i);
      if (current) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
    });
  }
  $('bar').value = at;
  $('clock').textContent = `${clock(at)} / ${clock(total)}`;
}

/** The chapter name slides across the bottom of the picture. */
function ribbon(text: string, s: number) {
  const x = s < 0.4 ? mix(-360, 0, ease(s / 0.4)) : s > 1.5 ? mix(0, 360, ease((s - 1.5) / 0.4)) : 0;
  return `<g transform="translate(${x} 0)"><path d="M-10 318h380v36h-380z" fill="var(--hot)"/>${txt(180, 342, text, 18, 'font-weight:600;fill:var(--on)')}</g>`;
}

/** Captions appear word by word, more slowly at slow speeds. */
function revealWords(el: HTMLElement) {
  if (still) return;
  let n = 0;
  const delay = () => `${Math.round((n++ * 70) / rate)}ms`;
  for (const node of [...el.childNodes]) {
    if (node instanceof Text) {
      node.replaceWith(
        ...node.data.split(/(\s+)/).map((word) => {
          if (!word.trim()) return word;
          const span = document.createElement('span');
          span.className = 'w';
          span.style.animationDelay = delay();
          span.textContent = word;
          return span;
        }),
      );
    } else if (node instanceof HTMLElement) {
      node.classList.add('w');
      node.style.animationDelay = delay();
      // Keep a full stop or comma on the same line as the word before it.
      const next = node.nextSibling;
      const mark = next instanceof Text && next.data.match(/^[.,?]+/)?.[0];
      if (mark) {
        const pair = document.createElement('span');
        pair.style.whiteSpace = 'nowrap';
        node.replaceWith(pair);
        pair.append(node, mark);
        (next as Text).data = (next as Text).data.slice(mark.length);
      }
    }
  }
}

export function setPlay(on: boolean) {
  if (on && atEnd()) at = 0;
  if (on && !playing) {
    lastTick = performance.now();
    requestAnimationFrame(tick);
  }
  playing = on;
  $('playb').textContent = on ? 'Pause' : atEnd() ? 'Replay' : 'Play';
}

function tick(now: number) {
  if (!playing) return;
  at += Math.min(0.1, Math.max(0, (now - lastTick) / 1000)) * rate;
  lastTick = now;
  if (at >= total) {
    at = total - 0.01;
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
  if (!playing) $('playb').textContent = 'Play';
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
  $('bar').oninput = () => seek(+$('bar').value);
  $('playb').onclick = $('film').onclick = () => setPlay(!playing);
  $('nextb').onclick = () => seek(starts[Math.min(scenes.length - 1, sceneAt(at) + 1)]);
  $('prevb').onclick = () => {
    const i = sceneAt(at);
    seek(starts[at - starts[i] > 1.5 ? i : Math.max(0, i - 1)]);
  };
  $('speed').onchange = () => setRate(+$('speed').value);
  $('chaps').onclick = (e: MouseEvent) => {
    const b = (e.target as HTMLElement).closest('button');
    if (!b) return;
    seek(starts[+b.dataset.c!]);
    setPlay(true);
    $('film').scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' });
  };
  $('words').innerHTML =
    '<h2>More caching words</h2><p>Dip in when you want to go deeper.</p>' +
    CACHING_WORDS.map(([group, words]) => `<h3>${group}</h3><dl>${words.map(([w, m]) => `<dt>${w}</dt><dd>${m}</dd>`).join('')}</dl>`).join('');
  let saved = 1;
  try {
    saved = Number(localStorage.getItem('unfold-speed'));
  } catch {
    // No saved speed.
  }
  if ([0.5, 0.75, 1.5, 2].includes(saved)) setRate(saved);
}
