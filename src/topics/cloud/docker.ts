import { term } from '../../content/terms';
import { mix, recap, show, tag, txt, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, J, left, node, range, wire } from '../../stories/kit';
import { during, follow, move, shape } from '../../stories/shapes';
import type { Page } from '..';

const X = [66, 180, 294];
/** One layer of an image, or one part of a machine. */
const slab = (x: number, y: number, t: string, c = 'lav', w = 126, o = 1, h = 38) => node(x, y, t, { c, w, h, z: 14, o });
/** A laptop screen or a server case, wide enough for a stack of slabs. */
const laptop = (x: number, top: number, h: number) => J(bar(x - 76, top, 152, h, 'card'), shape(`M${x - 88} ${top + h + 4}h176l-10 12h-156z`, 'lav'));
const server = (x: number, top: number, h: number) =>
  J(
    bar(x - 76, top, 152, h + 16, 'card'),
    range(3).map((i) => dot(x + 40 + i * 12, top + 14, 3.5, '#b59be8')),
  );
/** A recipe with the line that is running now marked. */
const recipe = (y: number, rows: string[], now: number) =>
  J(
    bar(18, y, 324, rows.length * 25 + 14, 'card'),
    now >= 0 && now < rows.length && bar(24, y + 7 + now * 25, 312, 25, 'butter'),
    rows.map((t, i) => `<text x="34" y="${y + 24 + i * 25}" style="font:500 13.5px 'Geist Mono',monospace">${t}</text>`),
  );

