# Unfold syllabus

Ten new stories a week, for eighteen weeks. Each week has one theme, and most weeks end with a design question that puts it together. At first, weeks about everyday things take turns with weeks about big systems and security.

84 are “How it works”, 78 are concepts and 18 are design questions. They add to the 103 concepts already in the app.

Stories about a product, such as DynamoDB or Envoy, teach the idea first and use the product as the example, because the idea stays true when products change. They use only what the company or project has published.

**A story is added only when it is good.** It starts from the question below, shows the real mechanism, says what fails and why, links to the stories it builds on, and ends with a quiz. If a week has only seven good ones, seven are added and the rest move to the next week.

Tick a topic when it is live.

## Week 1: Writing together

|     | Topic                             | The question it answers                                          | Kind         |
| --- | --------------------------------- | ---------------------------------------------------------------- | ------------ |
| ☐   | How many people edit one document | Two people type in the same spot. Whose letter wins?             | How it works |
| ☐   | Operational transformation        | How does “insert at place 5” stay right when the text has moved? | Concept      |
| ☐   | CRDTs                             | How can copies edited offline always end up the same?            | Concept      |
| ☐   | Live cursors                      | How do you see someone else’s cursor move as it happens?         | How it works |
| ☐   | Undo in a shared document         | Why does undo remove your change and not theirs?                 | How it works |
| ☐   | Autosave                          | When is your work really safe, and what if the app closes?       | How it works |
| ☐   | Version history                   | How can it show last Tuesday’s text without saving every copy?   | How it works |
| ☐   | Shared design boards              | How do thirty people drag shapes on one board without a mess?    | How it works |
| ☐   | Normalisation                     | Why split one big table into several, and when not to?           | Concept      |
| ☐   | Design a shared text editor       | Put it together: servers, saving, offline, permissions.          | Design it    |

## Week 2: Inside the big databases

|     | Topic                    | The question it answers                                                  | Kind      |
| --- | ------------------------ | ------------------------------------------------------------------------ | --------- |
| ☐   | Inside Elasticsearch     | Why is search so quick, and why does a new item take a second to appear? | Concept   |
| ☐   | Inside DynamoDB          | How does it stay just as quick with a hundred times more data?           | Concept   |
| ☐   | Choosing a partition key | One famous user melts one server. How do you avoid that?                 | Concept   |
| ☐   | Inside Cassandra         | Why can any server take your write, and when do you read an old one?     | Concept   |
| ☐   | Inside Redis             | How does mostly one thread serve so many requests?                       | Concept   |
| ☐   | Inside PostgreSQL        | How do readers and writers stay out of each other’s way?                 | Concept   |
| ☐   | LSM trees                | Why are some databases so quick at writing?                              | Concept   |
| ☐   | The write-ahead log      | The power fails in the middle of a save. What survives?                  | Concept   |
| ☐   | Change data capture      | How do search and caches hear about every change in the database?        | Concept   |
| ☐   | Design a key-value store | Build a small DynamoDB: split, copy, repair.                             | Design it |

## Week 3: Paying

|     | Topic                      | The question it answers                                                          | Kind         |
| --- | -------------------------- | -------------------------------------------------------------------------------- | ------------ |
| ☐   | How UPI works              | What happens between tapping Pay and the tick? _(already drawn, needs its quiz)_ | How it works |
| ☐   | How a QR code works        | How does it still scan with a corner missing? _(already drawn, needs its quiz)_  | How it works |
| ☐   | Tap to pay                 | How can a card without a battery talk to a machine?                              | How it works |
| ☐   | How a card payment travels | Who says yes in those two seconds, and who takes a fee?                          | How it works |
| ☐   | Six-digit login codes      | How does the app know the code without the internet?                             | How it works |
| ☐   | Double-entry ledger        | How do payment companies make sure no rupee goes missing?                        | Concept      |
| ☐   | Webhooks                   | How does a shop learn that you paid after you closed the page?                   | Concept      |
| ☐   | SQL joins                  | How does a database put two tables together, step by step?                       | Concept      |
| ☐   | Keys and constraints       | How does the database itself refuse wrong data?                                  | Concept      |
| ☐   | Design a wallet            | A balance that is never wrong, even with two taps at once.                       | Design it    |

## Week 4: At the edge

