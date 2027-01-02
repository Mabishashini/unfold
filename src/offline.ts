import { $ } from './dom';

/** Saves every story on the device, for people who want them without internet. The service worker keeps what is fetched here. */
const KEY = 'unfold-offline';
async function saveAll(tell: (done: number, all: number) => void) {
  const files: string[] = await fetch('./files.json', { cache: 'no-cache' }).then((r) => r.json());
  const queue = files.filter((file) => file.endsWith('.js'));
  const all = queue.length;
  const work = async () => {
    for (let file = queue.pop(); file; file = queue.pop()) {
      const answer = await fetch(`./${file}`);
      if (!answer.ok) throw new Error(file);
      tell(all - queue.length, all);
    }
  };
  await Promise.all([work(), work(), work(), work()]);
}

export function setupOffline() {
  if (!('serviceWorker' in navigator) || !import.meta.env.PROD) return;
  const button = $('save-all');
  const label = button.querySelector('span');
  button.hidden = false;
  const run = async (loud: boolean) => {
    button.disabled = true;
    try {
      await navigator.serviceWorker.ready;
      await saveAll((done, all) => loud && (label.textContent = `Saving ${Math.round((done / all) * 100)}%`));
      label.textContent = 'Saved for offline';
      localStorage.setItem(KEY, 'on');
    } catch {
      button.disabled = false;
      if (loud) label.textContent = 'That did not work. Try again';
    }
  };
  button.onclick = () => run(true);
  // Once chosen, new and changed stories are saved after each update as well.
  try {
    if (localStorage.getItem(KEY)) setTimeout(() => run(false), 6000);
  } catch {
    // Only a convenience.
  }
}
