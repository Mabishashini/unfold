import type { Story } from '../draw';
import { PAGES, PAGE_FILES } from '../topics';

/**
 * Every story at once, with its words, questions and quizzes. Only the build and the tests read this file.
 * The app itself uses library.ts, which fetches one story at a time.
 */
export { CHECKS } from '../checks';
export { QUESTIONS } from '../content/questions';
export { TERMS } from '../content/terms';

/** The first stories, from before src/topics: the topic id, which is also the page's address, and the file. New ones are found by themselves. */
const FIRST = {
  scaling: 'scaling',
  lb: 'load-balancing',
  api: 'api',
  caching: 'caching',
  index: 'indexes',
  repl: 'replication',
  request: 'life-of-a-request',
  estimate: 'estimates',
  cdn: 'cdn',
  rate: 'rate-limiting',
  gateway: 'api-gateway',
  sql: 'sql-nosql',
  shard: 'sharding',
  hash: 'consistent-hashing',
  tx: 'transactions',
  blob: 'object-storage',
  queue: 'message-queues',
  cap: 'consistency',
  idem: 'retries',
  breaker: 'circuit-breaker',
  leader: 'leader-election',
  saga: 'sagas',
  observe: 'observability',
  url: 'url-shortener',
  chat: 'chat',
  cab: 'cab-booking',
  jwt: 'jwt',
  k8s: 'kubernetes',
  tcpudp: 'tcp-udp',
  llm: 'llm',
  'caching-deep': 'caching-deep',
};
const files = import.meta.glob<{ story: Story }>(['./*.ts', '!./index.ts', '!./*kit.ts', '!./shapes.ts'], { eager: true });
export const STORIES: Record<string, Story> = {
  ...Object.fromEntries(Object.entries(FIRST).map(([id, file]) => [id, files[`./${file}.ts`].story])),
  ...PAGES,
};
/** Where each story lives. */
export const FILES: Record<string, string> = {
  ...Object.fromEntries(Object.entries(FIRST).map(([id, file]) => [id, `/src/stories/${file}.ts`])),
  ...PAGE_FILES,
};
export { GUESSES } from '../content/guesses';