|     | Topic                        | The question it answers                                                  | Kind      |
| --- | ---------------------------- | ------------------------------------------------------------------------ | --------- |
| ☐   | Envoy                        | What does one small proxy do for every request at a big company?         | Concept   |
| ☐   | Service mesh                 | How do hundreds of services get retries and encryption without new code? | Concept   |
| ☐   | What the edge does           | Why do big sites end your connection in a building near you?             | Concept   |
| ☐   | Anycast                      | How can one IP address be in a hundred places?                           | Concept   |
| ☐   | Two layers of load balancing | Why do big sites put one balancer in front of another?                   | Concept   |
| ☐   | Service discovery            | Servers come and go all day. How do others find them?                    | Concept   |
| ☐   | Retry storms and deadlines   | How do helpful retries take a whole system down?                         | Concept   |
| ☐   | Load shedding                | Why is it better to refuse some requests than to serve them all slowly?  | Concept   |
| ☐   | Surviving a DDoS attack      | How do you stay up when a million machines attack at once?               | Concept   |
| ☐   | Design a global front door   | From the user’s phone to the right service, anywhere in the world.       | Design it |

## Week 5: Messages and calls

|     | Topic                   | The question it answers                                     | Kind         |
| --- | ----------------------- | ----------------------------------------------------------- | ------------ |
| ☐   | One tick, two ticks     | How does your phone know the message arrived, and was read? | How it works |
| ☐   | End-to-end encryption   | How can the company carry your message but not read it?     | How it works |
| ☐   | Waking a sleeping phone | How does a message arrive when the app is closed?           | How it works |
| ☐   | How a video call works  | Why is it so quick when a film needs to buffer?             | How it works |
| ☐   | Why calls break up      | Lost packets, late packets, and how the app hides them.     | How it works |
| ☐   | Online and last seen    | How are millions of green dots kept up to date?             | How it works |
| ☐   | Emoji and letters       | How do 0s and 1s become every language, and a family emoji? | How it works |
| ☐   | How spam gets caught    | What gives a junk mail away?                                | How it works |
| ☐   | Observer pattern        | How do many parts of a program hear about one change?       | Concept      |
| ☐   | Design a video meeting  | One call with 100 people. Who sends what to whom?           | Design it    |

## Week 6: Security in the age of AI

|     | Topic                              | The question it answers                                          | Kind         |
| --- | ---------------------------------- | ---------------------------------------------------------------- | ------------ |
| ☐   | Scam messages written by AI        | The spelling is perfect now. What still gives them away?         | How it works |
| ☐   | Copied voices and faces            | Your boss calls and asks for money. How do you check?            | How it works |
| ☐   | One leaked password, many accounts | How do attackers try millions of logins, and what stops them?    | How it works |
| ☐   | Ransomware                         | How does one click lock a company, and what gets it back?        | How it works |
| ☐   | Zero trust                         | Why is “inside the office network” no longer safe enough?        | Concept      |
| ☐   | Secrets in code                    | A key was pushed to GitHub. What happens in the next minutes?    | Concept      |
| ☐   | Supply chain attacks               | You installed one small package. Who else did you let in?        | Concept      |
| ☐   | Patching in time                   | A weakness is made public. Why is it now a race?                 | Concept      |
| ☐   | Safe limits for AI agents          | What should an AI with your accounts never be able to do alone?  | Concept      |
| ☐   | Threat model an app                | Draw the system, ask what can go wrong, and fix the worst first. | Design it    |

## Week 7: AWS, piece by piece

|     | Topic                  | The question it answers                                            | Kind      |
| --- | ---------------------- | ------------------------------------------------------------------ | --------- |
| ☐   | Regions and zones      | What fails together, and how far apart should copies be?           | Concept   |
| ☐   | Virtual machines       | How does one real computer pretend to be twenty?                   | Concept   |
| ☐   | Private networks (VPC) | How do you hide a database from the whole internet?                | Concept   |
| ☐   | IAM                    | How does every request prove that it is allowed?                   | Concept   |
| ☐   | Erasure coding         | How does S3 lose almost nothing without storing three full copies? | Concept   |
| ☐   | SQS and SNS            | One message for one worker, or one for everyone?                   | Concept   |
| ☐   | Inside Lambda          | How does your code start on a machine it has never seen?           | Concept   |
| ☐   | Inside Aurora          | What if the database sends only its log to the disks?              | Concept   |
| ☐   | Infrastructure as code | How do you rebuild every server from one file?                     | Concept   |
| ☐   | Grow an app on AWS     | From one server to ten million users, one problem at a time.       | Design it |

