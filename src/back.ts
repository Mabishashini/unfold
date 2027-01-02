import { all } from './dom';

/**
 * The Back button closes what is on top, such as a menu or the quiz, and stays on the page below it.
 * For that, an open dialog gets an entry of its own in the history. It is taken away again when the dialog closes.
 */
export type Place = { n: number; home?: number; top?: boolean };
let last: Place | undefined;
export const here = () => last;
export const settle = (place: Place, url?: string) => {
  last = place;
  history.replaceState(place, '', url);
};
/** The place of the page on screen. New entries are counted from the one before. */
export function place(): Place {
  const known = history.state as Place | null;
  const now = typeof known?.n === 'number' ? known : { n: (last?.n ?? -1) + 1, home: last?.home };
  settle(now);
  return now;
}
const open = () => all('dialog[open]');
const onTop = () => !!(history.state as Place | null)?.top;

export function setupBack() {
  const change = () => {
    if (open().length) {
      if (onTop()) return;
      const n = (last?.n ?? 0) + 1;
      last = { n, home: last?.home, top: true };
      history.pushState(last, '');
    } else if (onTop()) {
      // A link inside the dialog may be opening another page right now. Then there is nothing to take away.
      setTimeout(() => onTop() && !open().length && history.back(), 60);
    }
  };
  const watch = new MutationObserver(change);
  for (const dialog of all('dialog')) watch.observe(dialog, { attributeFilter: ['open'] });
  addEventListener('popstate', () => {
    if (onTop()) {
      // An old entry of a dialog that is gone.
      if (!open().length) history.back();
      return;
    }
    if (history.state) last = history.state;
    for (const dialog of open()) {
      // A dialog with steps of its own can go one step back instead.
      if (dialog.dispatchEvent(new Event('back', { cancelable: true }))) dialog.close();
    }
    change();
  });
  if (onTop()) settle({ ...(history.state as Place), top: undefined });
}
