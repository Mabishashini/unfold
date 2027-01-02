import { term } from '../../content/terms';
import { clamp, mix, recap, show, srv, txt, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, J, left, node, range, wire } from '../../stories/kit';
import { cell, during, follow, move, shape } from '../../stories/shapes';
import type { Page } from '..';

const COLORS: Record<string, string> = { A: 'mint', B: 'sky', C: 'peach', D: 'butter' };
/** One partition: a long tray that holds events in the order they came. */
const tray = (y: number, label: string, x = 74, w = 274, h = 46) => J(bar(x, y - h / 2, w, h, 'card', 0.65), left(10, y + 5, label, 15));
const cross = (x: number, y: number, r = 9) =>
  shape(`M${x - r} ${y - r}l${2 * r} ${2 * r}M${x + r} ${y - r}l${-2 * r} ${2 * r}`, 'none', { line: '#d9578f', w: 4 });
/** Who reads which partition: partitions on the left, readers on the right. */
const P_Y = [70, 150, 230];
const part = (i: number, c = 'butter') => node(62, P_Y[i], `Partition ${i}`, { c, w: 108, h: 46 });

const SCENES: Scene[] = [
  [
    'A queue forgets',
    11,
    'A food app puts each order in a queue. The kitchen service takes it, and it is gone. Later, a new fraud team asks for last week’s orders.',
    (s) => {
      const t = Math.max(0, s - 0.4);
      return J(
        bar(20, 92, 200, 60, 'card', 0.7),
        txt(120, 76, 'Queue', 16),
        srv(304, 78, s, 'ok', 'Kitchen', 1, 'mint'),
        wire([224, 122], [264, 122]),
        range(4).map((i) => {
          const out = 0.6 + i * 1.1;
          const k = grow(t, out, out + 0.8);
          const slide = Math.min(i, Math.max(0, t - 0.6) / 1.1) * 46;
          return (
            k < 1 && cell(mix(190 - i * 46 + slide, 290, k), 122, `${i + 1}`, { c: ['mint', 'sky', 'peach', 'butter'][i], w: 40, h: 42, o: k > 0.8 ? 0.5 : 1 })
          );
        }),
        during(s, 5.4, 99, txt(120, 128, 'empty', 17)),
        during(s, 6, 99, J(node(120, 240, 'Fraud team', { c: 'hot', w: 130, h: 50, z: 17 }), wire([120, 214], [120, 158], s > 6.8))),
        fade(s, 7.6, 250, 246, 'nothing to read', 17, ALERT),
        fade(s, 8.4, 180, 318, 'The data was there, and now it is not', 16.5),
      );
    },
    'queue',
  ],
  [
    'A log keeps',
    12,
    `So write orders to a log, as ${term('event-log-kafka', 'Kafka')} does. New events join the end, each with a number: its ${term('event-log-offset', 'offset')}. Reading removes nothing.`,
    (s) => {
      const n = Math.min(8, Math.floor((s - 0.3) / 0.6) + 1);
      const x = (i: number) => 32 + i * 42;
      const kit = Math.min(7, Math.max(-1, Math.floor((s - 1.4) / 0.72)));
      const fr = Math.min(4, Math.floor((s - 6.4) / 0.7));
      return J(
        bar(8, 128, 344, 56, 'card', 0.7),
        range(Math.max(0, n)).map((i) => {
          const a = 0.3 + i * 0.6;
          const px = mix(380, x(i), grow(s, a, a + 0.5));
          return cell(px, 156, `${i}`, { c: ['mint', 'sky', 'peach', 'butter'][i % 4], w: 38, h: 42 });
        }),
        kit >= 0 &&
          J(
            node(mix(60, 268, kit / 7), 62, kit >= 7 ? 'Kitchen: at the end' : 'Kitchen', { c: 'mint', w: kit >= 7 ? 160 : 100, h: 42, z: 16 }),
            shape(`M${x(kit)} 122l8 -13h-16z`, '#d9578f'),
            wire([mix(60, 268, kit / 7), 84], [x(kit), 108]),
          ),
        s > 5.8 &&
          J(
            node(90, 250, 'Fraud, new', { c: 'hot', w: 120, h: 42, z: 16, o: show(s, 5.8) }),
            fr >= 0 && J(shape(`M${x(fr)} 190l8 13h-16z`, '#d9578f'), wire([90, 228], [x(fr), 205])),
          ),
        fade(s, 7, 246, 256, 'starts at 0', 17),
        fade(s, 8.8, 180, 306, 'Each reader has its own bookmark', 17),
        fade(s, 9.6, 180, 336, 'Kafka keeps events 7 days by default', 15.5, ALERT),
      );
    },
  ],
  [
    'Split the log',
    11.5,
    `One log on one machine has a limit. So a topic is cut into ${term('event-log-part', 'partitions')}, on different machines. A hash of the order id chooses which.`,
    (s) => {
      const list = ['A', 'B', 'A', 'C', 'B', 'A', 'D', 'C', 'B'];
      const to: Record<string, number> = { A: 0, B: 2, C: 1, D: 1 };
      const count = [0, 0, 0];
      return J(
        node(
          180,
          44,
          (() => {
            const l = list[Math.max(0, Math.min(8, Math.floor((s - 0.5) / 0.85)))];
            return `hash(order ${l}) mod 3 = ${to[l]}`;
          })(),
          { c: 'lav', w: 232, h: 44, z: 17 },
        ),
        [0, 1, 2].map((p) => tray(138 + p * 66, `Part ${p}`)),
        list.map((l, i) => {
          const p = to[l];
          const spot = count[p]++;
          const a = 0.5 + i * 0.85;
          if (s < a) return '';
          const end: [number, number] = [102 + spot * 48, 138 + p * 66];
          const at = follow(s, [a + 0.15, a + 0.4, a + 0.6, a + 0.84], [[180, 88], [328, 88], [328, end[1]], end]);
          return cell(at[0], at[1], l, { c: COLORS[l], w: 40, h: 36, o: show(s, a) });
        }),
        fade(s, 8.8, 180, 330, 'The same order, always the same place', 17),
      );
    },
    'hash',
  ],
  [
    'Order, but only inside one',
    13.5,
    `Kafka keeps order inside one partition, and never between them. Spread order 7 around, and “cancelled” may be read before “placed”. Use its id as the key.`,
    (s) => {
      const W = ['placed', 'paid', 'cancelled'];
      const key = s > 6.6;
      const t = key ? s - 6.6 : s;
      const readAt = key ? [2.2, 3, 3.8] : [5, 3.9, 2.6];
      const now = W.map((w, i) => [w, readAt[i]] as [string, number])
        .filter(([, a]) => t > a)
        .sort((a, b) => a[1] - b[1]);
      return J(
        txt(180, 30, key ? 'With a key: order 7' : 'No key: anywhere', 18),
        [0, 1, 2].map((p) => tray(76 + p * 56, `Part ${p}`, 74, 274, 44)),
        W.map((w, i) => {
          const a = 0.5 + i * 0.5;
          const k = grow(t, a, a + 0.6);
          const end: [number, number] = key ? [122 + i * 89, 132] : [126, 76 + i * 56];
          return t > a && node(mix(360, end[0], k), end[1], w, { c: ['mint', 'butter', 'hot'][i], w: 84, h: 36, z: 15, o: k });
        }),
        txt(180, 242, 'The reader sees', 16),
        now.map(([w], i) => node(66 + i * 114, 278, w, { c: key ? 'mint' : w === 'cancelled' ? 'alarm' : 'card', w: 96, h: 42, z: 16 })),
        !key && fade(s, 5.3, 180, 334, 'Cancelled, before it was placed', 17, ALERT),
        key && fade(s, 10.8, 180, 334, 'In order, every time', 17),
      );
    },
  ],
  [
    'Readers in a group',
    12.5,
    `Servers share the work as a ${term('event-log-group', 'consumer group')}. Each partition has exactly one reader in the group. With 3 partitions, a fourth reader sits idle.`,
    (s) => {
      const t = (i: number) => s > 0.5 + i * 1.2;
      const y4 = [62, 132, 202, 272];
      return J(
        P_Y.map((_, i) => part(i)),
        bar(218, 30, 130, 276, 'mint', 0.5),
        y4.map(
          (y, i) =>
            s > 0.5 + i * 1.2 &&
            J(
              i < 3 && wire([118, P_Y[i]], [230, y], true),
              node(283, y, `Kitchen ${i + 1}`, { c: i === 3 ? 'card' : 'mint', w: 102, h: 44, o: show(s, 0.5 + i * 1.2) }),
            ),
        ),
        range(3).map((i) => t(i) && s > 1.2 + i * 1.2 && dot(mix(122, 222, (s * 0.7 + i * 0.3) % 1), mix(P_Y[i], y4[i], (s * 0.7 + i * 0.3) % 1), 6)),
        fade(s, 5, 172, 278, 'idle', 17, ALERT),
        fade(s, 6.6, 180, 332, 'Partitions set the most readers that help', 16),
      );
    },
  ],
  [
    'When a reader dies',
    12,
    `Kitchen 2 crashes. Kafka stops getting its heartbeats, so its partition goes to another reader, which goes on from the last saved offset. This is a ${term('event-log-reb', 'rebalance')}.`,
    (s) => {
      const dead = s > 1.6;
      const moved = s > 4.4;
      return J(
        P_Y.map((_, i) => part(i, i === 1 && dead && !moved ? 'card' : 'butter')),
        P_Y.map((y, i) => {
          const gone = i === 1 && dead;
          return J(
            !gone && wire([118, y], [230, y], true),
            node(283, y, `Kitchen ${i + 1}`, { c: 'mint', w: 102, h: 46, o: gone ? 0.35 : 1 }),
            !gone && dot(mix(122, 222, (s * 0.7 + i * 0.3) % 1), y, 6),
          );
        }),
        dead && cross(283, P_Y[1], 12),
        during(s, 2.6, 4.4, txt(174, 156, 'nobody reads', 15.5, ALERT)),
        moved &&
          J(
            shape(`M118 150L${mix(118, 228, grow(s, 4.4, 5.2))} ${mix(150, 84, grow(s, 4.4, 5.2))}`, 'none', { line: '#d9578f', w: 2.5 }),
            s > 5.2 && dot(mix(122, 222, (s * 0.7) % 1), mix(147, 87, (s * 0.7) % 1), 6),
          ),
        during(s, 2.6, 99, txt(62, 288, 'saved offset: 41', 16)),
        during(s, 5.6, 99, txt(276, 288, 'goes on from 41', 16)),
        fade(s, 7.4, 180, 332, 'The topic loses nothing, it only waits', 16.5),
      );
    },
    'leader',
  ],
  [
    'Save your place: when?',
    14,
    `Work first, then save the offset: a crash between them repeats an event. Save first, then work: a crash loses it. Most teams choose the repeat.`,
    (s) => {
      const row = (y: number, t: number, after: boolean) => {
        // The reader works on 5 and dies between its two actions, then starts again.
        const crash = t > 2.6;
        const back = t > 3.8;
        const next = after ? 5 : 6;
        const at = back ? next : 5;
        const sx = (i: number) => 54 + (i - 3) * 62;
        return J(
          [3, 4, 5, 6, 7].map((i) =>
            cell(sx(i), y, `${i}`, {
              c: i < 5 ? 'mint' : i === 5 ? (after ? (t > 1 ? (back ? 'hot' : 'mint') : 'card') : back ? 'alarm' : 'card') : 'card',
              w: 50,
              h: 44,
              z: 18,
              ring: i === at && t > 0.3,
            }),
          ),
          during(t, 0.9, 99, txt(64, y + 48, after ? '1. work' : '1. save', 15)),
          during(t, 2.6, 99, txt(146, y + 48, 'crash', 15.5, ALERT)),
          crash && back && during(t, 3.8, 99, txt(264, y + 48, after ? 'does 5 again' : 'starts at 6', 16)),
        );
      };
      return J(
        txt(180, 32, 'Save after the work', 17),
        row(76, s - 0.3, true),
        fade(s, 4.8, 180, 158, 'At least once: 5 is done twice', 17),
        s > 6 && J(fade(s, 6, 180, 212, 'Save before the work', 17), `<g opacity="${show(s, 6)}">${row(256, s - 6.3, false)}</g>`),
        fade(s, 10.8, 180, 338, 'At most once: 5 is never done', 17),
      );
    },
  ],
  [
    'Exactly once?',
    12.5,
    `Inside Kafka, yes: a ${term('event-log-tx', 'transaction')} writes the results and the offset together, or neither. But a call to a bank is outside. Make that call safe to repeat.`,
    (s) => {
      const k = s > 2.6;
      return J(
        bar(12, 24, 336, 176, 'sky', 0.55),
        left(28, 50, 'From Kafka to Kafka', 15.5),
        node(74, 116, 'Orders', { c: 'butter', w: 92, h: 50, z: 16 }),
        node(180, 116, 'Service', { c: 'mint', w: 84, h: 50, z: 16 }),
        wire([122, 116], [136, 116]),
        wire([224, 106], [246, 92]),
        wire([224, 126], [246, 148]),
        node(292, 84, 'Results', { c: k ? 'hot' : 'card', w: 90, h: 44, z: 15.5 }),
        node(292, 154, 'Offset', { c: k ? 'hot' : 'card', w: 90, h: 44, z: 15.5 }),
        s > 0.6 && s < 1.5 && dot(...move(s, 0.6, 1.4, [120, 116], [150, 116]), 8),
        s > 1.6 && s < 2.7 && J(dot(...move(s, 1.6, 2.6, [222, 106], [250, 90]), 7), dot(...move(s, 1.6, 2.6, [222, 126], [250, 150]), 7)),
        fade(s, 3, 88, 180, 'both, or neither', 16, ALERT),
        during(s, 4.4, 99, J(wire([180, 144], [180, 236]), node(180, 262, 'Bank', { c: 'peach', w: 110, h: 50, z: 17 }))),
        [5, 6.4].map(
          (a, i) => s > a && s < a + 1.1 && node(...move(s, a, a + 1, [180, 150], [180, 232]), `pay ${7}`, { c: i ? 'alarm' : 'hot', w: 66, h: 30, z: 14.5 }),
        ),
        fade(s, 7.5, 278, 258, 'sent twice,', 15.5),
        fade(s, 7.5, 278, 278, 'same key', 15.5),
        fade(s, 8.8, 180, 330, 'The bank sees key 7 again, and charges once', 15.5, ALERT),
      );
    },
    'idem',
  ],
  [
    'Not losing events',
    12.5,
    `Each partition has a leader and copies on other machines. With ${term('event-log-acks', 'acks=all')}, the sender hears “saved” only after the in-sync copies have it too.`,
    (s) => {
      const xs = [66, 180, 294];
      const dead = s > 6;
      const up = s > 7.4;
      return J(
        node(180, 36, 'Order service', { c: 'mint', w: 130, h: 42 }),
        xs.map((x, i) =>
          J(
            `<g opacity="${i === 1 && dead ? 0.35 : 1}">${J(bar(x - 48, 132, 96, 128, i === 1 ? 'butter' : up && i === 0 ? 'butter' : 'lav'), txt(x, 156, i === 1 ? 'Leader' : up && i === 0 ? 'Leader' : 'Copy', 16), cell(x, 186, '40', { w: 74, h: 30, z: 15 }))}</g>`,
            s > (i === 1 ? 1.5 : 2.9) && cell(x, 224, '41', { c: 'hot', w: 74, h: 30, z: 15, o: i === 1 && dead ? 0.35 : 1 }),
          ),
        ),
        up ? wire([150, 58], [70, 130], true) : wire([180, 58], [180, 130]),
        s > 0.5 && s < 1.6 && node(...move(s, 0.5, 1.5, [180, 66], [180, 118]), '41', { c: 'hot', w: 44, h: 28, z: 15 }),
        !dead && J(wire([130, 196], [116, 196]), wire([230, 196], [244, 196])),
        s > 1.8 && s < 2.9 && J(dot(...move(s, 1.8, 2.8, [150, 224], [84, 224]), 8), dot(...move(s, 1.8, 2.8, [210, 224], [276, 224]), 8)),
        s > 3.6 && s < 4.6 && dot(...move(s, 3.6, 4.5, [180, 128], [180, 60]), 8, '#3f9c75'),
        during(s, 4.5, 99, txt(286, 42, 'saved', 17)),
        dead && cross(180, 196, 16),
        fade(s, 7.6, 180, 300, 'The leader dies, and 41 is safe', 17),
        fade(s, 9, 180, 334, 'Stronger, but each write waits a little longer', 15.5, ALERT),
      );
    },
    'repl',
  ],
  [
    'Falling behind',
    12,
    `100 events arrive each second, and readers finish 80. The gap is called ${term('event-log-lag', 'lag')}, and it grows by 1,200 a minute. Watch it before anything else.`,
    (s) => {
      const k = clamp((s - 0.5) / 5.5);
      const head = 60 + 270 * k;
      const read = 60 + 216 * k;
      const ok = s > 7.4;
      return J(
        txt(180, 32, 'One minute', 16),
        bar(20, 92, 320, 52, 'card', 0.7),
        bar(20, 92, head - 20, 52, 'butter'),
        bar(20, 92, read - 20, 52, 'mint'),
        shape(`M${head} 84V152`, 'none', { line: '#d9578f', w: 3 }),
        shape(`M${read} 84V152`, 'none', { line: '#3f9c75', w: 3 }),
        txt(Math.min(head, 318), 74, 'newest', 15),
        txt(Math.max(70, read - 24), 174, 'read up to here', 15),
        txt(180, 226, `Lag: ${(Math.round((1200 * k) / 10) * 10).toLocaleString('en-US')}`, 26),
        fade(s, 6.6, 180, 268, 'Add readers, up to one per partition', 16.5),
        ok && fade(s, 7.8, 180, 300, 'One huge customer? One key cannot be split', 15.5),
        fade(s, 9, 180, 332, 'Later than the 7 days? Those events are gone', 15.5, ALERT),
      );
    },
  ],
  [
    'Recap',
    11,
    'In an interview, choose a log when many teams read the same events, or must read them again. For simple one-time jobs, a queue is easier.',
    recap([
      ['Log', 'append, number, keep'],
      ['Partition', 'order only inside one'],
      ['Key', 'keeps one thing in order'],
      ['Group', 'one reader per partition'],
      ['Offset', 'save after the work'],
      ['So expect', 'repeats, and handle them'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'Kafka and event logs',
    summary: 'One stream, many readers',
    scenes: SCENES,
    more: [
      ['#queue', 'Message queues'],
      ['#idem', 'Idempotency and retries'],
    ],
  },
  words: {
    'event-log-kafka': ['Kafka', 'An open-source event log, first made at LinkedIn. Amazon Kinesis, Apache Pulsar and Redpanda follow similar ideas.'],
    'event-log-offset': [
      'Offset',
      'The place of an event in its partition: 0, 1, 2 and so on. A group saves one number for each partition: the next event to read.',
    ],
    'event-log-part': [
      'Partition',
      'A separate log with its own order. You can add partitions later, but then the hash sends keys to new places, so the order of a key can break at that moment. Plan some extra from the start.',
    ],
    'event-log-group': [
      'Consumer group',
      'Readers with the same group name share the partitions. Another group reads the same events separately. By default a new group starts at the newest event. To read old ones, set auto.offset.reset to earliest. Since 2026, Kafka also has share groups, in which several readers can share a partition, as in a queue.',
    ],
    'event-log-reb': [
      'Rebalance',
      'Giving out the partitions again when a reader joins, leaves, or is silent too long (45 seconds by default). A reader that is alive but takes over 5 minutes between two reads is also replaced. The old “eager” way stops the whole group for a moment. Newer ways move only the partitions that must change.',
    ],
    'event-log-tx': [
      'Kafka transaction',
      'Several writes, and the offset, become visible together. Readers must ask for finished data only, with the setting read_committed.',
    ],
    'event-log-acks': [
      'acks',
      '0: do not wait. 1: wait for the leader. all: wait for every copy that is in sync. Readers see an event only after those copies have it. Use it with min.insync.replicas=2 and three copies, or “all” could mean the leader alone.',
    ],
    'event-log-lag': ['Lag', 'The newest offset minus the offset that the group has saved. Set an alert on lag that keeps growing, not on one short peak.'],
  },
  questions: [
    [
      'You use the order id as the key. How can its events still get out of order?',
      [
        'Someone adds partitions. The hash now sends the key to a new place, while old events still wait in the old one.',
        'The sender retries a failed batch after a later one went in. The idempotent producer, on by default since Kafka 3.0, prevents this.',
        'The reader gives events to several threads. Keep each key on one thread.',
        'Two services send events for the same order. Kafka keeps the order of arrival, not the order in which things happened.',
      ],
    ],
    [
      'Kafka or a queue such as RabbitMQ or SQS?',
      [
        'Log: many separate readers, reading again, order for each key, and very high volume.',
        'Queue: single jobs that take different times, a retry or a delay for each message, or priorities.',
        'In a log, one slow event holds up everything behind it in that partition.',
        'Do not choose Kafka only for size. Running it is real work.',
      ],
    ],
    [
      'One event always makes your reader crash. What happens, and what do you do?',
      [
        'The offset is never saved, so the reader meets the same event for ever, and the partition stands still.',
        'Try a few times, then copy it to a dead letter topic, save the offset and go on.',
        'If order matters for that key, its later events must also wait or be set aside.',
        'Set an alert on that topic, and have a way to send events back after a fix.',
      ],
    ],
    [
      'How many partitions would you choose?',
      [
        'Measure what one reader can do. Target events a second divided by that, plus room to grow.',
        'Example: 10,000 a second, 500 for each reader, so 20 at least, and perhaps 30.',
        'Too few limits your readers. Too many makes failovers slower and uses more memory.',
      ],
    ],
    [
      'How do you get a database change into Kafka without losing either?',
      [
        'Do not write to both in turn. A crash between them leaves them different.',
        'Outbox: save the event in a table, in the same transaction. Another process sends it.',
        'Change data capture: a tool such as Debezium reads the database’s own log.',
        'Both can send an event twice, so readers must skip repeats.',
      ],
    ],
  ],
};