## Week 8: Maps and delivery

|     | Topic                         | The question it answers                                                             | Kind         |
| --- | ----------------------------- | ----------------------------------------------------------------------------------- | ------------ |
| ☐   | How GPS works                 | How does the phone find itself just by listening? _(already drawn, needs its quiz)_ | How it works |
| ☐   | The fastest route             | How does it pick a way through millions of roads in a blink?                        | How it works |
| ☐   | A* search                     | What does Dijkstra gain from a good guess?                                          | Concept      |
| ☐   | Live traffic and arrival time | How does it know about the jam ahead?                                               | How it works |
| ☐   | Maps that load as you move    | Why do sharp squares appear one by one?                                             | How it works |
| ☐   | The moving bike on your order | How does a rider’s position glide on your screen?                                   | How it works |
| ☐   | Which rider gets your order   | Nearest is not always best. What does it weigh?                                     | How it works |
| ☐   | Query plans                   | How does a database choose the quick way, and how do you read it?                   | Concept      |
| ☐   | Trees for finding shapes      | How do you ask “which delivery zone am I in?”                                       | Concept      |
| ☐   | Design food delivery          | Orders, riders, live tracking, and a Friday night rush.                             | Design it    |

## Week 9: How big tech did it

|     | Topic                        | The question it answers                                                  | Kind      |
| --- | ---------------------------- | ------------------------------------------------------------------------ | --------- |
| ☐   | MapReduce                    | How do you count words across a thousand machines?                       | Concept   |
| ☐   | Stream processing            | How do you count things that never stop arriving, some of them late?     | Concept   |
| ☐   | Google File System           | How do you store a file bigger than any disk, on disks that break daily? | Concept   |
| ☐   | Bigtable                     | How did Google keep the web in one enormous table?                       | Concept   |
| ☐   | Spanner                      | How can a database agree on the time across the planet?                  | Concept   |
| ☐   | Borg                         | Who decides which of 10,000 machines runs your program?                  | Concept   |
| ☐   | Zanzibar                     | How does Google check “can you open this file” so fast?                  | Concept   |
| ☐   | Facebook’s cache             | How do you protect a database from billions of reads?                    | Concept   |
| ☐   | Netflix inside your provider | Why does the film come from a box at your internet company?              | Concept   |
| ☐   | Design an ad click counter   | Count every click once, quickly, and be able to prove it.                | Design it |

## Week 10: Music and video

|     | Topic                          | The question it answers                                            | Kind         |
| --- | ------------------------------ | ------------------------------------------------------------------ | ------------ |
| ☐   | Naming a song from ten seconds | How does it work in a noisy café?                                  | How it works |
| ☐   | How music files get small      | Which sounds can be thrown away without anyone noticing?           | How it works |
| ☐   | How video files get small      | Why send only what changed between two pictures?                   | How it works |
| ☐   | Live streams and their delay   | Why do your neighbours shout “goal” first?                         | How it works |
| ☐   | Noise cancelling               | How can more sound make silence? _(already drawn, needs its quiz)_ | How it works |
| ☐   | Wireless earbuds               | How do two separate buds stay in time?                             | How it works |
| ☐   | Automatic captions             | How does sound become text?                                        | How it works |
| ☐   | Fourier transform              | How do you split any sound into simple waves?                      | Concept      |
| ☐   | State pattern                  | Play, pause, loading. How do you keep them tidy in code?           | Concept      |
| ☐   | Design a music app             | Streaming, downloads, playlists and what to play next.             | Design it    |

## Week 11: Calls, mail and the internet

