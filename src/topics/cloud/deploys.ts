import { term } from '../../content/terms';
import { clamp, mix, recap, show, tag, txt, type Point, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, J, left, node, range, wire } from '../../stories/kit';
import { axes, cell, during, move, person, plot, shape } from '../../stories/shapes';
import type { Page } from '..';

const SX = [54, 138, 222, 306];
const TOP: Point = [180, 62];
/** A server that runs one version. Blue is old, pink is new. */
const machine = (x: number, y: number, v: string, { c = '', o = 1, note = '' } = {}) =>
  J(
    `<g class="box" opacity="${o}"><rect x="${x - 35}" y="${y - 38}" width="70" height="76" rx="14" fill="var(--${c || (v === 'v2' ? 'hot' : 'sky')})"/><path d="M${x - 22} ${y - 24}h20" stroke="var(--ink)" stroke-width="1.5"/>${dot(x + 20, y - 24, 3, '#d9578f')}${txt(x, y + 12, v, 20)}</g>`,
    note && txt(x, y + 58, note, 14),
  );
const users = (x = 180, y = 14) => J([-34, 0, 34].map((d, i) => person(x + d, y, '', ['mint', 'peach', 'lav'][i], 0.5)));
/** Requests that fall from `from` to each target in turn. `go` picks the target of request `i`, or -1 for none. */
const stream = (
  s: number,
  from: Point,
  go: (i: number, at: number) => Point | false,
  { gap = 0.28, end = 99, d = 0.8, color = () => '#8d76c4' }: { gap?: number; end?: number; d?: number; color?: (i: number) => string } = {},
) =>
  range(Math.ceil(Math.min(s, end) / gap)).map((i) => {
    const at = i * gap;
    const k = (s - at) / d;
    if (k < 0 || k > 1) return '';
    const to = go(i, at);
    return to && dot(mix(from[0], to[0], k), mix(from[1], to[1], k), 5.5, color(i));
  });
/** A small table. `rows` are lists of values, and `look` picks the colour of a square. */
const table = (x: number, y: number, widths: number[], rows: string[][], look: (r: number, c: number) => { c?: string; o?: number } = () => ({})) =>
  rows.flatMap((row, r) =>
    row.map((t, c) => {
      const cx = x + widths.slice(0, c).reduce((a, b) => a + b, 0) + widths[c] / 2;
      return cell(cx, y + r * 36, t, { w: widths[c] - 4, h: 32, z: 14, c: r === 0 ? 'lav' : 'card', ...look(r, c) });
    }),
  );

