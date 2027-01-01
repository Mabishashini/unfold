import { still } from '../dom';
import type { Scene, Story } from '../draw';
import { PAGES } from '../topics';
import { story as llm } from './llm';
import { story as tcpUdp } from './tcp-udp';
import { story as kubernetes } from './kubernetes';
import { story as jwt } from './jwt';
import { story as cabBooking } from './cab-booking';
import { story as chat } from './chat';
import { story as urlShortener } from './url-shortener';
import { story as observability } from './observability';
import { story as sagas } from './sagas';
import { story as leaderElection } from './leader-election';
import { story as circuitBreaker } from './circuit-breaker';
import { story as retries } from './retries';
import { story as consistency } from './consistency';
import { story as messageQueues } from './message-queues';
import { story as objectStorage } from './object-storage';
import { story as transactions } from './transactions';
import { story as consistentHashing } from './consistent-hashing';
import { story as sharding } from './sharding';
import { story as sqlNosql } from './sql-nosql';
import { story as apiGateway } from './api-gateway';
import { story as rateLimiting } from './rate-limiting';
import { story as cdn } from './cdn';
import { story as estimates } from './estimates';
import { story as lifeOfARequest } from './life-of-a-request';
import { story as api } from './api';
import { story as caching } from './caching';
import { story as cachingDeep } from './caching-deep';
import { story as indexes } from './indexes';
import { story as loadBalancing } from './load-balancing';
import { story as replication } from './replication';
import { story as scaling } from './scaling';

/**
 * Every story, by its topic id from content/topics.ts, which is also the page's address.
 * New ones live in src/topics, one file each, and are picked up by themselves. These are the first ones, from before that.
 */
export const STORIES: Record<string, Story> = {
  scaling,
  lb: loadBalancing,
  api,
  caching,
  index: indexes,
  repl: replication,
  request: lifeOfARequest,
  estimate: estimates,
  cdn: cdn,
  rate: rateLimiting,
  gateway: apiGateway,
  sql: sqlNosql,
  shard: sharding,
  hash: consistentHashing,
  tx: transactions,
  blob: objectStorage,
  queue: messageQueues,
  cap: consistency,
  idem: retries,
  breaker: circuitBreaker,
  leader: leaderElection,
  saga: sagas,
  observe: observability,
  url: urlShortener,
  chat: chat,
  cab: cabBooking,
  jwt: jwt,
  k8s: kubernetes,
  tcpudp: tcpUdp,
  llm: llm,
  'caching-deep': cachingDeep,
  ...PAGES,
};

/** Stories that share the questions of another one. */
export const PARENT: Record<string, string> = { 'caching-deep': 'caching' };

/**
 * Each scene has two halves, so nobody has to read and watch at the same time.
 * First its caption stands alone for this many seconds, then the picture plays.
 * People who asked for less motion see both together, standing still.
 */
export const readTime = (caption: string) => (still ? 0 : 1 + caption.replace(/<[^>]+>/g, '').split(/\s+/).length * 0.27);
export const length = (story: Story) => story.scenes.reduce((sum, [, seconds, caption]: Scene) => sum + readTime(caption) + seconds, 0);
