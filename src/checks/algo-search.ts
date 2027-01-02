import type { Check } from '.';

export const quiz: Record<string, Check[]> = {
  'binary-search': [
    [
      'A sorted list has 1,000 numbers. About how many looks does binary search need at most?',
      ['10', '100', '500', '1,000'],
      'Each look throws away half. 2 multiplied by itself 10 times is 1,024, so about 10 looks are enough.',
      5,
    ],
    [
      'The middle number is 23 and you want 40, in a list sorted from small to large. What happens next?',
      ['Search only to the right of 23', 'Search only to the left of 23', 'Check the number next to 23', 'Start again from the first number'],
      '40 is bigger than 23, so it can only be on the right. The left half and 23 itself are gone for good.',
      2,
    ],
    [
      'A search works on most lists but sometimes runs forever when two numbers are left. Which line is the likely cause?',
      ['low = mid', 'low = mid + 1', 'high = mid − 1', 'while low <= high'],
      'With two numbers left, the middle rounds down to low. So low = mid changes nothing. The middle was already checked, so move past it.',
      7,
    ],
    [
      'A sorted log has thousands of equal dates. Binary search lands on one of them. How do you find the first?',
      ['Save it and keep searching on the left', 'Step back one line at a time', 'Save it and keep searching on the right', 'Return this one, it is the first'],
      'Searching on keeps the cost at O(log n). Stepping back works too, but with many equal dates it can take O(n).',
      8,
    ],
    [
      'A test passed in version 1 and fails in version 64. It broke once and stayed broken. How do you find the version with the fewest tests?',
      ['Test the middle version, drop half', 'Test every version from 1 upwards', 'Test every version from 64 downwards', 'Test a few versions at random'],
      'The answer changes only once, from pass to fail, so each test removes half. That takes about 6 tests.',
      9,
    ],
  ],
  sorting: [
    [
      'Merge sort joins [3, 9] and [5, 6]. In which order are the numbers taken?',
      ['3, 5, 6, 9', '3, 9, 5, 6', '3, 5, 9, 6', '5, 6, 3, 9'],
      'It always compares the two front numbers and takes the smaller. After 3, it compares 9 with 5, then 9 with 6.',
      2,
    ],
    [
      'Merge sort cuts 16 numbers in half until each stands alone. How many rounds of joining follow?',
      ['4', '8', '15', '16'],
      'Groups grow from 1 to 2, 4, 8 and 16. That is 4 rounds, and each one moves all 16 numbers.',
      4,
    ],
    [
      'Your quicksort always takes the last number as the pivot. Which list makes it slowest?',
      ['One that is already sorted', 'One in random order', 'One whose last number is average', 'One with its halves swapped'],
      'The last number is then the biggest, so each round places only one number. That gives O(n²). A random pivot avoids it.',
      8,
    ],
    [
      'Orders are sorted by time. You now sort them by price, and equal prices must stay in time order. What do you need?',
      ['A stable sort', 'A random pivot', 'A faster sort', 'A sort without extra memory'],
      'A stable sort keeps equal items in the order they already had. Merge sort does this. Ordinary quicksort may not.',
      9,
    ],
    [
      'You must sort 10 million people by age in years. What can be faster than O(n log n)?',
      ['Counting how many have each age', 'Quicksort with a random pivot', 'Merge sort with more memory', 'Finding the youngest again and again'],
      'Ages have a small range, so counting needs no comparisons: O(n). Sorts that compare cannot be faster than O(n log n).',
      11,
    ],
  ],
  'two-pointers': [
    [
      'The list is 1, 4, 6, 9 and the pointers stand on 1 and 9. You want a sum of 12. What moves?',
      ['The left one, to 4', 'The right one, to 6', 'Both of them, to 4 and 6', 'Neither, the pair is correct'],
      '1 + 9 = 10 is too small, and 9 is already the biggest partner for 1. So 1 is out, and left moves.',
      3,
    ],
    [
      'Why may the right pointer leave 23 for good when 2 + 23 is too big?',
      ['Every other partner is even bigger', 'Every other partner is smaller', 'The number 23 was already used', 'The answer is always near the middle'],
      '2 is the smallest number left. If 23 is too big even with 2, it is too big with all the others.',
      2,
    ],
    [
      'The numbers are not sorted, and you must find one pair sum in O(n) time. What do you use?',
      ['A hash table of numbers seen', 'Two pointers from both ends', 'Two pointers from the left', 'Two loops over all pairs'],
      'Without order, “too small” does not say which pointer to move. A hash table is O(n) on average, and the price is O(n) memory.',
      5,
    ],
    [
      'Walls of height 3 and 9 stand at the two ends. You look for the pair that holds the most water. Which pointer moves?',
      ['The one at height 3', 'The one at height 9', 'The one on the left', 'Both at the same time'],
      'Height 3 sets the level, and any closer partner makes it narrower. So the wall of 3 can never do better.',
      7,
    ],
    [
      'Inside a loop, the fast pointer is 4 places behind the slow one. They move 2 steps and 1 step at a time. When do they meet?',
      ['After 4 moves', 'After 2 moves', 'After 8 moves', 'Maybe never, fast can jump over'],
      'The gap shrinks by exactly 1 with each move: 4, 3, 2, 1, 0. So the fast one cannot jump over the slow one.',
      9,
    ],
  ],
  'sliding-window': [
    [
      'You look for the longest run without repeats. The window is “cat” and the next letter is “a”. What happens?',
      ['Left moves past the old a', 'Left moves to the new a', 'The window starts again empty', 'The window grows to four letters'],
      'Only c and the old a must go. The t is still fine, so the window becomes “ta”.',
      3,
    ],
    [
      'The code has a loop inside a loop. Why is it still O(n)?',
      ['Each letter enters and leaves once', 'The inner loop has a fixed length', 'The window is always small', 'The word has few different letters'],
      'The left end never goes back. So over the whole run there are at most n moves in and n moves out.',
      5,
    ],
    [
      'The last 5 minutes had 20 errors in total. The minute that leaves had 5, and the new one has 9. What is the new total?',
      ['24', '29', '25', '16'],
      '20 − 5 + 9 = 24. One subtraction and one addition replace adding up all five minutes again.',
      7,
    ],
    [
      'You want the shortest run with a sum of at least 50. The window now has 57. What do you do?',
      ['Save its length, then shrink it', 'Save its length, then grow it', 'Start a new window on the right', 'Stop, because the answer is found'],
      'It is good enough, so ask whether a shorter one is too. For the shortest, you shrink while the window is still good.',
      8,
    ],
    [
      'A list of bank movements has plus and minus amounts. You need a run that adds up to exactly ₹500. What fits?',
      ['Sums from the start, in a hash table', 'A window that grows and shrinks', 'A window with a fixed size', 'Two pointers from both ends'],
      'With minus amounts, a longer run can have a smaller sum, so a window cannot decide. Look for two saved sums that differ by 500.',
      10,
    ],
  ],
  trees: [
    [
      'You search a binary search tree for 65. The top is 40 and its right child is 60. Where do you go next?',
      ['To the right of 60', 'To the left of 60', 'Back to the left of 40', 'To both sides of 60'],
      '65 is bigger than 40 and bigger than 60, so you go right both times. Each step drops a whole side.',
      3,
    ],
    [
      'The top is 50 and its left child is 30. Which number may be the right child of 30?',
      ['45', '55', '25', '60'],
      'It must be bigger than 30, and smaller than 50 because it is on the left of 50. 55 fits its parent, but breaks the limit from above.',
      6,
    ],
    [
      'You add a million user ids, already in order, to a plain binary search tree. Then searches are very slow. Why?',
      [
        'The tree has become one long line',
        'The tree has too many levels on the left',
        'The ids are too large to compare',
        'The tree must be sorted before searching',
      ],
      'Each new id is the biggest, so it always goes right. Search then walks through everything: O(n). A balanced tree prevents this.',
      8,
    ],
    [
      'You delete the top, 50. On its right are 70, 60, 65 and 80. Which number takes its place?',
      ['60', '70', '65', '80'],
      'It is the next bigger number: go right once, then left to the end. 60 is smaller than everything else on that side.',
      7,
    ],
    [
      'A table on disk has a million rows. Why does its index use nodes with hundreds of links?',
      ['Fewer levels, so fewer disk reads', 'Fewer keys, so less disk space', 'No need to keep keys in order', 'No need to ever balance the tree'],
      'Each level can cost one slow read. With 100 links in each node, 3 levels reach a million rows, instead of about 20.',
      10,
    ],
  ],
  heaps: [
    [
      'A heap is stored in an array, and places start at 0. Where are the children of place 4?',
      ['At 9 and 10', 'At 5 and 6', 'At 8 and 9', 'At 4 and 8'],
      'The children of place i are at 2i + 1 and 2i + 2. For 4, that is 9 and 10.',
      3,
    ],
    [
      'After a removal, 9 sits on top of a min heap. Its children are 6 and 4. What happens?',
      ['9 swaps with 4', '9 swaps with 6', '4 and 6 swap', '9 stays, it is on top'],
      'Always swap with the smaller child. If 6 went up instead, it would sit above 4 and break the rule.',
      5,
    ],
    [
      'You need the 10 highest scores out of 50 million, with little memory. What do you keep?',
      ['A min heap with 10 scores', 'A max heap with 10 scores', 'A max heap with all scores', 'A sorted list with all scores'],
      'The weakest of your 10 is on top of a min heap, so you can see and replace it at once. A max heap shows the best one, which you never drop.',
      8,
    ],
    [
      'Your program often asks whether the number 812 is waiting in a big min heap. Why is this slow?',
      ['It could be on either side', 'It is always in the last row', 'The heap must be sorted first', 'The top must be removed first'],
      'A parent is only smaller than its children. That does not tell you which side holds 812, so the search is O(n).',
      7,
    ],
    [
      'The smaller half is a max heap with 10 on top. The bigger half is a min heap with 14 on top. Both hold 6 numbers. What is the median?',
      ['12', '10', '14', '24'],
      'With equal sizes, the two tops are the two middle numbers. The median is halfway between them: (10 + 14) / 2 = 12.',
      10,
    ],
  ],
};
