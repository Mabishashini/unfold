/** Small helpers shared by every page. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const $ = (id: string): any => document.getElementById(id);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const all = (selector: string): any[] => [...document.querySelectorAll(selector)];
/** True when the visitor asked their device for less motion. */
export const still = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion:reduce)').matches;
export const fmt = (n: number) => Math.round(n).toLocaleString('en-US');
export const ms = (n: number) => (n >= 1000 ? (n / 1000).toFixed(1) + ' s' : n >= 10 ? Math.round(n) + ' ms' : n.toFixed(1) + ' ms');
/** Seconds as 1:05. */
export const clock = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