const SCENES: Scene[] = [
  [
    'Closed for an update',
    10,
    'The simple way: stop every server, install version 2, start again. For those minutes, nobody can use the shop.',
    (s) => {
      const off = s > 2 && s < 7;
      return J(
        users(),
        SX.map((x) => wire(TOP, [x, 172])),
        stream(s, TOP, (i) => [SX[i % 4], off ? 120 : 168], { color: () => (off ? '#a83a74' : '#8d76c4') }),
        SX.map((x) => machine(x, 212, s < 4.6 ? 'v1' : 'v2', { o: off ? 0.35 : 1 })),
        bar(30, 286, 300, 22, 'mint'),
        bar(90, 286, 150 * clamp((s - 2) / 5), 22, 'alarm'),
        during(s, 2.3, 7, tag(s, 2.3, 180, 134, 'Error 503', 19)),
        fade(s, 2.6, 165, 334, 'down', 16, ALERT),
      );
    },
  ],
  [
    'One at a time',
    12,
    `A ${term('deploys-rolling', 'rolling update')} changes one server at a time. The load balancer sends nobody to that one until it says it is ready.`,
    (s) => {
      const busy = (i: number, t: number) => t > 1 + i * 2.1 && t < 2.7 + i * 2.1;
      const done = (i: number) => s >= 2.7 + i * 2.1;
      return J(
        SX.map((x, i) => wire([180, 80], [x, 176], false) && `<g opacity="${busy(i, s) ? 0.2 : 1}">${wire([180, 80], [x, 176])}</g>`),
        stream(s, [180, 84], (i, at) => {
          const open = range(4).filter((n) => !busy(n, at) && !busy(n, at + 0.8));
          return open.length > 0 && [SX[open[i % open.length]], 174];
        }),
        node(180, 62, 'Load balancer', { c: 'lav', w: 160, h: 44, z: 16 }),
        SX.map((x, i) => machine(x, 216, done(i) ? 'v2' : 'v1', { o: busy(i, s) ? 0.4 : 1, note: busy(i, s) ? 'updating' : done(i) ? 'ready' : '' })),
        fade(s, 9.3, 180, 326, 'Never fewer than three working', 17),
      );
    },
    'lb',
  ],
  [
    'Two versions at once',
    9.5,
    'The catch: for a while, both versions are live. Asha’s first tap may reach version 2, and her next one version 1.',
    (s) => {
      const lane = (a: number, from: Point, to: Point) => {
        const [x, y] = s < a + 1.2 ? move(s, a, a + 1, from, to) : move(s, a + 1.2, a + 2.2, to, from);
        return s > a && s < a + 2.2 && dot(x, y, 8, '#d9578f');
      };
      return J(
        wire([104, 180], [224, 92]),
        wire([104, 180], [224, 268]),
        lane(0.5, [104, 180], [224, 92]),
        lane(3.6, [104, 180], [224, 268]),
        person(66, 132, 'Asha', 'mint', 1.1),
        machine(262, 92, 'v2'),
        machine(262, 268, 'v1'),
        during(s, 1.7, 99, node(262, 158, 'saves a gift note', { c: 'hot', w: 156, h: 38 })),
        during(s, 4.8, 99, node(262, 332, '“What is a gift note?”', { c: 'sky', w: 180, h: 38 })),
        fade(s, 6.4, 100, 40, 'New and old must', 16),
        fade(s, 6.4, 100, 62, 'understand each other', 16),
      );
    },
  ],
  [
    'Two full sets',
    12,
    `No mixing at all? ${term('deploys-bluegreen', 'Blue-green')}: start a full second set with the new version, and test it. Then move all users across at once.`,
    (s) => {
      const swing = grow(s, 5.4, 6.2);
      const way: Point = [mix(92, 268, swing), 150];
      const set = (x: number, v: string, n: number) =>
        range(4).map((i) => {
          const a = 0.5 + i * 0.6;
          return (
            (v === 'v1' || s > a) &&
            machine(x + (i % 2 ? 38 : -38), 196 + Math.floor(i / 2) * 84, v, { c: v === 'v1' ? 'sky' : 'mint', o: v === 'v1' ? n : show(s, a) })
          );
        });
      return J(
        users(),
        bar(12, 148, 160, 176, 'card'),
        bar(188, 148, 160, 176, 'card'),
        shape(`M180 72L${way[0]} ${way[1]}`, 'none', { line: '#d9578f', w: 6 }),
        stream(s, [180, 72], (_, at) => (at < 4.9 || at > 5.9 ? [at < 5.4 ? 92 : 268, 146] : false), { d: 0.6, color: () => '#fff' }),
        dot(180, 72, 9, '#a83a74'),
        set(92, 'v1', s > 6.4 ? 0.55 : 1),
        set(268, 'v2', 1),
        txt(92, 346, 'Blue', 16),
        txt(268, 346, 'Green', 16),
        during(s, 3.2, 5.4, txt(286, 128, 'testing', 16)),
        fade(s, 6.8, 70, 110, 'kept ready', 16),
      );
    },
  ],
  [
    '',
    11,
    'Something wrong? Move the switch back, and the old version serves again in seconds. The price: twice the servers for a while.',
    (s) => {
      const swing = 1 - grow(s, 3.4, 4);
      const bad = s > 1.4;
      const x = mix(92, 268, swing);
      return J(
        users(),
        shape(`M180 72L${x} 138`, 'none', { line: '#d9578f', w: 6 }),
        stream(s, [180, 72], (_, at) => (at < 2.9 || at > 3.8 ? [at < 3.4 ? 268 : 92, 136] : false), { d: 0.6, color: () => '#fff' }),
        dot(180, 72, 9, '#a83a74'),
        node(92, 172, 'Blue', { c: 'sky', w: 148, h: 64, sub: 'version 1', z: 18 }),
        node(268 + (bad && s < 3.4 ? Math.sin(s * 50) * 2 : 0), 172, 'Green', {
          c: bad ? 'alarm' : 'mint',
          w: 148,
          h: 64,
          sub: bad ? 'errors' : 'version 2',
          z: 18,
        }),
        left(28, 246, 'Servers to pay for', 16),
        range(8).map((i) => bar(28 + i * 38.5, 260, 32, 40, i < 4 ? 'sky' : 'mint', i < 4 ? 1 : show(s, 5.2 + (i - 4) * 0.3))),
        fade(s, 7, 180, 334, 'Eight, where four would do', 17),
      );
    },
  ],
  [
    'Try it on a few',
    11.5,
    `Or risk only a few. A ${term('deploys-canary', 'canary release')} sends a small share of real users, say 5%, to the new version. Then compare the errors.`,
    (s) => {
      const isNew = (i: number) => i % 20 === 6;
      return J(
        users(),
        wire([180, 72], [92, 148]),
        wire([180, 72], [268, 148]),
        stream(s, [180, 72], (i) => [isNew(i) ? 268 : 92 + ((i * 7) % 5) * 5 - 10, 148], {
          gap: 0.1,
          d: 0.8,
          color: (i) => (isNew(i) ? '#d9578f' : '#8d76c4'),
        }),
        node(92, 184, 'Version 1', { c: 'sky', w: 148, h: 68, z: 17, sub: '95% of users' }),
        node(268, 184, 'Version 2', { c: 'hot', w: 148, h: 68, z: 17, sub: '5% of users' }),
        txt(180, 258, 'Errors', 17),
        bar(18, 272, 148, 24, 'card'),
        bar(194, 272, 148, 24, 'card'),
        bar(18, 272, 4.8 * grow(s, 3, 6), 24, 'sky'),
        bar(194, 272, 96 * grow(s, 3, 6), 24, 'alarm'),
        fade(s, 5.6, 92, 324, '0.1%', 18),
        fade(s, 5.6, 268, 324, '2%', 18, ALERT),
      );
    },
  ],
  [
    '',
    10.5,
    'If the numbers look good, raise the share step by step. If not, send everyone back. Only a few people met the bug.',
    (s) => {
      const up = (t: number) => (t < 0.25 ? 0.05 : t < 0.5 ? 0.25 : t < 0.75 ? 0.5 : 1);
      const drop = (t: number) => (t < 0.25 ? 0.05 : t < 0.42 ? 0.25 : 0);
      const chart = (y: number, f: (t: number) => number, k: number, title: string, color: string) =>
        J(
          left(40, y - 104, title, 16),
          axes(40, y, 290, 92),
          shape(
            `M40 ${y}${range(61)
              .map((i) => `L${40 + i * 4.83 * k} ${y - f((i / 60) * k) * 88}`)
              .join('')}V${y}Z`,
            color,
          ),
          plot(40, y, 290, 92, (t) => f(t) * 0.957, k, '#d9578f', 2),
        );
      const k = clamp((s - 0.5) / 4);
      const m = clamp((s - 5.2) / 3);
      return J(
        chart(150, up, k, 'Share on version 2: healthy', '#c9f0df'),
        ['5%', '25%', '50%', '100%'].map((t, i) => k > i / 4 + 0.1 && txt(76 + i * 72.5, [136, 118, 96, 52][i], t, 14)),
        s > 5 && chart(312, drop, m, 'With errors', '#f7a8c8'),
        fade(s, 7, 246, 266, 'Back to 0%', 17, ALERT),
      );
    },
    'observe',
  ],
  [
    'The database is shared',
    8.5,
    'Servers are easy to swap. The database is not. Rename “phone” to “mobile” for version 2, and version 1 breaks at once.',
    (s) => {
      const named = s > 2.6;
      const bad = s > 3.8;
      const ask = (x: number, a: number) => {
        const [u, v] = move(s, a, a + 0.9, [x, 104], [180, 212]);
        return s > a && s < a + 0.9 && dot(u, v, 7, '#d9578f');
      };
      return J(
        wire([92, 100], [150, 210]),
        wire([268, 100], [210, 210]),
        [0.5, 3.2].map((a) => ask(92, a)),
        [3.2, 4.6].map((a) => ask(268, a)),
        machine(92 + (bad && s < 6 ? Math.sin(s * 50) * 2 : 0), 64, 'v1', { c: bad ? 'alarm' : 'sky' }),
        s > 2 && machine(268, 64, 'v2', { c: 'mint', o: show(s, 2) }),
        bar(74, 200, 212, 126, 'butter'),
        table(
          84,
          228,
          [84, 108],
          [
            ['name', named ? 'mobile' : 'phone'],
            ['Asha', '555 0101'],
            ['Ravi', '555 0102'],
          ],
          (r, c) => (r === 0 && c === 1 && named ? { c: 'hot' } : {}),
        ),
        fade(s, 4.4, 58, 140, '“Where is', 15, ALERT),
        fade(s, 4.4, 58, 160, 'phone?”', 15, ALERT),
        fade(s, 5.4, 296, 150, 'Works', 15),
      );
    },
    'sql',
  ],
  [
    'Expand, then contract',
    10.5,
    `So do it in small steps. First add the new column and keep the old one: ${term('deploys-expand', 'expand')}. Write to both, and copy the old rows across.`,
    (s) => {
      const k = show(s, 0.5);
      const rows = [
        ['phone', 'mobile'],
        ['555 0101', '555 0101'],
        ['555 0102', '555 0102'],
        ['555 0103', '555 0103'],
      ];
      const filled = [0.5, 5.4, 6.3, 3];
      return J(
        machine(92, 60, 'v1'),
        machine(268, 60, 'v2'),
        wire([92, 100], [112, 152], s > 2),
        s > 2 && wire([250, 100], [130, 152], true),
        s > 2 && wire([268, 100], [256, 152], true),
        bar(34, 152, 292, 172, 'butter'),
        rows.map(([a, b], r) =>
          J(
            (r < 3 || s > 2.8) && cell(108, 180 + r * 38, a, { w: 128, h: 34, z: 15, c: r === 0 ? 'lav' : 'card', o: r === 3 ? show(s, 2.8) : 1 }),
            cell(252, 180 + r * 38, s > filled[r] + 0.6 || r === 0 ? b : '', { w: 128, h: 34, z: 15, c: r === 0 ? 'hot' : 'card', o: k }),
            r > 0 &&
              r < 3 &&
              s > filled[r] &&
              s < filled[r] + 0.7 &&
              dot(move(s, filled[r], filled[r] + 0.6, [172, 0], [240, 0])[0], 180 + r * 38, 7, '#d9578f'),
          ),
        ),
        fade(s, 7.4, 180, 346, 'Both versions are happy', 16),
      );
    },
  ],
  [
    '',
    10.5,
    `Later, when nothing uses the old column any more, remove it: ${term('deploys-contract', 'contract')}. Each step is safe, and each can be undone until this one.`,
    (s) => {
      const gone = grow(s, 5.4, 6.6);
      const steps = ['Add new', 'Use both', 'Use new', 'Remove old'];
      const now = s < 0.6 ? -1 : Math.min(3, Math.floor((s - 0.6) / 1.6));
      return J(
        shape('M48 62H312', 'none', { line: 'line', w: 3 }),
        shape(`M48 62H${48 + 264 * clamp((s - 0.6) / 4.8)}`, 'none', { line: '#d9578f', w: 5 }),
        steps.map((t, i) => J(dot(48 + i * 88, 62, 11, i <= now ? '#d9578f' : '#d5c4fb'), txt(48 + i * 88, 98, t, 14))),
        bar(34, 136, 292, 172, 'butter'),
        range(4).map((r) =>
          J(
            gone < 1 &&
              cell(108, 164 + r * 38 + gone * 30, r === 0 ? 'phone' : `555 010${r}`, {
                w: 128,
                h: 34,
                z: 15,
                c: r === 0 ? 'lav' : 'card',
                o: (1 - gone) * (s > 4 ? 0.5 : 1),
              }),
            cell(mix(252, 180, grow(s, 6.6, 7.4)), 164 + r * 38, r === 0 ? 'mobile' : `555 010${r}`, { w: 128, h: 34, z: 15, c: r === 0 ? 'hot' : 'card' }),
          ),
        ),
        fade(s, 7.8, 180, 338, 'Renamed, and nobody noticed', 17),
      );
    },
  ],
  [
    'Recap',
    10,
    'In an interview, pick one and say why. Then bring up the database before they ask: it is the hard part.',
    recap([
      ['Rolling', 'one server at a time'],
      ['Blue-green', 'two sets and a switch'],
      ['Canary', 'a few users first'],
      ['Mixed versions', 'must work side by side'],
      ['Database', 'expand, move, contract'],
      ['Always', 'know the way back'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Releasing without downtime',
    summary: 'Rolling, blue-green and canary',
    scenes: SCENES,
    more: [
      ['#cicd', 'CI/CD'],
      ['#k8s', 'How Kubernetes works'],
    ],
  },
  words: {
    'deploys-rolling': [
      'Rolling update',
      'Servers are replaced in small groups. It needs little extra hardware, and it is the usual choice in Kubernetes.',
      'k8s',
    ],
    'deploys-bluegreen': [
      'Blue-green',
      'Two full copies of the live system. One serves users while the other gets the new version. The names are only labels.',
    ],
    'deploys-canary': ['Canary release', 'Named after the birds that miners once carried to warn them of bad gas. A few users meet the new version first.'],
    'deploys-expand': ['Expand', 'Add the new shape of the data without touching the old one, so old and new code both keep working.'],
    'deploys-contract': ['Contract', 'Remove the old shape once no running version needs it. Removing data cannot be undone without a backup, so wait.'],
  },
  questions: [
    [
      'How do you rename a database column with no downtime?',
      [
        'Never in one step, because old and new code run at the same time.',
        'Add the new column, and release code that writes to both.',
        'Copy the old rows in small batches, so the table is not locked for long.',
        'Read from the new column, and stop using the old one.',
        'Drop the old column in a later release.',
      ],
    ],
    [
      'Rolling, blue-green or canary: how do you choose?',
      [
        'Rolling is the simple default and needs little extra hardware.',
        'Blue-green gives the quickest way back, but costs a second set of servers.',
        'Canary limits the damage of a bug, but needs enough traffic and good monitoring to judge.',
        'They can be mixed, such as a canary first and then a rolling update.',
      ],
    ],
    [
      'What is a feature flag, and how is it different from a deployment?',
      [
        'A flag is a switch in the code that turns a feature on or off without a new release.',
        'So you can put the code live first, and show the feature later.',
        'You can turn it on for a few users, or off at once if it fails.',
        'Remove old flags, or the code fills with paths nobody tests.',
      ],
    ],
    [
      'Why might a rollback not fix the problem?',
      [
        'The database may have changed in a way the old version does not understand.',
        'The new version may already have saved wrong data.',
        'Messages in a queue may be in the new format.',
        'So make each data change work with both versions.',
      ],
    ],
  ],
};
