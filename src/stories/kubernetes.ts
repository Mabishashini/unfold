import { term } from '../content/terms';
import { card, recap, show, tag, txt, type Scene, type Story } from '../draw';
import { ALERT, bar, dot, fade, grow, J, node, range, trip, wire } from './kit';

const X = [66, 180, 294];
type Pod = { t?: string; c?: string; o?: number } | null;
/** One machine with room for two pods. */
const machine = (i: number, pods: Pod[], { y = 120, dead = false } = {}) =>
  `<g opacity="${dead ? 0.35 : 1}">${bar(X[i] - 52, y, 104, 150, 'card')}${txt(X[i], y + 24, `Node ${i + 1}`, 14)}${range(2)
    .map((n) => {
      const p = pods[n];
      const top = y + 38 + n * 52;
      return p
        ? node(X[i], top + 22, p.t ?? 'Pod', { c: p.c ?? 'mint', w: 84, h: 44, o: p.o ?? 1, z: 14 })
        : `<rect x="${X[i] - 42}" y="${top}" width="84" height="44" rx="15" fill="none" stroke="var(--line)" stroke-dasharray="5 4"/>`;
    })
    .join('')}</g>`;
const boss = (sub = '') => node(180, 46, 'Control plane', { w: 190, h: 56, sub, z: 16 });
const lines = X.map((x) => wire([180, 74], [x, 120])).join('');
const pop = (s: number, a: number, more: Pod = {}): Pod => (s < a ? null : { ...more, o: show(s, a) });

