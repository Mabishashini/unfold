import type { TERMS } from '../content/terms';
import type { Check } from '.';

export const words: typeof TERMS = {
  'scaling-wait': [
    'Why busy means slow',
    'In the simplest model, one answer takes its work time divided by the free share of the server. With 10 ms of work: 20 ms when it is 50% busy, 100 ms at 90%, 200 ms at 95%. Real servers differ, but the curve has the same shape.',
  ],
  'scaling-spare': [
    'Spare room',
    'Also called N+1: if the work needs N servers, run one more. To lose one of three servers safely, each must stay under two thirds busy.',
  ],
  'api-idempotent': [
    'Idempotent',
    'Doing it again changes nothing more. By the rules of HTTP, GET, PUT and DELETE are idempotent and POST is not. The server must really be written that way.',
    'idem',
  ],
  'api-n1': [
    'N+1 problem',
    'One query for a list, then one more for each of its N items. It also happens in REST servers and database libraries. In GraphQL, a tool such as DataLoader collects the ids and asks for them together.',
  ],
  'api-compat': [
    'Breaking change',
    'A change that stops old clients from working: removing or renaming a field, changing its type, or making a new input required. If you must, offer a second version, such as /v2, and tell people when the first one ends.',
  ],
  'estimate-bits': [
    'Bits and bytes',
    'A byte is 8 bits. Files are counted in bytes (MB), networks in bits per second (Mbit/s). A 100 Mbit/s line moves at most 12.5 MB a second.',
  ],
  'estimate-little': [
    'Little’s law',
    'Busy workers = requests a second × seconds each one takes. 3,000 × 0.1 = 300. If each request becomes twice as slow, you need twice as many workers for the same traffic.',
  ],
};

