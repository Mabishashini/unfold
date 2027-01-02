import type { Check } from '.';

export const words: Record<string, [title: string, meaning: string, topic?: string]> = {
  'caching-deep-lfu': [
    'LFU (least frequently used)',
    'Removes the entry with the fewest uses. Redis keeps only a small, rough counter for each key, and lowers it with time when the key is not used.',
  ],
  'caching-deep-slru': [
    'Segmented LRU',
    'An LRU list cut into parts. Memcached moves entries between hot, warm and cold lists. MySQL’s buffer pool puts new pages in an “old” part first.',
  ],
  'caching-deep-caffeine': [
    'Caffeine',
    'A cache library for Java that lives inside one server’s memory. It counts uses in a small, rough table, and a new entry first gets a short chance in a little window.',
  ],
  'caching-deep-policy': [
    'maxmemory-policy',
    'allkeys-lru and allkeys-lfu may remove any key. The volatile ones remove only keys that have a TTL, and volatile-ttl starts with the key that expires soonest. Hosted Redis may have another default, so check yours.',
  ],
  'caching-deep-lease': [
    'Lease',
    'On a miss, the cache hands the reader a ticket. A delete cancels all open tickets, so a late save with an old ticket is refused. Facebook described this for Memcached. Comparing version numbers on each save is a similar fix.',
  ],
  'caching-deep-bloom': [
    'Bloom filter',
    'A small structure that answers “surely not here” or “maybe here”. It stops made-up ids before they reach the database. Random ids would also fill the cache with useless “not found” entries.',
  ],
  'indexes-page': [
    'Page',
    'The block of data a database reads at once: 8 KB in PostgreSQL, 16 KB in MySQL. How many keys fit depends on their size. The top levels usually stay in memory, so few steps touch the disk.',
    'memory-disk',
  ],
  'indexes-random': [
    'Random ids',
    'A fully random UUID lands on any page of the index, so many pages change. Ids that grow with time, such as UUID version 7, go mostly to the last page.',
    'unique-ids',
  ],
  'cdn-near': [
    'How you reach a near one',
    'Either DNS answers with the address of a nearby edge, or all edges share one address and the network’s routes lead you to a close one. The second way is called anycast.',
    'dnsdeep',
  ],
  'cdn-key': [
    'Cache key',
    'What makes one copy different from another. Usually the host and the address. Add only what really changes the answer, such as the language. Anything more splits the copies and lowers the hit rate.',
  ],
  'cdn-304': [
    '304 Not Modified',
    'An HTTP answer with no body: “your copy is still good”. The edge sends the ETag it holds in the If-None-Match header. Browsers do the same.',
  ],
  'cdn-shield': [
    'Origin shield',
    'One extra cache layer that all edges ask before the origin. It also joins identical requests that arrive while the first one is still on its way.',
  ],
};