|     | Topic                      | The question it answers                                                 | Kind         |
| --- | -------------------------- | ----------------------------------------------------------------------- | ------------ |
| ☐   | How email travels          | Who passes your mail along, and where does it wait?                     | How it works |
| ☐   | Catching fake senders      | How does your mail app know it was not really your bank?                | How it works |
| ☐   | How a phone call connects  | How does the network find one phone among a billion?                    | How it works |
| ☐   | Calls over the internet    | How does your voice become packets, and back again in order?            | How it works |
| ☐   | How a text message arrives | Why does an SMS reach a phone with no data?                             | How it works |
| ☐   | Joining a Wi-Fi network    | What happens in the second before it says “connected”?                  | How it works |
| ☐   | NAT                        | How does a whole home share one internet address?                       | Concept      |
| ☐   | BGP                        | How do thousands of networks agree on a path, and what if one is wrong? | Concept      |
| ☐   | Ping and traceroute        | The site is slow. Where exactly is the problem?                         | Concept      |
| ☐   | Design an email service    | Sending, storing, searching and spam, for a billion inboxes.            | Design it    |

## Week 12: Photos

|     | Topic                     | The question it answers                                  | Kind         |
| --- | ------------------------- | -------------------------------------------------------- | ------------ |
| ☐   | How JPEG shrinks a photo  | Why does a heavily saved photo turn into blocks?         | How it works |
| ☐   | Night mode                | How do many dark photos make one bright one?             | How it works |
| ☐   | Face unlock               | How does it know you, and not a photo of you?            | How it works |
| ☐   | Blurred backgrounds       | How does a flat picture know what is far away?           | How it works |
| ☐   | Searching photos by words | How does “dog on a beach” find it with no labels?        | How it works |
| ☐   | Finding duplicate photos  | How do you spot the same picture in another size?        | How it works |
| ☐   | How AI draws a picture    | How does it get from pure noise to a cat?                | How it works |
| ☐   | Uploads that continue     | Your train enters a tunnel. Why doesn’t it start again?  | How it works |
| ☐   | Decorator pattern         | How do you stack features like photo filters?            | Concept      |
| ☐   | Design a photo app        | Uploads, sizes, sharing and search for a billion photos. | Design it    |

## Week 13: Search and typing

|     | Topic                           | The question it answers                                | Kind         |
| --- | ------------------------------- | ------------------------------------------------------ | ------------ |
| ☐   | Suggestions while you type      | How do they appear before you finish the word?         | How it works |
| ☐   | Autocorrect                     | How does it guess the word you meant?                  | How it works |
| ☐   | Swipe typing                    | How does a squiggle become a word?                     | How it works |
| ☐   | How a search engine finds pages | Who reads the whole web, and how often?                | How it works |
| ☐   | PageRank                        | How can links vote for a page?                         | Concept      |
| ☐   | Instant translation             | Why is word by word not enough?                        | How it works |
| ☐   | “Hey” and it wakes up           | How does it listen all day without sending everything? | How it works |
| ☐   | Bloom filter                    | How can a tiny list say “definitely not here”?         | Concept      |
| ☐   | Spotting copied pages           | How can it tell that two pages say the same thing?     | How it works |
| ☐   | Design search suggestions       | Fast, fresh, and safe to show to everyone.             | Design it    |

## Week 14: Shopping online

|     | Topic                        | The question it answers                                     | Kind         |
| --- | ---------------------------- | ----------------------------------------------------------- | ------------ |
| ☐   | The last item in stock       | Two people tap Buy at once. Who gets it?                    | How it works |
| ☐   | Surviving a flash sale       | How does a site stay up when everyone arrives at 12:00?     | How it works |
| ☐   | Your basket on every device  | Where does it live before you sign in?                      | How it works |
| ☐   | Coupons and offers           | How are hundreds of changing rules checked quickly?         | How it works |
| ☐   | Two versions of one page     | How do sites test which button works better?                | How it works |
| ☐   | Switching features on slowly | How does a new feature reach only 1% of people?             | How it works |
| ☐   | Where is my parcel           | How do so many scans become one clear timeline?             | How it works |
| ☐   | Strategy pattern             | How do you swap one rule for another without a pile of ifs? | Concept      |
| ☐   | Event sourcing               | What if you save every change instead of the latest value?  | Concept      |
| ☐   | Design an online shop        | Catalogue, stock, orders and payment, and what can fail.    | Design it    |

## Week 15: Staying safe

