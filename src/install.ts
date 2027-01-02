import { $ } from './dom';

type InstallEvent = Event & { prompt: () => Promise<unknown> };
const icon = (d: string) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const SHARE = icon('M12 15V4M8.500 7.500L12 4l3.500 3.500M7 11H5.500v9h13v-9H17');
const MENU = icon('M12 5h.01M12 12h.01M12 19h.01').replace('<svg', '<svg style="stroke-width:4"');
const ADD = icon(
  'M5.500 4h13A1.500 1.500 0 0 1 20 5.500v13a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 18.500v-13A1.500 1.500 0 0 1 5.500 4zM12 8.500v7M8.500 12h7',
);
/** iPads say they are Macs, but a Mac has no touch screen. */
const apple = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

/** Makes the site work offline, and helps people to put it on their phone. Android can do that with one tap. iPhones need two steps by hand. */
export function setupInstall() {
  if (import.meta.env.PROD && window.isSecureContext && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Without it the site still works, only not offline.
    });
  }
  if (matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone) return;
  let ask: InstallEvent | undefined;
  $('get').hidden = false;
  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    ask = e as InstallEvent;
  });
  addEventListener('appinstalled', () => ($('get').hidden = true));
  $('get').onclick = async () => {
    if (ask) {
      await ask.prompt();
      ask = undefined;
      return;
    }
    const steps = apple()
      ? [`${SHARE}<span>Tap <b>Share</b> in your browser</span>`, `${ADD}<span>Tap <b>Add to Home Screen</b></span>`]
      : [`${MENU}<span>Open your browser’s <b>menu</b></span>`, `${ADD}<span>Tap <b>Install</b> or <b>Add to Home screen</b></span>`];
    $('get-how').innerHTML = steps.map((step) => `<li class="rw">${step}</li>`).join('');
    $('get-s').showModal();
  };
}
