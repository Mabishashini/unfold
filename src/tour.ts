import { NEXT } from './icons';
import { canSignIn, signInButtons } from './account';
import { $, all, still } from './dom';
import type { Scene } from './draw';
import { anyFace, BACKS, face, FACES } from './faces';
import { paint } from './film';
import { fetchStory } from './library';
import { load, picture, save } from './progress';
import { constellation, gem, SHAPES } from './sky';

/** The first visit: three moving pictures, a picture of their own to choose, and signing in. Every step can be skipped. */
const SEEN = 'unfold-toured';
const FILM = { story: 'recursion', scene: 0 };
/** How long each picture takes to play once, in seconds. */
const FOLD = 0.9;
const LIGHT = 0.55;

const STEPS = ['See how tech works', 'Each lesson folds a star', 'Every day draws your sky', 'Pick your look', 'Save your progress'];
let step = 0;
let frame = 0;
let film: Scene | undefined;

/** Repeats a picture. `at` draws it for a second, and `seconds` is how long one round takes. */
function loop(at: (t: number) => void, seconds: number) {
  cancelAnimationFrame(frame);
  if (still) return at(seconds - 0.05);
  const begin = performance.now();
  const tick = (now: number) => {
    at(((now - begin) / 1000) % seconds);
    frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
}
/** Draws only when the picture changes, so the small animations inside it can finish. */
function change(draw: (n: number) => string, every: number, count: number) {
  let last = -1;
  loop(
    (t) => {
      const n = Math.min(count, 1 + Math.floor(t / every));
      if (n !== last) $('to-pic').innerHTML = draw((last = n));
    },
    every * count + 1.8,
  );
}

function playFilm() {
  $('to-pic').innerHTML = '<svg viewBox="0 0 360 360" class="film" aria-hidden="true"></svg>';
  const svg = $('to-pic').firstElementChild!;
  if (film) loop((t) => paint(svg, film![3](Math.min(t, film![1] - 0.05))), film[1] + 1.5);
}
function drawFaces() {
  const mine = picture();
  const back = mine.split('-')[1];
  $('to-pic').innerHTML =
    `<div class="faces">${FACES.map((x) => `<button data-look="${x}-${back}" aria-label="${x}" aria-pressed="${mine.startsWith(`${x}-`)}">${face(`${x}-${back}`)}</button>`).join('')}</div>`;
}

function show(n: number) {
  cancelAnimationFrame(frame);
  step = n;
  const last = n === STEPS.length - 1;
  $('to-h').textContent = STEPS[n];
  $('to-dots').innerHTML = STEPS.map((_, i) => `<i${i === n ? ' class="on"' : ''}></i>`).join('');
  $('to-go').hidden = $('to-skip').hidden = last;
  $('to-in').hidden = !last;
  if (n === 0) playFilm();
  if (n === 1) change((k) => `<svg viewBox="-50 -50 100 100" class="stars pop" aria-hidden="true">${gem(0, 0, 30, 'var(--s1)', k)}</svg>`, FOLD, 5);
  if (n === 2) change((k) => constellation(SHAPES[2], k, { size: 280, grow: true }), LIGHT, SHAPES[2].stars.length);
  if (n === 3) drawFaces();
  if (last) $('to-pic').innerHTML = `<div class="me">${face(picture())}</div>`;
  $('to-h').focus();
}

function seen() {
  try {
    return !!localStorage.getItem(SEEN);
  } catch {
    return true;
  }
}
function remember() {
  try {
    localStorage.setItem(SEEN, '1');
  } catch {
    // Private windows may refuse.
  }
}

/** Opens the tour once on each device, for people who are not signed in. A link to a story goes straight to the story. */
export function setupTour(onEnd: () => void) {
  const back = /[?&](code|error)=/.test(location.search);
  if (seen() || back || !canSignIn() || $('learn').hidden) return;
  $('to-in').prepend(signInButtons());
  const privacy = $('a-save').cloneNode(true) as HTMLElement;
  privacy.removeAttribute('id');
  $('to-in').append(privacy);
  $('to-go').ariaLabel = 'Next';
  $('to-go').innerHTML = NEXT;
  $('to-go').onclick = () => show(step + 1);
  $('to-skip').onclick = () => $('tour').close();
  // Back goes one step back first.
  $('tour').addEventListener('back', (e: Event) => {
    if (!step) return;
    e.preventDefault();
    show(step - 1);
  });
  $('to-x').onclick = () => $('tour').close();
  $('to-pic').onclick = (e: MouseEvent) => {
    const look = (e.target as HTMLElement).closest<HTMLElement>('[data-look]')?.dataset.look;
    if (!look) return;
    // A new animal comes with a new colour, so trying them is fun.
    const color = anyFace().split('-')[1];
    save({ ...load(), face: `${look.split('-')[0]}-${+color % BACKS.length}`, faceAt: Date.now() });
    drawFaces();
    all('#to-pic [aria-pressed="true"]')[0]?.focus();
  };
  $('tour').onclose = () => {
    cancelAnimationFrame(frame);
    remember();
    onEnd();
  };
  // Leaving for Google counts as having seen it.
  $('to-in').addEventListener('click', (e: MouseEvent) => (e.target as HTMLElement).closest('[data-provider]') && remember());
  fetchStory(FILM.story)
    .then(({ story }) => {
      film = story.scenes[FILM.scene];
      if ($('tour').open && step === 0) playFilm();
    })
    .catch(() => {});
  $('tour').showModal();
  show(0);
}