const SCENES: Scene[] = [
  [
    'The problem',
    8.5,
    'Your app runs as many copies on many machines. At 3 am, one copy crashes. Who notices, and who starts it again?',
    (s) =>
      J(
        range(12).map((i) => {
          const down = i === 6 && s > 2;
          return node(54 + (i % 4) * 84, 70 + Math.floor(i / 4) * 66, down ? 'down' : 'app', { c: down ? 'peach' : 'mint', w: 70, h: 48 });
        }),
        s > 3 && tag(s, 3, 180, 272, 'Not you, please', 20),
      ),
  ],
  [
    'First, a box',
    9,
    `Put the app and everything it needs in a ${term('container', 'container')}. Then it runs the same on any machine.`,
    (s) =>
      J(
        bar(90, 30, 180, 170, 'mint'),
        txt(180, 56, 'Container', 16),
        ['Your code', 'Libraries', 'Settings'].map((t, i) => node(180, 84 + i * 40, t, { c: 'card', w: 140, h: 32, z: 14, o: show(s, 0.4 + i * 0.6) })),
        ['Laptop', 'Test', 'Live'].map((t, i) =>
          J(s > 2.8 + i * 0.6 && wire([180, 200], [X[i], 252], true), node(X[i], 276, t, { c: s > 2.8 + i * 0.6 ? 'sky' : 'card', w: 92, h: 48 })),
        ),
      ),
    'docker',
  ],
  [
    'Then, someone in charge',
    9,
    `${term('k8s', 'Kubernetes')} watches over containers on many machines. Each machine is a node. The part that decides is the control plane.`,
    (s) =>
      J(
        boss(),
        s > 1 && lines,
        range(3).map((i) => `<g opacity="${show(s, 1 + i * 0.5)}">${machine(i, [pop(s, 3 + i * 0.4), pop(s, 4.2 + i * 0.4)])}</g>`),
        fade(s, 5.6, 180, 310, 'All of this is one cluster', 16),
      ),
  ],
  [
    '',
    8,
    `Its smallest piece is the ${term('pod', 'pod')}. Usually one container, with its own network address.`,
    (s) =>
      J(
        bar(80, 60, 200, 170, 'mint'),
        txt(180, 92, 'Pod', 20),
        node(180, 140, 'Container', { c: 'card', w: 150, h: 56, z: 17, o: show(s, 0.8) }),
        fade(s, 2, 180, 206, '10.0.3.17', 17),
        fade(s, 3.4, 180, 268, 'A broken pod is replaced', 16),
        fade(s, 3.4, 180, 292, 'with a new one, never repaired', 16),
      ),
  ],
  [
    'Say what you want',
    9,
    `You do not say how. You say what you want: three copies of this app. You write it in a ${term('deployment', 'Deployment')}.`,
    (s) =>
      J(
        card(50, 40, 260, ['kind: Deployment', 'spec:', '  replicas: 3', '  image: shop:v1'], show(s, 0.3), 'butter'),
        s > 2 && wire([180, 136], [180, 176], true),
        node(180, 200, 'Control plane', { w: 180, h: 48, o: show(s, 2) }),
        range(3).map((i) =>
          J(
            s > 3.4 + i * 0.7 && wire([180, 224], [X[i], 268]),
            s > 3.4 + i * 0.7 && node(X[i], 290, 'Pod', { c: 'mint', w: 84, h: 44, o: show(s, 3.4 + i * 0.7) }),
          ),
        ),
      ),
  ],
  [
    'The loop that never stops',
    10,
    `It looks again and again: what do we want, and what is running? If they differ, it fixes it. This loop is ${term('reconcile', 'reconciliation')}.`,
    (s) => {
      const run = s < 2.6 ? 3 : s < 5.4 ? 2 : 3;
      return J(
        node(92, 64, 'Wanted', { c: 'butter', w: 130, h: 62, sub: '3 pods', z: 17 }),
        node(268, 64, 'Running', { c: run === 3 ? 'mint' : 'peach', w: 130, h: 62, sub: `${run} pods`, z: 17 }),
        txt(180, 72, run === 3 ? '=' : '≠', 28, run === 3 ? '' : ALERT),
        range(3).map((i) =>
          node(X[i], 180, i === 1 && run === 2 ? 'gone' : 'Pod', {
            c: i === 1 && run === 2 ? 'peach' : 'mint',
            w: 92,
            h: 50,
            o: i === 1 && s > 5.4 ? show(s, 5.4) : 1,
          }),
        ),
        s > 3.8 && s < 5.6 && tag(s, 3.8, 180, 256, 'One missing, start one', 17),
        fade(s, 6.2, 180, 262, 'Nobody was woken up', 17),
      );
    },
  ],
  [
    'Finding a place',
    9,
    `Where does a new pod go? The ${term('scheduler', 'scheduler')} picks a node with enough free memory and CPU.`,
    (s) =>
      J(
        boss('needs 2 GB'),
        lines,
        [0.95, 0.8, 0.35].map((used, i) => {
          const y = 150,
            on = i === 2 && s > 3.8;
          return J(
            node(X[i], y, `Node ${i + 1}`, { c: 'sky', w: 100 }),
            bar(X[i] - 46, 190, 92, 18, 'card'),
            bar(X[i] - 46, 190, 92 * (used + (on ? 0.25 * grow(s, 3.8, 4.6) : 0)), 18, i === 2 ? 'mint' : 'hot'),
            fade(s, 1 + i * 0.7, X[i], 236, i === 2 ? 'Has room' : 'Too full', 15, i === 2 ? '' : ALERT),
          );
        }),
        trip(
          s,
          3,
          [
            [180, 74],
            [294, 126],
          ],
          'pod',
          1,
          0.9,
        ),
        fade(s, 5, 180, 292, 'You never choose the machine yourself', 15.5),
      ),
  ],
  [
    'A whole machine dies',
    9.5,
    'Its pods are gone too. After a few minutes of silence, the control plane starts new ones on the other nodes.',
    (s) =>
      J(
        boss(s > 1.6 && s < 4.4 ? 'node 2 is silent' : ''),
        lines,
        machine(0, [{}, pop(s, 5, { c: 'hot', t: 'New pod' })]),
        machine(1, [{}, {}], { dead: s > 1.2 }),
        machine(2, [{}, pop(s, 5.6, { c: 'hot', t: 'New pod' })]),
        s > 1.2 && s < 4.6 && tag(s, 1.2, 180, 200, 'Down', 18),
        fade(s, 6.4, 180, 312, 'Still four pods', 17),
      ),
  ],
  [
    'One steady address',
    9.5,
    `Each new pod gets a new address, so how do others find it? A ${term('kservice', 'Service')} is one name that never changes. It sends traffic to healthy pods.`,
    (s) =>
      J(
        node(180, 40, 'Other apps', { c: 'card', w: 130 }),
        wire([180, 64], [180, 100]),
        node(180, 126, 'Service: shop', { c: 'butter', w: 170, h: 52, z: 17 }),
        range(3).map((i) => {
          const fresh = i === 1 && s > 3.4;
          return J(
            wire([180, 152], [X[i], 218]),
            node(X[i], 246, fresh ? 'New pod' : 'Pod', { c: fresh ? 'hot' : 'mint', w: 100, h: 56, sub: fresh ? '10.0.5.9' : `10.0.3.${i + 4}` }),
          );
        }),
        range(7).map((i) =>
          trip(
            s,
            0.3 + i * 1.1,
            [
              [180, 64],
              [180, 110],
              [X[i % 3], 218],
            ],
            '?',
            1,
            0.5,
          ),
        ),
        fade(s, 4.6, 180, 320, 'The name never changed', 16),
      ),
    'lb',
  ],
  [
    'A new version',
    11.5,
    `A ${term('rolling', 'rolling update')} adds one new pod first. Only when it says it is ready does an old one leave. Then the next.`,
    (s) => {
      const at = [51, 137, 223, 309];
      // Which place each new pod takes, and which old pod leaves after it.
      const round = (r: number) => 0.8 + r * 2.7;
      const slot = (i: number) => {
        // Old pods sit in places 0 to 2. New pod r goes to place 3, then 0, then 1.
        const r = [1, 2, -1, 0][i];
        const start = r < 0 ? Infinity : round(r);
        if (s >= start) {
          const ready = s >= start + 1.3;
          return { t: 'v2', c: ready ? 'hot' : 'card', o: show(s, start), note: ready ? 'ready' : 'starting', ready };
        }
        const leave = i < 3 ? round(i) + 1.7 : 0;
        if (s >= leave + 0.5) return null;
        return { t: 'v1', c: 'mint', o: s > leave ? 1 - show(s, leave) : 1, note: s > leave ? 'leaving' : '', ready: s <= leave };
      };
      const pods = at.map((_, i) => slot(i));
      const ready = pods.filter((p) => p?.ready).length;
      return J(
        node(180, 46, 'Service', { c: 'butter', w: 150, h: 48, z: 17 }),
        pods.map((p, i) => (p?.ready ? wire([180, 70], [at[i], 148]) : '')),
        pods.flatMap((p, i) =>
          (p?.ready ? range(8) : []).map((n) => {
            const k = (s - n * 1.4 - i * 0.3) / 0.7;
            return k > 0 && k < 1 && dot(180 + (at[i] - 180) * k, 72 + 74 * k, 5);
          }),
        ),
        pods.map((p, i) =>
          p
            ? J(node(at[i], 180, p.t, { c: p.c, w: 78, h: 62, z: 20, o: p.o }), p.note && txt(at[i], 234, p.note, 14))
            : `<rect x="${at[i] - 39}" y="149" width="78" height="62" rx="16" fill="none" stroke="var(--line)" stroke-dasharray="5 4"/>`,
        ),
        txt(180, 284, `${ready} pods ready`, 19),
        fade(s, 2.2, 180, 320, 'Never fewer than 3', 16),
      );
    },
    'deploys',
  ],
  [
    'Busy evening',
    9,
    `When the pods work too hard, an ${term('hpa', 'autoscaler')} raises the number you want: 3 becomes 5. The same loop does the rest.`,
    (s) => {
      const cpu = s < 3 ? 40 + 50 * grow(s, 0.5, 2.6) : 90 - 38 * grow(s, 3.4, 6);
      const n = s < 3 ? 3 : Math.min(6, 3 + Math.floor((s - 2.4) / 0.7));
      return J(
        txt(180, 44, `CPU ${Math.round(cpu)}%`, 20),
        bar(40, 58, 280, 22, 'card'),
        bar(40, 58, 2.8 * cpu, 22, cpu > 70 ? 'hot' : 'mint'),
        range(n).map((i) =>
          node(X[i % 3], 140 + Math.floor(i / 3) * 70, 'Pod', { c: i > 2 ? 'hot' : 'mint', w: 92, h: 50, o: i > 2 ? show(s, 3 + (i - 3) * 0.7) : 1 }),
        ),
        fade(s, 5.6, 180, 284, 'And back down at night', 16),
      );
    },
  ],
  [
    'Do you need it?',
    8.5,
    'Maybe not. It is powerful, and a lot to learn and run. One small app is happier on something simpler.',
    (s) =>
      J(
        [
          ['One small app', 'A simple host', 'mint'],
          ['A few services', 'Managed containers', 'butter'],
          ['Many teams', 'Kubernetes', 'lav'],
        ].map(
          ([a, b, c], i) =>
            s > 0.3 + i * 1.4 &&
            `<g opacity="${show(s, 0.3 + i * 1.4)}">${node(92, 84 + i * 84, a, { c: 'card', w: 144, h: 56 })}${dot(180, 84 + i * 84, 3)}${node(268, 84 + i * 84, b, { c, w: 156, h: 56, z: 14 })}</g>`,
        ),
      ),
  ],
  [
    'Recap',
    10,
    'If you remember one thing: you describe what you want, and it keeps working to make that true.',
    recap([
      ['You write', 'the result, not the steps'],
      ['The loop', 'compares, then fixes'],
      ['Pods', 'replaced, never repaired'],
      ['Service', 'the address that stays'],
      ['Updates', 'new one ready, old one out'],
      ['Small app?', 'probably too much'],
    ]),
  ],
];

export const story: Story = {
  title: 'How Kubernetes works',
  summary: 'Say what you want, and it keeps it true',
  scenes: SCENES,
  more: [
    ['#k8s-interview', 'Interview questions'],
    ['#scaling', 'Watch scaling'],
    ['#leader', 'Watch leader election'],
  ],
};
