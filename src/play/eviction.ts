export type CacheEntry = { added: number; used: number; uses: number };

/** Which key leaves next under each rule. The entry with the lowest score goes. */
export function victim(p: string, m: Map<string, CacheEntry>): string | null {
  let best: { k: string; s: number[] } | null = null;
  for (const [k, e] of m) {
    const s = p === 'lru' ? [e.used] : p === 'lfu' ? [e.uses, e.used] : [e.added];
    if (!best || s[0] < best.s[0] || (s[0] === best.s[0] && s[1] < best.s[1])) best = { k, s };
  }
  return best && (best as { k: string }).k;
}
