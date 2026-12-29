/** Questions for each topic, with the points a strong answer covers. */
export const QUESTIONS: Record<string, [question: string, points: string[]][]> = {
  caching: [
    [
      'A product page gets 50 reads for every write, and the database is at 90% load. What would you do?',
      [
        'Check first that repeated reads cause the load, and that no query is just missing an index.',
        'Put a cache such as Redis in front, using cache-aside.',
        'Give a number: at a 90% hit rate, the database sees a tenth of those reads.',
        'Say how entries stay fresh: delete the key on write, with a TTL as a safety net.',
        'Name the cost: some stale reads, and one more system that can fail.',
      ],
    ],
    [
      'The most popular product expires from the cache during a sale. What happens?',
      [
        'Every request misses together and runs the same query. Call it a cache stampede.',
        'Use a single-flight lock so only one request rebuilds the key.',
        'Or refresh popular keys before they expire, so nobody waits.',
        'Mention that jitter helps with many keys expiring together, but not with one hot key.',
      ],
    ],
    [
      'Redis goes down. What do users see?',
      [
        'Work out the new database load: with a 90% hit rate, it gets ten times the reads.',
        'A replica with automatic failover keeps the gap short.',
        'Protect the database with load shedding, so some users are served instead of none.',
        'The cache comes back empty, so bring traffic back slowly or warm it first.',
      ],
    ],
    [
      'The cache is full. How do you decide what to remove?',
      [
        'LRU is a sensible default when recent items are likely to be read again.',
        'LFU suits steady favourites, and survives a batch job that reads everything once.',
        'Measure the hit rate before adding memory, because each extra bit helps less.',
        'Eviction makes room and TTL limits age. They solve different problems.',
      ],
    ],
  ],
  lb: [
    [
      'Your servers handle both quick reads and slow file uploads. Which balancing rule would you use?',
      [
        'Round robin counts requests, not how long they take, so one server can fill up with uploads.',
        'Least connections fits better, because it looks at the work still open.',
        'You could also send uploads to their own group of servers with a layer 7 rule.',
        'Say what you would watch: response time and open connections for each server.',
      ],
    ],
    [
      'When would you choose layer 4 over layer 7?',
      [
        'Layer 4 when you need raw speed, or the traffic is not HTTP.',
        'Layer 7 when you need to route by path or header, or handle TLS in one place.',
        'Name the cost: layer 7 reads every request, so it does more work.',
        'Large systems often use both, with layer 4 in front of layer 7.',
      ],
    ],
    [
      'A server is dying slowly: it answers health checks, but real requests time out. What do you do?',
      [
        'The health check is too shallow. It should test what real requests need, such as the database.',
        'Be careful: if every server checks a shared database, one database problem removes them all.',
        'Also watch real traffic, and stop using a server with many errors or timeouts.',
        'Need several failures before removing it, so servers do not flap in and out.',
      ],
    ],
  ],
  scaling: [
    [
      'Your single server is at 95% CPU. What do you do?',
      [
        'Find out what uses the CPU first. A slow query or a bug may be the real problem.',
        'A bigger machine is the quickest fix and needs no code changes.',
        'For growth and safety, add servers behind a load balancer.',
        'Say what must change first: servers have to be stateless.',
      ],
    ],
    [
      'How do you handle user logins with many servers?',
      [
        'Do not keep sessions in one server’s memory.',
        'Use a shared store such as Redis, or signed tokens the client sends each time.',
        'Sticky sessions are a shortcut, but users lose their login when that server dies.',
        'Name the trade-off: tokens are hard to cancel early, and a shared store must stay up.',
      ],
    ],
    [
      'Is the load balancer itself a single point of failure?',
      [
        'Yes, if there is only one.',
        'Run at least two, with automatic failover.',
        'Cloud load balancers usually handle this for you.',
        'Check the other single parts too, such as the main database.',
      ],
    ],
  ],
  api: [
    [
      'REST or gRPC for a new service? How do you choose?',
      [
        'Ask who calls it. For the public or browsers, REST is easier to use and test.',
        'Between your own services, gRPC gives smaller messages, a strict contract and streaming.',
        'Mention the cost: gRPC is harder to read and debug, and browsers need a proxy layer.',
        'Using both is normal: REST outside, gRPC inside.',
      ],
    ],
    [
      'A client retries a payment after a timeout. How do you avoid charging twice?',
      [
        'A timeout does not tell you if the first try worked.',
        'The client sends an idempotency key and uses the same one for retries.',
        'The server stores the key with the result, and returns that result for a repeat.',
        'Saving the key and taking the payment must not race, for example by using a unique constraint.',
      ],
    ],
    [
      'How would you return a feed with millions of posts?',
      [
        'Return pages with a limit, never everything.',
        'Prefer a cursor over an offset. Deep offsets get slow because skipped rows are still read.',
        'A cursor also avoids repeats when new posts arrive.',
        'The cursor needs a stable order, such as time plus ID.',
      ],
    ],
  ],
};
