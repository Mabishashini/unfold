# Unfold

Tech ideas you can just watch, one short animation at a time.

Most explanations ask you to read a long post or sit through a long video. Unfold plays a short animated story instead: watch it once, see how the thing works, and pick up the real terms on the way. It starts with **system design**, for people preparing for interviews. More subjects will follow.

## What is in it

| Story              | Covers                                                           |
| ------------------ | ---------------------------------------------------------------- |
| Scaling up and out | Vertical and horizontal scaling, stateless servers, autoscaling  |
| Load balancing     | Round robin, least connections, IP hash, layer 4 and 7, failover |
| APIs               | REST, GraphQL, gRPC, WebSocket, pagination, idempotency          |
| Caching            | Cache-aside, eviction, TTL, invalidation, stampedes              |
| Database indexes   | Full scans, B-trees, composite and covering indexes, EXPLAIN     |
| Replication        | Leader and followers, lag, failover, split brain, quorum         |
| Caching, deeper    | Ten eviction rules, write strategies, famous problems            |

Every story has captions, a transcript, chapters and speeds from 0.5× to 2×. Tap a dotted word to see what it means. The simulations and interview questions are optional.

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
  main.ts        home page, pages and pop-ups
  player.ts      plays a story
  draw.ts        servers, caches, databases, moving requests
  stories/       one file for each story
  content/       topics, word meanings and interview questions
  play/          the optional caching simulations
test/            checks for stories and simulations
```

## Add a story

1. Copy a short file such as `src/stories/load-balancing.ts` and write your scenes.
2. Add it to `src/stories/index.ts`, using the topic's id from `src/content/topics.ts`.
3. Add its new words to `src/content/terms.ts` and its questions to `src/content/questions.ts`. The transcript is made from your captions.
4. Run `npm test`.

## License

MIT
