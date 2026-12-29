import { describe, expect, it } from 'vitest';
import { victim } from '../src/play/eviction';
import { crash, stale, stampede } from '../src/play/failures';
import { replay } from '../src/play/replay';
import { dbTime } from '../src/play/queue';

describe('database load', () => {
  it('is about one query long when quiet, and grows near the limit', () => {
    expect(dbTime(10)).toBeCloseTo(10, 1);
    expect(dbTime(990)).toBeGreaterThan(dbTime(500) * 5);
  });
});

describe('eviction', () => {
  const cache = new Map([
    ['a', { added: 1, used: 9, uses: 2 }],
    ['b', { added: 2, used: 3, uses: 7 }],
    ['c', { added: 4, used: 5, uses: 1 }],
  ]);
  it.each([
    ['fifo', 'a'],
    ['lru', 'b'],
    ['lfu', 'c'],
  ])('%s removes %s', (rule, key) => expect(victim(rule, cache)).toBe(key));

  it('lets LFU survive a batch job better than LRU', () => {
    expect(replay('lfu', 50, true)).toBeGreaterThan(replay('lru', 50, true));
  });
});

describe('failures', () => {
  it('a lock turns a stampede into one query, and jitter does not help one key', () => {
    expect(stampede('none').row[0]).toBe(100);
    expect(stampede('lock').row[0]).toBe(1);
    expect(stampede('jitter').row[0]).toBe(100);
  });
  it('deleting the key on write stops stale reads', () => {
    expect(stale('none').row[0]).toBe(70);
    expect(stale('del').row[0]).toBe(0);
  });
  it('without a fix the system stays down after the cache returns', () => {
    expect(crash('none').bars.at(-1)).toBeLessThan(1);
    expect(crash('shed').bars.at(-1)).toBeGreaterThan(1900);
  });
});
