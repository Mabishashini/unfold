import type { Check } from '.';

export const quiz: Record<string, Check[]> = {
  tries: [
    [
      'A trie holds only “car”. You add “cart”. How many new nodes does it need?',
      ['1', '3', '4', '7'],
      'The path c, a, r is already there, so only the “t” is new. It also gets a mark, because a word ends there.',
      2,
    ],
    [
      'You stored only “card”. Your code says that “car” is a word too. What is missing?',
      ['A mark where each word ends', 'A second path for each word', 'A hash table of whole letters', 'A sorted order of the children'],
      'The path c, a, r exists because “card” passes through it. Only the mark tells a real word from a beginning.',
      3,
    ],
    [
      'The words grow from 1,000 to 1,000,000. What happens to the time to find “care”?',
      ['It stays at four steps', 'It grows 1,000 times', 'It doubles each time', 'It grows to twenty steps'],
      'You take one step per letter, so only the length matters. About twenty steps is what a binary search in a sorted list would need.',
      7,
    ],
    [
      'A search box must show the 5 most popular words after one typed letter. What makes this fast?',
      ['Saving the best words in each node', 'Walking all the words below the node', 'Giving each node 26 slots', 'Sorting all the words at each letter'],
      'Below one letter there may be a huge number of words. If each node already keeps its best ones, one read is enough.',
      5,
    ],
    [
      'A router has routes for 10 and 1011. An address starts with 1010. Which route is used?',
      ['The route for 10', 'The route for 1011', 'The one added last', 'No route at all'],
      'The walk passes the mark at 10 and then 101. There is no 0 after that, so the last mark passed wins. 1011 does not match.',
      10,
    ],
  ],
  graphs: [
    [
      'BFS has just taken a stop from the queue. Where do its new neighbours go?',
      ['To the back of the queue', 'To the front of the queue', 'Into the finished stops', 'Onto the top of a stack'],
      'At the back, they wait until all nearer stops are done. At the front, the search would dive deep, like DFS.',
      4,
    ],
    [
      'You want the fewest clicks between two web pages. Which search fits, and why?',
      ['BFS, as near pages come first', 'DFS, as it goes deeper faster', 'DFS, as it needs less memory', 'BFS, as it skips most links'],
      'BFS reaches all pages one click away, then two, then three. So the first time it meets the goal, that is the fewest clicks. DFS may arrive by a longer way.',
      9,
    ],
    [
      'Your BFS on friends of friends never stops, though there are only 50 people. What is the likely cause?',
      ['It does not remember who was seen', 'It uses a queue and not a stack', 'The list of friends is not sorted', 'One person has no friends at all'],
      'Friendship goes both ways, so Asha leads to Ravi and Ravi back to Asha. Without a visited set, they join the queue for ever.',
      6,
    ],
    [
      'A node has 10 children, and each of them has 10 more. How many nodes wait in the widest BFS wave?',
      ['100', '10', '20', '3'],
      'The last level has 10 × 10 nodes, and BFS holds that whole wave. DFS holds only one path, here 3 nodes long.',
      10,
    ],
    [
      'Each person knows 10 others, and the goal is 6 steps away. You search from both ends. About how many people do you check?',
      ['2,000', '60', '500,000', '1,000,000'],
      'Each side goes 3 steps: 10 × 10 × 10 = 1,000, and twice that is 2,000. One search of 6 steps could check a million.',
      12,
    ],
  ],
  'shortest-path': [
    [
      'The places not finished yet have times 7, 4, 9 and ∞. Which one does Dijkstra’s algorithm finish next?',
      ['The one at 4', 'The one at 7', 'The one at 9', 'The one at ∞'],
      'It always finishes the smallest time. Any other way to that place would pass through one that is already as far or further.',
      3,
    ],
    [
      'B is written as 12. C is finished at 5, and the road from C to B takes 4. What do you write for B?',
      ['9', '12', '4', '21'],
      '5 + 4 = 9, which beats 12, so the new time replaces the old one. 4 is only the last road, not the whole way.',
      4,
    ],
    [
      'The heap gives you B at 4, but B was already finished at 3. What should you do?',
      ['Skip this old entry', 'Set B to 4', 'Try the roads of B again', 'Stop, as there is a loop'],
      'When B improved, a new entry was added and the old one stayed in the heap. It is out of date, so ignore it.',
      7,
    ],
    [
      'A trip has tolls, but some roads pay you money back. Which method gives the right cheapest route?',
      ['Bellman-Ford', 'Dijkstra', 'A*', 'BFS'],
      'Money back is a negative link. Dijkstra and A* may finish a place too early, and BFS only counts links. Bellman-Ford tries every link again and again.',
      10,
    ],
    [
      'A graph has 5 places. Bellman-Ford still finds a better time in round 5. What does this tell you?',
      ['A loop costs less than zero', 'It needs a few more rounds', 'Some place cannot be reached', 'The start was chosen badly'],
      'With 5 places, a shortest route has at most 4 links, so 4 rounds are enough. Still improving means you can get cheaper for ever by going round a loop.',
      11,
    ],
  ],
  'topo-sort': [
    [
      'A part waits for 3 others. Two of them are now built. What is its count?',
      ['1', '0', '2', '3'],
      'Each finished part takes 1 off the count: 3 − 2 = 1. It can be built only when the count is 0.',
      4,
    ],
    [
      'Shirt and trousers wait for nothing. A jacket needs the shirt, and shoes need the trousers. Which order works?',
      ['Trousers, shirt, shoes, jacket', 'Jacket, shirt, trousers, shoes', 'Shirt, shoes, trousers, jacket', 'Shoes, jacket, shirt, trousers'],
      'Every arrow points forward: trousers before shoes, and shirt before jacket. In the others, something comes before the thing it needs.',
      2,
    ],
    [
      'A course planner has 40 courses, but the algorithm stops after 36. What happened?',
      ['Some courses wait for each other', 'Four courses need nothing first', 'The queue was too small for them', 'The links were read twice'],
      'Courses in a loop never reach 0, and everything that needs them is stuck as well. Courses that need nothing would have come out first.',
      7,
    ],
    [
      'Tasks: A takes 5 minutes. B takes 2. C takes 4 and needs A and B. With many workers, when is all done?',
      ['After 9 minutes', 'After 11 minutes', 'After 6 minutes', 'After 5 minutes'],
      'C must wait for the later one, A, at minute 5. Then 5 + 4 = 9. Adding all three gives 11, but A and B can run at the same time.',
      6,
    ],
    [
      'A depth first search meets an arrow to a part that is already finished, not on its path. What does it mean?',
      ['Nothing is wrong, so go on', 'There is a loop, so stop', 'The part must be built again', 'The order must be reversed'],
      'Two parts may need the same thing, so meeting it twice is normal. Only an arrow back to the current path closes a loop.',
      9,
    ],
  ],
  'union-find': [
    [
      'How do you find out if 4 and 7 are in the same group?',
      ['Compare the roots of both', 'Compare the parents of both', 'Check if 4 points to 7', 'Visit everyone in the group'],
      'Everyone in a group leads up to one root. The parents can be different even inside one group.',
      2,
    ],
    [
      'The parent list for 1 to 5 is 1, 1, 2, 4, 4. What is the root of 3?',
      ['1', '2', '3', '4'],
      'Place 3 holds 2, place 2 holds 1, and place 1 holds itself. So the root is 1. 2 is only the parent.',
      4,
    ],
    [
      'A group of 500 joins a group of 3. Which arrow should you draw?',
      ['The small root to the big root', 'The big root to the small root', 'Each small member to any big one', 'Each big member to the small root'],
      'Then only 3 members move one hop further away. The other way, 500 members would.',
      6,
    ],
    [
      'Towns are being linked with the cheapest cables first. The next cable joins two towns with the same root. What now?',
      ['Skip it, it would only make a loop', 'Take it, it is the cheapest one left', 'Take it, and remove a dearer one', 'Stop, all the towns are linked'],
      'The same root means they can already reach each other. Other towns may still be separate, so go on with the next cable.',
      9,
    ],
    [
      'People can add friends and also remove them. At any time you must answer: are these two in one circle of friends? What fits?',
      ['A search with BFS when asked', 'Union find with both its fixes', 'Kruskal’s algorithm on all links', 'A topological sort of the people'],
      'Removing a link may split a group, and union find does not remember which link made which arrow. BFS looks at the links as they are now.',
      10,
    ],
  ],
  'dynamic-programming': [
    [
      'Why is plain fib(50) so slow?',
      ['It repeats the same work', 'The numbers are too big to add', 'The computer runs out of memory', 'Each call waits for the disk'],
      'fib(3) alone is asked for again and again. Saving each answer once cuts billions of calls to fewer than 100.',
      2,
    ],
    [
      'Coins are 1, 5 and 6. To pay 10, which plan gives the fewest coins?',
      ['Try each last coin and compare', 'Take the biggest coin each time', 'Take the smallest coin each time', 'Use each kind of coin once'],
      'Comparing finds 5 + 5, two coins. Taking the biggest first gives 6 + 1 + 1 + 1 + 1, which is five.',
      7,
    ],
    [
      'Coins are 1, 3 and 4. The best for 4, 5 and 7 is 1, 2 and 2 coins. What is the best for 8?',
      ['2', '3', '4', '5'],
      'Look back by 1, 3 and 4: that is 7, 5 and 4. The best there is 1, for amount 4. Add one coin: 2, which is 4 + 4.',
      8,
    ],
    [
      'You have 5 kinds of coin and must pay 1,000. About how many checks does the table need?',
      ['5,000', '1,005', '1,000,000', '5¹⁰⁰⁰'],
      'Each of the 1,000 amounts tries each of the 5 coins once: 1,000 × 5. The boxes and the coins multiply, they do not add.',
      10,
    ],
    [
      'In the edit grid, both words have the same letter at this box. What do you write?',
      [
        'The box diagonally above, unchanged',
        'The box diagonally above, plus one',
        'The smallest box around it, plus one',
        'Zero, because the letters are equal',
      ],
      'Equal letters cost nothing, so the answer is the one for the two shorter beginnings. It is not zero, because earlier letters may differ.',
      12,
    ],
  ],
  backtracking: [
    [
      'Row 3 has no safe square. What does the algorithm do next?',
      ['Move the queen in row 2', 'Clear the board and start again', 'Skip row 3 and go to row 4', 'Put a queen there anyway'],
      'It undoes only the last choice and tries the next one. Starting again would repeat work that was fine.',
      3,
    ],
    [
      'Why does checking each queen as you place it save so much work?',
      ['A bad start rules out many boards', 'Each check is faster than a move', 'The board gets smaller each time', 'The answer is always near the start'],
      'When two queens clash in the first rows, every board below that choice is skipped. That is why 8 queens put down were enough, not 256 boards.',
      4,
    ],
    [
      'Count rows and columns from 1. A queen stands at row 2, column 3. Which square does it attack?',
      ['Row 4, column 1', 'Row 4, column 2', 'Row 3, column 1', 'Row 1, column 1'],
      'The sum 2 + 3 = 5 matches 4 + 1 = 5, so they share a diagonal. The other squares differ in row, column, sum and difference.',
      5,
    ],
    [
      'Your program finds 8 answers, but all 8 are printed as empty lists. What is the cause?',
      ['It saved the same list 8 times', 'It never reached a full answer', 'It undid one choice too few', 'It skipped numbers that are equal'],
      'All 8 answers point to one shared list, and the last undo left it empty. Save a copy each time.',
      7,
    ],
    [
      'You list every subset of 10 items. Then you get 3 more items. How much does the work grow?',
      ['8 times', '3 times', '30 times', '1,000 times'],
      'Each new item doubles the work, because it can be in or out: 2 × 2 × 2 = 8.',
      8,
    ],
  ],
};
