import type { Check } from '.';

export const quiz: Record<string, Check[]> = {
  'binary-search': [
    [
      'A sorted list has 1,000 numbers. About how many looks does binary search need at most?',
      ['10', '100', '500', '1,000'],
      'Each look throws away half. 1,000 halves to 1 in about 10 steps, because 2 multiplied by itself 10 times is 1,024.',
      4,
    ],
    [
      'The middle number is 23 and you want 40, in a list sorted from small to large. What happens next?',
      [
        'Keep only the numbers to the right of 23',
        'Keep only the numbers to the left of 23',
        'Check the number next to 23',
        'Start again from the first number',
      ],
      '40 is bigger than 23, so it can only be on the right. The left half and 23 itself are gone for good.',
      2,
    ],
    [
      'You search an unsorted list once. What is the better choice?',
      ['Check the numbers one by one', 'Use binary search as it is', 'Sort the list, then use binary search', 'Use binary search twice'],
      'Without order, the middle tells you nothing about where to go. Sorting first costs more than one simple pass, so it pays off only when you search many times.',
      6,
    ],
  ],
};
