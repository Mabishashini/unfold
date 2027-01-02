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
    [
      'A price changes. Do you update the cached copy or delete it, and in what order?',
      [
        'Save to the database first, then delete the key.',
        'Deleting first lets a reader save the old price again.',
        'Updating lets two servers write in the wrong order and leave an old value.',
        'A small gap remains: a slow reader may save an old value after the delete. A TTL limits it, and a lease or version check closes it.',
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
    [
      'The index exists, but the database still scans the table. Why?',
      [
        'Most rows match, so jumping to the table for each one costs more than reading it in order.',
        'The query hides the column, as in LOWER(email) or LIKE “%x”.',
        'The query skips the first column of a composite index.',
        'The table is tiny, or its statistics are old. Update them and run EXPLAIN again.',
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
  queue: [
    [
      'When would you not use a queue?',
      [
        'When the user needs the answer now, such as a login or a price.',
        'When the work is quick and rarely fails, a direct call is simpler.',
        'A queue adds a system to run, delay, and repeats to handle.',
        'It hides trouble: requests look fine while the backlog grows, so watch it.',
      ],
    ],
    [
      'The queue keeps growing. What do you do?',
      [
        'Compare the arrival rate with the finish rate. Is it a spike or a steady gap?',
        'For a steady gap, add workers or make each message quicker.',
        'Check that workers are not stuck on a slow database or on bad messages.',
        'If old messages no longer matter, drop them. Alert on the age of the oldest one.',
      ],
    ],
    [
      'How do you keep the messages of one user in order?',
      [
        'Use the user id as the key, so they go to the same partition.',
        'One worker reads each partition, one message at a time.',
        'A bad message can block that user, so move it aside after a few tries.',
        'Do not ask for total order. It limits you to one worker.',
      ],
    ],
  ],
  cap: [
    [
      'Is your design CP or AP?',
      [
        'It depends on the feature, so split them.',
        'Payments and stock should refuse if they are not sure.',
        'Feeds, likes and carts should always answer.',
        'Say what users see in each case, not just the letters.',
      ],
    ],
    [
      'A user adds an item to their cart on two devices during a split. What then?',
      [
        'Both devices were allowed to write, so there are two versions.',
        'Taking the last write loses an item.',
        'Merging both lists keeps everything, which is better for a cart.',
        'The cost: a removed item may come back, which users can fix easily.',
      ],
    ],
    [
      'Your boss wants strong consistency everywhere. What do you say?',
      [
        'It means waiting for other copies on every write, and errors when they cannot be reached.',
        'Across regions, that adds tens or hundreds of milliseconds.',
        'Most screens do not need it. Offer read your own writes, which fixes what users notice.',
        'Keep strong consistency for money, stock and permissions.',
      ],
    ],
  ],
  idem: [
    [
      'How would you build idempotency keys for a payment API?',
      [
        'The client makes a unique key for each payment and sends it with every try.',
        'The server saves the key with a unique constraint before it starts the payment.',
        'If the key exists, return the saved result, or say it is still in progress.',
        'Compare the request too, refuse a reused key with a different amount, and delete keys after a day or so.',
      ],
    ],
    [
      'Your service recovers, then falls over again at once. Why?',
      [
        'Clients that failed are all retrying together.',
        'Add exponential backoff with jitter in the clients.',
        'On the server, shed extra load and let traffic back in slowly.',
        'Limit retries to a small share of all traffic, known as a retry budget.',
      ],
    ],
    [
      'Service A calls B, and B calls C. Who should retry?',
      [
        'If all of them retry 3 times, C gets up to 9 tries for one request.',
        'Retry in one place, usually closest to the failure.',
        'The others pass the error up.',
        'Send a deadline along, so nobody works on a request the user has given up on.',
      ],
    ],
  ],
  breaker: [
    [
      'What is the difference between a retry and a circuit breaker?',
      [
        'A retry expects the next try to work. It suits short glitches.',
        'A breaker expects it to fail for a while, so it stops trying.',
        'Use both: a few retries with backoff, inside a breaker.',
        'When the breaker is open, do not retry.',
      ],
    ],
    [
      'The breaker keeps opening and closing. What is wrong?',
      [
        'The service recovers a little, gets all the traffic, and fails again.',
        'Let traffic back slowly, not all at once.',
        'Check that the limit is not too sensitive when traffic is low. 1 failure of 2 calls is 50%.',
        'Look for the real cause: the service may be too small.',
      ],
    ],
    [
      'Your recommendation service is down. What should the home page do?',
      [
        'Load without it. Recommendations are nice to have.',
        'Show best sellers or the last saved list.',
        'Keep the timeout short, so the page stays quick.',
        'Tell the team, not the user. Payments would need a different answer.',
      ],
    ],
  ],
  leader: [
    [
      'You run three copies of a service, but a job must run only once. How?',
      [
        'Use a lock with an expiry in etcd, ZooKeeper or your database.',
        'The holder runs the job and keeps renewing the lock.',
        'If it dies, the lock expires and another copy takes over.',
        'A paused holder can wake up late, so make the job safe to run twice.',
      ],
    ],
    [
      'Why can a group of five survive two failures but not three?',
      [
        'Every decision needs a majority, which is three of five.',
        'With three gone, only two are left, so nothing can be decided.',
        'It stops working on purpose, because it is better than two groups deciding different things.',
        'More members survive more failures, but each write needs more replies.',
      ],
    ],
    [
      'The leader pauses for 30 seconds, then continues. What could go wrong?',
      [
        'A new leader was elected, and the old one does not know.',
        'Its delayed write could overwrite newer data.',
        'Give each leader a growing number, and have storage refuse older numbers.',
        'Checking “am I still the leader?” before writing is not enough. The pause can come right after the check.',
      ],
    ],
  ],
  saga: [
    [
      'Design the order flow for a food app: order, payment, restaurant.',
      [
        'Create the order as pending, then take the payment, then ask the restaurant.',
        'If the restaurant says no, refund and mark the order cancelled.',
        'Use one orchestrator, because the steps have an order and time limits.',
        'Each step has an idempotency key, so retries are safe.',
      ],
    ],
    [
      'The refund step fails. Now what?',
      [
        'Undo steps must be retried until they work, with backoff.',
        'Keep the state of the saga in a database, so a crash does not lose it.',
        'After many tries, alert a person and show the case in a list.',
        'Tell the user honestly that the refund is on its way.',
      ],
    ],
    [
      'Why not just use two-phase commit?',
      [
        'Everyone holds locks while waiting, so it is slow and limits traffic.',
        'If the coordinator dies, the others can be stuck.',
        'Many services and outside partners, such as banks, do not support it.',
        'It is fine within one database system. Better still, keep the data together and avoid the problem.',
      ],
    ],
  ],
  observe: [
    [
      'Checkout became slow 10 minutes ago. How do you find the cause?',
      [
        'Check the golden signals, and what changed: a deployment, a setting, more traffic?',
        'If a deployment matches the time, roll back first and study it later.',
        'Open slow traces to see which step takes the time.',
        'Read the logs for that trace id to learn why.',
      ],
    ],
    [
      'Your team gets 200 alerts a day. What do you change?',
      [
        'Alert only on what users feel, such as errors and slow pages.',
        'Every alert should need action. Otherwise, delete it or put it on a dashboard.',
        'Group alerts with the same cause into one.',
        'Alert on how fast the error budget is being used, not on each short spike.',
      ],
    ],
    [
      'What would you measure for a URL shortener?',
      [
        'Redirects per second, and the p99 of a redirect.',
        'The share of redirects that fail, without counting links that never existed.',
        'Cache hit rate, and how full the database is.',
        'Set a target, such as 99.9% of redirects under 100 ms, and alert on it.',
      ],
    ],
  ],
  url: [
    [
      'Two people shorten the same long link. Same code or different codes?',
      [
        'Different codes are simpler, and each person gets their own statistics.',
        'The same code saves a little space, but needs a lookup by long link before each write.',
        'Space is cheap here: 3 TB in five years.',
        'So give each request its own code, unless the interviewer asks otherwise.',
      ],
    ],
    [
      'Codes from a counter are easy to guess. Is that a problem?',
      [
        'Yes, if people shorten private links. Anyone could try the next code.',
        'Mix up the number with a secret, reversible step before writing it in base 62.',
        'Every number still gives a different code, so there are no clashes.',
        'A short link is not a lock. Private pages still need a login.',
      ],
    ],
    [
      'One link goes viral and gets 100,000 opens a second. What happens?',
      [
        'The database is safe if the link is in the cache.',
        'But one cache machine holds that key, and it may become the limit.',
        'Keep the hottest links in each server’s own memory for a few seconds.',
        'A CDN can also answer redirects near the user, if you accept less exact click counts.',
      ],
    ],
  ],
  chat: [
    [
      'A server with 100,000 open connections crashes. What happens?',
      [
        'All those phones notice and reconnect to other servers.',
        'They should wait a random moment first, or they all arrive together.',
        'Each phone asks for messages after its last number, so nothing is lost.',
        'Old entries in the connection table expire or are replaced.',
      ],
    ],
    [
      'How do you stop messages from appearing twice?',
      [
        'The phone makes an id for each message and keeps it when it retries.',
        'The server saves the id with a unique rule, so a repeat is skipped.',
        'The receiving phone also ignores ids it already has.',
        'So delivery is at least once, but people see it once.',
      ],
    ],
    [
      'How would you add photos?',
      [
        'Do not send them through the chat servers. They are large and slow.',
        'The phone asks for a presigned link and uploads straight to object storage.',
        'The message carries only the address and a small preview.',
        'Others download the photo through a CDN.',
      ],
    ],
  ],
  cab: [
    [
      'Why not store driver locations in the main database?',
      [
        '250,000 writes a second is a lot for one relational database.',
        'Only the newest location matters, and it is out of date in seconds.',
        'Losing a few is fine, because the next one comes in 4 seconds.',
        'So keep them in memory, and save a copy in the background for history.',
      ],
    ],
    [
      'A concert ends and 10,000 people ask in the same cell. What do you do?',
      [
        'Use smaller cells there, or split the busy cell into several parts.',
        'Match in small batches every few seconds, which also gives better pairs.',
        'Raise the price or show a waiting time when there are too few drivers.',
        'Limit repeated taps, so one person is one request.',
      ],
    ],
    [
      'The driver’s phone loses signal during a ride. What happens?',
      [
        'The ride continues. Its state is safe in the database.',
        'The phone stores locations and sends them together when it is back.',
        'The rider sees the last known place, marked as old.',
        'The fare is worked out from the full route when the ride ends.',
      ],
    ],
  ],
  jwt: [
    [
      'JWT or server sessions: how do you choose?',
      [
        'Sessions are simple and can be ended at once. They need a shared store.',
        'JWTs need no lookup, which helps with many services.',
        'For one ordinary web app, sessions are often the better choice.',
        'If you choose JWT, explain how you log someone out.',
      ],
    ],
    [
      'A user changes their password. What about their existing tokens?',
      [
        'Cancel all their refresh tokens, so no new passes are made.',
        'Access tokens still work until they expire, which is why they are short.',
        'If that is not acceptable, keep a small list of blocked token ids in memory.',
        'That brings back a lookup, so use it only where it matters.',
      ],
    ],
    [
      'What should a server check on a JWT?',
      [
        'The signature, using the algorithm you chose and not the one the token names.',
        'That it has not expired.',
        'Who made it and who it is for.',
        'Then, separately, whether this person may do this action.',
      ],
    ],
  ],
  k8s: [
    [
      'A pod keeps crashing and restarting. What do you do?',
      [
        'Look at its events and at the logs of the previous run.',
        'Check the usual causes: a bad setting, a missing secret, too little memory.',
        'See if it started with a new version. If so, roll back first.',
        'Kubernetes waits longer between restarts each time, shown as CrashLoopBackOff.',
      ],
    ],
    [
      'What is the difference between liveness and readiness checks?',
      [
        'Liveness asks: is it stuck? If it fails, the container is restarted.',
        'Readiness asks: can it take traffic? If it fails, the Service stops sending requests.',
        'A slow start needs readiness or a startup check, not a restart.',
        'Do not make liveness depend on the database, or one outage restarts everything.',
      ],
    ],
    [
      'How do you release a new version without downtime?',
      [
        'Use a rolling update with a proper readiness check.',
        'Let old pods finish their current requests before they stop.',
        'Make database changes that both versions can live with.',
        'Watch errors during the release, and roll back quickly.',
      ],
    ],
  ],
  tcpudp: [
    [
      'Why does a video call use UDP?',
      [
        'A late piece is useless, so waiting for it only adds delay.',
        'Small losses can be hidden or repaired by the app.',
        'The app controls quality, for example by sending a smaller picture.',
        'Some networks block UDP, so there should be a way to fall back to TCP.',
      ],
    ],
    [
      'What happens in the TCP handshake, and what does it cost?',
      [
        'SYN, SYN-ACK, ACK.',
        'It takes one round trip before any data can be sent.',
        'Encryption with TLS 1.3 adds one more.',
        'Reuse connections, and put servers close to users, to pay less often.',
      ],
    ],
    [
      'Why did HTTP/3 move to UDP?',
      [
        'HTTP/2 sends many files over one TCP connection, so one loss stops all of them.',
        'TCP is built into operating systems, so changing it is very slow.',
        'QUIC runs over UDP, in the app, and keeps each stream separate.',
        'It also joins connecting and encryption into one step.',
      ],
    ],
  ],
  llm: [
    [
      'Your AI assistant gives wrong answers about company policy. How do you improve it?',
      [
        'Find the right policy pages first, and give them to the model with the question.',
        'Ask it to answer only from those pages, to name them, and to say when it does not know.',
        'Build a set of test questions, so you can measure each change.',
        'Check whether the search or the model failed. They need different fixes.',
      ],
    ],
    [
      'Why are long prompts slow and expensive?',
      [
        'You pay for each token, both in and out.',
        'The model must process the whole prompt before the first word appears.',
        'Then it writes one token at a time, so long answers take longer.',
        'Send less text, reuse repeated parts with caching, and show words as they arrive.',
      ],
    ],
    [
      'When would you fine-tune instead of writing a better prompt?',
      [
        'Start with the prompt and examples. It is quick and cheap to change.',
        'For new facts, use search. Training is a poor way to store facts.',
        'Fine-tune for a steady style or format, or a narrow task done many times.',
        'You need good examples, and a way to measure if it helped.',
      ],
    ],
  ],
};