|     | Topic                       | The question it answers                                            | Kind         |
| --- | --------------------------- | ------------------------------------------------------------------ | ------------ |
| ☐   | Password managers           | How can it keep all your passwords and not know them?              | How it works |
| ☐   | Was my password leaked      | How can a site check it without seeing it?                         | How it works |
| ☐   | What private browsing hides | And what it does not.                                              | How it works |
| ☐   | Why ads follow you          | How does one shop’s page know about another?                       | How it works |
| ☐   | “I’m not a robot”           | What does a tick box really check?                                 | How it works |
| ☐   | Fake website warnings       | How does the browser know so quickly?                              | How it works |
| ☐   | Cookies and sessions        | How does a site remember you between two clicks?                   | Concept      |
| ☐   | CSRF                        | How can another site press a button as you, and how is it stopped? | Concept      |
| ☐   | Roles and permissions       | Who may do what, and where should it be checked?                   | Concept      |
| ☐   | Design a login system       | Sign-up, sessions, resets, and attacks at every step.              | Design it    |

## Week 16: Inside your phone

|     | Topic                               | The question it answers                                                       | Kind         |
| --- | ----------------------------------- | ----------------------------------------------------------------------------- | ------------ |
| ☐   | How a touchscreen works             | How does glass feel a finger but not a pen? _(already drawn, needs its quiz)_ | How it works |
| ☐   | How a battery works                 | Why does it fade after two years? _(already drawn, needs its quiz)_           | How it works |
| ☐   | How Wi-Fi shares the air            | Why does it slow down in a crowd?                                             | How it works |
| ☐   | Moving between towers               | Why doesn’t your call drop on the train?                                      | How it works |
| ☐   | The internet under the sea          | How does a message cross an ocean?                                            | How it works |
| ☐   | Small app updates                   | Why is a big app’s update only a few MB?                                      | How it works |
| ☐   | Why apps open slowly the first time | What is it doing in that second?                                              | How it works |
| ☐   | CPU scheduling                      | How does one core look busy with fifty apps?                                  | Concept      |
| ☐   | Network layers                      | How does each layer wrap the one above it?                                    | Concept      |
| ☐   | HTTP/1.1, 2 and 3                   | What changed, and why did the web need it?                                    | Concept      |

## Week 17: AI you use

|     | Topic                            | The question it answers                                            | Kind         |
| --- | -------------------------------- | ------------------------------------------------------------------ | ------------ |
| ☐   | Tokens                           | Why does AI see pieces of words, and why does it miscount letters? | Concept      |
| ☐   | Attention                        | How does it know what “it” refers to?                              | Concept      |
| ☐   | Answers that appear word by word | Is it typing, or still thinking?                                   | How it works |
| ☐   | How AI remembers you             | Where do its memories go between chats?                            | How it works |
| ☐   | AI that helps you code           | How does it know your project?                                     | How it works |
| ☐   | AI that runs on your phone       | How do you shrink a huge model?                                    | How it works |
| ☐   | Computer voices                  | How did they stop sounding like robots?                            | How it works |
| ☐   | Temperature                      | Why do you get a different answer every time?                      | Concept      |
| ☐   | MCP                              | How do AI apps plug into other tools?                              | Concept      |
| ☐   | Design an AI customer helper     | Your documents, safe actions, and a person when needed.            | Design it    |

## Week 18: Building it well

|     | Topic                      | The question it answers                                               | Kind         |
| --- | -------------------------- | --------------------------------------------------------------------- | ------------ |
| ☐   | SOLID                      | Five habits that keep code easy to change, each shown breaking first. | Concept      |
| ☐   | Factory pattern            | Who should decide which object to make?                               | Concept      |
| ☐   | Kinds of tests             | Unit, integration, end to end: what does each one catch?              | Concept      |
| ☐   | Load testing               | How do you find the breaking point before your users do?              | Concept      |
| ☐   | Raft                       | How do servers agree when some of them fail?                          | Concept      |
| ☐   | CQRS                       | Why keep one model for writing and another for reading?               | Concept      |
| ☐   | Backups and recovery       | The database is deleted. How much is lost, and for how long?          | How it works |
| ☐   | Breaking things on purpose | Why do big companies switch off their own servers?                    | How it works |
| ☐   | Design a parking lot       | The classic class design question, done cleanly.                      | Design it    |
| ☐   | Design a lift              | How do four lifts decide who goes where?                              | Design it    |

## Ideas for later

How airline seats get prices, how satellites give internet, how a smartwatch measures a heartbeat, how online games hide lag, how a printer places ink, how blockchains agree, how voting machines are checked, how weather is predicted, how 3D films work, how a browser plays games, how electric cars charge, how an aeroplane flies (already drawn).
