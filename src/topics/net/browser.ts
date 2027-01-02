import { term } from '../../content/terms';
import { clamp, mix, recap, show, txt, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, J, left, node, range, wire } from '../../stories/kit';
import { during, shape } from '../../stories/shapes';
import type { Page } from '..';

const mono = (x: number, y: number, t: string, o = 1, z = 13.5) =>
  `<text x="${x}" y="${y}" opacity="${o}" xml:space="preserve" style="font:500 ${z}px 'Geist Mono',monospace">${t}</text>`;
/** A browser window. */
const frame = (x: number, y: number, w: number, h: number) =>
  J(
    bar(x, y, w, h, 'card'),
    shape(`M${x} ${y + 22}h${w}`, 'none', { line: '#8d76c4', w: 1.5 }),
    range(3).map((i) => dot(x + 12 + i * 11, y + 11, 3.5, '#b59be8')),
  );
/** Asha's page: a heading, a picture and a button. `part` says how much of each is there. */
const pageIn = (x: number, y: number, w: number, [title, photo, button]: number[], colour = true) =>
  J(
    title > 0 && bar(x, y, w * 0.7 * title, w * 0.1, colour ? 'lav' : 'line'),
    photo > 0 &&
      J(
        bar(x, y + w * 0.16, w, w * 0.5 * photo, colour ? 'sky' : 'line'),
        photo > 0.95 &&
          colour &&
          shape(
            `M${x + w * 0.1} ${y + w * 0.6}L${x + w * 0.38} ${y + w * 0.3}L${x + w * 0.56} ${y + w * 0.48}L${x + w * 0.68} ${y + w * 0.38}L${x + w * 0.9} ${y + w * 0.6}Z`,
            'mint',
          ),
      ),
    button > 0 && bar(x, y + w * 0.73, w * 0.42 * button, w * 0.15, colour ? 'hot' : 'line'),
  );
const TREE: [string, number, number, string, number][] = [
  ['html', 180, 46, 'lav', -1],
  ['head', 90, 126, 'card', 0],
  ['body', 250, 126, 'lav', 0],
  ['title', 90, 206, 'card', 1],
  ['h1', 180, 206, 'sky', 2],
  ['img', 250, 206, 'sky', 2],
  ['button', 320, 206, 'sky', 2],
];
const branch = (i: number, k = 1, dy = 0, line = '#8d76c4') => {
  const [, x, y, , up] = TREE[i];
  if (up < 0 || k <= 0) return '';
  const [, u, v] = TREE[up];
  return shape(`M${u} ${v + dy}L${mix(u, x, k)} ${mix(v, y, k) + dy}`, 'none', { line, w: 2 });
};
/** One lane of a timeline: what the HTML reader does above, what the script does below. */
type Part = [from: number, to: number, row: number, c: string, label?: string];
const lane = (y: number, title: string, parts: Part[], k: number) =>
  J(
    left(20, y - 10, title, 16),
    bar(20, y, 320, 58, 'card'),
    parts.map(([a, b, row, c, t]) => {
      const w = clamp((k - a) / (b - a)) * (b - a) * 312;
      return w > 1 && J(bar(24 + a * 312, y + 4 + row * 26, w, 24, c), k >= b && txt(24 + ((a + b) / 2) * 312, y + 21 + row * 26, t ?? '', 14));
    }),
  );

