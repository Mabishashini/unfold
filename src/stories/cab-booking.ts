import { term } from '../content/terms';
import { card, recap, show, tag, txt, type Point, type Scene, type Story } from '../draw';
import { ALERT, asks, bar, dot, fade, grow, J, node, path, pathTime, range, store, sums, trip, wire, whole, type Link, type Parts, type Step } from './kit';

// ---------- the city map ----------
const X0 = 50,
  Y0 = 22,
  CELL = 52;
/** Drivers stay in the same places in every scene. Numbers are in cells. */
const DRIVERS: Point[] = [
  [0.4, 0.5], [1.6, 0.3], [3.4, 0.6], [4.5, 0.4], [0.7, 1.7], [3.26, 2.5], [4.4, 1.5], [1.4, 2.3], [2.3, 3.4], [0.5, 3.6], [3.6, 3.5], [4.6, 2.7], [1.5, 4.5], [2.7, 4.6], [4.3, 4.4], [2.6, 1.3],
]; // prettier-ignore
const RIDER: Point = [2.7, 2.5];
const px = ([x, y]: Point): Point => [X0 + x * CELL, Y0 + y * CELL];
const land = bar(X0, Y0, CELL * 5, CELL * 5, 'card');
const grid = (o: number) =>
  `<path opacity="${o}" d="${range(6)
    .map((i) => `M${X0 + i * CELL} ${Y0}v${CELL * 5}M${X0} ${Y0 + i * CELL}h${CELL * 5}`)
    .join('')}" stroke="var(--line)" stroke-width="1.4"/>`;
const cell = (x: number, y: number, c: string, o = 1) =>
  `<rect x="${X0 + x * CELL}" y="${Y0 + y * CELL}" width="${CELL}" height="${CELL}" fill="var(--${c})" opacity="${o}"/>`;
const near = ([x, y]: Point) => Math.abs(Math.floor(x) - 2) < 2 && Math.abs(Math.floor(y) - 2) < 2;
const cars = (s: number, only: (d: Point) => boolean = () => true) =>
  J(
    DRIVERS.map((d, i) => {
      const [x, y] = px(d);
      return dot(x + Math.sin(s * 0.8 + i) * 2, y + Math.cos(s * 0.7 + i * 2) * 2, 7, '#9d82e0', only(d) ? 1 : 0.22);
    }),
  );
const rider = (s: number) => {
  const [x, y] = px(RIDER);
  return `<circle cx="${x}" cy="${y}" r="${12 + ((s * 9) % 14)}" fill="none" stroke="#ec7fae" stroke-width="2" opacity="${1 - ((s * 9) % 14) / 14}"/>${dot(x, y, 9)}`;
};

const PARTS: Parts = {
  rider: [56, 34, 'Rider', 'mint', 80],
  gate: [180, 34, 'API gateway', 'card', 104],
  driver: [306, 34, 'Driver', 'mint', 80],
  rides: [62, 124, 'Ride service', 'peach', 104],
  match: [180, 124, 'Matching', 'hot', 84],
  loc: [294, 124, 'Location service', 'sky', 122],
  db: [62, 212, 'Ride database', 'butter', 110],
  eta: [182, 212, 'ETA service', 'lav', 96],
  map: [300, 212, 'Geo index', 'lav', 92],
  queue: [62, 290, 'Queue', 'lav', 84],
  pay: [200, 290, 'Payment service', 'mint', 124],
};
const LINKS: Link[] = [
  ['rider', 'gate'],
  ['driver', 'gate'],
  ['gate', 'rides'],
  ['gate', 'loc'],
  ['rides', 'match'],
  ['match', 'eta'],
  ['match', 'map'],
  ['loc', 'map'],
  ['rides', 'db'],
  ['db', 'queue'],
  ['queue', 'pay'],
];
const LOCATIONS: Step[] = [
  ['driver', 'gate', '“I am here”, every 4 seconds'],
  ['gate', 'loc', 'Keep only the newest place'],
  ['loc', 'map', 'Put the driver in the right cell'],
];
const RIDE: Step[] = [
  ['rider', 'gate', 'A rider asks for a cab'],
  ['gate', 'rides', 'Create the ride'],
  ['rides', 'match', 'Find a driver for it'],
  ['match', 'map', 'Who is in the cells nearby?'],
  ['match', 'eta', 'Who can get there first?'],
  ['rides', 'db', 'Save the driver, only if still free'],
];
const PAY: Step[] = [
  ['db', 'queue', 'The ride has finished'],
  ['queue', 'pay', 'Charge once, using the ride id'],
];

