# Unfold

Tech ideas you can just watch, one short animation at a time.

Most explanations ask you to read a long post or sit through a long video. Unfold plays a short animated story instead: watch it once, see how the thing works, and pick up the real terms on the way. It started with **system design**, for people preparing for interviews, and is growing into other subjects.

## What is in it

| Subject           | For example                                                                    |
| ----------------- | ------------------------------------------------------------------------------ |
| System design     | Scaling, caching, sharding, queues, and full designs such as chat and payments |
| Coding interviews | Big O, hash tables, trees, graphs, dynamic programming                         |
| Computers         | Processors, memory, threads, deadlock, Git                                     |
| Cloud             | Docker, Kubernetes, CI/CD, serverless                                          |
| Networking        | IP, DNS, TCP and UDP, proxies, how a browser draws a page                      |
| Security          | Passwords, OAuth, HTTPS, passkeys                                              |
| AI                | How models work and learn, RAG, agents, testing AI                             |

The app itself is small. The build cuts every story into its own file (see `stories-plugin.ts`), and a phone fetches a story when somebody opens it. The service worker keeps opened stories for offline use, and “Save all stories for offline” in the You tab keeps all of them. Adding a story is still just adding one file to `src/topics`.

What comes next is in [SYLLABUS.md](SYLLABUS.md). Finished stories on other subjects wait in `later/` and are not shown in the app.

Stories link to each other: when a scene touches something that has its own story, you can go deeper and come back to the same moment.

Each scene shows its sentence first and waits. People press Play to watch, and then Replay or Next, so nobody is rushed. Every story has captions, a transcript, chapters and speeds from 0.5× to 2×. Tap a dotted word to see what it means. The simulations and interview questions are optional.

Unfold remembers what you have watched and where you stopped. This stays in your browser, unless a server is set up and you sign in. There is a concept of the day and a streak drawn as a constellation: each day you finish a lesson (the story and its quiz) lights one star, each further lesson that day adds a fold to it, and each full week completes a new shape. Points, levels and badges come from the same progress. You can also install it on a phone or computer, and it works offline.

## Run it

You need Node 22 or newer.

```sh
npm install
npm run dev
```

| Command          | What it does                          |
| ---------------- | ------------------------------------- |
| `npm run dev`    | Start the site on your computer       |
| `npm test`       | Check every story and simulation      |
| `npm run build`  | Check the types and build into `dist` |
| `npm run format` | Tidy the code                         |

## How the animations work

There is no animation library. Each scene is a function that takes the number of seconds since it started and returns the picture for that moment as SVG:

```ts
(s) => app(s) + db(180, s) + go(s, 0.6, 1.7, A, MID, 'user:1 ?');
```

Because the picture depends only on the time, pausing, slowing down and jumping around all come for free, and tests can check every moment of every story.

## Where things are

```
src/
  main.ts        pages and pop-ups
  home.ts        the three tabs: today, the learning path, and you
  player.ts      plays a story
  game.ts        points, levels, badges and kind words
  sky.ts         stars, constellations and the month
  party.ts       the celebration after a story
  progress.ts    what has been watched, kept in the browser
  days.ts        streaks and the concept of the day
  account.ts     signing in and saving progress to the server
  config.ts      which server to use, if any
  theme.ts       light sky and night sky
  search.ts      finding a topic
  install.ts     installing and offline use, with public/sw.js
  draw.ts        servers, caches, databases, moving requests
  topics/        one file for each topic: its story, words and questions
  stories/       the first stories, plus kit.ts and shapes.ts with shared shapes
  content/       topics, word meanings and interview questions
  play/          the optional caching simulations
server/          the database, and how to set it up
test/            checks for stories, progress and simulations
```

## Add a story

1. Add the topic to `src/content/topics.ts`.
2. Copy a short file such as `src/topics/algo/binary-search.ts` to `src/topics/<subject>/<id>.ts`. It holds the scenes, the words to tap and the questions, and is picked up by itself. The transcript is made from your captions.
3. To let people branch off, put the id of another topic at the end of a scene.
4. Run `npm test`.

## Daily concept and word

Every phone works out the same concept and word from the date, so there is nothing to choose or to run each day. After adding a topic or a word, run `npm run dates`. It writes down the day each new one joins, so today's choice and past ones never change, and nothing repeats until everything has had its turn.
