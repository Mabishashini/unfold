import type { Check } from '.';

export const quiz: Record<string, Check[]> = {
  lb: [
    [
      'Server A has weight 4. B and C have weight 1 each. Of 60 requests, how many does A get?',
      ['40', '20', '24', '48'],
      'The weights add up to 6, and A has 4 of them: 60 × 4 ÷ 6 = 40. An equal share would be 20.',
      2,
    ],
    [
      'Most requests take 20 ms, but some exports run for two minutes. Which rule keeps exports from piling up on one server?',
      ['Least connections', 'Round robin', 'IP hash', 'Weighted round robin'],
      'It looks at what is still open, so a server busy with exports gets less. Taking turns only counts requests, not how long they last.',
      3,
    ],
    [
      'Each time a server restarts, some users are logged out. What is the lasting fix?',
      ['Keep logins in a shared store', 'Send each user to the same server', 'Restart the servers only at night', 'Send health checks more often'],
      'Then no server holds anything special, and any of them can answer. Keeping users on one server is what causes the problem.',
      5,
    ],
    [
      'Checks run every 10 seconds, and 3 misses in a row remove a server. It dies just after passing one. How long can errors last?',
      ['About 30 seconds', 'About 10 seconds', 'About 3 seconds', 'There will be no errors'],
      'Three misses, 10 seconds apart, take about 30 seconds. Until then it still gets requests. Fewer misses react faster, but raise false alarms.',
      9,
    ],
    [
      'Four equal servers share the work. One may die without the others going over 100%. How busy may each be at most?',
      ['75%', '67%', '90%', '50%'],
      'At 75%, the lost work is split over three servers: 25% more each makes exactly 100%. 67% is the answer for three servers.',
      10,
    ],
  ],
  rate: [
    [
      'The limit is 100 a minute with a fixed window. How many requests can pass within a few seconds around the change of minute?',
      ['200', '100', '101', '150'],
      '100 at the end of one minute and 100 at the start of the next. Each count looks fine, but together they are double.',
      3,
    ],
    [
      'The last minute had 60 requests, this one has 20, and it is half over. What does the two-count method estimate?',
      ['50', '80', '40', '20'],
      'The last 60 seconds still cover half of the minute before: 30 of its 60. Add all 20 of this minute, and you get 50.',
      5,
    ],
    [
      'A token bucket holds 10 and gains 2 a second. It was empty 8 seconds ago. How many tokens are there now?',
      ['10', '16', '8', '20'],
      '8 × 2 = 16 dripped in, but the bucket only holds 10. That cap is what limits the size of a burst.',
      7,
    ],
    [
      'Three servers share one counter in Redis. Yet sometimes 6 requests pass in a minute, with a limit of 5. Why?',
      ['They read first, and write later', 'Each server keeps its own count', 'Redis loses some of the requests', 'The limit counts by IP address'],
      'Between the read and the write, another server can read the same old number. INCR adds and answers in one step, so this cannot happen.',
      10,
    ],
    [
      'A limiter stops people from guessing one-time codes. Its counter goes down. What should happen to new guesses?',
      ['Refuse them until it is back', 'Let them in until it is back', 'Count them on the phone instead', 'Let in every second guess'],
      'Without a limit, someone could try every code. Here a short wait is safer than an open door. For most other APIs, open is fine.',
      12,
    ],
  ],
  gateway: [
    [
      'The Orders service moves to a new address. Old versions of the phone app still work. Why?',
      [
        'They only know the gateway’s address',
        'They download new addresses every day',
        'The old machine forwards each request',
        'They try each service until one answers',
      ],
      'The phone talks to one front door. Only the gateway has to learn that Orders has moved.',
      2,
    ],
    [
      'Ravi is logged in. He changes the number in the address and sees Asha’s order. Where is a check missing?',
      ['In the Orders service', 'In the login check', 'In the load balancer', 'In the gateway’s routing'],
      'The login is real, so the gateway lets him pass. Only Orders knows who owns each order, so it must check and say 403.',
      4,
    ],
    [
      'A screen makes 4 calls, one after another, 80 ms each. With a gateway: one trip, and four inside calls of 15 ms together. How long now?',
      ['95 ms', '140 ms', '320 ms', '335 ms'],
      'One trip of 80 and one wait of 15, because the inside calls run at the same time. 140 would be right if they ran in a row.',
      6,
    ],
    [
      'Search turns slow. Soon even Login, which is healthy, times out behind the same gateway. What was missing?',
      ['A share of connections for each', 'A second login check in Search', 'A combined call for both services', 'A load balancer before the phones'],
      'Waiting Search calls took every connection, so none was left for Login. With its own share and a timeout, Search can only hurt itself.',
      7,
    ],
    [
      'A festival discount must change today, but it waits for another team’s gateway release. What was the mistake?',
      ['A business rule is in the gateway', 'The gateway has too few copies', 'The discounts have no timeout set', 'The gateway checks the login only once'],
      'Rules in the gateway tie all teams to one release. In its own service, the discount could go out alone.',
      9,
    ],
  ],
  repl: [
    [
      'A follower goes offline after write 40. It is back when the leader is at 55. What does it copy?',
      ['Writes 41 to 55, in order', 'Only the newest one, write 55', 'The whole database once more', 'Writes 1 to 55, to be safe'],
      'The log is numbered, so it asks for all that came after 40. Taking only write 55 would leave holes in its data.',
      2,
    ],
    [
      'The leader has too many writes. You add three followers. What happens to its write load?',
      ['It stays at least as high', 'It falls to one quarter', 'It falls by about a half', 'It moves to the newest follower'],
      'Every write still goes to the one leader, and now it is copied to more places too. Followers help with reads.',
      3,
    ],
    [
      'Asha’s payment was confirmed. Then the leader crashed, and the payment is gone. How were the copies made?',
      ['Later, after saying done', 'First, before saying done', 'To 2 of 3 before saying done', 'By a second leader in London'],
      'That is asynchronous replication: quick, but the newest writes may exist only on the leader. Waiting for a copy first would have saved it.',
      5,
    ],
    [
      'There are 5 copies, and each write goes to 3. How many must a read ask, to always meet the newest write?',
      ['3', '2', '5', '1'],
      '3 + 3 is more than 5, so the two groups must share one copy. With 2, a read could ask exactly the two that missed it.',
      11,
    ],
    [
      'A bug sets every price to 0. Two followers are healthy and up to date. Where are the old prices?',
      ['In last night’s backup', 'On the first follower', 'On whichever has more votes', 'On the leader, after a failover'],
      'Followers copy every write, also the bad one. Being up to date means they have the zeros too.',
      12,
    ],
  ],
  shard: [
    [
      'Orders are split by month. What will go wrong first?',
      ['One shard takes all new orders', 'One month is spread over all shards', 'The same order is on two shards', 'Old orders can no longer be found'],
      'Today’s orders all belong to this month, so one shard works and the others rest. Reading one month is easy: it sits together.',
      4,
    ],
    [
      'A chat app mostly shows the newest messages of one chat. Which shard key suits it best?',
      ['Chat id', 'Sender id', 'Message date', 'Phone country'],
      'All messages of a chat are then on one shard, so one shard can answer. By sender, a chat would be scattered, and every shard must be asked.',
      7,
    ],
    [
      'One video goes viral, and counting its views overloads its shard. What helps?',
      ['Split its counter into several keys', 'Move its counter to another shard', 'Add followers to all of the shards', 'Split the videos by date instead'],
      'Several keys land on several shards, so the writes are shared. Moving the counter only moves the problem, and followers do not take writes.',
      6,
    ],
    [
      'There are 24 fixed buckets on 3 shards. You add a fourth and keep it even. How many buckets move?',
      ['6', '8', '18', '24'],
      '24 ÷ 4 = 6 for each shard, so the new one takes 6, two from each old one. With key % n, about 18 of 24 would have moved.',
      9,
    ],
    [
      'Half a million users write 10 times a day each. One machine handles 5,000 writes a second. What do you do?',
      ['Stay on one machine', 'Split into two shards', 'Split into ten shards', 'Use one shard per country'],
      '5 million a day is about 58 a second, and even 5 times that is under 300. Sharding now would only add work.',
      11,
    ],
  ],
  sql: [
    [
      'A booking must take the seat and record the payment, or do neither. What do you need?',
      ['A transaction', 'A schema', 'A join between two tables', 'A document'],
      'A transaction makes several changes as one. If the machine dies in the middle, the half that was done is undone.',
      3,
    ],
    [
      'Thousands of sensors write every second. The app reads the latest values of one sensor. Which fits best?',
      ['Wide-column, split by sensor', 'A graph that links all sensors', 'Documents, one for each sensor type', 'Key-value, with the time as the key'],
      'The sensor picks the machine, so writes spread out. Inside, rows are sorted by time, so the latest sit side by side.',
      6,
    ],
    [
      'An LSM tree makes writes very quick. Why can one read take longer?',
      ['It may look in several files', 'It waits until the memory is full', 'It sorts the whole disk first', 'It reads the log from the start'],
      'Each full memory became its own sorted file. The key could be in memory or in any of those files.',
      7,
    ],
    [
      'A shop’s name is stored inside each of its 2,000 products. The shop is renamed. What must change?',
      ['All 2,000 products', 'Only the shop itself', 'The schema of the products', 'Nothing, reads join the new name'],
      'Repeating the name made reads quick, because no join is needed. This is the price: every copy must be changed.',
      9,
    ],
    [
      'A new app has bookings and payments. Nobody knows yet which reports it will need. What do you start with?',
      ['SQL, and change if needed', 'Wide-column, to be ready to grow', 'Key-value, because it is the fastest', 'One of each, to be safe'],
      'SQL can answer questions you did not plan for, and keeps payments safe. The others want you to know your questions first.',
      12,
    ],
  ],
  hash: [
    [
      'With key % 4, key 14 is on server 2. A fifth server is added, so it is key % 5. Where is key 14 now?',
      ['Server 4', 'Server 2', 'Server 3', 'Server 0'],
      '14 = 2 × 5 + 4. The key did not change, but its place did, so the cache misses. This happens to most keys.',
      2,
    ],
    [
      'On a ring from 0 to 99, servers sit at 20, 50 and 80. Which one owns a key at 90?',
      ['The one at 20', 'The one at 80', 'The one at 50', 'None, it is past the last'],
      'Walk clockwise: past 99 you start again at 0, and meet 20. The one at 80 is closer, but it lies behind the key.',
      4,
    ],
    [
      'The same ring has servers at 20, 50 and 80. You add one at 65. Which keys move?',
      ['Those from 51 to 65', 'Those from 65 to 80', 'Those from 50 to 80', 'Most keys on the ring'],
      'They used to walk on to 80, and now meet 65 first. Keys after 65 still reach 80, so they stay.',
      5,
    ],
    [
      'Each server has one place on the ring. One dies, and the next one clockwise falls over too. What would have helped?',
      ['Many places for each server', 'The rule key % n, not a ring', 'A ring with larger numbers', 'Walking the other way round'],
      'With one place, all keys of the dead server go to one neighbour. With many, its gaps have different neighbours, and they share the load.',
      9,
    ],
    [
      'Nine cache servers use a ring with many virtual nodes. You add a tenth. About how many keys move?',
      ['1 in 10', '9 in 10', '1 in 2', 'None'],
      'The new server takes its fair share, one tenth, and nothing else moves. With key % n, it would be about 9 in 10.',
      5,
    ],
  ],
};

