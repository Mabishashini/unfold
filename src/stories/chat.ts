import { term } from '../content/terms';
import { card, recap, show, tag, txt, type Scene, type Story } from '../draw';
import {
  ALERT,
  asks,
  bar,
  dot,
  fade,
  grow,
  J,
  left,
  node,
  path,
  pathTime,
  range,
  store,
  sums,
  trip,
  wire,
  whole,
  type Link,
  type Parts,
  type Step,
} from './kit';

type Bubble = [text: string, mine: boolean, from?: number];
/** A phone with chat bubbles. Each bubble appears at its own second. */
const screen = (s: number, x: number, y: number, name: string, bubbles: Bubble[], o = 1) =>
  `<g opacity="${o}">${bar(x - 62, y, 124, 190, 'card')}${txt(x, y + 24, name, 15)}${bubbles
    .map(([t, mine, a = 0], i) => {
      const w = t.length * 7.4 + 20;
      return s < a
        ? ''
        : `<g opacity="${show(s, a)}">${bar(mine ? x + 54 - w : x - 54, y + 40 + i * 34, w, 28, mine ? 'mint' : 'lav')}${txt(mine ? x + 54 - w / 2 : x - 54 + w / 2, y + 59 + i * 34, t, 13.5)}</g>`;
    })
    .join('')}</g>`;

const PARTS: Parts = {
  asha: [62, 34, 'Asha', 'mint', 80],
  ravi: [302, 34, 'Ravi', 'mint', 80],
  one: [62, 124, 'Chat server 1', 'sky', 104],
  seven: [302, 124, 'Chat server 7', 'sky', 104],
  chat: [182, 124, 'Messages', 'peach', 84],
  who: [182, 50, 'Session store', 'lav', 108],
  db: [122, 212, 'Message database', 'butter', 134],
  queue: [254, 212, 'Queue', 'lav', 84],
  push: [254, 290, 'Push service', 'mint', 108],
  photo: [110, 290, 'Object storage', 'butter', 120],
};
const LINKS: Link[] = [
  ['asha', 'one'],
  ['one', 'chat'],
  ['chat', 'db'],
  ['chat', 'who'],
  ['chat', 'seven'],
  ['seven', 'ravi'],
  ['chat', 'queue'],
  ['queue', 'push'],
  // around chat server 1, along the left side
  [
    'asha',
    'photo',
    [
      [5, 34],
      [5, 290],
    ],
  ],
];
const SEND: Step[] = [
  ['asha', 'one', 'Over her open connection'],
  ['one', 'chat', 'Hand it to the message service'],
  ['chat', 'db', 'Save it first'],
  ['chat', 'who', 'Which server has Ravi?'],
  ['chat', 'seven', 'Server 7 has him'],
  ['seven', 'ravi', 'Delivered'],
];
const OFFLINE: Step[] = [
  ['chat', 'db', 'The message waits here'],
  ['chat', 'queue', 'Ask for an alert'],
  ['queue', 'push', 'Wake up his phone'],
];
const PHOTO: Step[] = [
  ['asha', 'photo', 'Upload the photo directly'],
  ['asha', 'one', 'Send only its link, as a message'],
];

