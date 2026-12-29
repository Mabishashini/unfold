import { QUESTIONS } from './content/questions';
import { $ } from './dom';

/** Interview questions with points to tick off. Ticks stay on this device. */
const KEY = 'unfold-ticks';
let ticks: Record<string, boolean> = {};
let topic = '';

const key = (i: number | string, j: number | string) => `${topic}:${i}-${j}`;

function count(i: number) {
  const points = QUESTIONS[topic][i][1];
  const n = points.filter((_, j) => ticks[key(i, j)]).length;
  $(`n${i}`).textContent = n === points.length ? 'You covered all of it.' : `You covered ${n} of ${points.length}.`;
}

export function showQuiz(id: string) {
  topic = id;
  $('qs').innerHTML = QUESTIONS[id]
    .map(([question, points], i) => {
      const items = points
        .map(
          (point, j) =>
            `<li><label for="c${i}-${j}"><input type="checkbox" id="c${i}-${j}" data-i="${i}" data-j="${j}" ${ticks[key(i, j)] ? 'checked' : ''}><span>${point}</span></label></li>`,
        )
        .join('');
      return `<div class="q"><h3>${question}</h3><button class="btn" data-q="${i}" aria-expanded="false">Show the points</button><div id="q${i}" hidden><ul>${items}</ul><p class="note" id="n${i}" aria-live="polite"></p></div></div>`;
    })
    .join('');
  QUESTIONS[id].forEach((_, i) => count(i));
}

export function setupQuiz() {
  try {
    ticks = JSON.parse(localStorage.getItem(KEY) ?? '{}');
  } catch {
    ticks = {};
  }
  $('qs').onclick = (e: MouseEvent) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-q]');
    if (!b) return;
    const box = $(`q${b.dataset.q}`);
    box.hidden = !box.hidden;
    b.setAttribute('aria-expanded', String(!box.hidden));
    b.textContent = box.hidden ? 'Show the points' : 'Hide the points';
  };
  $('qs').onchange = (e: Event) => {
    const input = e.target as HTMLInputElement;
    ticks[key(input.dataset.i!, input.dataset.j!)] = input.checked;
    try {
      localStorage.setItem(KEY, JSON.stringify(ticks));
    } catch {
      // Saving is only a convenience.
    }
    count(+input.dataset.i!);
  };
}
