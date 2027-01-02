import type { Check } from '.';

export const quiz: Record<string, Check[]> = {
  'big-o': [
    [
      'A function loops over n users, and after that loops over the same n users again. What is its Big O?',
      ['O(n)', 'O(n²)', 'O(2n²)', 'O(log n)'],
      'One loop after another adds: n + n is 2n, and Big O drops the 2. Only a loop inside a loop multiplies.',
      4,
    ],
    [
      'An O(n²) report takes 2 seconds for 1,000 orders. About how long will 3,000 orders take?',
      ['18 seconds', '6 seconds', '8 seconds', '2,000 seconds'],
      'Three times the data means 3 × 3 = 9 times the pairs, so about 18 seconds. 6 seconds would be O(n).',
      2,
    ],
    [
      'An O(log n) search needs 20 steps for a million items. How many for two million?',
      ['About 21', 'About 40', 'About 400', 'About a million'],
      'The first cut brings two million back to one million. So doubling the data adds only one step.',
      5,
    ],
    [
      'You always sort lists of 8 items. A simple O(n²) sort beats the O(n log n) one. Why can that be?',
      [
        'Its steps are cheaper, and n is tiny',
        'Its Big O is better for small lists',
        'Big O only counts memory, not time',
        'The computer skips half of its steps',
      ],
      'Big O hides the cost of one step. With few items, cheap steps can matter more than how fast the work grows.',
      9,
    ],
    [
      'A test searches for the first item and finds it in one step. What does that tell you about the search?',
      ['Only its best case', 'Its worst case is O(1)', 'Its average is one step', 'It works by halving'],
      'The first item is the luckiest input. The last item, or one that is missing, makes the same code check everything.',
      10,
    ],
  ],
  'arrays-lists': [
    [
      'An array starts at address 2000 and each item takes 8 bytes. Where is item 5, counting from 0?',
      ['2040', '2005', '2032', '2048'],
      'Start + position × size: 2000 + 5 × 8 = 2040. This one sum is why an array can jump to any item.',
      1,
    ],
    [
      'Adding to the end of an array is normally quick. Now and then one add is very slow. What is happening?',
      [
        'Everything is copied to a bigger array',
        'All items move one place to the right',
        'The array is being sorted again',
        'The links are being followed to the end',
      ],
      'The spare room is used up, so a bigger array is made and all items are copied. Moving one place happens when you add at the front.',
      3,
    ],
    [
      'Someone makes the array grow by 1 place each time it is full. What happens with many adds?',
      ['The total copying grows like n²', 'The total copying grows like n', 'Each add still costs O(1) on average', 'Reading an item becomes O(n)'],
      'Every add now copies everything before it: 1 + 2 + 3 and so on. Doubling leaves so much room that copying stays rare.',
      4,
    ],
    [
      'You must add up a million numbers. Both structures need a million steps. Why is the array usually quicker?',
      [
        'One memory load brings many neighbours',
        'An array stores the sum in advance',
        'An array skips the numbers that are zero',
        'A list must be sorted before the walk',
      ],
      'Memory is loaded in blocks, and array items sit side by side in them. List items are scattered, so each may need its own load.',
      8,
    ],
    [
      'While reversing a list, you turn 7’s link back before saving where 3 is. What goes wrong?',
      ['Nothing leads to the rest any more', 'The list is now in a loop', '7 is removed from the memory for good', 'The values 7 and 3 are swapped'],
      '7 held the only address of 3. Once it is overwritten, 3 and everything after it cannot be reached. So save next first.',
      9,
    ],
  ],
  'hash-tables': [
    [
      'A key has the hash 29, and the table has 8 buckets. Which bucket does it go to?',
      ['5', '3', '8', '29'],
      '29 = 3 × 8 + 5, and the part left over picks the bucket. 3 is how often 8 fits, not what is left.',
      3,
    ],
    [
      'Tea and sugar share a bucket. Why does a lookup of sugar not return the price of tea?',
      ['It compares the stored key as well', 'The second key gets a new hash', 'The newest key is always first', 'The bucket is always sorted by price'],
      'The hash only picks the bucket. Inside it, the real key is compared, so tea is skipped and sugar is found.',
      6,
    ],
    [
      'With open addressing, you delete a key by simply emptying its place. Later, another key seems lost. Why?',
      [
        'The search stopped at the empty place',
        'The table became smaller by itself',
        'The other key was deleted too',
        'The other key’s hash changed just then',
      ],
      'The other key had stepped past that place when it was added. An empty place means “not here”, so a mark is left instead.',
      8,
    ],
    [
      'A table grows from 8 to 16 buckets. Why can the keys not just stay at their old numbers?',
      [
        'The sum for the bucket has changed',
        'The hash function gives random numbers',
        'The old buckets were not full enough',
        'The new table needs its keys sorted',
      ],
      'A lookup now divides by 16. A key with hash 45 was in bucket 5, but is now searched for in bucket 13.',
      9,
    ],
    [
      'You need all orders with a price between ₹100 and ₹200. Is a hash table keyed by price a good fit?',
      ['No, near prices land far apart', 'Yes, it finds any range in O(1)', 'Yes, its buckets are in price order', 'No, a price cannot be hashed'],
      'A hash spreads keys without order, so a range gives no place to start and stop. A sorted array or a search tree fits better.',
      13,
    ],
  ],
  'stacks-queues': [
    [
      'You type A, then B, then C, and press undo twice. Which change is still there?',
      ['A', 'B', 'C', 'None of them'],
      'Undo pops the newest first: C, then B. Only A is left on the stack.',
      2,
    ],
    [
      'A checker reads “( [ )”. The stack holds “(” with “[” on top. What should happen now?',
      ['It reports an error', 'It pops “(” and goes on', 'It pushes “)” and goes on', 'It skips “[” and goes on'],
      'A closing bracket must match the top, and the top is “[”. Taking “(” from below would allow brackets to cross.',
      3,
    ],
    [
      'Waiting days are 31°, 29° and 27°, with 27° on top. Now a 30° day comes. Which days get their answer?',
      ['29° and 27°', 'Only 27°', 'Only 31°', '31°, 29° and 27°'],
      'The new day pops every colder one: 27°, then 29°. At 31° it stops, and that day keeps waiting.',
      4,
    ],
    [
      'A queue is kept in a plain array, and taking from the front is slow. What fixes it with the same array?',
      ['Move a front marker along a ring', 'Sort the array after each take', 'Take from the back of the array', 'Shift the other items two at a time'],
      'A ring moves the marker, not the items, and freed places are used again. Taking from the back would make it a stack.',
      6,
    ],
    [
      'A service gets 50 jobs a second and finishes 40. You give its queue twice the room. What happens?',
      ['It still fills up, only later', 'It now keeps up with the work', 'Each job is finished sooner', 'The jobs arrive more slowly'],
      '10 extra jobs pile up every second, whatever the size. You need faster work, fewer jobs, or a limit that says no.',
      8,
    ],
  ],
  recursion: [
    [
      'count(Photos) calls count(Trips), which calls count(Goa). Which call finishes first?',
      ['count(Goa)', 'count(Photos)', 'count(Trips)', 'All at the same time'],
      'The last call to start is on top of the stack, and the others wait for its answer. So they finish in the opposite order.',
      4,
    ],
    [
      'f(n) calls f(n − 2) and stops only when n is 0. What happens with f(5)?',
      ['It never meets 0 and overflows', 'It stops at 1 and gives an answer', 'It stops after five calls', 'It runs in a loop without using memory'],
      '5, 3, 1, −1: it jumps over 0. Every call stays open, so the stack fills up. Stopping at 0 or below would fix it.',
      5,
    ],
    [
      'Your folder counter has a base case, yet it runs forever on one laptop. What is the likely cause?',
      ['A link that leads back to a parent', 'A folder that has no files in it', 'Too many files in a single folder', 'Two folders that have the same name'],
      'With a link back there is always one more folder, so the base case is never reached. A visited set stops it.',
      6,
    ],
    [
      'A balanced binary tree has 1,023 nodes in 10 levels. How many calls does a recursive walk hold open at most?',
      ['About 10', 'About 100', 'About 512', 'About 1,023'],
      'Only the path from the top to the current node is open. 1,023 is the total number of calls, which sets the time, not the memory.',
      7,
    ],
    [
      'You must process a chain 5 million items long, and recursion overflows. What is the safest fix?',
      ['A loop with your own stack', 'A second base case', 'A cache for repeated calls', 'A shorter function name'],
      'Your own stack lives in normal memory, which has far more room. A cache helps with repeated work, not with depth.',
      9,
    ],
  ],
  greedy: [
    [
      'What makes a method greedy?',
      [
        'It never changes an earlier choice',
        'It tries all the possible choices',
        'It saves the answers to small parts',
        'It always sorts by the largest value',
      ],
      'It takes what looks best now and keeps it. Trying everything is brute force, and saving small answers is dynamic programming.',
      2,
    ],
    [
      'Three talks: 9 to 12, 10 to 11, and 11 to 13. You want the most talks in one room. Which goes first?',
      ['10 to 11, it ends first', '9 to 12, it starts first', '11 to 13, it ends last', '9 to 12, it is the longest'],
      'Ending early leaves the most room: 10 to 11, then 11 to 13. Starting with 9 to 12 blocks both others.',
      3,
    ],
    [
      'Every talk of a conference must take place, and some overlap. What is the smallest number of rooms?',
      [
        'The most talks running at one moment',
        'The number of talks divided by two',
        'The talks that miss the first room',
        'The total hours divided by one day',
      ],
      'Talks that run at the same moment each need a room, so fewer is impossible. Using free rooms again means you never need more.',
      5,
    ],
    [
      'Coins are 1, 5 and 8. Greedy pays 10 with 8 + 1 + 1. What does this show?',
      [
        'Largest first fails for these coins',
        'Largest first is right for these coins',
        'The amount 10 cannot be paid well',
        'Greedy needs the coins sorted by size',
      ],
      '5 + 5 uses only two coins. One counterexample is enough to throw the rule away. Dynamic programming finds the best way.',
      7,
    ],
    [
      'Why does “best price per kilo first” work for rice you can pour, but not for closed sacks?',
      ['Pouring leaves no wasted room', 'Poured rice has a higher price', 'Closed sacks cannot be sorted', 'Closed sacks are always heavier'],
      'When you can take a part, the bag is filled to the last gram. With closed sacks, an early choice can leave a gap that nothing fits.',
      9,
    ],
  ],
};