export const quiz: Record<string, Check[]> = {
  'design-answer': [
    [
      'The interviewer says: “Design a site for sharing text.” What should you do first?',
      ['Ask what it must do and skip', 'Draw the main boxes quickly', 'Choose between SQL and NoSQL', 'Work out the storage for five years'],
      'Everything else depends on what the site must do. Ravi drew first, and found out after 20 minutes that texts must expire.',
      3,
    ],
    [
      'Your design gets 2 million new notes a day. About how many writes is that each second?',
      ['20', '2', '200', '2,000'],
      'A day is about 100,000 seconds. 2,000,000 divided by 100,000 is 20, so one database can take it.',
      4,
    ],
    [
      'You want to add a cache to your drawing. What is the best reason to give?',
      [
        'One text gets 50,000 reads a second',
        'Large companies always have a cache',
        'A cache makes any design look complete',
        'The database may be slow one day',
      ],
      'A box earns its place when a number asks for it. Without a number, the cache only adds work, such as removing old copies.',
      8,
    ],
    [
      'The server says “saved” as soon as the main database has the text. The main one dies a moment later. What can happen?',
      ['The newest texts are lost', 'Every saved text is lost', 'Nothing, the copy has it all', 'Old texts come back to life'],
      'The copy is a little behind, so it may miss the last texts. Waiting for the copy before saying “saved” closes this gap.',
      11,
    ],
    [
      '“What if there are ten times more users?” What is a strong first step?',
      [
        'Multiply the numbers, find what is too small',
        'Add ten times more of every box',
        'Start again with a microservices design',
        'Say that the cloud will handle it',
      ],
      'Only some parts reach their limit. In the story, reads and storage were fine, and the table had to be split.',
      12,
    ],
  ],
  scaling: [
    [
      'One server can finish 500 requests a second, and 600 arrive. What happens if this goes on?',
      ['The queue keeps growing', 'The queue stays at 100', 'The server speeds up', 'Each user waits a little, equally'],
      'Every second leaves 100 more waiting. The queue never empties, so the wait grows until requests fail.',
      1,
    ],
    [
      'A server goes from 90% busy to 95% busy. What happens to the time for one answer?',
      ['It about doubles', 'It grows by 5%', 'It stays the same', 'It falls a little'],
      'In the simple model it goes from 100 ms to 200 ms. Close to full, a small rise in load makes a big rise in waiting.',
      2,
    ],
    [
      'Four servers are each 80% busy, and one dies. What happens to the other three?',
      ['They need about 107%, and fail', 'They go to 90%, and survive', 'They stay at 80%, as before', 'They go to 100%, and are fine'],
      'The work is 4 × 80 = 320. Shared by three, that is about 107 each, more than a server has.',
      7,
    ],
    [
      'After you add a second server, people are logged out at random. What is the likely cause?',
      [
        'Logins are kept in one server’s memory',
        'The load balancer is too slow for logins',
        'The second server has too little memory',
        'The health check deletes the old logins',
      ],
      'The next request may land on the server that does not know the person. Keep logins in a shared store, and any server can answer.',
      8,
    ],
    [
      'You go from three servers to six, but the app finishes no more requests. What do you check first?',
      ['Whether the database is full', 'Whether six is an even number', 'Whether the servers are too big', 'Whether autoscaling is switched on'],
      'All servers share one database. When it is full, more servers only send it more waiting work.',
      11,
    ],
  ],
  api: [
    [
      'An app sends the same PUT /users/1 three times. What is the result?',
      ['The same as sending it once', 'Three users with the same name', 'An error on the second try', 'The user is changed, then removed'],
      'PUT replaces the thing at that URL. Replacing it again with the same data changes nothing more.',
      4,
    ],
    [
      'A call comes back with 400. What should the app do?',
      ['Correct the request, then send it', 'Send the same request again', 'Wait ten seconds, then send it again', 'Send it to another server'],
      '4xx means that something in the request is wrong. The same request will get the same answer. Waiting helps only with 429 and 503.',
      6,
    ],
    [
      'A GraphQL page shows 20 posts with their authors, and the database gets 21 queries. What is the fix?',
      ['Fetch all the authors in one query', 'Ask for fewer fields of each author', 'Send 20 smaller GraphQL requests', 'Use PUT instead of a query'],
      'One query fetches the posts, then one per author. Collecting the ids makes it 2 queries. Fewer fields would still be 21.',
      9,
    ],
    [
      'Page 1 of a list is fast, but page 5,000 is very slow. What is the likely cause?',
      ['An offset reads all skipped rows', 'Later rows are stored on slower disks', 'A cursor has become too long', 'Each page holds more rows than the last'],
      'The database must step over every earlier row. A cursor lets the index jump straight to the right place.',
      12,
    ],
    [
      'You want to call the field “phone” by a better name, “mobile”. Old apps still use “phone”. What is safest?',
      ['Send both names for a while', 'Rename it, and tell users to update', 'Rename it late at night', 'Send “mobile” and return a 500 code'],
      'Old apps ignore the new field and still find the old one. Remove “phone” only when those apps are gone.',
      13,
    ],
  ],
  request: [
    [
      'You opened a site a minute ago and open it again. Where does its IP address most likely come from?',
      ['A copy saved in the browser', 'The root DNS servers', 'The site’s own DNS server', 'The TLS certificate'],
      'The answer was saved on the way back, and its TTL has not ended. So the lookup stops at the first place that remembers.',
      4,
    ],
    [
      'One round trip to a server takes 100 ms. TCP, then TLS, then the page: when does the page start to arrive?',
      ['After about 300 ms', 'After about 100 ms', 'After about 30 ms', 'After about 900 ms'],
      'Three steps, one trip each: 3 × 100 ms. HTTP/3 joins the first two and would need about 200 ms.',
      7,
    ],
    [
      'Your code answers in 20 ms, but users in another continent wait 600 ms. What helps most?',
      ['Answer from a server near them', 'Make the code twice as fast', 'Use a server with more memory', 'Buy a faster database'],
      'Twice as fast code saves 10 ms. Nearly all of the wait is distance, so a CDN nearby saves far more.',
      7,
    ],
    [
      'The HTML has arrived, but the screen stays empty for two seconds. What is the most likely reason?',
      ['A style file is still loading', 'A photo is still loading', 'DNS is still looking for the name', 'The TCP handshake is not finished'],
      'The browser waits for the styles before it draws. A missing photo only leaves a gap. DNS and TCP were done before the HTML came.',
      9,
    ],
    [
      'Users see “502 Bad Gateway”. Where do you look first?',
      ['The app servers behind the balancer', 'The user’s Wi-Fi connection', 'The DNS records of the site', 'The certificate of the site'],
      'Something answered with a 502, so the name, network and certificate worked. The balancer got no good answer from an app server.',
      11,
    ],
  ],
  estimate: [
    [
      'One worker needs 100 ms for each request. You go from 10 workers to 20. What changes?',
      ['More requests finish each second', 'Each request takes only 50 ms', 'Each request takes 200 ms', 'Nothing, until there are 100 workers'],
      'Throughput doubles from 100 to 200 a second. Latency stays at 100 ms, because each request still needs the same work.',
      1,
    ],
    [
      'A page makes 20 calls, one after another, to a server 200 ms away. How long do they take?',
      ['4 seconds', '200 ms', '400 ms', '40 seconds'],
      '20 × 200 ms is 4,000 ms. One call that asks for all 20 things would take about 200 ms.',
      3,
    ],
    [
      'Your average answer takes 60 ms, but some people complain. Which number shows their problem?',
      ['The p99 time', 'The average of a longer period', 'The requests in a day', 'The fastest answer'],
      'A few very slow answers hardly move the average. p99 looks at the slow end, where these people are.',
      4,
    ],
    [
      'An app gets 500 million requests a day. About how many is that each second, on average?',
      ['5,000', '500', '50,000', '500,000'],
      'Divide by 100,000, the rough number of seconds in a day: cross out five zeros. For the peak, plan about 15,000.',
      6,
    ],
    [
      'You send 500 MB each second. How much is that for the network?',
      ['4 gigabits a second', '500 megabits a second', '5 gigabits a second', '62 megabits a second'],
      'One byte is 8 bits: 500 × 8 is 4,000 megabits. Forgetting the 8 makes you plan a pipe that is far too small.',
      9,
    ],
  ],
  microservices: [
    [
      'Four teams share one program. One team’s test fails. Why does everyone have to wait?',
      ['They all go out in one release', 'They all use the same language', 'The program is too slow to test', 'Calls between the parts cross a network'],
      'One program means one release. If one part is not ready, the good changes of the others wait with it.',
      2,
    ],
    [
      'A request needs 10 services, and each works 99.9% of the time. How often does the whole request work?',
      ['About 99%', 'About 99.9%', 'About 90%', 'About 99.99%'],
      'All ten must work, so the small failures add up: ten times 0.1% is about 1%. More services in a row means more risk.',
      4,
    ],
    [
      'Sending an email is slow and sometimes fails. It must not stop people from ordering. What fits best?',
      [
        'Orders writes an event, Email reads it',
        'Orders calls Email, and waits longer',
        'Orders and Email share one table',
        'Email must confirm before each order',
      ],
      'The event stays in the log until Email can read it. Waiting longer would still make the buyer wait when Email is down.',
      5,
    ],
    [
      'A company has a service for screens, one for rules and one for data. Every small feature needs all three. What went wrong?',
      ['It was cut by layer', 'It has too few services', 'It needs a faster network', 'It should share one database'],
      'A feature usually goes through all layers of one business area. Cut by area, and the change stays inside one service.',
      7,
    ],
    [
      'You move Payments out of a running monolith. What is the safest way to begin?',
      ['Send it 1% of the payment calls', 'Switch all calls over at night', 'Delete the old code, then test', 'Move all four parts together'],
      'With 1%, a mistake hurts few people, and the gateway can send the calls back. The old code must stay until the new part has proved itself.',
      9,
    ],
  ],
  realtime: [
    [
      '60,000 apps each ask for news every 10 seconds. How many requests is that each second?',
      ['6,000', '600', '60,000', '600,000'],
      '60,000 divided by 10 is 6,000 every second, even when there is no news at all.',
      2,
    ],
    [
      'An AI chat app shows an answer word by word. Only the server sends. What is the simplest good fit?',
      ['Server-sent events', 'Polling every 5 seconds', 'A WebSocket for each word', 'Push notifications'],
      'One HTTP answer that stays open is enough when only the server speaks. Polling would show the words in late jumps.',
      4,
    ],
    [
      'A server counts 50,000 open lines, but many of those phones lost their signal an hour ago. What is missing?',
      ['A regular ping', 'A faster network', 'A second database', 'A longer message'],
      'A phone that loses signal cannot say goodbye. Only a ping without an answer tells the server that the line is dead.',
      6,
    ],
    [
      'Chat works with one server. With three servers, some messages never arrive. What is the likely cause?',
      ['The other person is on another server', 'The messages are too long for three', 'WebSocket allows only one server', 'The phones have stopped polling'],
      'Each line lives on one server. News must be published to all servers, so that the one holding the person can pass it on.',
      7,
    ],
    [
      'A million people watch the same score. Three seconds late is fine. What is the cheapest good design?',
      ['Polling an answer kept by a CDN', 'One WebSocket for each person', 'Long polling straight to the database', 'A push notification every second'],
      'Everyone gets the same answer, so a CDN can give it to all. A million open lines would cost much more for the same result.',
      9,
    ],
  ],
};
