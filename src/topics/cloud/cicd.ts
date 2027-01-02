import { term } from '../../content/terms';
import { recap, show, tag, txt, type Point, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, J, node, range, wire } from '../../stories/kit';
import { arc, axes, ball, during, follow, move, person, plot, shape } from '../../stories/shapes';
import type { Page } from '..';

const tick = (x: number, y: number, o = 1) => shape(`M${x - 8} ${y}l6 7 11 -14`, 'none', { line: '#3c9c74', w: 4, o });
const cross = (x: number, y: number, o = 1) => shape(`M${x - 7} ${y - 7}l14 14M${x + 7} ${y - 7}l-14 14`, 'none', { line: '#a83a74', w: 4, o });
/** A finished package: a parcel with its version on it. */
const parcel = (x: number, y: number, t: string, c = 'butter') =>
  J(node(x, y, '', { c, w: 52, h: 44 }), shape(`M${x - 26} ${y - 8}h52`, 'none', { line: '#8d76c4', w: 1.5 }), txt(x, y + 13, t, 15));
const STAGES = ['Commit', 'Build', 'Test', 'Live'];
const SX = [48, 136, 224, 312];

const SCENES: Scene[] = [
  [
    'By hand',
    9.5,
    'Ravi releases the shop by hand: build, test, copy, restart. On a busy Friday he forgets the tests, and the shop breaks.',
    (s) => {
      const steps = ['Build', 'Test', 'Copy', 'Restart'];
      const [x, y] = follow(
        s,
        [0.5, 1.5, 3, 4.2, 5.2],
        [
          [104, 72],
          [104, 72],
          [104, 196],
          [104, 258],
          [104, 258],
        ],
      );
      // He goes around the second step instead of through it.
      const around = s > 1.5 && s < 3 ? Math.sin(grow(s, 1.5, 3) * Math.PI) * 74 : 0;
      const bad = s > 5.4;
      return J(
        wire([104, 72], [104, 258]),
        steps.map((t, i) => node(104, 72 + i * 62, t, { c: i === 1 ? 'card' : s > [0.5, 99, 3, 4.2][i] ? 'mint' : 'card', w: 112, h: 44, z: 16 })),
        s > 0.5 && dot(x + 70 + around * 0.4, y, 9, '#d9578f'),
        fade(s, 2.8, 196, 139, 'missed', 15, ALERT),
        person(270, 54, 'Ravi', 'peach', 0.9),
        bar(208, 196, 124, 90, bad ? 'alarm' : 'mint'),
        txt(270, 236, 'The shop', 17),
        txt(270, 262, bad ? 'broken' : 'working', 15),
        fade(s, 6.4, 180, 328, 'A tired person is a weak safety net', 16),
      );
    },
  ],
  [
    'Let a machine check',
    10.5,
    `So let a machine do it. Every ${term('cicd-commit', 'commit')} is built and tested at once. This is ${term('cicd-ci', 'CI')}, continuous integration.`,
    (s) =>
      J(
        shape('M30 66H330', 'none', { line: 'line', w: 3 }),
        range(4).map((i) => {
          const a = 0.5 + i * 1.9;
          const x = 60 + i * 80;
          const bad = i === 2;
          const k = grow(s, a + 0.3, a + 1);
          return J(
            s > a && ball(x, 66, '', { c: 'lav', r: 15 }),
            s > a + 0.3 && k < 1 && dot(x + (180 - x) * k, 66 + 90 * k, 8, '#d9578f'),
            s > a + 1.5 && (bad ? cross(x, 66) : tick(x, 66)),
          );
        }),
        node(180, 196, 'CI server', { c: 'sky', w: 200, h: 88, z: 19, sub: 'build, then test' }),
        range(3).map((i) => dot(120 + i * 60, 226, 4, '#8d76c4', s % 1.9 > 1.2 && s < 8.2 ? 0.3 + 0.7 * Math.abs(Math.sin(s * 5 + i)) : 0.3)),
        txt(180, 32, 'Commits', 16),
        fade(s, 5.9, 180, 290, 'The third one is broken', 17, ALERT),
        fade(s, 7.4, 180, 318, 'Known in minutes, while it is fresh', 16),
      ),
    'git',
  ],
  [
    'The pipeline',
    11,
    `The steps in a row are a pipeline. The build makes one finished package, an ${term('cicd-artefact', 'artefact')}. That same package is tested and goes live.`,
    (s) => {
      const [x, y] = follow(
        s,
        [0.5, 1.8, 3.6, 4.8, 6.6, 7.8],
        [
          [48, 130],
          [136, 130],
          [136, 130],
          [224, 130],
          [224, 130],
          [312, 130],
        ],
      );
      return J(
        shape('M28 154H332', 'none', { line: '#8d76c4', w: 6 }),
        range(13).map((i) => dot(36 + i * 24, 166, 5, '#b59be8')),
        STAGES.map((t, i) => J(node(SX[i], 212, t, { c: s > [0, 1.8, 4.8, 7.8][i] ? 'mint' : 'card', w: 80, h: 48, z: 16 }), wire([SX[i], 176], [SX[i], 188]))),
        s < 2.8 ? node(x, y, '{ }', { c: 'card', w: 48, h: 40, z: 18 }) : parcel(x, y, 'v7'),
        s > 1.8 && s < 3.6 && ball(136, 76, '', { c: 'sky', r: 8 + 10 * Math.abs(Math.sin(s * 4)) }),
        s > 6 && tick(224, 78, show(s, 6)),
        fade(s, 2.9, 180, 44, 'Code becomes a package', 17),
        fade(s, 8.2, 180, 292, 'Built once, never built again', 17),
      );
    },
    'docker',
  ],
  [
    'A failing test',
    9.5,
    'Ravi’s change takes ₹10 off the wrong way. A test expects ₹90 and gets ₹110. The pipeline stops, and customers see nothing.',
    (s) => {
      const [x] = follow(
        s,
        [0.5, 1.6, 2.2, 3.3],
        [
          [48, 110],
          [136, 110],
          [136, 110],
          [200, 110],
        ],
      );
      const shut = grow(s, 5, 5.5);
      return J(
        shape('M28 134H332', 'none', { line: '#8d76c4', w: 6 }),
        STAGES.map((t, i) => node(SX[i], 40, t, { c: i < 2 ? (s > 1.6 * i ? 'mint' : 'card') : i === 2 && s > 5 ? 'alarm' : 'card', w: 80, h: 42, z: 16 })),
        parcel(x, 108, 'v8', s > 5 ? 'alarm' : 'butter'),
        bar(262, 134 - 66 * shut, 12, 66 * shut, 'alarm'),
        parcel(312, 108, 'v7', 'mint'),
        s > 3.3 && node(98, 206, 'Expected ₹90', { c: 'mint', w: 138, h: 48, z: 16, o: show(s, 3.3) }),
        s > 4.2 && node(262, 206, 'Got ₹110', { c: 'alarm', w: 138, h: 48, z: 16, o: show(s, 4.2) }),
        s > 5.6 && tag(s, 5.6, 180, 274, 'Stopped', 20),
        fade(s, 6.8, 180, 324, 'Version 7 is still live', 17),
      );
    },
  ],
  [
    'The last step',
    10.5,
    `Who says go? Continuous delivery: always ready, and a person decides. Continuous deployment: every commit that passes goes live by itself. Both are called ${term('cicd-cd', 'CD')}.`,
    (s) => {
      const lane = (y: number, title: string, wait: boolean) =>
        J(
          txt(180, y - 48, title, 17),
          shape(`M28 ${y + 26}H332`, 'none', { line: '#8d76c4', w: 5 }),
          range(3).map((i) => {
            const a = 0.5 + i * 1.5;
            const stop: Point = [170 - i * 58, y];
            const [x] = wait
              ? i === 0 && s > 6.6
                ? move(s, 6.6, 8, stop, [242, y])
                : move(s, a, a + 1.3, [40 - i * 30, y], stop)
              : move(s, a, a + 2.6, [40, y], [242, y]);
            return (wait ? x > 20 : s > a) && x < 241.9 && parcel(x, y, `v${7 + i}`);
          }),
          bar(270, y - 42, 70, 66, 'mint'),
          txt(305, y - 16, 'Live', 15),
          txt(305, y + 10, wait ? (s > 8 ? 'v7' : 'v6') : `v${6 + Math.max(0, Math.min(3, Math.floor((s - 1.6) / 1.5)))}`, 18),
        );
      const open = grow(s, 6, 6.6);
      return J(
        lane(88, 'Delivery', true),
        bar(222, 114 - 62 * (1 - open), 10, 62 * (1 - open), 'hot'),
        person(226, 128, '', 'peach', 0.55),
        fade(s, 6, 284, 156, '“Go”', 17),
        lane(268, 'Deployment', false),
        fade(s, 3, 180, 330, 'Nobody has to press anything', 16),
      );
    },
  ],
  [
    'When live breaks',
    10.5,
    `Tests cannot catch everything. Errors rise after version 8? ${term('cicd-rollback', 'Roll back')}: put the old package live again, then find the bug calmly.`,
    (s) => {
      const now = move(s, 5, 6, [254, 282], [180, 282]);
      const f = (t: number) => (t < 0.3 ? 0.08 : t < 0.68 ? 0.08 + (t - 0.3) * 2 : Math.max(0.08, 0.84 - (t - 0.68) * 7));
      return J(
        axes(44, 196, 276, 140, 'time', 'errors'),
        plot(44, 196, 276, 140, f, Math.min(1, s / 8)),
        s > 2.4 && shape('M127 196V64', 'none', { line: '#8d76c4', w: 2, more: 'stroke-dasharray="5 6"' }),
        fade(s, 2.4, 127, 54, 'v8 is live', 14),
        s > 6 && shape('M232 196V64', 'none', { line: '#8d76c4', w: 2, more: 'stroke-dasharray="5 6"' }),
        fade(s, 6, 236, 54, 'rolled back', 14),
        ['v6', 'v7', 'v8'].map((t, i) => parcel(106 + i * 74, 282, t, i === 2 && s > 4 ? 'alarm' : 'butter')),
        s > 2.4 && shape(`M${now[0] - 33} 253h66v58h-66z`, 'none', { line: '#d9578f', w: 3 }),
        txt(s > 2.4 ? now[0] : 180, 336, 'Live', 16),
        s < 2.4 && shape('M147 253h66v58h-66z', 'none', { line: '#d9578f', w: 3 }),
        during(s, 5, 6.4, arc([254, 250], [180, 250], -18)),
      );
    },
    'deploys',
  ],
  [
    'Recap',
    10,
    'In an interview, walk the pipeline in order. Then say what stops a bad change, and how you undo one.',
    recap([
      ['CI', 'test every commit'],
      ['Artefact', 'built once, used everywhere'],
      ['Red test', 'stops the line'],
      ['Delivery', 'ready, a person says go'],
      ['Deployment', 'goes live by itself'],
      ['Rollback', 'old package, back in minutes'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'CI/CD',
    summary: 'From a commit to live, by machine',
    scenes: SCENES,
    more: [
      ['#deploys', 'Releasing without downtime'],
      ['#docker', 'How Docker works'],
    ],
  },
  words: {
    'cicd-commit': ['Commit', 'A saved change to the code, with a message that says what and why.', 'git'],
    'cicd-ci': ['Continuous integration', 'Everyone joins their work to the shared code often, at least daily, and a machine builds and tests each change.'],
    'cicd-artefact': ['Artefact', 'The finished result of a build, such as a Docker image or an app file. It has a version and is never changed.', 'docker'],
    'cicd-cd': ['CD', 'Continuous delivery or continuous deployment. Ask which one people mean: the difference is whether a person approves the last step.'],
    'cicd-rollback': [
      'Rollback',
      'Going back to the last version that worked. It is quick when that package is still stored and the database still fits it.',
      'deploys',
    ],
  },
  questions: [
    [
      'What is the difference between continuous delivery and continuous deployment?',
      [
        'Both keep the code ready to release, with every change built and tested.',
        'With delivery, a person decides when to release.',
        'With deployment, every change that passes goes live without a person.',
        'Deployment needs strong tests, good monitoring and a quick way back.',
      ],
    ],
    [
      'The pipeline takes 50 minutes. How do you make it faster?',
      [
        'Measure each step first, and work on the slowest.',
        'Run tests side by side on several machines.',
        'Keep a cache of downloaded libraries and image layers.',
        'Run quick tests first, so most mistakes fail early.',
        'Fix or remove tests that fail at random. They make people ignore red.',
      ],
    ],
    [
      'Why build once, instead of building again for each environment?',
      [
        'You release exactly the thing you tested.',
        'A new build may pick up a newer library and behave differently.',
        'Settings that differ, such as database addresses, come from outside the package.',
        'Rolling back is quick, because the old package still exists.',
      ],
    ],
  ],
};
