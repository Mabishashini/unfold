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
  index: [
    [
      'A query that finds orders by customer is slow. What do you do?',
      [
        'Run EXPLAIN first, to see if it scans the whole table.',
        'Add an index on the customer column. If it also sorts by date, use (customer_id, created_at).',
        'Check the plan again, and measure with realistic data.',
        'Name the cost: extra disk space and slower writes. On a busy table, build it without blocking writes.',
      ],
    ],
    [
      'Why not add an index on every column?',
      [
        'Every insert, and many updates and deletes, must change each index too.',
        'Indexes take disk space, and compete for memory.',
        'A column with few different values, such as true or false, rarely helps on its own.',
        'Look for unused indexes and remove them.',
      ],
    ],
    [
      'You have an index on (city, age). Which queries can use it?',
      [
        'City alone: yes, because it is the first column.',
        'City and age together: yes, and this is the best fit.',
        'Age alone: usually not, because ages are scattered across all the cities.',
        'A range on the first column limits how much the second one helps, so put equality columns first.',
      ],
    ],
  ],
  repl: [
    [
      'A user updates their profile, reloads, and sees the old version. Why?',
      [
        'The write went to the leader, but the read went to a follower that is behind. That is replication lag.',
        'Send that user’s reads to the leader for a short time after a write.',
        'Or remember the position of their last write, and read only from a copy that has reached it.',
        'Watch the lag, and stop using followers that fall too far behind.',
      ],
    ],
    [
      'The leader dies. Walk me through what happens.',
      [
        'It is noticed through missed heartbeats. Too short a wait causes false alarms, and too long means more downtime.',
        'The follower with the newest data is promoted, and clients are pointed to it.',
        'With asynchronous replication, the last writes may be lost.',
        'The old leader must not accept writes when it returns, to avoid split brain.',
      ],
    ],
    [
      'Reads are fine, but the leader cannot keep up with writes. Will more followers help?',
      [
        'No. Every follower has to apply every write too.',
        'First reduce the work: batch writes, remove unused indexes, or move to a bigger machine.',
        'Put a queue in front if writes come in bursts.',
        'If that is not enough, shard the data so that each leader takes only part of the writes.',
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
  request: [
    [
      'What happens when you type a URL and press enter?',
      [
        'DNS finds the IP address, often from a cache.',
        'TCP connects and TLS makes it private, each costing a round trip.',
        'The HTTP request goes through a load balancer to an app server, and maybe a cache or database.',
        'The browser reads the HTML, fetches CSS, scripts and images, and draws the page.',
      ],
    ],
    [
      'The first visit is slow, but later clicks are fast. Why?',
      [
        'The first visit pays for DNS, TCP and TLS.',
        'Later clicks reuse the open connection.',
        'Styles, scripts and images are already in the browser cache.',
        'To help first visits: use a CDN close to users, HTTP/3, and fewer or smaller files.',
      ],
    ],
    [
      'You move your site to a new server. Why do some users still reach the old one?',
      [
        'DNS answers are cached until their TTL ends.',
        'Lower the TTL a day or two before the move.',
        'Keep the old server running, or forwarding, until traffic to it stops.',
        'Some resolvers and apps keep answers longer than they should, so check real traffic.',
      ],
    ],
  ],
  estimate: [
    [
      'Estimate the traffic for an app with 50 million daily users.',
      [
        'State a guess for actions per user, such as 20 requests a day. That is 1 billion a day.',
        'Divide by about 100,000 seconds: around 10,000 requests a second.',
        'Multiply by about 3 for the peak: 30,000.',
        'Split reads and writes, because they lead to different designs. 100 to 1 is common for feeds.',
      ],
    ],
    [
      'Your average response is 80 ms, but users complain. What do you check?',
      [
        'Look at p95 and p99, not the average.',
        'Split by page, region and device to see who is slow.',
        'Pages that make many calls are more likely to hit a slow one.',
        'Set the target on p99, so the slow users count.',
      ],
    ],
    [
      'Can we promise 99.99% uptime?',
      [
        'That allows about 4 minutes of downtime a month, less than most manual fixes take.',
        'So failover and rollback must be automatic.',
        'Your uptime is limited by the services you need. Two at 99.9% in a row give about 99.8%.',
        'Ask what an hour of downtime costs. Each extra nine is much more expensive.',
      ],
    ],
  ],
  cdn: [
    [
      'You deployed new JavaScript, but some users get a broken page. Why?',
      [
        'They have new HTML with an old cached script, or the other way round.',
        'Put a version or hash in each file name, so new HTML always asks for new files.',
        'Cache those files for a long time, and the HTML only briefly.',
        'Keep the old files available for a while, for people with the page already open.',
      ],
    ],
    [
      'Can you put an API behind a CDN?',
      [
        'Yes, for answers that are the same for many people, even for only a few seconds.',
        'Personal answers must be marked private, or one user could see another’s data.',
        'Even without caching, users connect to a nearby edge, which shortens the handshakes.',
        'Be careful with what makes a copy unique, such as language or query parameters.',
      ],
    ],
    [
      'A video goes viral and your origin struggles, even with a CDN. What do you do?',
      [
        'Many edges miss at once, and each asks the origin.',
        'Add a middle layer, often called an origin shield, so only one place asks.',
        'Have the CDN merge identical requests while the first one is in progress.',
        'Push popular files out in advance, and check that TTLs are not too short.',
      ],
    ],
  ],
  rate: [
    [
      'Design a rate limiter for a public API.',
      [
        'Ask for the limit, who it applies to, and whether bursts are fine.',
        'Use a token bucket for each API key: it is cheap and allows short bursts.',
        'Keep the state in Redis, updated in one atomic step, so all servers agree.',
        'Reply with 429 and Retry-After, and decide what happens if Redis is down.',
      ],
    ],
    [
      'Two servers read the counter at the same time and both allow the last request. How do you fix it?',
      [
        'Reading, then writing, leaves a gap. That is a race condition.',
        'Use one atomic operation, such as INCR, and check the result.',
        'For more steps, run them as a small script inside Redis.',
        'Ask if it matters. A few extra requests are fine for most APIs, but not for one-time codes.',
      ],
    ],
    [
      'Checking Redis on every request adds delay. What can you do?',
      [
        'It is usually under a millisecond in the same data centre, so measure first.',
        'Let each server take a small batch of tokens and use them locally.',
        'That is less exact, but much faster.',
        'Block obvious abuse earlier, at the CDN or gateway.',
      ],
    ],
  ],
  gateway: [
    [
      'When would you not use an API gateway?',
      [
        'With one service, or very few, a load balancer is enough.',
        'It adds a network step and one more thing to run.',
        'Calls between your own services usually go direct, or through a service mesh.',
        'If nobody owns it, it becomes a bottleneck for every team.',
      ],
    ],
    [
      'Should services trust that the gateway checked the login?',
      [
        'The gateway checks who you are. Each service should still check what you may do.',
        'Pass the identity in a signed token, so services can verify it.',
        'Make sure services cannot be reached around the gateway.',
        'Trusting nobody by default limits the damage if one part is broken into.',
      ],
    ],
    [
      'One slow service makes the whole gateway slow. Why, and what helps?',
      [
        'Requests to the slow service hold connections until none are left for the others.',
        'Set a timeout for each service.',
        'Give each service its own limit on connections.',
        'Add a circuit breaker, so calls to a failing service stop quickly.',
      ],
    ],
  ],
  sql: [
    [
      'Which database would you use for an online shop?',
      [
        'SQL for orders, payments and stock, because they need transactions.',
        'Products can be SQL too, or documents if the fields differ a lot.',
        'Key-value for carts and sessions.',
        'Start with one SQL database, and add others only when there is a clear need.',
      ],
    ],
    [
      'Someone says NoSQL scales and SQL does not. What do you say?',
      [
        'One SQL machine with good indexes handles thousands of queries a second.',
        'Read replicas and caching take it further, and sharding is possible too.',
        'NoSQL makes splitting easier by giving up some things, often joins and wide transactions.',
        'The real question is what your data and queries need.',
      ],
    ],
    [
      'How would you store chat messages for millions of users?',
      [
        'Writes are huge, and reads are nearly always the latest messages of one chat.',
        'That fits a wide-column store: key by chat id, sorted by time.',
        'Split very long chats by month, so no single key grows forever.',
        'Keep users and settings in SQL, where relations matter.',
      ],
    ],
  ],
  shard: [
    [
      'How do you pick a shard key for a messaging app?',
      [
        'List the main query: messages in one chat, newest first.',
        'Chat id keeps a conversation on one shard, so that query stays quick.',
        'User id would split each chat over several shards.',
        'Watch for giant group chats, which can become hot, and split those by time.',
      ],
    ],
    [
      'One shard is at 90% while the others are at 20%. What do you do?',
      [
        'Find out why: one big customer, or a poor key?',
        'For one hot item, cache it or split it over several keys.',
        'For a hot range, split the range or move part of it.',
        'If the key itself is the problem, you need a new key and a careful migration.',
      ],
    ],
    [
      'How do you move to sharding without downtime?',
      [
        'Write to both the old database and the new shards.',
        'Copy the old rows in the background, and compare both sides.',
        'Move reads over bit by bit, with a quick way back.',
        'Stop writing to the old one only when everything matches.',
      ],
    ],
  ],
  hash: [
    [
      'Why not just use hash(key) % N?',
      [
        'It works well while N never changes.',
        'When N changes, most keys map to another server. Going from 3 to 4 moves about 75%.',
        'In a cache, that means a flood of misses hits the database.',
        'With consistent hashing, only about 1 in 4 keys moves.',
      ],
    ],
    [
      'What problem do virtual nodes solve?',
      [
        'A few servers on a ring get uneven gaps, so uneven load.',
        'Many positions for each server average out the gaps.',
        'When one dies, its load spreads over all the others, not one neighbour.',
        'Stronger machines can take more positions.',
      ],
    ],
    [
      'Does consistent hashing fix a hot key?',
      [
        'No. One key still belongs to one server.',
        'It balances the number of keys, not how popular they are.',
        'Copy the hot key to several servers, or keep it in each app server’s memory.',
        'Some systems also cap the load of each server and pass the extra to the next.',
      ],
    ],
  ],
  tx: [
    [
      'Two users book the last ticket at the same moment. How do you stop it?',
      [
        'Reading and then writing leaves a gap, so do both in one step.',
        'UPDATE seats SET owner = me WHERE id = 12 AND owner IS NULL, then check if a row changed.',
        'A unique constraint is a good safety net.',
        'While the user pays, hold the seat for a few minutes with an expiry time.',
      ],
    ],
    [
      'Optimistic or pessimistic locking?',
      [
        'Optimistic when clashes are rare, such as editing your own profile.',
        'Pessimistic when many want the same row, such as a flash sale.',
        'Optimistic needs retry logic. Pessimistic needs short transactions.',
        'Never hold a database lock while waiting for a person or another service.',
      ],
    ],
    [
      'Why should you not call a payment service inside a transaction?',
      [
        'It may take seconds, and your locks are held the whole time.',
        'If your transaction rolls back, the payment does not.',
        'Save an order as pending, commit, then call the payment service.',
        'Update the order from the result, and use an idempotency key for retries.',
      ],
    ],
  ],
  blob: [
    [
      'Design photo upload for a social app.',
      [
        'The app asks your server for a presigned URL and uploads directly.',
        'When it arrives, a message starts a job that makes smaller sizes.',
        'The database stores the key and status. The CDN serves the images.',
        'Check type and size, and scan the file before showing it to others.',
      ],
    ],
    [
      'How do you keep private files private?',
      [
        'Keep the bucket closed to the public.',
        'Check permission on your server, then give a short-lived signed link.',
        'Use keys that cannot be guessed, but never rely on that alone.',
        'Log who opens what, for sensitive files.',
      ],
    ],
    [
      'A user deletes their account. What about their files?',
      [
        'Remove the database rows and put the files in a queue for deletion.',
        'Clear CDN copies too, or wait for them to expire.',
        'Older versions and backups may still hold them, so set a limit on how long those stay.',
        'Run a regular job that finds files no row points to.',
      ],
    ],
  ],
};
