/** One topic: its id (also the name of its story, once it has one), title and one-line summary. */
export type Topic = [id: string, title: string, summary: string];
export type Section = [name: string, color: string, topics: Topic[]];

const SYSTEM_DESIGN: Section[] = [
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

/** A subject, such as networking. The home page shows one at a time. */
export type Area = { id: string; name: string; sections: Section[] };
export const AREAS: Area[] = [
  { id: 'design', name: 'System design', sections: SYSTEM_DESIGN },
  {
    id: 'cloud',
    name: 'Cloud',
    sections: [
      [
        'Cloud and DevOps',
        'sky',
        [
          ['k8s', 'How Kubernetes works', 'Pods, nodes, and the loop that keeps them running.'],
          ['docker', 'How Docker works', 'Images, layers and containers.'],
          ['cicd', 'CI/CD', 'From a commit to live, by machine.'],
          ['serverless', 'Serverless', 'Code that runs only when it is called.'],
        ],
      ],
    ],
  },
  {
    id: 'net',
    name: 'Networking',
    sections: [
      [
        'Networking',
        'butter',
        [
          ['tcpudp', 'TCP and UDP', 'Reliable or quick, and how to choose.'],
          ['ip', 'IP addresses', 'Addresses, subnets and NAT.'],
          ['dnsdeep', 'DNS in depth', 'From a name to an address, step by step.'],
          ['vpn', 'VPNs and firewalls', 'Private roads and guarded doors.'],
        ],
      ],
    ],
  },
  {
    id: 'sec',
    name: 'Security',
    sections: [
      [
        'Logins and security',
        'mint',
        [
          ['jwt', 'How JWT works', 'A signed pass, and how to check it.'],
          ['oauth', 'Sign in with Google (OAuth)', 'Let an app in without giving it your password.'],
          ['https', 'HTTPS', 'How two strangers agree on a secret.'],
          ['passwords', 'Storing passwords', 'Hashing, salt and why never to keep the real one.'],
        ],
      ],
    ],
  },
  {
    id: 'ai',
    name: 'AI',
    sections: [
      [
        'AI concepts',
        'lav',
        [
          ['llm', 'How AI chat models work', 'Tokens, attention and predicting what comes next.'],
          ['rag', 'RAG', 'Look it up first, then answer.'],
          ['agents', 'AI agents', 'Models that use tools and take steps.'],
          ['vectordb', 'Vector databases', 'Search by meaning.'],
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
];

/** Every section of every area. */
export const TOPICS: Section[] = AREAS.flatMap((area) => area.sections);
