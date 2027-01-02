/** The streak: a folded paper flame on a 100×100 square. It is pale until today's lesson is done. */
const FOLDS: [color: string, pale: string, points: string][] = [
  ['#d6447f', 'var(--f2)', '42 46L62 62L56 96L44 96L36 64'],
  ['#f48fb6', 'var(--f1)', '50 4L30 32L42 46'],
  ['#e0578f', 'var(--f2)', '50 4L42 46L60 40'],
  ['#f7a8c8', 'var(--f1)', '30 32L14 60L42 46'],
  ['#ee7ba8', 'var(--f1)', '60 40L72 28L78 48'],
  ['#d6447f', 'var(--f3)', '42 46L60 40L78 48L62 62'],
  ['#f9bcd5', 'var(--f1)', '14 60L22 82L36 64L42 46'],
  ['#e0578f', 'var(--f2)', '78 48L86 66L62 62'],
  ['#f48fb6', 'var(--f2)', '22 82L44 96L36 64'],
  ['#c73672', 'var(--f3)', '86 66L76 86L62 62'],
  ['#d6447f', 'var(--f2)', '76 86L56 96L62 62'],
  ['#ffe6a6', 'var(--f1)', '50 52L36 74L50 72'],
  ['#f5b92e', 'var(--f2)', '50 52L50 72L64 74'],
  ['#f9cf66', 'var(--f1)', '36 74L46 94L50 72'],
  ['#e8a21c', 'var(--f3)', '64 74L54 94L50 72'],
  ['#f5b92e', 'var(--f2)', '46 94L54 94L50 72'],
];
export const flame = (on: boolean) =>
  `<svg class="flame" viewBox="0 0 100 100" aria-hidden="true">${FOLDS.map(([color, pale, d]) => {
    const fill = on ? color : pale;
    return `<path d="M${d}Z" fill="${fill}" stroke="${fill}" stroke-linejoin="round"/>`;
  }).join('')}</svg>`;