const SCENES: Scene[] = [
  [
    'Works on my machine',
    8.5,
    'Asha’s app runs well on her laptop. She copies the same code to a server, and it crashes. What is different?',
    (s) => {
      const [x, y] = follow(
        s,
        [0.5, 1.2, 2.6, 3.2],
        [
          [96, 150],
          [96, 58],
          [264, 58],
          [264, 150],
        ],
      );
      const bad = s > 4;
      return J(
        laptop(96, 86, 200),
        server(264, 86, 200),
        slab(96, 202, 'Python 3.12', 'mint'),
        slab(96, 250, 'System files', 'sky'),
        slab(264, 202, 'Python 3.8', bad ? 'alarm' : 'mint'),
        slab(264, 250, 'System files', 'sky'),
        slab(96, 150, y < 120 || x > 100 ? 'Her code' : '', 'butter'),
        slab(x + (bad && s < 6 ? Math.sin(s * 50) * 2 : 0), y, 'Her code', bad ? 'alarm' : 'butter'),
        txt(96, 118, 'Runs', 15),
        fade(s, 4, 246, 118, 'Crashes', 15, ALERT),
        txt(96, 328, 'Laptop', 16),
        txt(264, 328, 'Server', 16),
        fade(s, 5.6, 180, 32, 'Same code, older Python', 17),
      );
    },
  ],
  [
    'Pack everything',
    10,
    `So do not send only the code. Pack it with the Python and libraries it needs, as one ${term('docker-image', 'image')}. Send that.`,
    (s) => {
      const parts: [string, string, number, number][] = [
        ['System files', 'sky', 70, 60],
        ['Python 3.12', 'mint', 290, 60],
        ['Libraries', 'lav', 70, 200],
        ['Her code', 'butter', 290, 200],
      ];
      return J(
        shape('M104 44V232H256V44', 'card', { line: 'line', w: 3 }),
        parts.map(([t, c, px, py], i) => {
          const [x, y] = move(s, 0.5 + i * 0.9, 1.3 + i * 0.9, [px, py], [180, 204 - i * 44]);
          return slab(x, y, t, c, 124);
        }),
        s > 4.6 && shape('M104 44H256V232H104Z', 'none', { line: '#d9578f', w: 3, o: show(s, 4.6) }),
        fade(s, 4.6, 180, 32, 'Image', 17),
        X.map((x, i) => {
          const [u, v] = move(s, 5.4 + i * 0.5, 6.6 + i * 0.5, [180, 254], [x, 292]);
          return J(
            bar(x - 50, 268, 100, 48, 'card'),
            s > 5.4 + i * 0.5 && node(u, v, v > 272 ? 'Image' : '', { c: 'hot', w: 80, h: 32 }),
            txt(x, 340, ['Laptop', 'Test', 'Server'][i], 15),
          );
        }),
      );
    },
  ],
  [
    'The recipe',
    11,
    `A ${term('docker-file', 'Dockerfile')} is the recipe for an image. Docker runs it from top to bottom, and each step adds a layer.`,
    (s) => {
      const now = s < 0.4 ? -1 : Math.floor((s - 0.4) / 2);
      return J(
        recipe(18, ['FROM python:3.12', 'COPY requirements.txt .', 'RUN pip install -r requirements.txt', 'COPY . .'], now),
        [
          ['System and Python', 'mint'],
          ['List of libraries', 'sky'],
          ['Libraries', 'lav'],
          ['Her code', 'butter'],
        ].map(([t, c], i) => {
          const a = 0.8 + i * 2;
          const k = grow(s, a, a + 0.8);
          return s > a && slab(180, mix(158, 322 - i * 44, k), t, c, 230, Math.min(1, k * 3));
        }),
      );
    },
  ],
  [
    'Only build what changed',
    9.5,
    `Asha edits one line of code and builds again. Docker keeps a ${term('docker-cache', 'cache')} of old layers, so only the changed layer is built.`,
    (s) =>
      J(
        [
          ['System and Python', 'mint'],
          ['List of libraries', 'sky'],
          ['Libraries', 'lav'],
          ['Her code', 'butter'],
        ].map(([t, c], i) => {
          const a = 1.6 + i * 1.1;
          const last = i === 3;
          return J(
            slab(128, 198 - i * 48, last && s > 0.5 ? 'Her new code' : t, last && s > 0.5 ? 'hot' : c, 208, 1, 40),
            s > a && s < a + 1.1 && `<rect x="21" y="${175 - i * 48}" width="214" height="46" rx="18" fill="none" stroke="#d9578f" stroke-width="3"/>`,
            fade(s, a, 294, 203 - i * 48, last ? 'build it' : 'reuse', 16, last ? ALERT : ''),
          );
        }),
        left(24, 262, 'First build', 15),
        bar(128, 244, 170, 26, 'lav'),
        left(308, 262, '60 s', 15),
        s > 6.2 && J(left(24, 306, 'Now', 15), bar(128, 288, 5.7 * grow(s, 6.2, 6.8), 26, 'hot'), fade(s, 6.6, 164, 306, '2 s', 15)),
      ),
  ],
  [
    'Order matters',
    8,
    'A changed layer forces every layer above it to be built again. So copy the code last, after the slow install.',
    (s) => {
      const stack = (x: number, rows: string[], hit: number, a: number) =>
        rows.map((t, i) => {
          const k = i < hit ? 0 : show(s, a + (i - hit) * 1);
          const y = 236 - i * 50;
          return J(slab(x, y, k > 0.5 ? '' : t, 'lav', 150, 1, 42), k > 0.5 && slab(x, y, t, 'hot', 150, k * 2 - 1, 42));
        });
      return J(
        txt(92, 42, 'Code first', 17),
        txt(268, 42, 'Code last', 17),
        stack(92, ['Python', 'All the code', 'Install libraries'], 1, 0.5),
        stack(268, ['Python', 'List of libraries', 'Install libraries', 'All the code'], 3, 4),
        during(s, 2.6, 99, J(bar(22, 282, 140, 24, 'card'), bar(22, 282, 140 * grow(s, 2.6, 4), 24, 'hot'), txt(92, 334, '60 s, every time', 16))),
        during(s, 5, 99, J(bar(198, 282, 140, 24, 'card'), bar(198, 282, 4.7 * grow(s, 5, 5.4), 24, 'hot'), txt(268, 334, '2 s', 16))),
      );
    },
  ],
  [
    'From image to container',
    11,
    `Run an image and you get a container. Each one adds its own thin layer for new files. Remove it, and that layer is gone.`,
    (s) =>
      J(
        bar(24, 234, 312, 104, 'card'),
        slab(180, 262, 'Image: never changes', 'lav', 288, 1, 38),
        slab(180, 308, 'Shared by every copy', 'mint', 288, 1, 38),
        X.map((x, i) => {
          const a = 0.5 + i * 0.8;
          const gone = i === 2 ? 1 - show(s, 7) : 1;
          if (s < a || gone <= 0) return '';
          return J(
            `<g opacity="${show(s, a) * gone}">`,
            shape(`M${x - 48} 232V70q0 -14 14 -14h68q14 0 14 14V232`, 'none', { line: '#8d76c4', w: 2 }),
            dot(x, 98, 22, '#c9f0df'),
            dot(x + 15 * Math.cos(s * 3 + i), 98 + 15 * Math.sin(s * 3 + i), 4, '#d9578f'),
            txt(x, 140, 'Running', 14),
            bar(x - 42, 168, 84, 58, 'butter'),
            range(6).map((n) => s > 3 + n * 0.45 + i * 0.1 && bar(x - 34 + (n % 3) * 24, 178 + Math.floor(n / 3) * 22, 18, 14, 'hot')),
            '</g>',
          );
        }),
        fade(s, 3, 180, 36, 'New files go in the top layer', 16),
        fade(s, 7.2, 294, 150, 'Removed', 15, ALERT),
      ),
  ],
  [
    'The trick inside',
    10,
    `How can a container feel like its own computer? It is a normal process, but it sees less. Linux ${term('docker-ns', 'namespaces')} change what that process can see.`,
    (s) => {
      const k = grow(s, 3.2, 5);
      return J(
        txt(92, 40, 'On the server', 16),
        txt(268, 40, 'Seen from inside', 16),
        bar(18, 56, 148, 232, 'card'),
        bar(194, 56, 148, 232, 'card'),
        [
          ['systemd', '1'],
          ['database', '3120'],
          ['shop', '4211'],
        ].map(([t, id], i) =>
          J(
            node(92, 96 + i * 74, t, { c: i === 2 ? 'hot' : 'sky', w: 122, h: 56, sub: `process ${id}`, z: 16 }),
            i < 2 && node(268, 96 + i * 74, t, { c: 'sky', w: 122, h: 56, sub: `process ${id}`, z: 16, o: 1 - k }),
          ),
        ),
        node(268, mix(244, 96, grow(s, 5.2, 6.4)), 'shop', { c: 'hot', w: 122, h: 56, sub: s > 6.4 ? 'process 1' : 'process 4211', z: 16 }),
        s > 1.4 && shape('M28 212H156V276H28Z', 'none', { line: '#d9578f', w: 3, o: show(s, 1.4) }),
        fade(s, 7, 180, 324, 'It thinks it is alone', 18),
      );
    },
    'process-thread',
  ],
  [
    '',
    10.5,
    `${term('docker-cg', 'Cgroups')} limit what it can use. Say 512 MB of memory. If it goes over and none can be freed, Linux stops it.`,
    (s) => {
      const used = 60 + 400 * grow(s, 0.5, 5);
      const dead = s > 5.4;
      const tank = (x: number, h: number, c: string) => J(bar(x - 50, 70, 100, 210, 'card'), bar(x - 50, 280 - h, 100, h, c));
      return J(
        tank(100, dead ? 0 : Math.min(176, used * 0.38), s > 4.6 ? 'alarm' : 'hot'),
        tank(260, 78 + Math.sin(s * 1.5) * 6, 'mint'),
        shape('M40 104H160', 'none', { line: '#a83a74', w: 3, more: 'stroke-dasharray="7 6"' }),
        txt(100, 94, 'limit 512 MB', 14, ALERT),
        txt(100, 310, 'shop', 17),
        txt(260, 310, 'database', 17),
        dead && tag(s, 5.4, 100, 190, 'Stopped', 17),
        txt(180, 44, 'Memory in use', 17),
        fade(s, 6.6, 260, 180, 'Still fine', 16),
      );
    },
  ],
  [
    'Or a virtual machine?',
    10.5,
    `A ${term('docker-vm', 'virtual machine')} starts its own operating system. Containers share one ${term('docker-kernel', 'kernel')}: lighter, but the wall between them is thinner.`,
    (s) => {
      const boot = grow(s, 0.8, 6);
      return J(
        txt(92, 36, 'Virtual machines', 16),
        txt(268, 36, 'Containers', 16),
        slab(92, 296, 'Hardware', 'sky', 152),
        slab(268, 296, 'Hardware', 'sky', 152),
        slab(92, 250, 'Hypervisor', 'lav', 152),
        slab(268, 250, 'One Linux kernel', 'lav', 152),
        range(2).map((i) => {
          const x = 53 + i * 78;
          return J(
            bar(x - 36, 126, 72, 98, 'card'),
            bar(x - 36, 224 - 98 * boot, 72, 98 * boot, 'butter'),
            txt(x, 170, 'Its own', 14),
            txt(x, 190, 'system', 14),
            s > 6 && slab(x, 98, 'App', 'mint', 72, show(s, 6)),
          );
        }),
        range(2).map((i) => slab(229 + i * 78, 204, 'App', 'mint', 72, show(s, 0.9 + i * 0.5))),
        fade(s, 2, 268, 160, 'Started at once', 16),
        fade(s, 6.2, 92, 66, 'Now started', 15),
        fade(s, 7.6, 180, 340, 'Seconds to minutes, or under a second', 15),
      );
    },
  ],
  [
    'Sharing images',
    10.5,
    `Asha pushes the image to a ${term('docker-registry', 'registry')}, such as Docker Hub. A server pulls it, but only the layers it does not have yet.`,
    (s) => {
      const names = ['Python', 'Libraries', 'Her code'];
      const colours = ['mint', 'lav', 'butter'];
      const frame = (x: number, y: number, t: string, ty: number) => J(bar(x - 62, y, 124, 124, 'card'), txt(x, ty, t, 16));
      return J(
        frame(82, 196, 'Laptop', 342),
        frame(180, 30, 'Registry', 22),
        frame(278, 196, 'Server', 342),
        wire([96, 190], [126, 158], s > 0.6),
        wire([234, 158], [264, 190], s > 4),
        names.map((_, i) => {
          const y = 296 - i * 38;
          const top = 130 - i * 38;
          const [ux, uy] = move(s, 0.6 + i * 0.9, 1.8 + i * 0.9, [82, y], [180, top]);
          const [px, py] = move(s, 4.4 + i * 1, 5.8 + i * 1, [180, top], [278, y]);
          // A layer on the move has no name, and slides under the ones that are at rest.
          return J(
            s > 0.6 + i * 0.9 && s < 1.8 + i * 0.9 && slab(ux, uy, '', colours[i], 106, 1, 32),
            i > 0 && s > 4.4 + i && s < 5.8 + i && slab(px, py, '', colours[i], 106, 1, 32),
          );
        }),
        names.map((t, i) => {
          const y = 296 - i * 38;
          return J(
            slab(82, y, t, colours[i], 106, 1, 32),
            s >= 1.8 + i * 0.9 && slab(180, 130 - i * 38, t, colours[i], 106, 1, 32),
            (i === 0 || s >= 5.8 + i) && slab(278, y, t, colours[i], 106, 1, 32),
          );
        }),
        fade(s, 0.4, 300, 82, 'Already', 15),
        fade(s, 0.4, 300, 102, 'has Python', 15),
      );
    },
    'k8s',
  ],
  [
    'Recap',
    10,
    'In an interview, say it plainly: a container is a process with limits, not a small virtual machine.',
    recap([
      ['Image', 'app and all it needs'],
      ['Layers', 'reused if unchanged'],
      ['Code', 'copy it last'],
      ['Namespaces', 'what it can see'],
      ['Cgroups', 'how much it can use'],
      ['Lasting data', 'keep it outside, in a volume'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'How Docker works',
    summary: 'Images, layers and containers',
    scenes: SCENES,
    more: [
      ['#k8s', 'How Kubernetes works'],
      ['#cicd', 'CI/CD'],
    ],
  },
  words: {
    'docker-image': ['Image', 'A read-only package with the app, its libraries and the system files it needs. It does not include a kernel.'],
    'docker-file': [
      'Dockerfile',
      'A text file with the steps to build an image. Steps that copy files or run a command add a layer. Steps that only set options do not.',
    ],
    'docker-cache': [
      'Build cache',
      'Layers saved from earlier builds. Docker reuses one if the step, the files it copies and everything below it are the same.',
    ],
    'docker-ns': [
      'Namespaces',
      'A Linux feature that gives a process its own view of things such as process numbers, network, host name and file system mounts.',
    ],
    'docker-cg': ['Cgroups', 'Short for control groups. A Linux feature that measures and limits the CPU, memory and disk traffic of a group of processes.'],
    'docker-vm': ['Virtual machine', 'A pretend computer made by software called a hypervisor. It runs a full operating system, with its own kernel.'],
    'docker-kernel': ['Kernel', 'The core of an operating system. It controls memory, files, devices and which process runs next.', 'process-thread'],
    'docker-registry': ['Registry', 'A server that stores images and hands them out. Docker Hub is a public one, and many companies run a private one.'],
  },
  questions: [
    [
      'What is the difference between a container and a virtual machine?',
      [
        'A virtual machine has its own kernel. Containers share the kernel of the host.',
        'So containers start faster and use less memory and disk.',
        'The wall around a virtual machine is stronger. A bug in the shared kernel can affect every container.',
        'They are often used together: containers running inside virtual machines.',
        'On a Mac or Windows laptop, Docker runs Linux containers inside a small virtual machine.',
      ],
    ],
    [
      'Your Docker build takes ten minutes for every small change. What do you do?',
      [
        'Put steps that rarely change first, and copy the code last.',
        'Copy only the list of libraries, install, and then copy the rest.',
        'Use a .dockerignore file, so logs and local folders do not break the cache.',
        'Use a build with several stages, so tools needed only for building stay out of the final image.',
      ],
    ],
    [
      'You restart a database container and the data is gone. Why?',
      [
        'A plain restart keeps the data. Removing the container and making a new one does not.',
        'New files were in the container’s own writable layer, which is deleted with it.',
        'Mount a volume: storage that lives outside the container.',
        'Treat containers as things you can replace at any time.',
      ],
    ],
    [
      'What really isolates a container?',
      [
        'Namespaces limit what it can see: processes, network, files.',
        'Cgroups limit how much CPU and memory it can use.',
        'It is still a process on the host, and you can see it in the host’s process list.',
        'Do not run it as root, and remove permissions it does not need.',
      ],
    ],
  ],
};
