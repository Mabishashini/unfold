/** Icons for what everybody knows: play, pause, replay, next. Anything less certain stays a word. */
const draw = (d: string, full = false) => `<svg class="icn${full ? ' full' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
export const PLAY = draw('M8 5.500v13l11-6.500z', true);
export const PAUSE = draw('M8 5.500v13M16 5.500v13');
export const REPLAY = draw('M5 12a7 7 0 1 0 2.400-5.300M5 4.500V9h4.500');
export const DONE = draw('M5 12.500l4.500 4.500L19 7.500');
export const NEXT = draw('M5 12h14M13 6l6 6-6 6');

/** Puts an icon on a button, and its name where screen readers look. */
export function face(button: HTMLElement, icon: string, name: string) {
  if (button.ariaLabel === name) return;
  button.ariaLabel = name;
  button.innerHTML = icon;
}
