/** One topic: its id (also the name of its story and its address), title and one-line summary. Topics without a story stay hidden. */
export type Topic = [id: string, title: string, summary: string];
export type Section = [name: string, color: string, topics: Topic[]];
/** A subject, such as networking. The learning path shows one at a time. `prep` means its questions come up in job interviews. */
export type Area = { id: string; name: string; prep?: boolean; sections: Section[] };

export const AREAS: Area[] = [
  {
    id: 'design',
    name: 'System design',
    prep: true,
    sections: [
      [
        'Basics',
        'peach',
        [
          ['design-answer', 'How to answer a design question', 'Forty-five minutes, step by step.'],
          ['scaling', 'Scaling up and out', 'Vertical and horizontal scaling, and when to use each.'],
          ['api', 'APIs', 'REST, GraphQL, gRPC and WebSocket, and how to choose.'],
          ['request', 'Life of a request', 'DNS, TCP, TLS and HTTP, from tap to answer.'],
          ['estimate', 'Latency and estimates', 'Work out traffic, storage and response time.'],
          ['microservices', 'Monolith or microservices', 'One program or many, and what each costs.'],
        ],
      ],
      [
        'Speed',
        'lav',
        [
          ['caching', 'Caching', 'Keep popular answers in memory so the database does less work.'],
          ['caching-deep', 'Caching in depth', 'Eviction, write strategies and failures.'],
          ['index', 'Database indexes', 'Find a row without reading the whole table.'],
          ['cdn', 'CDN', 'Serve files from a place near the user.'],
          ['search-index', 'How search works', 'Find a word in millions of pages.'],
          ['geo', 'Finding things nearby', 'Geohash and quadtrees.'],
        ],
      ],
      [
        'Traffic',
        'sky',
        [
          ['lb', 'Load balancing', 'Spread requests over many servers.'],
          ['rate', 'Rate limiting', 'Stop one user from using everything.'],
          ['gateway', 'API gateway', 'One front door for many services.'],
          ['realtime', 'Live updates', 'Polling, server-sent events and WebSocket.'],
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
          ['isolation', 'Isolation and locks', 'Two people change the same row.'],
          ['unique-ids', 'Unique ids at scale', 'Many machines, no repeats.'],
          ['blob', 'Object storage', 'Where photos and videos live.'],
        ],
      ],
      [
        'Reliability',
        'mint',
        [
          ['queue', 'Message queues', 'Accept work now and finish it later.'],
          ['event-log', 'Kafka and event logs', 'One stream, many readers.'],
          ['cap', 'Consistency and CAP', 'What you give up when the network splits.'],
          ['idem', 'Idempotency and retries', 'Try again without doing it twice.'],
          ['breaker', 'Circuit breaker', 'Stop calling a service that is failing.'],
          ['leader', 'Leader election', 'Machines agree on who is in charge.'],
          ['dist-locks', 'Distributed locks', 'Only one machine at a time.'],
          ['saga', 'Distributed transactions', 'One action across many services, such as a saga.'],
          ['observe', 'Logs, metrics and traces', 'See what is wrong, and where.'],
        ],
      ],
      [
        'Full designs',
        'hot',
        [
          ['url', 'URL shortener', 'Short codes, fast redirects and click counts.'],
          ['chat', 'Real-time chat', 'Open connections, delivery, order and groups.'],
          ['cab', 'Cab booking', 'Nearby drivers, matching and one booking each.'],
          ['news', 'News feed', 'Show posts from everyone you follow, quickly.'],
          ['video', 'Video streaming', 'Upload, convert and play without waiting.'],
          ['payments', 'Payment system', 'Charge once, and never lose track of money.'],
          ['tickets', 'Ticket booking', 'One seat, thousands of buyers.'],
          ['notify', 'Notifications', 'Push, email and SMS to millions.'],
        ],
      ],
    ],
  },
  {
    id: 'algo',
    name: 'Coding interviews',
    prep: true,
    sections: [
      [
        'First steps',
        'peach',
        [
          ['big-o', 'Big O', 'How work grows when data grows.'],
          ['arrays-lists', 'Arrays and linked lists', 'Side by side, or joined by links.'],
          ['hash-tables', 'Hash tables', 'Jump straight to the right place.'],
          ['stacks-queues', 'Stacks and queues', 'Last in first out, or first in first out.'],
          ['recursion', 'Recursion', 'A function that calls itself.'],
        ],
      ],
      [
        'Searching and sorting',
        'lav',
        [
          ['binary-search', 'Binary search', 'Throw away half, every time.'],
          ['sorting', 'Sorting', 'Merge sort and quicksort.'],
          ['two-pointers', 'Two pointers', 'Two markers instead of two loops.'],
          ['sliding-window', 'Sliding window', 'Keep what you already counted.'],
        ],
      ],
      [
        'Trees',
        'mint',
        [
          ['trees', 'Binary search trees', 'Sorted data that can grow.'],
          ['heaps', 'Heaps', 'The smallest item is always on top.'],
          ['tries', 'Tries', 'Words that share their beginnings.'],
        ],
      ],
      [
        'Graphs',
        'sky',
        [
          ['graphs', 'BFS and DFS', 'Two ways to explore a graph.'],
          ['shortest-path', 'Shortest path', 'Dijkstra, step by step.'],
          ['topo-sort', 'Topological sort', 'What must come before what.'],
          ['union-find', 'Union find', 'Are these two connected?'],
        ],
      ],
      [
        'Hard problems',
        'hot',
        [
          ['dynamic-programming', 'Dynamic programming', 'Solve each small part once.'],
          ['backtracking', 'Backtracking', 'Try, undo, try again.'],
          ['greedy', 'Greedy', 'Take the best now, and when that fails.'],
        ],
      ],
    ],
  },
  {
    id: 'comp',
    name: 'Computers',
    prep: true,
    sections: [
      [
        'Inside the machine',
        'sky',
        [
          ['binary-numbers', 'Binary', 'Everything as 0 and 1.'],
          ['cpu', 'How a processor works', 'Fetch, decode, run.'],
          ['memory-disk', 'Memory and storage', 'Why some data is a thousand times slower.'],
          ['virtual-memory', 'Virtual memory', 'Every program thinks it is alone.'],
        ],
      ],
      [
        'Running programs',
        'lav',
        [
          ['process-thread', 'Processes and threads', 'Separate programs, shared work.'],
          ['race-conditions', 'Race conditions', 'Two threads, one number, wrong answer.'],
          ['deadlock', 'Deadlock', 'Everyone waits, nobody moves.'],
          ['garbage-collection', 'Garbage collection', 'Clearing memory nobody uses.'],
          ['compilers', 'Compilers and interpreters', 'From your code to the machine.'],
        ],
      ],
      ['Everyday tools', 'butter', [['git', 'How Git works', 'Snapshots, branches and merges.']]],
    ],
  },
  {
    id: 'cloud',
    name: 'Cloud',
    prep: true,
    sections: [
      [
        'Cloud and DevOps',
        'sky',
        [
          ['docker', 'How Docker works', 'Images, layers and containers.'],
          ['k8s', 'How Kubernetes works', 'Pods, nodes, and the loop that keeps them running.'],
          ['cicd', 'CI/CD', 'From a commit to live, by machine.'],
          ['deploys', 'Releasing without downtime', 'Rolling, blue-green and canary.'],
          ['serverless', 'Serverless', 'Code that runs only when it is called.'],
        ],
      ],
    ],
  },
  {
    id: 'net',
    name: 'Networking',
    prep: true,
    sections: [
      [
        'Networking',
        'butter',
        [
          ['tcpudp', 'TCP and UDP', 'Reliable or quick, and how to choose.'],
          ['ip', 'IP addresses', 'Addresses, subnets and NAT.'],
          ['dnsdeep', 'DNS in depth', 'From a name to an address, step by step.'],
          ['proxies', 'Proxies', 'Forward and reverse, and who each one hides.'],
          ['vpn', 'VPNs and firewalls', 'Private tunnels and guarded ports.'],
          ['browser', 'How a browser draws a page', 'From HTML to pixels.'],
        ],
      ],
    ],
  },
  {
    id: 'sec',
    name: 'Security',
    prep: true,
    sections: [
      [
        'Logins',
        'mint',
        [
          ['passwords', 'Storing passwords', 'Hashing, salt and why never to keep the real one.'],
          ['jwt', 'How JWT works', 'A signed pass, and how to check it.'],
          ['oauth', 'Sign in with Google (OAuth)', 'Let an app in without giving it your password.'],
          ['passkeys', 'Passkeys', 'Logging in with nothing to steal.'],
        ],
      ],
      [
        'Secrets and attacks',
        'hot',
        [
          ['public-key', 'Public key encryption', 'Two keys that undo each other.'],
          ['https', 'HTTPS', 'How two strangers agree on a secret.'],
          ['sql-injection', 'SQL injection', 'When input becomes a command.'],
          ['xss', 'Cross-site scripting', 'Someone else’s code on your page.'],
        ],
      ],
    ],
  },
  {
    id: 'ai',
    name: 'AI',
    prep: true,
    sections: [
      [
        'How models work',
        'lav',
        [
          ['llm', 'How AI chat models work', 'Tokens, attention and predicting what comes next.'],
          ['training', 'How a model learns', 'Guess, measure, adjust, repeat.'],
          ['embeddings', 'Embeddings', 'Meaning as a place on a map.'],
          ['hallucination', 'Why AI makes things up', 'Likely is not the same as true.'],
        ],
      ],
      [
        'Building with AI',
        'mint',
        [
          ['rag', 'RAG', 'Look it up first, then answer.'],
          ['vectordb', 'Vector databases', 'Search by meaning.'],
          ['finetune', 'Prompt, RAG or fine-tune', 'Three ways to change what a model does.'],
          ['tool-calling', 'Tool calling and MCP', 'How a model gets things done.'],
          ['agents', 'AI agents', 'Models that use tools and take steps.'],
          ['evals', 'Testing AI', 'How to know it got better.'],
          ['prompt-injection', 'Prompt injection', 'When a document gives orders.'],
        ],
      ],
      [
        'AI system design',
        'hot',
        [
          ['aichat', 'AI chat app', 'Streaming, history, cost and limits.'],
          ['aisearch', 'Ask your documents', 'RAG for a whole company.'],
          ['recs', 'Recommendations', 'Choose ten things out of millions.'],
        ],
      ],
    ],
  },
  {
    id: 'maths',
    name: 'Maths and logic',
    sections: [
      [
        'Chance',
        'butter',
        [
          ['birthday', 'The birthday surprise', '23 people, one shared birthday.'],
          ['monty-hall', 'The three doors', 'Why you should switch.'],
          ['bayes', 'What a positive test means', 'Rare things and false alarms.'],
        ],
      ],
      [
        'Reading numbers',
        'sky',
        [
          ['averages', 'Mean and median', 'One rich person in the room.'],
          ['correlation', 'Correlation and cause', 'Ice cream does not cause sunburn.'],
          ['exponential', 'Exponential growth', 'Slow, slow, then everything.'],
          ['percentages', 'Percentage traps', 'Down 50, up 50, not the same.'],
        ],
      ],
      ['Choices', 'hot', [['prisoners', 'The prisoner’s dilemma', 'Why good people end up worse off.']]],
    ],
  },
  {
    id: 'money',
    name: 'Money',
    sections: [
      [
        'Growing and shrinking',
        'mint',
        [
          ['compound-interest', 'Compound interest', 'Interest that earns interest.'],
          ['inflation', 'Inflation', 'The same note buys less.'],
          ['shares', 'What a share is', 'Owning a small piece of a company.'],
          ['index-funds', 'Index funds', 'A little of everything.'],
        ],
      ],
      [
        'Borrowing and safety',
        'peach',
        [
          ['loans', 'How loan EMIs work', 'Why the first years are mostly interest.'],
          ['credit-cards', 'Credit card interest', 'What paying the minimum really costs.'],
          ['insurance', 'How insurance works', 'Many people share one big risk.'],
          ['upi', 'How UPI works', 'Money that moves in seconds.'],
        ],
      ],
    ],
  },
  {
    id: 'mind',
    name: 'Mind',
    sections: [
      [
        'Learning',
        'lav',
        [
          ['forgetting', 'Why we forget', 'And how to remember for longer.'],
          ['multitasking', 'Multitasking', 'The cost of switching.'],
          ['habits', 'How habits form', 'Cue, action, reward, repeat.'],
          ['procrastination', 'Why we put things off', 'It is about feelings, not time.'],
        ],
      ],
      [
        'Thinking traps',
        'hot',
        [
          ['sunk-cost', 'Sunk cost', 'Staying because you already paid.'],
          ['anchoring', 'Anchoring', 'The first number pulls you.'],
          ['confirmation-bias', 'Confirmation bias', 'We notice what agrees with us.'],
        ],
      ],
    ],
  },
  {
    id: 'body',
    name: 'Body',
    sections: [
      [
        'How you work',
        'hot',
        [
          ['heart', 'The heart', 'Two pumps side by side.'],
          ['lungs', 'Breathing', 'From air to blood.'],
          ['eyes', 'How you see', 'Light, upside down, in colour.'],
          ['sleep', 'Sleep cycles', 'What happens through the night.'],
          ['muscles', 'How muscles grow', 'Pull, repair, adapt.'],
        ],
      ],
      [
        'Staying well',
        'mint',
        [
          ['vaccines', 'Vaccines', 'A rehearsal for the immune system.'],
          ['caffeine', 'Caffeine', 'It hides the tiredness, not the need.'],
        ],
      ],
    ],
  },
  {
    id: 'earth',
    name: 'Earth and space',
    sections: [
      [
        'Looking up',
        'sky',
        [
          ['sky-blue', 'Why the sky is blue', 'And why sunsets are red.'],
          ['moon-phases', 'Phases of the Moon', 'Same Moon, different light.'],
          ['eclipses', 'Eclipses', 'Three things in one line.'],
          ['orbits', 'Why satellites do not fall', 'They do, and they miss.'],
          ['black-holes', 'Black holes', 'Where not even light gets out.'],
          ['stars-life', 'The life of a star', 'From cold gas to a tiny, heavy core.'],
        ],
      ],
      [
        'Our planet',
        'mint',
        [
          ['seasons', 'Why we have seasons', 'It is the tilt, not the distance.'],
          ['tides', 'Tides', 'The Moon pulls the sea.'],
          ['earthquakes', 'Earthquakes', 'Plates that stick, then slip.'],
          ['monsoon', 'The monsoon', 'Hot land, wet wind.'],
        ],
      ],
    ],
  },
  {
    id: 'things',
    name: 'How things work',
    sections: [
      [
        'At home',
        'peach',
        [
          ['fridge', 'The fridge', 'It moves heat, it does not make cold.'],
          ['microwave', 'The microwave', 'Shaking water with waves.'],
          ['induction', 'Induction cooking', 'The pan heats itself.'],
          ['battery', 'Batteries', 'Ions one way, electrons the other.'],
          ['solar-panel', 'Solar panels', 'Light that pushes electrons.'],
        ],
      ],
      [
        'In your pocket',
        'lav',
        [
          ['gps', 'GPS', 'Four satellites and very good clocks.'],
          ['touchscreen', 'Touchscreens', 'Your finger changes a field.'],
          ['qr-code', 'QR codes', 'Readable even when damaged.'],
          ['noise-cancelling', 'Noise cancelling', 'Silence made from sound.'],
        ],
      ],
      ['Up in the air', 'sky', [['planes', 'How planes fly', 'Pushing air down.']]],
    ],
  },
  {
    id: 'art',
    name: 'Art and design',
    sections: [
      [
        'Seeing',
        'hot',
        [
          ['colour-wheel', 'The colour wheel', 'Which colours go together, and why.'],
          ['value-contrast', 'Light and dark', 'Why contrast matters more than colour.'],
          ['perspective', 'Perspective', 'Depth on flat paper.'],
        ],
      ],
      [
        'Arranging',
        'butter',
        [
          ['composition', 'Composition', 'Where to put the important thing.'],
          ['grouping', 'Grouping and space', 'How the eye makes sense of a page.'],
          ['type-basics', 'Choosing and pairing fonts', 'Letters that are easy to read.'],
          ['stitches', 'How yarn becomes fabric', 'Knitting and crochet, loop by loop.'],
        ],
      ],
    ],
  },
];

/** Every section of every area. */
export const TOPICS: Section[] = AREAS.flatMap((area) => area.sections);
