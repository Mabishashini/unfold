import { card, ease, go, mix, phone, pill, recap, seg, show, srv, tag, txt, type Mood, type Point, type Scene, type Story } from '../draw';
import { term } from '../content/terms';

const pair = (s: number, m1?: Mood, m2?: Mood) => phone(50, 110, s, m1) + srv(312, 118, s, m2, 'Server', 1.05);
const X1: Point = [100, 166],
  X2: Point = [262, 166];
const SCENES: Scene[] = [
  [
    'What is an API?',
    6.5,
    `An app needs something from a server. An ${term('api', 'API')} is the agreed way to ask, and what comes back.`,
    (s) =>
      `<path d="M88 166H274" stroke="var(--line)" stroke-width="1.4"/>` +
      pair(s) +
      go(s, 0.6, 1.9, X1, X2, 'User 1 ?') +
      go(s, 2.5, 3.8, X2, X1, 'Asha', 1) +
      (s > 4 ? tag(s, 4, 180, 60, 'That is an API', 20) : ''),
  ],
  [
    '',
    7.5,
    `Every request says what to do and to what. The answer has a ${term('status', 'status code')} and usually some data.`,
    (s) =>
      card(30, 24, 172, ['GET /users/1'], show(s, 0.4), 'mint') +
      card(158, 250, 176, ['200 OK', '{"name": "Asha"}'], show(s, 3), 'butter') +
      pair(s) +
      go(s, 1.2, 2.4, X1, X2, 'GET') +
      go(s, 3.6, 4.8, X2, X1, '200', 1),
  ],
  [
    'Four styles',
    8,
    `${term('rest', 'REST')} gives every thing a URL. The method says what you want: read, create, replace or delete.`,
    (s) =>
      txt(180, 40, '/users/1', 26) +
      [
        ['GET', 'read it', 'mint'],
        ['POST', 'create a new one', 'butter'],
        ['PUT', 'replace it', 'lav'],
        ['DELETE', 'remove it', 'peach'],
      ]
        .map(([a, b, c], i) => {
          const k = show(s, 0.6 + i * 1.1),
            y = 70 + i * 66;
          return `<g opacity="${k}" transform="translate(${(1 - k) * 30} 0)"><rect x="40" y="${y}" width="280" height="52" rx="26" fill="var(--${c})" stroke="none"/><text x="64" y="${y + 33}" style="font-size:19px;font-weight:500">${a}</text><text x="296" y="${y + 32}" text-anchor="end" style="font-size:16px">${b}</text></g>`;
        })
        .join(''),
  ],
  [
    '',
    7,
    `REST can send more than you need. The screen wants a name, and gets the whole profile. That is ${term('over', 'over-fetching')}.`,
    (s) =>
      pair(s, s > 3 ? 'stress' : 'ok') +
      go(s, 0.4, 1.4, X1, X2, 'GET') +
      (s > 1.8 ? card(mix(200, 96, ease(seg(s, 1.8, 3))), 24, 150, ['name', 'email', 'address', 'birthday', 'photos']) : '') +
      (s > 3.2 ? `<rect x="100" y="30" width="60" height="22" rx="8" fill="none" stroke="var(--hot)" stroke-width="3"/>` : '') +
      (s > 3.4 ? tag(s, 3.4, 180, 280, 'Only needed the name', 17) : ''),
  ],
  [
    '',
    7,
    `With ${term('gql', 'GraphQL')}, the app lists the exact fields it wants and gets only those, in one request.`,
    (s) =>
      card(24, 14, 150, ['user(id: 1) {', '  name', '  photo', '}'], show(s, 0.3), 'mint') +
      card(196, 250, 140, ['name: Asha', 'photo: a.jpg'], show(s, 3), 'butter') +
      pair(s) +
      go(s, 1.4, 2.4, X1, X2, 'query') +
      go(s, 3.6, 4.8, X2, X1, '2 fields', 1),
  ],
  [
    '',
    8,
    `${term('grpc', 'gRPC')} is made for services talking to each other. One calls a function on another, as if it were its own.`,
    (s) =>
      srv(56, 118, s, 'ok', 'Orders', 1.05, 'lav') +
      srv(304, 118, s, 'ok', 'Users', 1.05) +
      `<path d="M94 166H266" stroke="var(--line)" stroke-width="1.4"/>` +
      card(66, 30, 228, ['GetUser(id: 1)'], show(s, 0.4), 'mint') +
      go(s, 1.4, 2.5, X1, X2, 'GetUser') +
      go(s, 3.2, 4.3, X2, X1, 'User', 1) +
      (s > 4.8 ? txt(180, 284, 'Both share one .proto contract', 16) : ''),
  ],
  [
    '',
    8,
    `It sends ${term('proto', 'Protocol Buffers')}, which are small and binary. The same user takes 22 bytes as JSON and 8 bytes here.`,
    (s) =>
      (
        [
          ['JSON', 22, 60, 'butter', '{"id":1,"name":"Asha"}'],
          ['Protocol Buffers', 8, 194, 'lav', '08 01 12 04 41 73 68 61'],
        ] as [string, number, number, string, string][]
      )
        .map(([n, v, y, c, t], i) => {
          const k = ease(seg(s, 0.6 + i * 1.6, 1.8 + i * 1.6));
          return `<text x="24" y="${y}" style="font-size:18px;font-weight:500">${n}</text><text x="336" y="${y}" text-anchor="end" style="font-size:20px;font-weight:500">${Math.round(v * k)} bytes</text><rect x="24" y="${y + 12}" width="${(312 * k * v) / 22}" height="36" rx="12" fill="var(--${c})" stroke="none"/><text x="24" y="${y + 74}" style="font:500 14px 'Geist Mono',monospace">${t}</text>`;
        })
        .join(''),
  ],
  [
    '',
    7,
    `For chat and live maps, ${term('ws', 'WebSocket')} keeps one line open, so both sides can speak at any time.`,
    (s) =>
      `<path d="M88 150H274M88 188H274" stroke="var(--line)" stroke-width="1.4"/>` +
      pair(s) +
      [0.4, 2.2, 4.4].map((a, i) => go(s, a, a + 1.1, [104, 150], [258, 150], ['Hi', 'Where?', 'Ok'][i])).join('') +
      [1, 2.6, 3.4, 5].map((a, i) => go(s, a, a + 1.1, [258, 188], [104, 188], ['Hello', '2 km', '1 km', 'Here'][i], 1)).join('') +
      (s > 1.4 ? tag(s, 1.4, 180, 70, 'Stays open', 18) : ''),
  ],
  [
    'Making calls safe',
    7,
    `Never send a million rows at once. ${term('cursor', 'Cursor pagination')} sends a page and a marker for the next one.`,
    (s) => {
      const n = s < 2 ? 0 : s < 4.2 ? 1 : 2;
      return (
        pair(s) +
        go(s, 0.4, 1.3, X1, X2, 'first 3') +
        go(s, 2.8, 3.7, X1, X2, 'after 3') +
        [0, 1]
          .map((i) => {
            const k = show(s, 1.6 + i * 2.4);
            return card(
              66 + i * 120,
              18,
              108,
              [1, 2, 3].map((j) => 'post ' + (i * 3 + j)),
              k,
              i ? 'lav' : 'mint',
            );
          })
          .join('') +
        (n ? txt(180, 290, 'Next page starts after ' + n * 3, 17) : '')
      );
    },
  ],
  [
    '',
    9,
    `A payment reply gets lost, so the app tries again. An ${term('idem', 'idempotency key')} tells the server it is the same payment.`,
    (s) =>
      pair(s, s > 2.8 && s < 4 ? 'stress' : 'ok') +
      go(s, 0.4, 1.5, X1, X2, 'Pay, key 7') +
      (s > 1.9 && s < 2.7 ? pill(mix(262, 180, seg(s, 1.9, 2.7)), 166, 'Done', 1, 1 - seg(s, 2.3, 2.7)) : '') +
      (s > 2.7 && s < 4 ? tag(s, 2.7, 180, 166, 'Lost', 20) : '') +
      go(s, 4.2, 5.3, X1, X2, 'Pay, key 7') +
      go(s, 6, 7.1, X2, X1, 'Done', 1) +
      (s > 1.5 ? card(200, 24, 136, ['key 7: paid'], 1, 'butter') : '') +
      (s > 5.6 ? tag(s, 5.6, 180, 290, 'Paid only once', 19) : ''),
  ],
  [
    'Recap',
    10,
    'In an interview, say why you chose one. Public API? REST. Service to service? Often gRPC.',
    recap([
      ['REST', 'simple, public APIs'],
      ['GraphQL', 'pick your own fields'],
      ['gRPC', 'fast, between services'],
      ['WebSocket', 'live, both ways'],
      ['Cursor', 'big lists in pages'],
      ['Idempotency key', 'safe to try again'],
    ]),
  ],
];

export const story: Story = {
  title: 'APIs',
  summary: 'REST, GraphQL, gRPC and WebSocket',
  color: 'peach',
  scenes: SCENES,
  covers: ['Request, response, status code', 'REST, GraphQL, gRPC, WebSocket', 'Pagination, idempotency key', 'Which one to pick'],
  more: [['#api-interview', 'Interview questions']],
};