const SCENES: Scene[] = [
  [
    'What we are building',
    8,
    'Asha sends a message and Ravi sees it at once. Nothing is lost, even when his train goes into a tunnel.',
    (s) =>
      J(
        screen(s, 88, 60, 'Asha', [
          ['Reached?', true, 0.6],
          ['Almost!', false, 4.2],
        ]),
        screen(s, 272, 60, 'Ravi', [
          ['Reached?', false, 2],
          ['Almost!', true, 3],
        ]),
      ),
  ],
  [
    'Ask before you draw',
    8.5,
    `Get the ${term('requirements', 'requirements')} first. The size of a group changes the design more than anything else.`,
    (s) =>
      asks(s, [
        ['How big are groups?', 'Up to 500'],
        ['Do we keep history?', 'Yes, always'],
        ['Show who is online?', 'Yes'],
        ['May we lose any?', 'Never'],
      ]),
  ],
  [
    'The numbers',
    9.5,
    'Say 50 million people send 40 messages a day. That is about 23,000 a second on average, and more in the evening.',
    (s) =>
      sums(s, [
        ['People each day', '50 million'],
        ['Messages each', '40'],
        ['Messages a day', '2 billion'],
        ['Messages a second', '23,000'],
      ]),
  ],
  [
    'Staying connected',
    9.5,
    `With plain HTTP, the phone must keep asking: anything new? That is wasteful. A ${term('ws', 'WebSocket')} stays open, so the server can speak first.`,
    (s) =>
      J(
        ['Asking again and again', 'One open connection'].map((t, i) => {
          const y = 84 + i * 140;
          return J(
            txt(180, y - 42, t, 16),
            node(58, y, 'Phone', { c: 'mint', w: 84, h: 52 }),
            node(302, y, 'Server', { c: 'sky', w: 84, h: 52 }),
            wire([100, y], [260, y], i === 1),
          );
        }),
        range(3).map((n) =>
          trip(
            s,
            0.4 + n * 1.9,
            [
              [104, 84],
              [256, 84],
              [104, 84],
            ],
            n === 2 ? 'hi' : 'new?',
            n === 2,
            0.8,
          ),
        ),
        trip(
          s,
          2.6,
          [
            [256, 224],
            [104, 224],
          ],
          'hi',
          1,
          0.8,
        ),
        fade(s, 5.6, 180, 134, 'Mostly wasted trips', 15, ALERT),
        fade(s, 3.8, 180, 276, 'Arrives the moment it exists', 15),
      ),
    'realtime',
  ],
  [
    '',
    8.5,
    'Each open line costs a little memory. Say one server can hold 100,000. Then 10 million people need 100 servers.',
    (s) =>
      J(
        range(100).map((i) => {
          const k = show(s, 0.3 + i * 0.03);
          return bar(48 + (i % 10) * 27, 36 + Math.floor(i / 10) * 22, 22, 16, i === 0 || i === 66 ? 'hot' : 'sky', k);
        }),
        fade(s, 3.8, 180, 286, 'Asha is on one, Ravi on another', 16),
      ),
  ],
  [
    'Finding Ravi',
    9,
    `Asha is on server 1. Ravi is on another one, but which? A small, fast ${term('sessions', 'connection table')} remembers who is where.`,
    (s) =>
      J(
        node(62, 200, 'Server 1', { c: 'sky', w: 92, h: 54, sub: 'Asha' }),
        node(298, 200, 'Server 7', { c: 'sky', w: 92, h: 54, sub: 'Ravi' }),
        card(98, 34, 164, ['Who is where', 'asha   server 1', 'ravi   server 7'], 1, 'lav'),
        wire([84, 172], [130, 110]),
        wire([108, 200], [252, 200]),
        trip(
          s,
          0.6,
          [
            [84, 172],
            [130, 112],
          ],
          'ravi?',
          0,
          1,
        ),
        trip(
          s,
          2.3,
          [
            [130, 112],
            [84, 172],
          ],
          '7',
          1,
          1,
        ),
        trip(
          s,
          4,
          [
            [110, 200],
            [250, 200],
          ],
          'hi',
          1,
          1.2,
        ),
        fade(s, 5.6, 180, 276, 'Straight to the right server', 16),
      ),
  ],
  [
    'Sending one message',
    10.5,
    'Save first, and deliver after. Then a crash in the middle can delay a message, but never lose it.',
    (s) =>
      J(
        node(52, 90, 'Asha', { c: 'mint', w: 76 }),
        node(180, 90, 'Chat service', { c: 'peach', w: 112 }),
        node(312, 90, 'Ravi', { c: 'mint', w: 76 }),
        wire([90, 90], [124, 90]),
        wire([236, 90], [274, 90]),
        wire([180, 114], [180, 180]),
        store(180, 180, s, { v: s > 3 ? 'hi' : '', label: 'Messages' }),
        trip(
          s,
          0.4,
          [
            [90, 90],
            [150, 90],
          ],
          'hi',
          1,
          1,
        ),
        trip(
          s,
          1.8,
          [
            [180, 114],
            [180, 184],
          ],
          'hi',
          1,
          1,
        ),
        trip(
          s,
          3.4,
          [
            [150, 90],
            [90, 90],
          ],
          'saved',
          0,
          1,
        ),
        trip(
          s,
          4.8,
          [
            [210, 90],
            [274, 90],
          ],
          'hi',
          1,
          1,
        ),
        ['1. Save', '2. Tell Asha', '3. Deliver'].map((t, i) => fade(s, [1.8, 3.4, 4.8][i], 70 + i * 110, 304, t, 16)),
      ),
  ],
  [
    'The ticks',
    8.5,
    `Did it arrive? Each place answers “got it”. This is an ${term('ack', 'acknowledgement')}, and it is what each tick means.`,
    (s) =>
      J(
        [
          ['✓', 'Saved on our side'],
          ['✓✓', 'Reached the phone'],
          ['✓✓', 'Ravi opened the chat'],
        ].map(
          ([m, t], i) =>
            s > 0.4 + i * 1.7 &&
            `<g opacity="${show(s, 0.4 + i * 1.7)}">${node(74, 80 + i * 84, m, { c: i === 2 ? 'hot' : 'card', w: 96, h: 60, z: 24 })}${left(144, 86 + i * 84, t, 17)}</g>`,
        ),
      ),
  ],
  [
    'Ravi is offline',
    10,
    `It waits in the database. A ${term('pushnote', 'push alert')} tells his phone. Once back online, it asks for what it missed.`,
    (s) =>
      J(
        store(70, 70, s, { v: '41 to 43', label: 'Messages' }),
        node(250, 48, 'Push alert', { c: 'peach', w: 120 }),
        wire([110, 100], [220, 176]),
        s > 0.8 && wire([250, 72], [276, 120]),
        trip(
          s,
          0.8,
          [
            [250, 72],
            [274, 124],
          ],
          'new',
          1,
          1,
        ),
        screen(
          s,
          284,
          122,
          s < 3.4 ? 'No signal' : 'Ravi',
          [
            ['Reached?', false, 7],
            ['Hello?', false, 7.3],
            ['Call me', false, 7.6],
          ],
          s < 3.4 ? 0.5 : 1,
        ),
        trip(
          s,
          3.8,
          [
            [218, 176],
            [112, 102],
          ],
          'after 40?',
          0,
          1.3,
        ),
        trip(
          s,
          5.5,
          [
            [112, 102],
            [218, 176],
          ],
          '41 to 43',
          1,
          1.3,
        ),
        fade(s, 3.8, 104, 250, 'My last one is 40', 15),
      ),
    'notify',
  ],
  [
    'No doubles',
    9,
    `No reply came, so her phone sends it again. It carries the same id, so the server skips it. That is ${term('idempotent', 'idempotent')}.`,
    (s) =>
      J(
        node(60, 100, 'Asha', { c: 'mint', w: 88, h: 54 }),
        node(290, 100, 'Chat service', { c: 'peach', w: 116, h: 54 }),
        wire([104, 100], [232, 100]),
        trip(
          s,
          0.4,
          [
            [104, 100],
            [232, 100],
          ],
          'id 9f',
          1,
          1.1,
        ),
        s > 1.8 && s < 3.4 && tag(s, 1.8, 168, 58, 'Reply lost', 16),
        trip(
          s,
          3.4,
          [
            [104, 100],
            [232, 100],
          ],
          'id 9f',
          1,
          1.1,
        ),
        card(60, 170, 240, ['9f  hi       saved'], show(s, 1.6), 'mint'),
        card(60, 212, 240, ['9f  hi       seen it, skip'], show(s, 4.7), 'butter'),
        fade(s, 5.8, 180, 284, 'Ravi sees it once', 17),
      ),
  ],
  [
    'In the right order',
    9,
    `Phone clocks disagree, so do not sort by their time. The server gives each message in a chat the ${term('seqnum', 'next number')}.`,
    (s) =>
      J(
        [
          ['By phone time', ['Yes! 5:01', 'Dinner? 5:03'], 'peach', 0.4],
          ['By our number', ['41 Dinner?', '42 Yes!'], 'mint', 3],
        ].map(([t, rows, c, a], i) => {
          const x = 92 + i * 176;
          return (
            s > (a as number) &&
            J(
              txt(x, 60, t as string, 16),
              (rows as string[]).map((r, n) => node(x, 110 + n * 64, r, { c: c as string, w: 146, h: 48, o: show(s, (a as number) + 0.4 + n * 0.7) })),
              fade(s, (a as number) + 1.8, x, 244, i ? 'Makes sense' : 'Answer comes first', 15, i ? '' : ALERT),
            )
          );
        }),
        fade(s, 5.8, 180, 292, 'Each chat has its own numbers', 15),
      ),
    'unique-ids',
  ],
  [
    'Where messages live',
    9.5,
    `All messages of one chat go to ${term('sharding', 'one machine')}, sorted by number. So opening a chat reads the last page from one place.`,
    (s) =>
      J(
        node(180, 42, 'Open chat 7', { c: 'mint', w: 140 }),
        range(3).map((i) =>
          J(wire([180, 66], [66 + i * 114, 116]), store(66 + i * 114, 116, s, { v: `${i + 1}`, color: i === 1 && s > 1.8 ? 'mint' : 'butter' })),
        ),
        trip(
          s,
          0.6,
          [
            [180, 66],
            [180, 120],
          ],
          'chat 7',
          1,
          1.1,
        ),
        ['chat 7  43  Call me', 'chat 7  42  Yes!', 'chat 7  41  Dinner?'].map((t, i) => card(60, 196 + i * 40, 240, [t], show(s, 2.4 + i * 0.5))),
      ),
  ],
  [
    'Groups',
    9.5,
    `Store a group message once, then send it to each member. This is ${term('fanout', 'fan-out')}. For 500 members it is fine. For a million it is not.`,
    (s) =>
      J(
        node(180, 44, 'hi all', { c: 'hot', w: 110 }),
        wire([180, 68], [180, 96]),
        node(180, 118, 'Saved once', { c: 'butter', w: 130, h: 44 }),
        range(9).map((i) => {
          const x = 36 + i * 36;
          return J(wire([180, 140], [x, 210]), dot(x, 220, 13, s > 2.4 + i * 0.12 ? '#ec7fae' : '#b9ecd3'));
        }),
        range(9).map(
          (i) =>
            s > 1.4 &&
            s < 2.5 + i * 0.12 &&
            dot(180 + (36 + i * 36 - 180) * grow(s, 1.4 + i * 0.12, 2.4 + i * 0.12), 140 + 70 * grow(s, 1.4 + i * 0.12, 2.4 + i * 0.12), 5),
        ),
        fade(s, 4.6, 180, 272, 'Huge channels: do not push to all.', 15.5),
        fade(s, 5.2, 180, 298, 'Let phones fetch it when they open.', 15.5),
      ),
  ],
  [
    'Who is online?',
    9.5,
    `Each phone sends a ${term('heartbeat', 'heartbeat')} every 30 seconds. No news for a minute, and the green dot goes away.`,
    (s) => {
      const quiet = Math.min(60, Math.max(0, (s - 3) * 15));
      const gone = quiet >= 60;
      return J(
        node(66, 110, 'Phone', { c: 'mint', w: 96, h: 56, o: s > 3 ? 0.4 : 1 }),
        node(286, 110, 'Ravi', { c: 'card', w: 116, h: 56, sub: gone ? 'last seen 5:02' : 'online', z: 17 }),
        dot(332, 90, 7, gone ? '#c9bfd2' : '#5cc996'),
        wire([114, 110], [228, 110]),
        [0.3, 1.7].map((a) =>
          trip(
            s,
            a,
            [
              [114, 110],
              [228, 110],
            ],
            'here',
            1,
            0.9,
          ),
        ),
        s > 3 && J(bar(40, 200, 280, 20, 'card'), bar(40, 200, (280 * quiet) / 60, 20, 'hot'), txt(180, 252, `Quiet for ${Math.round(quiet)} seconds`, 17)),
      );
    },
  ],
  ['The whole design', pathTime(SEND), 'Now put it together, one path at a time. First, Ravi is online.', path(PARTS, LINKS, SEND)],
  [
    '',
    pathTime(OFFLINE),
    `Now Ravi is offline. An ${term('asyncpath', 'async path')} sends the alert, so Asha never waits for it.`,
    path(PARTS, LINKS, OFFLINE),
  ],
  ['', pathTime(PHOTO), `Photos are large, so they skip the chat servers and go straight to ${term('objstore', 'object storage')}.`, path(PARTS, LINKS, PHOTO)],
  ['', 4, 'Here is all of it. Can you follow a message, an alert and a photo yourself?', whole(PARTS, LINKS, 4)],
  [
    'Recap',
    10,
    'In an interview, follow one message from tap to screen. Then ask what happens if each step fails.',
    recap([
      ['Connection', 'WebSocket, always open'],
      ['Finding people', 'a table of who is where'],
      ['Safety', 'save first, then deliver'],
      ['Doubles', 'an id made on the phone'],
      ['Order', 'a number for each chat'],
      ['Groups', 'store once, send to each'],
    ]),
  ],
];

export const story: Story = {
  title: 'Real-time chat',
  summary: 'From one phone to another in a blink',
  scenes: SCENES,
  more: [
    ['#chat-interview', 'Interview questions'],
    ['#queue', 'Watch message queues'],
    ['#shard', 'Watch sharding'],
  ],
};
