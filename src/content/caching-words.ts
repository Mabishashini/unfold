export const CACHING_WORDS: [group: string, words: [word: string, meaning: string][]][] = [
  [
    'Where caches live',
    [
      ['Browser cache', 'On the user’s own device. The fastest, and the hardest to clear.'],
      ['CDN', 'Close to the user. Best for images, video and other files.'],
      ['Local cache', 'Inside one server’s memory. Very fast, but each server has its own copy.'],
      ['Distributed cache', 'A separate system shared by all servers, such as Redis or Memcached.'],
      ['Buffer pool', 'The database’s own cache of pages it read from disk.'],
    ],
  ],
  [
    'Keeping copies correct',
    [
      ['Stale data', 'A copy that no longer matches the database.'],
      ['Versioned key', 'Put a version in the key, such as user:1:v2, so old copies are simply never read.'],
      ['Stale-while-revalidate', 'Serve the old copy now and refresh it in the background.'],
      ['Negative caching', 'Remembering that something does not exist.'],
    ],
  ],
  [
    'Handling trouble',
    [
      ['Cold start', 'An empty cache after a restart, so everything misses.'],
      ['Cache warming', 'Filling the cache with popular items before traffic arrives.'],
      ['Bloom filter', 'A tiny structure that can say “definitely not here”. It blocks many useless lookups.'],
      ['Big key', 'One very large value that slows down the cache and the network.'],
      ['Consistent hashing', 'Decides which cache machine holds each key, and moves few keys when machines change.'],
    ],
  ],
  [
    'Judging a cache',
    [
      ['Working set', 'The data in active use. If it fits in memory, the hit rate is high.'],
      ['Locality', 'Things used recently, or stored close together, tend to be used again. It is why caches work.'],
      ['Cache pollution', 'Rarely used items pushing out useful ones.'],
      ['Belady’s rule', 'Remove whatever is needed furthest in the future. Impossible to run live, but it shows the best possible score.'],
    ],
  ],
  [
    'More eviction rules',
    [
      ['FIFO', 'Removes whatever arrived first, even if it is still popular.'],
      ['CLOCK', 'A cheap stand-in for LRU. Recently used entries carry a mark and get a second chance.'],
      ['ARC', 'Keeps a recent part and a frequent part, and moves the border between them as traffic changes.'],
    ],
  ],
];