export const quiz: Record<string, Check[]> = {
  caching: [
    [
      'With cache-aside, a key is not in the cache. What does the app do?',
      [
        'Read the database, then save a copy',
        'Wait until the cache fills itself',
        'Return an error and ask the user to retry',
        'Write an empty value to the database',
      ],
      'The app does the work itself: a miss costs one cache check, one database read and one save. The next reader gets a hit.',
      5,
    ],
    [
      '2,000 reads arrive each second. The hit rate rises from 90% to 95%. How many reads does the database lose?',
      ['From 200 to 100 a second', 'From 1,800 to 1,900 a second', 'From 200 to 190 a second', 'From 100 to 95 a second'],
      'Only misses reach the database. Misses fall from 10% to 5%, so its work is cut in half, not by 5%.',
      8,
    ],
    [
      'A server deletes the cached price first, and changes the database a moment later. What can go wrong?',
      [
        'A reader saves the old price again',
        'The database refuses the new price',
        'The cache keeps two prices for one key',
        'The next reader gets no price at all',
      ],
      'Between the two steps, a reader misses, reads the old price and saves it. Nothing deletes it after that, so it stays until the TTL ends.',
      12,
    ],
    [
      'A stock counter changes before almost every read. What does a cache bring here?',
      ['Mostly misses, and extra work', 'The same speed-up as for user names', 'A hit rate close to 50%', 'Fewer writes to the database'],
      'A copy is useful only when it is read again before it changes. Here each copy is out of date before its second read.',
      13,
    ],
    [
      'A sale banner is cached for 60 seconds. Once a minute, the database slows down for a moment. What fixes it?',
      ['Let one request rebuild the copy', 'Use a shorter TTL, such as 10 seconds', 'Give the cache more memory', 'Add an eviction rule such as LRU'],
      'All readers miss together when the copy expires. If one fetches and the others wait, the database sees one query. A shorter TTL makes it happen more often.',
      15,
    ],
  ],
  'caching-deep': [
    [
      'Why does an LRU cache need a hash map as well as a linked list?',
      [
        'To find an entry without walking the list',
        'To keep the entries sorted by name',
        'To count how many times each entry was used',
        'To keep a second copy in case one is lost',
      ],
      'The list keeps the order, but finding a key in it would mean walking along it. The map leads straight to the entry, so each step takes constant time.',
      1,
    ],
    [
      'Each night a backup reads every record once. In the morning, an LRU cache has almost no hits. What would help most?',
      ['A trial area for new entries', 'A longer TTL on every entry', 'Write-through instead of cache-aside', 'A random part in every TTL'],
      'The backup’s records pushed out the favourites. With a trial area, entries read only once never reach the safe part.',
      6,
    ],
    [
      'Redis is at its memory limit, and its eviction settings were never changed. What happens to the next SET?',
      ['It fails with an error', 'It removes the oldest key', 'It removes a random key', 'It is saved on disk instead'],
      'The default policy is noeviction, so nothing makes room. For a cache, choose a policy such as allkeys-lru.',
      8,
    ],
    [
      'A like counter uses write-back and saves every 10 seconds. The cache machine dies. What is lost?',
      ['Likes since the last save', 'All likes the post ever had', 'Nothing, the database has them all', 'Only the likes that were being read'],
      'With write-back, “done” means only that the cache has it. Anything not yet copied to the database dies with the cache.',
      11,
    ],
    [
      'Two servers change the same price. Each then writes its new price to the cache. Why is deleting the key safer?',
      [
        'Late deletes do not bring back old values',
        'A delete always reaches the cache first',
        'Deleting locks the row in the database',
        'A deleted key uses less memory than a price',
      ],
      'Writes can arrive in the wrong order and leave the older price behind. Two deletes give the same empty result in any order.',
      14,
    ],
  ],
  index: [
    [
      'A page of an index holds 100 keys. How many levels are needed to reach 1 million rows?',
      ['3', '10', '20', '10,000'],
      'Each level multiplies the reach by 100: 100, then 10,000, then 1 million. Wide pages keep the tree flat.',
      4,
    ],
    [
      'There is one index, on (city, age). Which search gets the least help from it?',
      ['Everyone aged 30', 'Everyone in Delhi', 'Everyone aged 30 in Delhi', 'Everyone in Delhi, sorted by age'],
      'The index is sorted by city first. People aged 30 are spread over all the cities, so there is no single place to jump to.',
      6,
    ],
    [
      'A query reads only email and name. What makes it skip the table completely?',
      ['An index on (email, name)', 'An index on email alone', 'A separate index on each of the two', 'An index on every other column'],
      'If the index holds all the columns, the answer is already there. With email alone, each match still needs a trip to the table for the name.',
      7,
    ],
    [
      'You add an index on “is_active”. 95% of users are active, and searching for active users is still a full scan. Why?',
      [
        'Reading all pages in order costs less',
        'The index is used only after a restart',
        'True and false cannot be indexed',
        'The index needs at least two columns',
      ],
      'With so many matches, the index would jump to the table again and again. The database compares both plans and picks the cheaper one.',
      9,
    ],
    [
      'Loading data is slow on a table with eight indexes. What is the most likely cause?',
      [
        'Each new row goes into eight more places',
        'Each new row first reads the whole table',
        'Indexes lock the table for all readers',
        'The eight indexes must have the same order',
      ],
      'One insert writes the table and every index, and full pages split on top of that. Remove the indexes that no query uses.',
      10,
    ],
  ],
  cdn: [
    [
      'Your page is slow for users on another continent, but fast near the server. What is the main cause?',
      ['The distance of each round trip', 'The speed of your own server code', 'Too few rows in the cache', 'A missing database index'],
      'Code runs at the same speed for everyone. Only the distance differs, and each trip over 14,000 km takes about 140 ms.',
      1,
    ],
    [
      'Each answer of an API is personal, so nothing may be stored. Can a CDN still make it faster?',
      ['Yes, connections are set up nearby', 'Yes, it stores the answers anyway', 'No, it only helps with stored files', 'No, it adds one more long trip'],
      'TCP and TLS finish at the nearby edge. Only the request itself makes the long trip, over a connection that is already open.',
      5,
    ],
    [
      'After a mail campaign, the hit rate drops. Every link has its own “?user=” tag. What do you change?',
      ['Leave the tag out of the cache key', 'Give every file a longer TTL', 'Purge all the edges once a day', 'Push the files out to every city early'],
      'The edge sees a new address for each user, so each one misses. Without the tag in the key, all of them share one copy.',
      6,
    ],
    [
      'Ravi opens “My orders” and sees Asha’s orders. Which mistake explains it?',
      [
        'Her page was stored as if it were public',
        'The photo files had no version in the name',
        'The edge was too far away from Ravi',
        'The copy expired before he opened it',
      ],
      'The edge looks at the address, not at who asks. A personal page needs Cache-Control: private or no-store.',
      7,
    ],
    [
      'A copy’s time is up, but the file has not changed. What does the origin send?',
      ['A short 304 answer', 'The whole file again', 'Nothing, the edge deletes it', 'A new name for the file'],
      'The edge asks whether its version is still right. A 304 says yes, so the old copy lives on and the file is not sent again.',
      8,
    ],
  ],
  'search-index': [
    [
      'What does an inverted index store for the word “rain”?',
      ['The pages that contain it', 'The first page that contains it', 'All the words found next to it', 'The full text of every page'],
      'It goes from word to pages, so a search reads one short list instead of all the text.',
      2,
    ],
    [
      'Pages are indexed with endings cut off, but searches are not cleaned. Ravi searches for “songs”. What happens?',
      [
        'No match, as the index holds “song”',
        'It works, but the results are slower',
        'It finds only pages that say “songs”',
        'It finds “song” and “songs” as usual',
      ],
      'The index no longer has the word “songs”. Pages and searches must be cleaned in the same way.',
      3,
    ],
    [
      'Someone searches “the kerala monsoon”. Why does “the” hardly change the order of the results?',
      ['It is on almost every page', 'It is the first word typed', 'It has only three letters', 'It is not a noun'],
      'A word that is everywhere tells pages apart very little, so its weight is near zero. Rare words decide the order.',
      6,
    ],
    [
      'A seller writes “cheap” 200 times on one page. With BM25, what does that bring?',
      [
        'Little more than a few times would',
        '200 times the points of one mention',
        'No points, as repeats are not counted',
        'First place for every search for “cheap”',
      ],
      'Each repeat adds less than the one before, and the points never pass a limit. The longer page also lowers each match.',
      7,
    ],
    [
      'The shop shows ₹599, but search still shows ₹499 from last week. The app writes to both stores. What is the best fix?',
      [
        'Feed search from the database’s changes',
        'Write to search first, then the database',
        'Let people search in the database only',
        'Show the lower of the two prices',
      ],
      'One of the two writes failed and nobody tried again. A worker that follows the database’s changes can retry until search has them.',
      11,
    ],
  ],
  geo: [
    [
      'Why is an index on latitude alone poor for finding shops within 1 km?',
      [
        'It finds a strip around the whole Earth',
        'Latitude cannot be sorted in an index',
        'Latitude changes when people move',
        'It finds only shops at the same longitude',
      ],
      'Shops at the same latitude can be on another continent. One sorted column narrows only one direction.',
      1,
    ],
    [
      'One café is at tf346t, another at tf346w. What can you say for sure?',
      ['They share a box about 5 km wide', 'They are less than 100 metres apart', 'They are in two different cities', 'They share a box about 1 km wide'],
      'The first five letters are the same, and five letters name a box of about 4.9 km. The sixth differs, so their smaller boxes differ.',
      3,
    ],
    [
      'Asha’s app searches only her own box. A chemist across the street is missing. Why?',
      [
        'The street is on the edge of two boxes',
        'The box has too many shops to read',
        'The chemist has no longitude saved',
        'The box became smaller near the equator',
      ],
      'Close places can lie on two sides of an edge. So read the 8 neighbours too, and then measure.',
      5,
    ],
    [
      'Shops fill the city and are rare in the desert. Why does a quadtree suit this map?',
      [
        'It cuts a square only when it is full',
        'It gives every square the same size',
        'It keeps the shops sorted by name',
        'It leaves out the empty parts of the map',
      ],
      'Busy squares are cut again and again, and empty land stays one big square. So each square holds a similar, small number of shops.',
      8,
    ],
    [
      'A food app must know which of 3,000 delivery areas covers an address. What fits best?',
      ['An R-tree, then an exact check', 'One geohash for each area', 'An index on the area’s name', 'The distance to each area’s centre'],
      'Areas are shapes of any form. The R-tree throws out most of them by their rectangles, and only a few need the exact check.',
      11,
    ],
  ],
};