const SCENES: Scene[] = [
  [
    'What we are building',
    8.5,
    'Tap once, and a driver nearby comes. Two hard parts: find who is near, and never promise one driver twice.',
    (s) => {
      const [rx, ry] = px(RIDER),
        [dx, dy] = px([2.6, 1.3]),
        k = grow(s, 2.4, 6);
      return J(
        land,
        grid(0.5),
        cars(s, (d) => d !== DRIVERS[15]),
        rider(s),
        s > 2 && wire([dx, dy], [rx, ry], true),
        dot(dx + (rx - dx) * k, dy + (ry - dy) * k, 10, '#4a2545'),
        s > 6 && tag(s, 6, 180, 306, 'Your ride is here', 16),
      );
    },
  ],
  [
    'Ask before you draw',
    8.5,
    `Agree on the ${term('requirements', 'requirements')}. Here we cover one ride, from the tap to the payment. No sharing, no bookings for later.`,
    (s) =>
      asks(s, [
        ['Shared rides?', 'Not now'],
        ['How fast to match?', '30 seconds'],
        ['Watch the car move?', 'Yes'],
        ['Two riders, one car?', 'Never'],
      ]),
  ],
  [
    'The numbers',
    9.5,
    'Rides are few. Locations are many. Say a million drivers each send theirs every 4 seconds. That is 250,000 writes a second.',
    (s) =>
      sums(s, [
        ['Rides a day', '10 million'],
        ['Rides a second', '116'],
        ['Drivers online', '1 million'],
        ['Locations a second', '250,000'],
      ]),
  ],
  [
    'Where is everyone?',
    9,
    `Nobody needs old locations, only the newest. So keep it in memory, not on disk. A ${term('ttl', 'time limit')} removes drivers who went offline.`,
    (s) => {
      const n = Math.floor(s / 1.5);
      return J(
        node(66, 70, 'Driver 3', { c: 'mint', w: 100, h: 50 }),
        wire([116, 70], [222, 70]),
        node(284, 70, 'Memory', { w: 116, h: 50 }),
        range(5).map((i) =>
          trip(
            s,
            0.2 + i * 1.5,
            [
              [116, 70],
              [224, 70],
            ],
            'here',
            1,
            0.9,
          ),
        ),
        card(50, 128, 260, ['driver:3', `  13.0${40 + n}, 80.2${31 + n}`, '  forget in 30 s'], 1, 'butter'),
        fade(s, 3.4, 180, 246, 'Each one replaces the last', 16),
        fade(s, 4.8, 180, 276, 'Copy to slow storage later, for history', 15),
      );
    },
  ],
  [
    'Finding who is near',
    8,
    'Simplest idea: measure the distance to every driver. But that is a million sums for each tap. Far too slow.',
    (s) => {
      const r = px(RIDER);
      return J(
        land,
        DRIVERS.map((d, i) => s > 0.4 + i * 0.22 && wire(r, px(d), true)),
        cars(s),
        rider(s),
        fade(s, 4.4, 180, 308, 'And again for the next rider', 16, ALERT),
      );
    },
  ],
  [
    '',
    9,
    `So cut the map into ${term('geocell', 'cells')}. Every driver belongs to one. Now “who is near?” is a quick lookup by cell.`,
    (s) =>
      J(
        land,
        cell(2, 2, 'mint', show(s, 2.6)),
        grid(show(s, 0.4)),
        cars(s, (d) => s < 2.6 || (Math.floor(d[0]) === 2 && Math.floor(d[1]) === 2)),
        rider(s),
        fade(s, 3.6, 180, 308, 'Nobody in this cell', 16, ALERT),
      ),
    'geo',
  ],
  [
    '',
    9,
    'But the best driver can be just over the line. So always look in the eight cells around yours too.',
    (s) =>
      J(
        land,
        range(9).map((i) => cell(1 + (i % 3), 1 + Math.floor(i / 3), 'mint', i === 4 ? 1 : show(s, 0.6 + i * 0.2))),
        grid(1),
        cars(s, near),
        rider(s),
        s > 3 && `<circle cx="${px(DRIVERS[5])[0]}" cy="${px(DRIVERS[5])[1]}" r="13" fill="none" stroke="#4a2545" stroke-width="2.5" opacity="${show(s, 3)}"/>`,
        fade(s, 3.4, 180, 308, 'One street away, in the next cell', 16),
      ),
  ],
  [
    'Who is best?',
    9,
    `Near on the map is not always near on the road. There may be a river in between. So compare ${term('eta', 'time to arrive')}, not distance.`,
    (s) =>
      J(
        bar(168, 30, 26, 190, 'sky'),
        txt(181, 24, 'River', 14),
        dot(130, 130, 10),
        txt(130, 160, 'Rider', 14),
        dot(226, 130, 10, '#9d82e0'),
        txt(236, 160, 'A', 15),
        dot(50, 60, 10, '#9d82e0'),
        txt(50, 44, 'B', 15),
        s > 1 && `<path d="M226 118V204H130V170" fill="none" stroke="#ec7fae" stroke-width="3" stroke-dasharray="6 5" opacity="${show(s, 1)}"/>`,
        s > 2.6 && `<path d="M60 60H130V118" fill="none" stroke="#5cc996" stroke-width="3" opacity="${show(s, 2.6)}"/>`,
        s > 1.6 && node(264, 270, 'A: 14 min', { c: 'peach', w: 140, h: 50, z: 17, sub: '400 m away', o: show(s, 1.6) }),
        s > 3.2 && node(96, 270, 'B: 4 min', { c: 'mint', w: 140, h: 50, z: 17, sub: '1 km away', o: show(s, 3.2) }),
      ),
  ],
  [
    'Asking a driver',
    9.5,
    'Offer the ride to the best one, with 10 seconds to accept. No answer? Move to the next, without telling the rider.',
    (s) =>
      J(
        node(76, 150, 'Matching', { c: 'hot', w: 108, h: 54 }),
        ['B', 'C', 'D'].map((t, i) => {
          const y = 66 + i * 84,
            st = i === 0 ? (s > 3 ? 'no answer' : '') : i === 1 ? (s > 5.6 ? 'accepted' : '') : '';
          return J(wire([130, 150], [226, y]), node(276, y, `Driver ${t}`, { c: st === 'accepted' ? 'mint' : st ? 'peach' : 'card', w: 116, h: 54, sub: st }));
        }),
        trip(
          s,
          0.4,
          [
            [130, 150],
            [218, 66],
          ],
          'ride?',
          1,
          1,
        ),
        s > 1.4 && s < 3.4 && J(bar(218, 100, 116, 8, 'card'), bar(218, 100, 116 * (1 - grow(s, 1.4, 3)), 8, 'hot')),
        trip(
          s,
          3.4,
          [
            [130, 150],
            [218, 150],
          ],
          'ride?',
          1,
          1,
        ),
        trip(
          s,
          4.6,
          [
            [218, 150],
            [130, 150],
          ],
          'yes',
          0,
          0.9,
        ),
      ),
  ],
  [
    'Never twice',
    10,
    `Two riders get driver C at the same moment. So we say: take C only if C is still free. This ${term('condupdate', 'conditional update')} lets only the first one win.`,
    (s) =>
      J(
        node(92, 48, 'Ride 7', { c: 'mint', w: 120 }),
        node(268, 48, 'Ride 8', { c: 'peach', w: 120 }),
        card(40, 100, 280, ['UPDATE drivers SET ride = ?', "WHERE id = 'C'", '  AND ride IS NULL'], show(s, 0.8)),
        trip(
          s,
          2,
          [
            [92, 72],
            [140, 204],
          ],
          '7',
          1,
          1.2,
        ),
        trip(
          s,
          2.3,
          [
            [268, 72],
            [220, 204],
          ],
          '8',
          0,
          1.4,
        ),
        node(180, 222, 'Driver C', { c: 'butter', w: 150, h: 54, sub: s > 3.2 ? 'ride 7' : 'free' }),
        s > 4 && node(92, 288, '1 row changed', { c: 'mint', w: 148, h: 44, o: show(s, 4) }),
        s > 5 && node(268, 288, '0 rows, find another', { c: 'peach', w: 166, h: 44, o: show(s, 5), z: 14 }),
      ),
    'dist-locks',
  ],
  [
    'One ride, step by step',
    9,
    `A ride has steps, and may only move along these arrows. This is a ${term('fsm', 'state machine')}. So a late tap cannot cancel a finished ride.`,
    (s) =>
      J(
        ['Asked', 'Accepted', 'Riding', 'Finished'].map((t, i) => {
          const y = 48 + i * 72;
          return J(i > 0 && wire([110, y - 49], [110, y - 23], s > 0.6 + i * 1.3), node(110, y, t, { c: s > 0.6 + i * 1.3 ? 'mint' : 'card', w: 140, z: 17 }));
        }),
        wire([180, 48], [226, 84]),
        wire([180, 120], [226, 90]),
        node(280, 87, 'Cancelled', { c: 'peach', w: 108 }),
        s > 5.6 && J(`<path d="M182 264L272 114" stroke="#a8326b" stroke-width="2" stroke-dasharray="5 5"/>`, tag(s, 5.6, 270, 200, 'Not allowed', 15)),
      ),
  ],
  [
    'Watching the car',
    8.5,
    `Each new location goes to that one rider over a ${term('ws', 'WebSocket')}. The app joins them into a smooth line.`,
    (s) => {
      const k = grow(s, 0.6, 7),
        x = 50 + 230 * k,
        y = 180 - 60 * Math.sin(k * 3);
      return J(
        bar(24, 34, 312, 230, 'card'),
        `<path d="M50 180${range(24)
          .map((i) => `L${50 + (230 * (i + 1)) / 24} ${180 - 60 * Math.sin(((i + 1) / 24) * 3)}`)
          .join('')}" fill="none" stroke="var(--line)" stroke-width="6" stroke-linecap="round"/>`,
        range(6).map((i) => k >= i / 5 && dot(50 + (230 * i) / 5, 180 - 60 * Math.sin((i / 5) * 3), 5, '#b59be8')),
        dot(x, y, 11, '#4a2545'),
        dot(300, 172, 9),
        txt(300, 200, 'You', 14),
        txt(180, 246, k > 0.98 ? 'Here!' : `${Math.ceil(6 * (1 - k))} min away`, 17),
        fade(s, 2, 180, 296, 'A dot every 4 seconds, joined up', 15),
      );
    },
    'realtime',
  ],
  [
    'Paying once',
    9,
    `Payment goes into a ${term('mq', 'queue')} and runs later. If it is sent twice, the ride id shows it is the same one. That id is the ${term('idem', 'idempotency key')}.`,
    (s) =>
      J(
        node(58, 90, 'Rides', { c: 'peach', w: 88, h: 50 }),
        node(180, 90, 'Queue', { w: 88, h: 50 }),
        node(302, 90, 'Payments', { c: 'mint', w: 92, h: 50 }),
        wire([102, 90], [136, 90]),
        wire([224, 90], [256, 90]),
        [0.4, 3.6].map((a) =>
          trip(
            s,
            a,
            [
              [102, 90],
              [180, 90],
              [256, 90],
            ],
            'ride 7',
            1,
            0.9,
          ),
        ),
        card(50, 160, 260, ['ride 7   ₹240   paid'], show(s, 2.6), 'mint'),
        card(50, 204, 260, ['ride 7   already paid, skip'], show(s, 5.8), 'butter'),
        s > 6.8 && tag(s, 6.8, 180, 276, 'Charged once', 17),
      ),
  ],
  [
    'Many cities',
    9,
    `A rider in Chennai never needs a driver in Delhi. So ${term('sharding', 'shard')} by city, and one city’s trouble stays there.`,
    (s) =>
      J(
        ['Chennai', 'Delhi', 'Mumbai'].map((t, i) => {
          const x = 64 + i * 116,
            bad = i === 1 && s > 3;
          return J(
            node(x, 60, t, { c: bad ? 'peach' : 'mint', w: 104, h: 50 }),
            wire([x, 85], [x, 128]),
            store(x, 130, s, { mood: bad ? 'stress' : 'ok', v: bad ? '' : 'ok' }),
            range(5).map((n) =>
              trip(
                s,
                0.3 + n * 1.6 + i * 0.3,
                [
                  [x, 85],
                  [x, 134],
                ],
                'ride',
                1,
                0.7,
              ),
            ),
          );
        }),
        fade(s, 3.4, 180, 236, 'Delhi is struggling', 16, ALERT),
        fade(s, 4.6, 180, 266, 'The others do not notice', 16),
      ),
  ],
  [
    'The whole design',
    pathTime(LOCATIONS),
    `Now put it together, one path at a time. First, drivers report where they are. It is the busiest ${term('writepath', 'write path')}.`,
    path(PARTS, LINKS, LOCATIONS),
  ],
  ['', pathTime(RIDE), 'Next, booking a ride. This path is slower, but it must be right.', path(PARTS, LINKS, RIDE)],
  ['', pathTime(PAY), `Last, the ${term('asyncpath', 'async path')}: payment. Nobody has to stand there and wait for it.`, path(PARTS, LINKS, PAY)],
  ['', 4, 'Here is all of it. Can you follow a location, a booking and a payment yourself?', whole(PARTS, LINKS, 4)],
  [
    'Recap',
    10,
    'In an interview, spend your time on the two hard parts: finding nearby drivers, and never booking one twice.',
    recap([
      ['Load', '250,000 locations a second'],
      ['Locations', 'in memory, newest only'],
      ['Nearby', 'your cell and 8 around it'],
      ['Best driver', 'by time, not distance'],
      ['No doubles', 'change only if still free'],
      ['Growth', 'split by city'],
    ]),
  ],
];

export const story: Story = {
  title: 'Cab booking',
  summary: 'Find a driver nearby, and only once',
  scenes: SCENES,
  more: [
    ['#cab-interview', 'Interview questions'],
    ['#tx', 'Watch transactions'],
    ['#idem', 'Watch idempotency and retries'],
  ],
};
