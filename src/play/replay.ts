import { victim, type CacheEntry } from './eviction';

/** 10,000 requests over 500 items, where a few items are far more popular than the rest. */
const traffic: number[] = (() => {
  let s = 7;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647,
    cdf: number[] = [];
  let sum = 0;
  for (let i = 1; i <= 500; i++) {
    sum += 1 / i;
    cdf.push(sum);
  }
  return Array.from({ length: 10000 }, () => {
    const r = rnd() * sum;
    let a = 0,
      b = 499;
    while (a < b) {
      const m = (a + b) >> 1;
      cdf[m] < r ? (a = m + 1) : (b = m);
    }
    return a;
  });
})();
/** Hit rate for normal users when the cache holds `cap` entries. */
export function replay(p: string, cap: number, scan: boolean) {
  const m = new Map<string, CacheEntry>();
  let h = 0,
    t = 0;
  const get = (n: number) => {
    const k = String(n);
    t++;
    const e = m.get(k);
    if (e) {
      e.used = t;
      e.uses++;
      return 1;
    }
    if (m.size >= cap) m.delete(victim(p, m)!);
    m.set(k, { added: t, used: t, uses: 1 });
    return 0;
  };
  traffic.forEach((k, i) => {
    h += get(k);
    if (scan && i % 10 === 0) get(1000 + i / 10);
  });
  return h / traffic.length;
}
