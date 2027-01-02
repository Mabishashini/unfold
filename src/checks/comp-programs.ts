import type { Check } from '.';

export const quiz: Record<string, Check[]> = {
  'race-conditions': [
    [
      'A counter holds 20. Three threads each run count++ once, and all three read before any of them writes. What is stored?',
      ['21', '20', '22', '23'],
      'Each thread read 20, added 1 and wrote 21. The last two writes only repeat the first one, so two additions are lost.',
      3,
    ],
    [
      'A test with two threads passed 500 times. What do you know about the code?',
      [
        'The bad timing may not have happened yet',
        'The code has no race condition',
        'The bug can only appear with three threads',
        'The processor protects such short code',
      ],
      'A race fails only for some orders of the steps. A pass shows that this order was fine, not that all of them are.',
      4,
    ],
    [
      'A wallet has ₹500. The code checks the balance, then pays ₹400. Two requests arrive together and both pay. Why?',
      ['Both checked before either one paid', 'The balance was read from a slow disk', 'Each payment was too large', 'One request skipped the check'],
      'Both saw 500, and 500 is enough for 400. The balance changed between check and payment. The two must be one step.',
      5,
    ],
    [
      'A thread runs “if it is still 8, write 9”, but the value is already 9. What should it do?',
      ['Read 9, then try to write 10', 'Write 9 again and go on', 'Wait until the value is 8', 'Undo the other thread’s write'],
      'The failed swap means another thread was faster. Start again from the new value, so that both additions count.',
      8,
    ],
    [
      'Your shop runs on five servers and sells the last item twice. Each server already uses a lock. What helps?',
      [
        'A database update that checks stock',
        'A longer wait inside each server’s lock',
        'An atomic counter inside each server',
        'A second lock on each of the servers',
      ],
      'Locks and atomics live in the memory of one server. All five share only the database, so the check and the change belong there.',
      10,
    ],
  ],
  deadlock: [
    [
      'A service stops answering. There are no errors, and the processor is almost idle. What fits best?',
      ['Threads wait for other locks', 'Too many requests need heavy sums', 'A loop that never ends', 'A crash while the service started'],
      'Threads that wait for a lock sleep and use no processor time. An endless loop would do the opposite and keep a core busy.',
      3,
    ],
    [
      'Everyone takes locks in the order 1, 2, 3. You hold lock 3 and find that you also need lock 1. What now?',
      ['Release 3, then take 1 and 3', 'Keep 3 and wait for 1', 'Keep 3 and take 2 first', 'Take 1 by force from its holder'],
      'Asking for a lower number while holding a higher one could close a circle. Let go, and start again in order.',
      5,
    ],
    [
      'Two threads clash, both wait exactly 50 ms, and clash again, all day. What is the smallest fix?',
      ['Wait a random time before each retry', 'Wait exactly 100 ms before each retry', 'Retry at once without waiting', 'Add a third thread to help'],
      'Equal pauses keep them in step, however long they are. Random pauses let one go first and finish.',
      7,
    ],
    [
      'Six payments of one second share no accounts. How long do they take with one global lock, and with a lock per account?',
      ['6 seconds, and about 1 second', '1 second, and about 6 seconds', '6 seconds, and about 3 seconds', '1 second in either case'],
      'The global lock lets only one payment run at a time, so the seconds add up. Separate locks let all six run together.',
      8,
    ],
    [
      'Three requests share a pool of three connections. Each needs two at the same time. What is the smallest pool that can never get stuck?',
      ['4', '3', '5', '6'],
      'In the worst case each of the three holds one. A fourth connection lets one request finish and return two. Six also works, but it is more than you need.',
      9,
    ],
  ],
  'garbage-collection': [
    [
      'When does a tracing collector treat an object as garbage?',
      ['No path from a root reaches it', 'Nothing has read it for a while', 'It has no links to other objects', 'It is older than most objects'],
      'Only reachability counts. An object that was not used for days stays if a path leads to it, and its own links do not save it.',
      2,
    ],
    [
      'Two objects link to each other. The program drops its only link to them. What happens with pure link counting?',
      ['They stay, both with count 1', 'They are freed at once', 'Only the older of them is freed', 'They stay, both with count 0'],
      'Each still gets one link from the other, so neither reaches zero. This is why Python also has a collector that finds circles.',
      3,
    ],
    [
      'Memory has 40 MB free in total, yet a 10 MB object cannot be placed. What solves it without more memory?',
      ['Sliding the live objects together', 'Counting the links more often', 'Cleaning the young area more often', 'Adding more roots to the program'],
      'The free memory is split into holes that are each too small. Moving the survivors together turns the holes into one large space.',
      5,
    ],
    [
      'A service makes 50 MB of objects per second and has 400 MB of free space. How often must it clean?',
      ['Every 8 seconds', 'Every 2 seconds', 'Every 20 seconds', 'Every 50 seconds'],
      '400 divided by 50 is 8. Twice the free space would halve the number of cleans, and cost more memory.',
      9,
    ],
    [
      'After each full clean, a service uses 200, then 260, then 320 MB, with the same traffic. What is the likely cause?',
      ['A map that keeps old entries', 'A collector that runs too often', 'Many objects that die young', 'Free memory split into holes'],
      'What is left after a clean is still reachable. If it keeps growing, something holds links it no longer needs. Objects that die young would be gone.',
      10,
    ],
  ],
  compilers: [
    [
      'In the tree for 8 - 2 * 3, where does the multiplication sit?',
      ['Below the minus, so it runs first', 'Above the minus, so it runs first', 'Beside the minus, so order is free', 'Below the minus, so it runs last'],
      'Lower parts must be ready before the part above can use them. So 2 * 3 gives 6, and then 8 - 6 gives 2.',
      2,
    ],
    [
      'A Python job fails at night after one hour: it subtracts a number from text. Why did it start at all?',
      [
        'Types are checked when the line runs',
        'The tokens were cut in the wrong place',
        'The tree had a missing bracket',
        'Its bytecode was made for another machine',
      ],
      'Python noticed the problem only on reaching that line. A grammar mistake, such as a missing bracket, would have stopped it at the start.',
      3,
    ],
    [
      'A stack machine runs: push 4, push 6, add, push 2, add. What is on the stack at the end?',
      ['12', '2', '10 and 2', '4, 6 and 2'],
      'The first add takes 4 and 6 and puts 10. The second takes 10 and 2 and puts 12. Each add leaves only one value.',
      7,
    ],
    [
      'A call takes 5 ms interpreted and 1 ms as machine code. Translating costs 40 ms. After how many calls is it even?',
      ['10', '8', '40', '5'],
      'Each call saves 4 ms, and 40 divided by 4 is 10. Dividing by 5 gives 8, but machine code still needs its 1 ms.',
      8,
    ],
    [
      'A function had only numbers for an hour. Then text arrives, and one call is much slower. What happened?',
      ['The quick code’s check failed', 'The whole program was compiled again', 'The bytecode file was damaged', 'The collector removed the function'],
      'The JIT’s quick code was written for numbers only. Its check noticed the text, and the slower general code took over.',
      10,
    ],
  ],
  git: [
    [
      'You change the message of a commit that has three commits after it. How many commits get a new id?',
      ['4', '1', '3', '0'],
      'An id is worked out from everything in the commit, including its parent’s id. So the changed one and all three after it get new ids.',
      3,
    ],
    [
      'You create a branch in a project with 50,000 files. What does Git write?',
      ['One small name for a commit', 'A copy of all the files', 'A copy of the whole history', 'A new commit without a parent'],
      'A branch only points to a commit that already exists. That is why it is instant, whatever the size of the project.',
      5,
    ],
    [
      'The shared commit says “colour = red”. Main still says red, and your branch says blue. What does a merge give?',
      ['Blue, without any question', 'Red, because main wins', 'A conflict that you must solve', 'Both lines, one after the other'],
      'Only one side changed the line since the shared commit, so Git takes that change. A conflict needs changes on both sides.',
      7,
    ],
    [
      'Your push is refused because a colleague pushed first. What is the safe next step?',
      [
        'Fetch their work, join it, push again',
        'Push again with force, then tell them',
        'Reset your branch to an older commit',
        'Delete the shared branch and push',
      ],
      'The shared branch has a commit that you do not have. Join it with yours first. A force push could throw your colleague’s work away.',
      10,
    ],
    [
      'A bad commit has been on the shared main branch since yesterday, and five people built on it. How do you undo it?',
      ['git revert', 'git reset --hard', 'git rebase', 'git switch --detach'],
      'Revert adds a commit with the opposite change, so nobody’s history breaks. Reset and rebase would rewrite commits that others already have.',
      11,
    ],
  ],
};
