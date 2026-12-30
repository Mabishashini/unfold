/** Words people can tap: title, short meaning, and the topic to open next. */
export const TERMS: Record<string, [title: string, meaning: string, topic?: string]> = {
  scan: ['Full table scan', 'Reading every row to find the ones that match. Fine for small tables, or when you need most of the rows anyway.'],
  index: ['Index', 'Like the index at the back of a book. The database keeps it up to date for you, and it takes extra disk space.'],
  btree: [
    'B-tree',
    'A sorted tree with many keys in each node, so it stays only a few levels deep. Most databases use a variant called a B+ tree, where the entries sit in the bottom level.',
  ],
  composite: [
    'Composite index',
    'An index on several columns, sorted by the first, then the second, and so on. Put the columns you compare with = first, then the one you use for a range.',
  ],
  covering: [
    'Covering index',
    'An index that contains every column a query needs, so the table is not read. Good for hot queries, but it makes the index bigger.',
  ],
  explain: [
    'EXPLAIN',
    'Shows how the database plans to run a query. EXPLAIN ANALYZE also runs it and shows real times, so be careful with queries that change data.',
  ],
  repl: [
    'Replication',
    'Keeping the same data on several machines. It helps you survive failures and serve more reads. It is not a backup, because a bad delete is copied too.',
  ],
  leader: ['Leader', 'The copy that accepts writes. Also called the primary. Followers are also called replicas or secondaries.'],
  sync: [
    'Synchronous replication',
    'A write counts only after a follower has it too. Often just one follower is synchronous, so one slow machine does not hold up every write.',
  ],
  async: ['Asynchronous replication', 'The leader does not wait for followers. This is a common default, because writes stay fast even if a follower is slow.'],
  lag: ['Replication lag', 'How far a follower is behind the leader. Usually well under a second, but it can grow to minutes under heavy load.'],
  ryw: ['Read your own writes', 'A promise that you always see your own changes, even if others see them a moment later.'],
  failover: [
    'Failover',
    'Moving the work to a healthy copy when the leader fails. It needs three things: noticing the failure, choosing a new leader, and sending writes to it.',
  ],
  split: [
    'Split brain',
    'Two machines both believe they are the leader and accept different writes. Requiring a majority prevents it, because only one side can have more than half.',
    'leader',
  ],
  multi: [
    'Multi-leader replication',
    'Several leaders accept writes and share them. Used across regions and in apps that work offline. Conflicts need a rule, such as last write wins or merging.',
  ],
  quorum: [
    'Quorum',
    'The number of copies that must answer. If writes plus reads is more than the number of copies, the groups overlap. For example, 2 + 2 is more than 3.',
    'cap',
  ],
  rr: ['Round robin', 'Each server gets the next request in turn. Works well when servers are the same size and requests take about the same time.'],
  wrr: ['Weighted round robin', 'Turns with weights. A server with weight 3 gets three requests for every one sent to a server with weight 1.'],
  least: [
    'Least connections',
    'Picks the server with the fewest open requests. Good when some requests take much longer than others, such as uploads or chat.',
  ],
  hash: [
    'IP hash',
    'Turns the user’s address into a server number, so the same address keeps going to the same server. Adding or removing a server moves many users, which consistent hashing reduces.',
    'hash',
  ],
  p2c: ['Power of two choices', 'Compares two servers picked at random. It gets close to the best choice without checking every server.'],
  l4: [
    'Layer 4 load balancing',
    'Works with IP addresses and TCP or UDP ports. It passes data along without reading it, so it is fast and works for any protocol.',
  ],
  l7: ['Layer 7 load balancing', 'Understands HTTP. It can route by path, header or cookie and usually handles TLS, but does more work for each request.'],
  drain: [
    'Connection draining',
    'The server gets no new requests and has time to finish the ones it is working on. This is how you update without dropping anyone.',
  ],
  vip: ['Virtual IP', 'An address that is not tied to one machine. When the active balancer fails, the standby takes over the address.'],
  vert: ['Vertical scaling', 'Moving to a bigger machine, with more CPU, memory or disk. Also called scaling up.'],
  horiz: ['Horizontal scaling', 'Adding more machines that share the work. Also called scaling out.'],
  lb: [
    'Load balancer',
    'Sits in front of the servers and picks one for each request. Common rules are round robin (take turns) and least connections (pick the least busy).',
    'lb',
  ],
  health: ['Health check', 'A small request sent every few seconds to ask a server if it is working. Servers that fail several times stop getting traffic.'],
  spof: ['Single point of failure', 'One part that takes the whole system down when it breaks.'],
  stateless: ['Stateless', 'The server keeps nothing about the user between requests, so any server can answer any request.'],
  auto: [
    'Autoscaling',
    'Adding or removing servers by rule, for example when average CPU stays above 70%. New servers need time to start, so leave some spare room.',
  ],
  api: ['API', 'Application programming interface. The agreed list of things you can ask a service, and what it sends back.'],
  status: ['Status code', 'A number that says how it went. 2xx worked, 4xx means the request was wrong, 5xx means the server had a problem.'],
  rest: ['REST', 'A style where every thing has a URL and HTTP methods say what to do with it. Easy to test, cache and share.'],
  over: ['Over-fetching', 'Getting more fields than you need. Under-fetching is the opposite: needing several calls to fill one screen.'],
  gql: ['GraphQL', 'The client lists the exact fields it wants. The costs are harder caching, and queries that can get too heavy.'],
  grpc: ['gRPC', 'A way to call a function on another service. It uses HTTP/2 and Protocol Buffers. Browsers need a proxy layer called gRPC-Web.'],
  proto: ['Protocol Buffers', 'A compact binary format. Both sides share a .proto file, so field names do not need to be sent.'],
  ws: ['WebSocket', 'One connection that stays open so both sides can send at any time. If only the server needs to send, server-sent events are simpler.'],
  cursor: [
    'Cursor pagination',
    'Each page comes with a marker for where the next page starts. It stays fast on deep pages and does not skip items when new ones arrive.',
  ],
  idem: [
    'Idempotency key',
    'A unique ID sent with a request. If the same ID comes again, the server returns the first result and does not repeat the work.',
    'idem',
  ],
  cache: ['Cache', 'A small, fast store that keeps copies of answers. Redis and Memcached are common ones. The original data still lives in the database.'],
  lru: [
    'LRU (least recently used)',
    'When the cache is full, remove the entry that has gone unused for longest. Redis uses a close approximation of this to save memory.',
  ],
  db: [
    'Database',
    'Stores the data permanently, usually on disk. It is the source of truth, and it is often the first part to run out of room when traffic grows.',
    'sql',
  ],
  qps: ['Queries per second (QPS)', 'How many queries arrive or are answered each second. TPS is the same idea for transactions.'],
  hitrate: [
    'Hit rate',
    'The share of reads the cache can answer. Going from 90% to 95% halves the reads that reach the database, because misses drop from 10% to 5%.',
  ],
  hit: ['Cache hit', 'The key was in the cache, so the app gets the answer from memory and skips the database.'],
  miss: ['Cache miss', 'The key was not in the cache. The app pays for the cache check and the database query.'],
  evict: [
    'Eviction',
    'Removing an entry to make room for a new one when the cache is full. This is different from expiry, which happens when the TTL runs out.',
  ],
  ttl: ['Time to live (TTL)', 'How long an entry may stay before it expires. A short TTL gives fresher data and more misses.'],
  aside: ['Cache-aside', 'The app manages the cache itself: check it, read the database on a miss, then store the result. Also called lazy loading.'],
  stampede: ['Cache stampede', 'Many requests miss the same key at once and all run the same slow query. Also called thundering herd or dogpile.'],
  flight: ['Single-flight lock', 'Only the first request that misses may run the query. The others wait and share its answer.'],
  jitter: ['TTL jitter', 'A small random amount added to each TTL, so entries created together do not all expire together.'],
  inval: ['Invalidation', 'Deleting or updating a cached entry because the original data changed.'],
  through: ['Write-through', 'Every write goes to the database and the cache together. Reads stay fresh, and each write does more work.'],
  replica: ['Replica', 'A second copy kept up to date with the main one, ready to take over.', 'repl'],
  shed: ['Load shedding', 'Refusing extra requests quickly so the rest still get answered in time.', 'rate'],
  queue: ['Backlog', 'Requests waiting for a free database connection. If it grows faster than it drains, every answer arrives later than the last.', 'queue'],
};
/** A tappable word inside a caption. */
export const term = (key: string, word: string) => `<button class="t" data-t="${key}">${word}</button>`;
