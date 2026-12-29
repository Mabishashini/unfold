import { mix, type Point } from '../draw';

/** Shared by the scaling and load balancing stories: users at the top, a balancer, servers below. */
export const U: Point = [180, 64],
  SX = [66, 180, 294],
  SY = 214;
export const toLB = `<path d="M180 64V112" stroke="var(--line)" stroke-width="1.4"/>`;
export const fan = (xs: number[], y = SY) => xs.map((x) => `<path d="M180 146L${x} ${y}" stroke="var(--line)" stroke-width="1.4"/>`).join('');
export const spread = (s: number, from: number, n: number, gap: number, xs: number[]) => {
  let o = '';
  for (let i = 0; i < n; i++) {
    const a = from + i * gap,
      k = (s - a) / 0.5,
      q = (s - a - 0.5) / 0.6,
      x = xs[i % xs.length];
    if (k > 0 && k < 1) o += `<circle cx="180" cy="${mix(66, 112, k)}" r="6.5" fill="#ec7fae"/>`;
    if (q > 0 && q < 1) o += `<circle cx="${mix(180, x, q)}" cy="${mix(146, SY, q)}" r="6.5" fill="#ec7fae"/>`;
  }
  return o;
};