export const words: Record<string, [title: string, meaning: string, topic?: string]> = {
  'lb-sticky': [
    'Sticky session',
    'The balancer keeps sending one user to the same server, often with a cookie. Needed when a server keeps logins in its own memory. If it dies, those logins are lost.',
  ],
  'rate-sliding-counter': [
    'Sliding window counter',
    'Keeps one count for this minute and one for the minute before, and takes a part of the older one. It is an estimate, because it assumes the older requests were spread evenly.',
  ],
  'rate-atomic': [
    'INCR',
    'A Redis command that adds 1 and returns the new number in one step. Redis runs such commands one after another, so no one can slip in between. Steps like this are called atomic.',
  ],
  'gateway-slot': [
    'Connection',
    'An open line to a service. A gateway keeps a limited number of them, called a pool. Giving each service its own pool is the bulkhead pattern, named after the walls inside a ship.',
  ],
  'repl-log': [
    'Replication log',
    'The list of all writes, each with a number. Followers replay it in the same order, so they end with the same data. PostgreSQL sends its write-ahead log, and MySQL its binlog.',
  ],
  'repl-lww': [
    'Last write wins',
    'Two edits conflict, and the one with the later time is kept. Simple, but the other edit is lost without an error, and the clocks of two machines never agree exactly.',
  ],
  'shard-bucket': [
    'Bucket',
    'A small fixed group of keys, also called a slot or virtual shard. A key never changes its bucket. To grow, whole buckets move to a new machine, and only the map changes.',
  ],
  'sql-lsm': [
    'LSM tree',
    'Log-structured merge tree. Writes are collected in memory and saved as sorted files, which are merged in the background. Cassandra and RocksDB work this way.',
  ],
};
