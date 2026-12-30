/** One topic: its id (also the name of its story, once it has one), title and one-line summary. */
export type Topic = [id: string, title: string, summary: string];
export type Section = [name: string, color: string, topics: Topic[]];

export const TOPICS: Section[] = [
  [
    'Basics',
    'peach',
    [
      ['scaling', 'Scaling up and out', 'Vertical and horizontal scaling, and when to use each.'],
      ['api', 'APIs', 'REST, GraphQL, gRPC and WebSocket, and how to choose.'],
      ['request', 'Life of a request', 'DNS, TCP, TLS and HTTP, from tap to answer.'],
      ['estimate', 'Latency and estimates', 'Work out traffic, storage and response time.'],
    ],
  ],
  [
    'Speed',
    'lav',
    [
      ['caching', 'Caching', 'Keep popular answers in memory so the database does less work.'],
      ['index', 'Database indexes', 'Find a row without reading the whole table.'],
      ['cdn', 'CDN', 'Serve files from a place near the user.'],
    ],
  ],
  [
    'Traffic',
    'sky',
    [
      ['lb', 'Load balancing', 'Spread requests over many servers.'],
      ['rate', 'Rate limiting', 'Stop one user from using everything.'],
      ['gateway', 'API gateway', 'One front door for many services.'],
    ],
  ],
  [
    'Data',
    'butter',
    [
      ['sql', 'SQL and NoSQL', 'Pick a database by how you will read and write.'],
      ['repl', 'Replication', 'Keep copies of the data on several machines.'],
      ['shard', 'Sharding', 'Split the data when one machine is not enough.'],
      ['hash', 'Consistent hashing', 'Add or remove machines without moving all the data.'],
      ['tx', 'Transactions', 'Several changes that all happen, or none do.'],
      ['blob', 'Object storage', 'Where photos and videos live.'],
    ],
  ],
  [
    'Reliability',
    'mint',
    [
      ['queue', 'Message queues', 'Accept work now and finish it later.'],
      ['cap', 'Consistency and CAP', 'What you give up when the network splits.'],
      ['idem', 'Idempotency and retries', 'Try again without doing it twice.'],
      ['breaker', 'Circuit breaker', 'Stop calling a service that is failing.'],
      ['leader', 'Leader election', 'Machines agree on who is in charge.'],
      ['saga', 'Distributed transactions', 'One action across many services, such as a saga.'],
      ['observe', 'Logs, metrics and traces', 'See what is wrong, and where.'],
    ],
  ],
  // Whole systems, built from the topics above.
  [
    'Full designs',
    'hot',
    [
      ['url', 'URL shortener', 'Short codes, fast redirects and click counts.'],
      ['chat', 'Real-time chat', 'Open connections, delivery, order and groups.'],
      ['cab', 'Cab booking', 'Nearby drivers, matching and one booking each.'],
      ['news', 'News feed', 'Show posts from everyone you follow, quickly.'],
      ['video', 'Video streaming', 'Upload, convert and play without waiting.'],
    ],
  ],
];
