import { card, clamp, ease, go, mix, phone, pill, recap, seg, show, srv, tag, txt, type Mood, type Point, type Scene, type Story } from '../draw';
import { term } from '../content/terms';
import { ALERT, bar, dot, fade, grow, J, left, node, range, store, trip, wire } from './kit';
import { arc, cell, during, move, shape, spotX } from './shapes';

const pair = (s: number, m1?: Mood, m2?: Mood) => phone(50, 110, s, m1) + srv(312, 118, s, m2, 'Server', 1.05);
const X1: Point = [100, 166],
  X2: Point = [262, 166];
const mono = (x: number, y: number, t: string, z = 14, more = '') =>
  `<text x="${x}" y="${y}" style="font:500 ${z}px 'Geist Mono',monospace;${more}">${t}</text>`;
/** The four requests of the REST scene: what is asked, the answer, and when. */
const CALLS: [string, string, number][] = [
  ['GET /users/1', '200', 0.4],
  ['POST /users', '201', 3.2],
  ['PUT /users/1', '200', 6],
  ['DELETE /users/2', '204', 8.8],
];
const SCENES: Scene[] = [
  [
    'What is an API?',
    8.5,
    `An app needs something from a server. An ${term('api', 'API')} is the agreed way to ask for it, and the agreed shape of the answer.`,
    (s) =>
      J(
        shape('M28 66V294M332 294V66', 'none', { line: 'line', w: 1.6 }),
        node(180, 42, 'App', { c: 'mint', w: 328, h: 48, z: 17 }),
        node(180, 318, 'Server', { c: 'sky', w: 328, h: 48, z: 17 }),
        s > 0.3 && card(14, mix(70, 232, grow(s, 0.5, 2.1)), 142, ['GET /users/1'], show(s, 0.3)),
        s > 3 && card(194, mix(212, 70, grow(s, 3.2, 4.8)), 152, ['200 OK', '{"name": "Asha"}'], show(s, 3), 'butter'),
        fade(s, 2.3, 98, 158, 'what to do,', 15.5),
        fade(s, 2.3, 98, 178, 'and to what', 15.5),
        fade(s, 5, 258, 170, 'how it went,', 15.5),
        fade(s, 5, 258, 190, 'and the data', 15.5),
      ),
  ],
  [
    'Things and actions',
    12,
    `${term('rest', 'REST')} gives every thing its own URL. The method says what to do with it: GET reads, POST creates, PUT replaces, DELETE removes.`,
    (s) => {
      const i = CALLS.filter((c) => s >= c[2]).length - 1;
      const at = (n: number) => s - CALLS[n][2];
      const rows: [string, string, boolean, number][] = [
        ['1', at(2) > 1.2 ? 'Asha Rao' : 'Asha', (at(0) > 0.9 && at(0) < 2.6) || (at(2) > 0.9 && at(2) < 2.6), 1],
        ['2', 'Ravi', at(3) > 0.7 && at(3) < 1.4, 1 - grow(at(3), 1, 1.6)],
        ['3', 'Meena', at(1) > 0.9 && at(1) < 2.6, grow(at(1), 0.9, 1.5)],
      ];
      const target = [0, 2, 0, 1][Math.max(0, i)];
      return J(
        bar(24, 116, 312, 228, 'card', 0.6),
        left(48, 144, 'id', 15),
        left(118, 144, 'name', 15),
        rows.map(
          ([id, name, on, o], j) =>
            o > 0 &&
            `<g opacity="${o}">${bar(36, 158 + j * 60, 288, 50, on ? 'hot' : 'lav', on ? 1 : 0.6)}${left(48, 189 + j * 60, id, 18)}${left(118, 189 + j * 60, name, 18)}</g>`,
        ),
        i >= 0 &&
          J(
            node(136, 52, CALLS[i][0], { c: ['mint', 'butter', 'sky', 'peach'][i], w: 224, h: 48, z: 18 }),
            at(i) > 0.2 && at(i) < 0.9 && dot(...move(at(i), 0.2, 0.9, [180, 78], [180, 184 + target * 60]), 8, '#d9578f'),
            at(i) > 1.2 && cell(300, 52, CALLS[i][1], { c: 'card', w: 72, h: 48, z: 20, o: show(at(i), 1.2) }),
          ),
      );
    },
  ],
  [
    '',
    10.5,
    `The reply gets lost, so the app sends again. PUT twice ends the same as once: it is ${term('api-idempotent', 'idempotent')}. POST twice makes two orders.`,
    (s) => {
      const drop = (x: number, a: number) => s > a && s < a + 1 && dot(...move(s, a, a + 0.9, [x, 78], [x, 196]), 9, '#d9578f');
      return J(
        bar(14, 196, 160, 112, 'card', 0.7),
        bar(186, 196, 160, 112, 'card', 0.7),
        wire([94, 76], [94, 196]),
        wire([266, 76], [266, 196]),
        node(94, 50, 'PUT /users/1', { c: 'sky', w: 150, h: 48, z: 17 }),
        node(266, 50, 'POST /orders', { c: 'butter', w: 150, h: 48, z: 17 }),
        [0.6, 2.6].map((a) => drop(94, a)),
        [4.6, 6.6].map((a) => drop(266, a)),
        s > 1.5 && node(94, 226, 'city: Chennai', { c: s < 2.2 || (s > 3.5 && s < 4.2) ? 'hot' : 'mint', w: 136, h: 40 }),
        s > 5.5 && node(266, 226, 'order 7', { c: 'mint', w: 136, h: 40 }),
        s > 7.5 && node(266, 276, 'order 8', { c: 'alarm', w: 136, h: 40 }),
        s > 2.6 && s < 4.6 && txt(124, 120, 'again', 15, ALERT),
        s > 6.6 && txt(296, 120, 'again', 15, ALERT),
        fade(s, 3.8, 94, 338, 'same result', 17),
        fade(s, 7.8, 266, 338, 'bought twice', 17, ALERT),
      );
    },
  ],
  [
    '',
    9,
    `To repeat a POST safely, the app adds an ${term('idem', 'idempotency key')}. The server has seen key 7, so it sends back the first result and charges nothing.`,
    (s) =>
      pair(s, s > 2.8 && s < 4 ? 'stress' : 'ok') +
      go(s, 0.4, 1.5, X1, X2, 'Pay, key 7') +
      (s > 1.9 && s < 2.7 ? pill(mix(262, 180, seg(s, 1.9, 2.7)), 166, 'Done', 1, 1 - seg(s, 2.3, 2.7)) : '') +
      (s > 2.7 && s < 4 ? tag(s, 2.7, 180, 166, 'Reply lost', 18) : '') +
      go(s, 4.2, 5.3, X1, X2, 'Pay, key 7') +
      go(s, 6, 7.1, X2, X1, 'Done', 1) +
      (s > 1.5 ? card(200, 24, 136, ['key 7: paid'], 1, 'butter') : '') +
      (s > 5.6 ? tag(s, 5.6, 180, 290, 'Paid only once', 19) : ''),
    'idem',
  ],
  [
    'Whose fault?',
    12,
    `The ${term('status', 'status code')} says who must act. 4xx: your request is wrong, so repeating it will not help. 5xx: the server failed, so a later try may work.`,
    (s) => {
      const lane = (y: number, a: number, codes: string[], ask: string) => {
        const L: Point = [84, y],
          R: Point = [276, y];
        return J(
          wire(L, R),
          node(46, y, 'App', { c: 'mint', w: 72, h: 60 }),
          node(314, y, 'Server', { c: codes[0] === '503' && s > a && s < a + 3 ? 'alarm' : 'sky', w: 72, h: 60 }),
          codes.map((code, i) => {
            const b = a + i * 2.7;
            return J(
              trip(s, b, [L, R], ask, 0, 1),
              trip(s, b + 1.1, [R, L], code, 1, 1),
              s > b + 2.1 && cell(140 + i * 80, y + 52, code, { c: code === '200' ? 'mint' : 'alarm', w: 62, h: 34 }),
            );
          }),
        );
      };
      return J(
        lane(60, 0.3, ['400', '400'], 'age = “abc”'),
        fade(s, 5.3, 180, 164, 'Same mistake, same answer', 16.5),
        lane(226, 5.6, ['503', '200'], 'age = 24'),
        fade(s, 9.6, 180, 334, 'Wait a little, then it works', 16.5),
      );
    },
  ],
  [
    'GraphQL and gRPC',
    7,
    `With REST, the server decides the fields. This screen needs only a name, and gets the whole profile. That is ${term('over', 'over-fetching')}.`,
    (s) =>
      pair(s, s > 3 ? 'stress' : 'ok') +
      go(s, 0.4, 1.4, X1, X2, 'GET') +
      (s > 1.8 ? card(mix(200, 96, ease(seg(s, 1.8, 3))), 24, 150, ['name', 'email', 'address', 'birthday', 'photos']) : '') +
      (s > 3.2 ? `<rect x="100" y="30" width="60" height="22" rx="8" fill="none" stroke="var(--hot)" stroke-width="3"/>` : '') +
      (s > 3.4 ? tag(s, 3.4, 180, 280, 'Only needed the name', 17) : ''),
  ],
  [
    '',
    9,
    `With ${term('gql', 'GraphQL')}, the app lists the fields it wants. It can also ask for related things, such as posts, in the same request.`,
    (s) =>
      J(
        wire([88, 206], [274, 206]),
        phone(50, 150, s),
        srv(312, 158, s, 'ok', 'Server', 1.05),
        card(16, 14, 190, ['user(id: 1) {', '  name', '  posts(first: 2) {', '    title } }'], show(s, 0.3), 'mint'),
        s > 3 && card(218, 14, 128, ['Asha', 'Rain in May', 'My first pot'], show(s, 3), 'butter'),
        go(s, 1.2, 2.5, [100, 206], [262, 206], 'query'),
        go(s, 3.4, 4.7, [262, 206], [100, 206], '3 fields', 1),
        fade(s, 5.2, 180, 322, 'One trip, nothing extra', 18),
      ),
  ],
  [
    '',
    11,
    `The work moves to the server. Ten posts, each asking for its author, can become 11 queries. This is the ${term('api-n1', 'N+1 problem')}. The fix is to ask in groups.`,
    (s) => {
      const fixed = s > 6.2;
      const n = fixed ? (s > 8.6 ? 2 : s > 7.2 ? 1 : 0) : s < 1.3 ? 0 : 1 + range(10).filter((i) => s > 2.3 + i * 0.3).length;
      const a = fixed ? 6.5 : 0.5;
      return J(
        wire([180, 66], [180, 236]),
        node(180, 42, 'GraphQL server', { c: 'sky', w: 164, h: 46, z: 16 }),
        s > a && s < a + 0.8 && dot(...move(s, a, a + 0.8, [180, 66], [180, 236]), 8, '#8d76c4'),
        !fixed &&
          range(10).map(
            (i) =>
              s > 1.6 + i * 0.3 && dot(...move(s, 1.6 + i * 0.3, 2.3 + i * 0.3, [spotX(i, 10, 33), 132], [180, 240]), s > 2.35 + i * 0.3 ? 0 : 8, '#d9578f'),
          ),
        s > a + 0.8 && range(10).map((i) => cell(spotX(i, 10, 33), 120, i + 1, { c: 'butter', w: 28, h: 32, z: 14 })),
        fixed && s > 7.6 && s < 8.7 && bar(...(([x, y]: Point): Point => [x - 60, y])(move(s, 7.6, 8.6, [180, 140], [180, 232])), 120, 16, 'hot'),
        store(180, 236, s, { label: 'Database', mood: !fixed && n > 4 ? 'stress' : 'ok' }),
        txt(64, 270, `${n}`, 34),
        txt(64, 294, n === 1 ? 'query' : 'queries', 16),
        during(s, 1.8, 6.2, J(txt(296, 266, 'one for', 16, ALERT), txt(296, 288, 'each author', 16, ALERT))),
        during(s, 8, 99, J(txt(296, 266, 'all authors', 16), txt(296, 288, 'in one', 16))),
      );
    },
  ],
  [
    '',
    12,
    `With ${term('grpc', 'gRPC')}, one service calls a function on another. Messages are binary ${term('proto', 'Protocol Buffers')}: both sides know field 1 is the id, so names are never sent.`,
    (s) =>
      J(
        wire([104, 44], [256, 44]),
        node(56, 44, 'Orders', { c: 'lav', w: 92, h: 52 }),
        node(304, 44, 'Users', { c: 'sky', w: 92, h: 52 }),
        trip(
          s,
          0.4,
          [
            [104, 44],
            [256, 44],
          ],
          'GetUser',
          0,
          1.2,
        ),
        trip(
          s,
          1.9,
          [
            [256, 44],
            [104, 44],
          ],
          'User',
          1,
          1.2,
        ),
        (
          [
            ['As JSON', 22, 112, 'butter', '{"id":1,"name":"Asha"}'],
            ['As Protocol Buffers', 8, 220, 'lav', '08 01 12 04 41 73 68 61'],
          ] as [string, number, number, string, string][]
        ).map(([n, v, y, c, t], i) => {
          const a = 3.3 + i * 2;
          const k = grow(s, a, a + 1.2);
          return (
            s > a &&
            J(
              left(24, y, n, 17),
              `<text x="336" y="${y}" text-anchor="end" style="font-size:19px;font-weight:600">${Math.round(v * k)} bytes</text>`,
              bar(24, y + 10, (312 * k * v) / 22, 30, c),
              mono(24, y + 62, t),
            )
          );
        }),
        during(
          s,
          7.2,
          99,
          J(
            shape('M24 292H66M76 292H234', 'none', { line: '#d9578f', w: 2.5 }),
            txt(46, 314, 'field 1', 15, ALERT),
            txt(155, 314, 'field 2, 4 letters: Asha', 15, ALERT),
          ),
        ),
      ),
    'microservices',
  ],
  [
    'WebSocket',
    7.5,
    `For chat and live maps, ${term('ws', 'WebSocket')} keeps one line open, so both sides can speak at any time.`,
    (s) =>
      `<path d="M88 150H274M88 188H274" stroke="var(--line)" stroke-width="1.4"/>` +
      pair(s) +
      [0.4, 2.2, 4.4].map((a, i) => go(s, a, a + 1.1, [104, 150], [258, 150], ['Hi', 'Where?', 'Ok'][i])).join('') +
      [1, 2.6, 3.4, 5].map((a, i) => go(s, a, a + 1.1, [258, 188], [104, 188], ['Hello', '2 km', '1 km', 'Here'][i], 1)).join('') +
      (s > 1.4 ? tag(s, 1.4, 180, 70, 'Stays open', 18) : ''),
    'realtime',
  ],
  [
    'Long lists',
    12,
    `Send long lists in pages. An offset makes the database read all the skipped rows first. A ${term('cursor', 'cursor')} says “after this post”, and the index jumps there.`,
    (s) => {
      const n = 24,
        x = (i: number) => 22 + i * 13.2;
      const k = clamp((s - 0.8) / 4.4);
      const jump = grow(s, 6.4, 7.6);
      const strip = (y: number, read: (i: number) => string) => range(n).map((i) => bar(x(i), y, 10.5, 54, read(i)));
      return J(
        mono(22, 48, 'LIMIT 10 OFFSET 10000', 15),
        strip(66, (i) => (i < k * n ? (i >= n - 2 ? 'mint' : 'alarm') : 'card')),
        txt(180, 150, `${(Math.round(k * 1001) * 10).toLocaleString('en-US')} rows read`, 19),
        s > 5.8 &&
          J(
            mono(22, 204, 'WHERE id &lt; 52340 LIMIT 10', 15),
            strip(254, (i) => (i >= n - 2 && s > 7.6 ? 'mint' : 'card')),
            arc([24, 250], [x(n - 2), 250], -56, { k: jump }),
            txt(180, 338, `${s > 7.6 ? 10 : 0} rows read`, 19),
          ),
      );
    },
    'index',
  ],
  [
    'Changing it later',
    12,
    `Old apps stay on phones for years. Adding a field is safe, because they ignore it. Renaming one ${term('api-compat', 'breaks')} them, so the old form must stay.`,
    (s) => {
      const added = s > 2.4,
        renamed = s > 5.4 && s < 8.8,
        both = s >= 8.8;
      const rows: [string, string, string][] = [
        [renamed ? 'full_name' : 'name', 'Asha', renamed ? 'alarm' : 'card'],
        ['city', 'Chennai', 'card'],
      ];
      if (added) rows.push(['photo', 'a.jpg', s < 5.4 ? 'mint' : 'card']);
      if (both) rows.push(['full_name', 'Asha', 'mint']);
      const t = (s % 1.4) / 1.1;
      return J(
        wire([206, 150], [252, 150]),
        bar(12, 40, 194, 252, 'sky', 0.8),
        txt(109, 68, 'Server sends', 16),
        rows.map(([a, b, c], i) =>
          J(
            bar(22, 84 + i * 50, 174, 42, c),
            mono(32, 110 + i * 50, a, 13.5),
            `<text x="188" y="${110 + i * 50}" text-anchor="end" style="font-size:14px">${b}</text>`,
          ),
        ),
        t < 1 && dot(mix(208, 250, t), 150, 6),
        bar(252, 60, 94, 190, 'mint'),
        bar(262, 88, 74, 120, 'card'),
        txt(299, 142, renamed ? '?' : 'Asha', renamed ? 34 : 18, renamed ? ALERT : ''),
        txt(299, 168, renamed ? '' : 'Chennai', 14),
        txt(299, 276, 'old app', 16),
        during(s, 2.8, 5.4, txt(180, 332, 'New field: the old app ignores it', 17)),
        during(s, 5.8, 8.8, txt(180, 332, 'Where is “name”?', 18, ALERT)),
        during(s, 9.2, 99, txt(180, 332, 'Keep both until the old apps are gone', 17)),
      );
    },
  ],
  [
    'Recap',
    11,
    'In an interview, name the caller first, then choose. Browsers and partners get REST, your own services can use gRPC, and live updates use WebSocket.',
    recap([
      ['For the public', 'REST: simple, easy to cache'],
      ['Many screens', 'GraphQL, but batch queries'],
      ['Inside', 'gRPC: small, strict types'],
      ['Try again', '5xx yes, 4xx mostly no'],
      ['Repeat a POST', 'only with a key'],
      ['Grow safely', 'add fields, never rename'],
    ]),
  ],
];

export const story: Story = {
  title: 'APIs',
  summary: 'REST, GraphQL, gRPC and WebSocket',
  scenes: SCENES,
  more: [
    ['#api-interview', 'Interview questions'],
    ['#realtime', 'Live updates'],
  ],
};
