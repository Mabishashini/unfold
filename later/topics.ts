import type { Area } from '../src/content/topics';

/** Subjects outside tech, finished but not shown. To bring one back, move its folder to src/topics and its entry to src/content/topics.ts. */
export const LATER: Area[] = [
  {
    id: 'maths',
    name: 'Maths and logic',
    sections: [
      [
        'Chance',
        'butter',
        [
          ['birthday', 'The birthday surprise', '23 people, one shared birthday.'],
          ['monty-hall', 'The three doors', 'Why you should switch.'],
          ['bayes', 'What a positive test means', 'Rare things and false alarms.'],
        ],
      ],
      [
        'Reading numbers',
        'sky',
        [
          ['averages', 'Mean and median', 'One rich person in the room.'],
          ['correlation', 'Correlation and cause', 'Ice cream does not cause sunburn.'],
          ['exponential', 'Exponential growth', 'Slow, slow, then everything.'],
          ['percentages', 'Percentage traps', 'Down 50, up 50, not the same.'],
        ],
      ],
      ['Choices', 'hot', [['prisoners', 'The prisoner’s dilemma', 'Why good people end up worse off.']]],
    ],
  },
  {
    id: 'money',
    name: 'Money',
    sections: [
      [
        'Growing and shrinking',
        'mint',
        [
          ['compound-interest', 'Compound interest', 'Interest that earns interest.'],
          ['inflation', 'Inflation', 'The same note buys less.'],
          ['shares', 'What a share is', 'Owning a small piece of a company.'],
          ['index-funds', 'Index funds', 'A little of everything.'],
        ],
      ],
      [
        'Borrowing and safety',
        'peach',
        [
          ['loans', 'How loan EMIs work', 'Why the first years are mostly interest.'],
          ['credit-cards', 'Credit card interest', 'What paying the minimum really costs.'],
          ['insurance', 'How insurance works', 'Many people share one big risk.'],
          ['upi', 'How UPI works', 'Money that moves in seconds.'],
        ],
      ],
    ],
  },
  {
    id: 'mind',
    name: 'Mind',
    sections: [
      [
        'Learning',
        'lav',
        [
          ['forgetting', 'Why we forget', 'And how to remember for longer.'],
          ['multitasking', 'Multitasking', 'The cost of switching.'],
          ['habits', 'How habits form', 'Cue, action, reward, repeat.'],
          ['procrastination', 'Why we put things off', 'Often about feelings, not time.'],
        ],
      ],
      [
        'Thinking traps',
        'hot',
        [
          ['sunk-cost', 'Sunk cost', 'Staying because you already paid.'],
          ['anchoring', 'Anchoring', 'The first number pulls you.'],
          ['confirmation-bias', 'Confirmation bias', 'We notice what agrees with us.'],
        ],
      ],
    ],
  },
  {
    id: 'body',
    name: 'Body',
    sections: [
      [
        'How you work',
        'hot',
        [
          ['heart', 'The heart', 'Two pumps side by side.'],
          ['lungs', 'Breathing', 'From air to blood.'],
          ['eyes', 'How you see', 'Light, upside down, in colour.'],
          ['sleep', 'Sleep cycles', 'What happens through the night.'],
          ['muscles', 'How muscles grow', 'Pull, repair, adapt.'],
        ],
      ],
      [
        'Staying well',
        'mint',
        [
          ['vaccines', 'Vaccines', 'A rehearsal for the immune system.'],
          ['caffeine', 'Caffeine', 'It hides the tiredness, not the need.'],
        ],
      ],
    ],
  },
  {
    id: 'earth',
    name: 'Earth and space',
    sections: [
      [
        'Looking up',
        'sky',
        [
          ['sky-blue', 'Why the sky is blue', 'And why sunsets are red.'],
          ['moon-phases', 'Phases of the Moon', 'Same Moon, different light.'],
          ['eclipses', 'Eclipses', 'Three things in one line.'],
          ['orbits', 'Why satellites do not fall', 'They do, and they miss.'],
          ['black-holes', 'Black holes', 'Where not even light gets out.'],
          ['stars-life', 'The life of a star', 'From cold gas to a tiny, heavy core.'],
        ],
      ],
      [
        'Our planet',
        'mint',
        [
          ['seasons', 'Why we have seasons', 'It is the tilt, not the distance.'],
          ['tides', 'Tides', 'The Moon pulls the sea.'],
          ['earthquakes', 'Earthquakes', 'Plates that stick, then slip.'],
          ['monsoon', 'The monsoon', 'Hot land, wet wind.'],
        ],
      ],
    ],
  },
  {
    id: 'things',
    name: 'How things work',
    sections: [
      [
        'At home',
        'peach',
        [
          ['fridge', 'The fridge', 'It moves heat, it does not make cold.'],
          ['microwave', 'The microwave', 'Shaking water with waves.'],
          ['induction', 'Induction cooking', 'The pan heats itself.'],
          ['battery', 'Batteries', 'Ions one way, electrons the other.'],
          ['solar-panel', 'Solar panels', 'Light that pushes electrons.'],
        ],
      ],
      [
        'In your pocket',
        'lav',
        [
          ['gps', 'GPS', 'Four satellites and very good clocks.'],
          ['touchscreen', 'Touchscreens', 'Your finger changes a field.'],
          ['qr-code', 'QR codes', 'Readable even when damaged.'],
          ['noise-cancelling', 'Noise cancelling', 'Silence made from sound.'],
        ],
      ],
      ['Up in the air', 'sky', [['planes', 'How planes fly', 'Pushing air down.']]],
    ],
  },
  {
    id: 'art',
    name: 'Art and design',
    sections: [
      [
        'Seeing',
        'hot',
        [
          ['colour-wheel', 'The colour wheel', 'Which colours go together, and why.'],
          ['value-contrast', 'Light and dark', 'Why contrast matters more than colour.'],
          ['perspective', 'Perspective', 'Depth on flat paper.'],
        ],
      ],
      [
        'Arranging',
        'butter',
        [
          ['composition', 'Composition', 'Where to put the important thing.'],
          ['grouping', 'Grouping and space', 'How the eye makes sense of a page.'],
          ['type-basics', 'Choosing and pairing fonts', 'Letters that are easy to read.'],
          ['stitches', 'How yarn becomes fabric', 'Knitting and crochet, loop by loop.'],
        ],
      ],
    ],
  },
];
