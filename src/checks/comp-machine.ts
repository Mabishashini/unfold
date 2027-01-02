import type { Check } from '.';

export const quiz: Record<string, Check[]> = {
  'binary-numbers': [
    ['Which number is 00001010?', ['10', '2', '20', '1,010'], 'The places that hold 1 are worth 8 and 2. 8 + 2 = 10.', 2],
    [
      'A team needs a different code for each of 1,000 products. How many bits are enough?',
      ['10 bits', '8 bits', '100 bits', '1,000 bits'],
      'Each extra bit doubles the patterns. 8 bits give 256, 9 give 512 and 10 give 1,024.',
      4,
    ],
    [
      'A game counts lives in one byte without a sign. A player has 250 and wins 10 more. What is shown?',
      ['4', '255', '260', '−6'],
      '260 does not fit. After 255 the count starts again at 0, so 260 − 256 = 4 is left. It does not stop at 255 by itself.',
      5,
    ],
    [
      'In a byte with two’s complement, what is 11111111?',
      ['−1', '−127', '−128', '255'],
      'The first place counts as −128 and the other seven add 127. Together that is −1. Without a sign, the same bits would be 255.',
      6,
    ],
    [
      'A shop adds 0.1 ten times and tests if the sum equals 1. The test fails. Why?',
      ['0.1 is stored only as a near value', 'The sum overflows its last place', 'The sign bit changes the result', 'Computers round every sum down'],
      'One tenth cannot be built exactly from halves, quarters and eighths. Ten small errors add up, so the sum misses 1 by a tiny amount.',
      8,
    ],
  ],
  cpu: [
    [
      'What does the program counter hold?',
      ['The address of the next instruction', 'The number of finished programs', 'The result of the last sum', 'The number of clock ticks so far'],
      'The processor uses it to fetch. Then it moves on, or a jump puts another address in it.',
      2,
    ],
    [
      'Twelve instructions go through a four-step pipeline, with no wrong guesses. About how many ticks does it take?',
      ['15', '12', '48', '3'],
      'The first needs 4 ticks. After that one finishes on every tick: 4 + 11 = 15. One after another would take 48.',
      7,
    ],
    [
      'A loop has an “if” on random values. Sorting the values first makes the loop faster. What changed?',
      [
        'The processor guesses the jump correctly',
        'The loop runs through fewer instructions',
        'The clock ticks faster on sorted data',
        'The work is split over more cores',
      ],
      'Sorted data makes the “if” go the same way many times in a row. Each wrong guess would throw away started work.',
      8,
    ],
    [
      'A script must do each step with the result of the last. You move it from 4 to 16 cores. What happens?',
      ['It runs about as fast as before', 'It runs about four times faster', 'It runs about sixteen times faster', 'It runs about four times slower'],
      'Steps that wait for each other cannot be split, so one core does them all and the others stay idle.',
      9,
    ],
    [
      'A job takes 20 minutes. 5 of them must go in order, the rest can be split. What is the best time possible?',
      ['Just over 5 minutes', 'Just over 1 minute', 'Exactly 10 minutes', 'Exactly 15 minutes'],
      'Endless cores shrink the 15 minutes towards 0, but the 5 stay. That is at most 4 times faster.',
      10,
    ],
  ],
  'memory-disk': [
    [
      'Which order goes from the fastest to the slowest?',
      ['L1 cache, RAM, SSD, hard disk', 'RAM, L1 cache, SSD, hard disk', 'L1 cache, SSD, RAM, hard disk', 'RAM, SSD, L1 cache, hard disk'],
      'Roughly 1 ns, 100 ns, 100 µs and 10 ms. The cache sits closest to the processor.',
      3,
    ],
    [
      'You add up a big table of numbers stored row by row. Why is going down the columns slower?',
      ['Blocks leave the cache almost unused', 'More numbers have to be added up', 'The columns are kept on the disk', 'The sums are larger and overflow'],
      'Both orders do the same sums. Down a column, each number lies in another block, so nearly every read goes to RAM.',
      5,
    ],
    [
      'A hit costs 1 ns and a miss 100 ns. Out of 100 reads, 10 miss. About how long do they all take?',
      ['1,090 ns', '190 ns', '100 ns', '10,000 ns'],
      '90 hits cost 90 ns and 10 misses cost 1,000 ns. The few misses make up most of the wait.',
      6,
    ],
    [
      'Two threads on two cores each add to their own counter. The counters sit side by side. Why is it slow?',
      [
        'The cores keep taking one block from each other',
        'The cores must wait for the disk each time',
        'The two counters slowly become the same number',
        'The two counters do not fit in the cache',
      ],
      'Both counters share one 64-byte block. Each write makes the other copy out of date. Moving them apart fixes it.',
      7,
    ],
    [
      'An app says “saved”. A moment later the power fails, and the data is gone. What was missing?',
      ['Waiting until the disk had it', 'Writing it to RAM a second time', 'Using a disk with more space', 'Reading it once after the write'],
      'The data was still only in RAM. fsync waits for the disk. Reading it back would only show the copy in RAM.',
      9,
    ],
  ],
  'virtual-memory': [
    [
      'Two programs both use address 5,000. Why do they not disturb each other?',
      [
        'Their page tables lead to different places',
        'They take turns using the same place',
        'The second program is moved to 5,001',
        'The address is locked by the first one',
      ],
      'Each program has its own table. The same virtual address leads to a different frame in RAM.',
      2,
    ],
    [
      'Pages are 4,096 bytes. Page 2 is in frame 5. Where is virtual address 8,200 in RAM?',
      ['20,488', '8,200', '20,480', '13,296'],
      '8,200 is page 2 (which starts at 8,192) plus 8 bytes. Frame 5 starts at 5 × 4,096 = 20,480, and the 8 stays the same.',
      3,
    ],
    [
      'A program jumps around in many gigabytes, always touching a new page. All of it is in RAM. Why is it slow?',
      ['The TLB rarely knows the page', 'The pages are copied on every read', 'The system kills it and starts it again', 'The page size grows with each jump'],
      'New pages are not in the TLB, so the processor must walk through the page table in memory first.',
      5,
    ],
    [
      'A program reserves 10 GB and uses only 1 GB of it. How much RAM does it take on Linux?',
      ['About 1 GB', 'About 10 GB', 'About 11 GB', 'Nearly nothing'],
      'Reserving gives only addresses. RAM is given page by page, when each page is first touched.',
      8,
    ],
    [
      'A process with 8 GB in memory calls fork. The child changes 4 KB. How much is copied for that change?',
      ['One page of 4 KB', 'All 8 GB at once', 'Half of the 8 GB', 'Nothing at all'],
      'Both share the pages until one of them writes. Then only the page that changes is copied.',
      10,
    ],
  ],
  'process-thread': [
    [
      'What do two threads of the same process share?',
      ['The data in memory', 'The stack', 'The registers', 'The place in the code'],
      'They see the same memory. Each thread has its own stack, registers and place in the code.',
      3,
    ],
    [
      'A browser shows one site in each process. One site crashes badly. What happens?',
      ['The other sites keep running', 'The whole browser closes', 'The other sites lose their data', 'The other sites run more slowly'],
      'Processes do not share memory, so the damage stays inside one. With threads in one process, all would stop.',
      4,
    ],
    [
      'One core. A request needs 20 ms of work, then 60 ms of waiting. How many threads keep the core busy?',
      ['4', '1', '3', '80'],
      '(20 + 60) ÷ 20 = 4. While one thread waits 60 ms, three others can work for 20 ms each.',
      10,
    ],
    [
      'A program resizes photos on 8 cores and never waits. You raise the pool from 8 to 64 threads. What do you expect?',
      ['Little change, only more switching', 'About eight times more speed', 'About sixty-four times more speed', 'A crash, because cores are full'],
      'Eight threads already fill eight cores. More threads only take turns. Extra threads help when work waits.',
      10,
    ],
    [
      'A Node.js server is quick until somebody asks for a huge report. Then every user waits. What is the cause?',
      ['The sum holds the only thread', 'The database refuses new requests', 'Two threads block each other', 'The server starts too many processes'],
      'One thread runs all the code. Waiting is fine, but a long sum keeps it. Move the sum to another thread or process.',
      11,
    ],
  ],
};
