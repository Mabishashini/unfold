/**
 * Coming back from signing in, an installed app on Android can be drawn as wide as a laptop, with everything tiny.
 * The page then sets its width again, and if that is not enough, loads once more.
 */
const TRIED = 'unfold-fit';
const LIMIT = 1.3;
const phone = matchMedia('(pointer: coarse)');
const tooWide = () => phone.matches && innerWidth > Math.max(screen.width, innerWidth > innerHeight ? screen.height : 0) * LIMIT;

function fit() {
  if (!tooWide()) return;
  document.querySelector('meta[name="viewport"]')?.remove();
  const meta = document.createElement('meta');
  meta.name = 'viewport';
  meta.content = 'width=device-width, initial-scale=1, viewport-fit=cover';
  document.head.append(meta);
  setTimeout(() => {
    try {
      if (!tooWide() || Date.now() - Number(sessionStorage.getItem(TRIED) ?? 0) < 60_000) return;
      sessionStorage.setItem(TRIED, String(Date.now()));
      location.reload();
    } catch {
      // Without storage it could reload for ever, so leave it.
    }
  }, 600);
}
export function setupFit() {
  fit();
  addEventListener('pageshow', fit);
  addEventListener('resize', fit);
  document.addEventListener('visibilitychange', fit);
}