const SCENES: Scene[] = [
  [
    'Only text arrives',
    10,
    'Asha opens a page. What arrives is plain text, called HTML. How does text become a picture on her screen?',
    (s) =>
      J(
        frame(16, 36, 156, 220),
        frame(188, 36, 156, 220),
        txt(94, 284, 'What arrives', 16),
        txt(266, 284, 'What she sees', 16),
        ['<h1>Lamps</h1>', '<img', ' src="lamp.jpg">', '<button>', '  Buy', '</button>'].map((t, i) =>
          mono(26, 88 + i * 26, t.replace(/</g, '&lt;'), show(s, 0.4 + i * 0.5)),
        ),
        pageIn(202, 78, 128, [grow(s, 4, 4.8), grow(s, 5, 5.8), grow(s, 6, 6.6)]),
        s > 3.4 && s < 7 && shape('M172 146h16m-6 -6l6 6 -6 6', 'none', { line: '#d9578f', w: 3 }),
        fade(s, 7.2, 180, 326, 'Five steps, from text to pixels', 17),
      ),
    'request',
  ],
  [
    'Step 1: a tree',
    9.5,
    `The browser reads the HTML from top to bottom and builds a tree of objects, the ${term('browser-dom', 'DOM')}. Things inside other things become branches.`,
    (s) => {
      // In the order of the text: the title comes before the body.
      const at = (i: number) => 0.5 + [0, 1, 3, 2, 4, 5, 6][i] * 0.95;
      return J(
        TREE.map((_, i) => branch(i, grow(s, at(i) - 0.3, at(i) + 0.2))),
        TREE.map(([t, x, y, c], i) => s > at(i) && node(x, y, t, { c, w: 64, h: 40, z: 15, o: show(s, at(i)) })),
        bar(16, 262, 328, 78, 'card'),
        mono(28, 290, '&lt;head>&lt;title>…&lt;/title>&lt;/head>'),
        mono(28, 318, '&lt;body>&lt;h1>…&lt;img>&lt;button>…'),
        s < 7.2 &&
          shape(s < 3.1 ? `M28 297h${Math.max(1, 270 * clamp((s - 0.5) / 2.4))}` : `M28 325h${Math.max(1, 236 * clamp((s - 3.1) / 3.4))}`, 'none', {
            line: '#d9578f',
            w: 3,
          }),
      );
    },
    'trees',
  ],
  [
    'Step 2: the styles',
    9.5,
    `CSS becomes a second structure, the ${term('browser-cssom', 'CSSOM')}. For each element, the browser works out which rules apply, and which one wins.`,
    (s) => {
      const rules = ['body { color: navy }', 'h1 { color: gray }', '#lamps { color: pink }'];
      const on = s < 0.6 ? -1 : Math.min(2, Math.floor((s - 0.6) / 2));
      const colour = on < 0 ? '#4b2340' : ['#2f3f9e', '#8b8397', '#d9578f'][on];
      return J(
        rules.map((t, i) => {
          const y = 52 + i * 58;
          return J(bar(18, y - 22, 214, 44, i === on ? 'butter' : 'card'), mono(30, y + 5, t));
        }),
        on >= 0 && s < 6.6 && shape(`M236 ${52 + on * 58}L250 108`, 'none', { line: '#d9578f', w: 3 }),
        bar(252, 78, 96, 64, 'card'),
        txt(300, 118, 'Lamps', 24, `fill:${colour}`),
        txt(300, 166, 'id: lamps', 15),
        ['inherited', 'by tag', 'by id'].map((t, i) =>
          during(
            s,
            0.8 + i * 2,
            99,
            J(bar(18 + i * 110, 306 - 26 - i * 22, 100, 26 + i * 22, i === 2 && s > 6.6 ? 'hot' : 'lav'), txt(68 + i * 110, 330, t, 15)),
          ),
        ),
        fade(s, 6.8, 126, 214, 'The most exact rule wins', 17),
      );
    },
  ],
  [
    'Step 3: what will show',
    10,
    `What should be drawn? The browser joins both into the ${term('browser-render', 'render tree')}: only the things that will show. The head has nothing to show, and hidden parts are left out.`,
    (s) => {
      const out = [1, 3, 5];
      const gone = (i: number) => (i === 5 ? grow(s, 4.4, 5.4) : grow(s, 1.6, 2.6));
      return J(
        TREE.map((_, i) => (!out.includes(i) || gone(i) < 0.2) && branch(i, 1, 24)),
        TREE.map(([t, x, y, c], i) =>
          node(x, y + 24, t, { c: out.includes(i) ? 'card' : c, w: 64, h: 42, z: 15, o: out.includes(i) ? 1 - gone(i) * 0.75 : 1 }),
        ),
        during(s, 2.2, 99, J(txt(90, 284, 'nothing', 15, ALERT), txt(90, 303, 'to draw', 15, ALERT))),
        during(s, 5, 99, txt(250, 284, 'display: none', 15, ALERT)),
        fade(s, 7, 180, 340, 'Each one left knows its style', 17),
      );
    },
  ],
  [
    'Step 4: layout',
    9,
    `${term('browser-layout', 'Layout')} works out the exact size and place of every box. A narrower screen means doing the sums again.`,
    (s) => {
      const w = mix(300, 190, grow(s, 5, 6.4));
      const x = 180 - w / 2;
      const inner = w - 32;
      const measured = (a: number, y: number, h: number, part: number, t: string) =>
        s > a &&
        J(
          shape(`M${x + 16} ${y}h${inner * part}v${h}h${-inner * part}z`, 'none', { line: '#8d76c4', w: 2.5, o: show(s, a) }),
          fade(s, a, x + 16 + (inner * part) / 2, y + h / 2 + 5, t, 15),
        );
      const photo = inner * 0.42;
      const top = 84;
      return J(
        frame(x, 44, w, photo + 176),
        measured(0.6, top, 36, 1, `${Math.round(inner)} × 36`),
        measured(1.7, top + 46, photo, 1, `${Math.round(inner)} × ${Math.round(photo)}`),
        measured(2.8, top + 56 + photo, 40, 0.5, `${Math.round(inner / 2)} × 40`),
        shape(`M${x} 28v-10M${x + w} 28v-10M${x} 23h${w}`, 'none', { line: '#d9578f', w: 2.5 }),
        fade(s, 3.8, 180, 350, s > 5.4 ? 'Narrower, so everything moves' : 'Every size is a number now', 17),
      );
    },
  ],
  [
    'Step 5: paint and stack',
    10.5,
    `${term('browser-paint', 'Paint')} fills in the colours, often on separate layers. Then ${term('browser-composite', 'compositing')} stacks the layers into one picture, usually on the graphics chip.`,
    (s) => {
      const join = grow(s, 5.6, 7.4);
      const sheet = (i: number, c: string, inside: string) => {
        const y = mix(70 + i * 88, 158, join);
        return `<g transform="translate(180 ${y}) matrix(1 ${mix(0.12, 0, join)} ${mix(-0.5, 0, join)} ${mix(0.45, 1, join)} 0 0)">${shape('M-110 -78H110V78H-110Z', c, { line: '#8d76c4', w: 1.5 })}${inside}</g>`;
      };
      const k = (i: number) => grow(s, 0.5 + i * 1.4, 1.5 + i * 1.4);
      return J(
        sheet(2, 'card', bar(-96, -62, 130 * k(0), 18, 'lav')),
        sheet(1, 'none', J(bar(-96, -34, 192 * k(1), 66, 'sky'), k(1) > 0.95 && shape('M-76 26L-30 -18L4 12L28 -8L72 26Z', 'mint'))),
        sheet(0, 'none', bar(-96, 42, 86 * k(2), 26, 'hot')),
        s < 5.4 && ['button', 'photo', 'page'].map((n, i) => txt(312, 106 + i * 88, n, 16)),
        fade(s, 7.6, 180, 290, 'One finished frame', 18),
      );
    },
  ],
  [
    'A script in the way',
    10.5,
    `A plain script stops everything. The browser must wait for it to download and run before it reads on, because the script may change the page.`,
    (s) => {
      const k = clamp((s - 0.5) / 7.5);
      const read = k < 0.3 ? (k / 0.3) * 0.4 : k < 0.72 ? 0.4 : 0.4 + ((k - 0.72) / 0.28) * 0.6;
      const stuck = k > 0.3 && k < 0.72;
      return J(
        frame(100, 20, 160, 164),
        pageIn(114, 54, 132, [clamp(read / 0.35), clamp((read - 0.42) / 0.3), clamp((read - 0.75) / 0.2)]),
        stuck && txt(180, 130, 'waiting', 16, ALERT),
        left(20, 222, 'Reading HTML', 15),
        bar(20, 230, 320, 30, 'card'),
        bar(20, 230, 320 * Math.min(k, 0.3), 30, 'sky'),
        k > 0.72 && bar(20 + 320 * 0.72, 230, 320 * (k - 0.72), 30, 'sky'),
        left(20, 286, 'Script', 15),
        bar(20, 294, 320, 30, 'card'),
        k > 0.3 && bar(116, 294, 320 * (Math.min(k, 0.58) - 0.3), 30, 'butter'),
        k > 0.58 && bar(20 + 320 * 0.58, 294, 320 * (Math.min(k, 0.72) - 0.58), 30, 'hot'),
        k > 0.56 && txt(161, 314, 'download', 14),
        k > 0.71 && txt(228, 314, 'run', 14),
      );
    },
  ],
  [
    'Async and defer',
    12,
    `Both download while the browser keeps reading. ${term('browser-async', 'Async')} runs as soon as it arrives. ${term('browser-defer', 'Defer')} waits until the page is read, and keeps the order.`,
    (s) => {
      const t = (a: number) => clamp((s - a) / 2.6);
      return J(
        lane(
          38,
          'Plain',
          [
            [0, 0.25, 0, 'sky', 'read'],
            [0.25, 0.5, 1, 'butter', 'load'],
            [0.5, 0.64, 1, 'hot', 'run'],
            [0.64, 1, 0, 'sky', 'read'],
          ],
          t(0.4),
        ),
        s > 3.2 &&
          lane(
            140,
            'Async',
            [
              [0, 0.5, 0, 'sky', 'read'],
              [0.25, 0.5, 1, 'butter', 'load'],
              [0.5, 0.64, 1, 'hot', 'run'],
              [0.64, 0.76, 0, 'sky', 'read'],
            ],
            t(3.2),
          ),
        s > 6 &&
          lane(
            242,
            'Defer',
            [
              [0, 0.62, 0, 'sky', 'read'],
              [0.25, 0.5, 1, 'butter', 'load'],
              [0.62, 0.76, 1, 'hot', 'run'],
            ],
            t(6),
          ),
        fade(s, 9, 180, 336, 'Need the page or the order? Use defer', 16),
      );
    },
  ],
  [
    'The price of a change',
    12.5,
    `Change a height, and everything below moves: layout, paint and compositing again. This is a ${term('browser-reflow', 'reflow')}. Moving with transform usually needs only the last step.`,
    (s) => {
      const first = s < 6;
      const grown = first ? 30 * (0.5 - 0.5 * Math.cos(clamp((s - 0.5) / 4.4) * 6.283 * 2)) : 0;
      const slide = first ? 0 : 50 * (0.5 - 0.5 * Math.cos(clamp((s - 6.4) / 4) * 6.283 * 2));
      const steps = ['Layout', 'Paint', 'Composite'];
      const lit = (i: number) => (first ? s > 0.9 + i * 0.7 : i === 2 && s > 6.8);
      return J(
        frame(20, 24, 176, 286),
        bar(34, 60, 148, 46 + grown, 'hot'),
        txt(108, 88 + grown / 2, first ? 'taller' : 'still', 15),
        bar(34 + slide, 118 + grown, 148 - 50, 40, 'lav'),
        !first && txt(83 + slide, 143, 'slides', 15),
        [0, 1].map((i) =>
          J(
            bar(34, 170 + grown + i * 52, 148, 40, 'sky'),
            first && s > 0.8 && s < 5 && shape(`M206 ${178 + grown + i * 52}v22m-5 -6l5 6 5 -6`, 'none', { line: '#d9578f', w: 2.5 }),
          ),
        ),
        txt(278, 50, first ? 'height' : 'transform', 19),
        steps.map((t, i) =>
          J(
            i > 0 && wire([278, 48 + i * 70], [278, 74 + i * 70]),
            node(278, 100 + i * 70, t, { c: lit(i) ? (first ? 'alarm' : 'mint') : 'card', w: 112, h: 46, z: 16, o: !first && i < 2 ? 0.45 : 1 }),
          ),
        ),
        fade(s, first ? 2.8 : 7.4, 278, 300, first ? 'All three' : 'Only one', 18, first ? ALERT : ''),
        txt(108, 336, first ? 'Everything below moves' : 'Nothing else moves', 15),
      );
    },
  ],
  [
    'Sixty pictures a second',
    11,
    'Smooth movement at 60 pictures a second leaves about 16.7 milliseconds for each. Take longer, and one is missed. That is the jerk you feel.',
    (s) => {
      const costs = [0.5, 0.6, 1.55, 0.55];
      const W = 78;
      const k = clamp((s - 0.5) / 6.5) * 4;
      // The third picture is late, so the ball stays still for one turn and then jumps.
      const shown = k < 3 ? k : k < 4 ? 3 : 4;
      const start = [0, 1, 2, 4];
      return J(
        txt(180, 40, 'Work for each picture', 17),
        bar(20, 84, 4.05 * W + 8, 68, 'card'),
        range(5).map((i) => shape(`M${24 + i * W} 72v92`, 'none', { line: '#8d76c4', w: 2, more: 'stroke-dasharray="4 5"' })),
        costs
          .slice(0, 3)
          .map((c, i) => k > start[i] && bar(24 + start[i] * W, 98, W * Math.min(c, k - start[i]), 40, c > 1 && k - start[i] > 1 ? 'alarm' : 'mint')),
        txt(63, 186, '16.7 ms', 15),
        during(s, 5.2, 99, txt(258, 186, 'too long', 15, ALERT)),
        shape('M30 280H330', 'none', { line: 'line', w: 2 }),
        range(5).map((i) =>
          i === 3
            ? shape(`M${40 + 3 * 70 - 11} 250a11 11 0 1 0 22 0a11 11 0 1 0 -22 0`, 'none', {
                line: '#a83a74',
                w: 2,
                o: shown >= 3 ? 1 : 0,
                more: 'stroke-dasharray="4 4"',
              })
            : i <= shown && dot(40 + i * 70, 250, 12, i === Math.floor(shown) ? '#d9578f' : '#d5c4fb'),
        ),
        fade(s, 7.4, 250, 306, 'missed', 15, ALERT),
        fade(s, 8, 180, 338, 'The ball jumps', 17),
      );
    },
  ],
  [
    'Recap',
    10,
    'In an interview, say the steps in order, then name what blocks the first drawing: CSS and plain scripts.',
    recap([
      ['HTML', 'becomes the DOM'],
      ['CSS', 'becomes the CSSOM'],
      ['Render tree', 'only what will show'],
      ['Then', 'layout, paint, composite'],
      ['Scripts', 'use defer by default'],
      ['Animate', 'transform and opacity'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'How a browser draws a page',
    summary: 'From HTML to pixels',
    scenes: SCENES,
    more: [
      ['#request', 'Life of a request'],
      ['#xss', 'Cross-site scripting'],
    ],
  },
  words: {
    'browser-dom': ['DOM', 'Document Object Model. The page as a live tree that scripts can read and change.'],
    'browser-cssom': ['CSSOM', 'CSS Object Model. The browser will not draw until the CSS it found is ready, so that the page does not flash without styles.'],
    'browser-render': ['Render tree', 'It leaves out display: none. An element with visibility: hidden stays in, because it still takes up space.'],
    'browser-layout': ['Layout', 'The step that calculates sizes and positions. Done again after a change, it is called reflow.'],
    'browser-paint': ['Paint', 'Drawing text, colours, borders, shadows and pictures. A new colour needs paint, but no layout.'],
    'browser-composite': ['Compositing', 'Putting painted layers on top of each other. Moving a whole layer is cheap, because it is not painted again.'],
    'browser-async': ['async', 'Good for scripts that stand alone, such as visitor counting. The order of several async scripts is not promised.'],
    'browser-defer': ['defer', 'Runs after the HTML is read, in the order written. Scripts with type="module" behave this way by themselves.'],
    'browser-reflow': ['Reflow', 'Layout done again. A change near the top of the page can move many elements below it.'],
  },
  questions: [
    [
      'What happens between receiving the HTML and seeing the page?',
      [
        'HTML is read into the DOM, and CSS into the CSSOM.',
        'Together they make the render tree, with only visible things.',
        'Layout finds sizes and places, paint draws, compositing stacks the layers.',
        'It is not strictly one pass: browsers show parts early and repeat steps as more arrives.',
      ],
    ],
    [
      'What is the difference between async and defer?',
      [
        'Both download without stopping the reading of HTML.',
        'async runs as soon as it is ready, in any order, and can interrupt the reading.',
        'defer runs after the HTML is read, in order.',
        'Use defer for your app, and async for scripts that depend on nothing.',
      ],
    ],
    [
      'An animation is jerky on cheap phones. What do you check?',
      [
        'Record it in the browser’s performance tool and look for long tasks.',
        'Animate transform and opacity, not top, width or height.',
        'Do not read sizes and change styles in turns inside a loop. Each read can force a new layout.',
        'Split long scripts, or move heavy work to a web worker.',
      ],
    ],
    [
      'Why do we avoid blocking CSS, and how?',
      [
        'The browser waits for stylesheets before it draws anything after them.',
        'Keep CSS small, and load only what this page needs.',
        'Put the few styles for the top of the page inside the HTML itself.',
        'A plain script after a stylesheet also waits for that stylesheet.',
      ],
    ],
  ],
};
