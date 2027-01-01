import { $ } from './dom';

type InstallEvent = Event & { prompt: () => Promise<unknown> };
/** Makes the site work offline, and offers to install it where the browser allows that. */
export function setupInstall() {
  if (import.meta.env.PROD && window.isSecureContext && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Without it the site still works, only not offline.
    });
  }
  if (matchMedia('(display-mode: standalone)').matches) return;
  let ask: InstallEvent | undefined;
  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    ask = e as InstallEvent;
    $('install').hidden = false;
  });
  addEventListener('appinstalled', () => ($('install').hidden = true));
  $('install-b').onclick = async () => {
    await ask?.prompt();
    ask = undefined;
    $('install').hidden = true;
  };
  // iPhones have no install button for websites, so say where it is.
  if (/iPhone|iPad/.test(navigator.userAgent)) {
    $('install').hidden = false;
    $('install-b').hidden = true;
    $('install-how').textContent = 'To install it on your iPhone, tap Share in Safari, then Add to Home Screen.';
  }
}
