import { term } from '../../content/terms';
import { recap, txt, type Point, type Scene } from '../../draw';
import { ALERT, bar, dot, fade, grow, head, J, left, node, range, wire } from '../../stories/kit';
import { arc, ball, cell, during, move, shape } from '../../stories/shapes';
import type { Page } from '..';

const PINK = '#d9578f';
/** A commit. It pops in at second `a`. */
const commit = (s: number, a: number, [x, y]: Point, t: string, c = 'mint', ring: unknown = false) => {
  const k = grow(s, a, a + 0.4);
  return k > 0 && ball(x, y, t, { c, r: 23 * (0.6 + 0.4 * k), z: 17, o: k, ring });
};
/** An arrow from a commit to its parent. */
const parent = (s: number, a: number, from: Point, to: Point, o = 1) => {
  const long = Math.hypot(to[0] - from[0], to[1] - from[1]);
  const at = (d: number): Point => [from[0] + ((to[0] - from[0]) * d) / long, from[1] + ((to[1] - from[1]) * d) / long];
  const k = grow(s, a, a + 0.4);
  const end = at(26 + (long - 54) * k);
  return k > 0 && `<g opacity="${k * o}">${shape(`M${at(26)}L${end}`, 'none', { line: 'line', w: 2.5 })}${head(from, end, '#8d76c4', 10)}</g>`;
};
/** The name of a branch, pointing at a commit from above or below. */
const label = ([x, y]: Point, t: string, c = 'butter', up = true, w = 0) => {
  const d = up ? -1 : 1;
  return J(
    node(x, y + d * 60, t, { c, w: w || t.length * 9 + 26, h: 34, z: 16 }),
    shape(`M${x} ${y + d * 42}V${y + d * 34}`, 'none', { line: PINK, w: 2.5 }),
    head([x, y + d * 44], [x, y + d * 27], PINK, 9),
  );
};
const cross = (x: number, y: number, r = 10) => shape(`M${x - r} ${y - r}L${x + r} ${y + r}M${x + r} ${y - r}L${x - r} ${y + r}`, 'none', { line: PINK, w: 4 });
/** A command, as you would type it. */
const command = (s: number, a: number, x: number, y: number, t: string) => {
  const w = t.length * 8.5 + 26;
  return during(
    s,
    a,
    99,
    `<rect x="${x - w / 2}" y="${y - 17}" width="${w}" height="34" rx="10" fill="var(--on)"/><text x="${x}" y="${y + 5}" text-anchor="middle" style="font:500 14px 'Geist Mono',monospace;fill:#fff">${t}</text>`,
  );
};

const SCENES: Scene[] = [
  [
    'The cart broke',
    8.5,
    'On Friday, the cart of Asha’s shop breaks. With Git, every saved version is still there, so she can look at Thursday’s again.',
    (s) => {
      const days = ['Mon', 'Tue', 'Thu', 'Fri'];
      const x = (i: number) => 54 + i * 84;
      const back = grow(s, 4.6, 6);
      const at = x(3) - 84 * back;
      return J(
        days.map((d, i) => {
          const a = 0.3 + i * 0.8;
          const bad = i === 3;
          return (
            s > a &&
            during(
              s,
              a,
              99,
              J(
                bar(x(i) - 36, 92, 72, 104, bad ? 'alarm' : 'card', bad ? 0.75 : 1),
                shape(`M${x(i) - 20} 126h7l6 24h22l5 -17h-30`, 'none', { line: '#8d76c4', w: 3 }),
                dot(x(i) - 4, 160, 4, '#8d76c4'),
                dot(x(i) + 11, 160, 4, '#8d76c4'),
                bad && cross(x(i) + 2, 140, 16),
                txt(x(i), 186, bad ? 'broken' : 'works', 14),
                txt(x(i), 80, d, 16),
              ),
            )
          );
        }),
        s > 3.4 &&
          during(
            s,
            3.4,
            99,
            J(
              shape(`M${at} 206l8 13h-16z`, PINK),
              node(at, 240, 'her files now', { c: 'butter', w: 120, h: 38, z: 15 })
                .replace(`x="${at - 60}"`, `x="${Math.min(at - 60, 228)}"`)
                .replace(`<text x="${at}"`, `<text x="${Math.min(at, 288)}"`),
            ),
          ),
        command(s, 4.6, 180, 308, 'git switch --detach e19d'),
      );
    },
  ],
  [
    'A commit is a snapshot',
    10,
    `Each save is a ${term('git-commit', 'commit')}: the state of all files at that moment. Files that did not change are not copied. The commit points to the old ones.`,
    (s) => {
      const files = ['home', 'cart', 'logo'];
      const y = (r: number) => 126 + r * 66;
      const x = (c: number) => 110 + c * 92;
      const v = [
        [1, 1, 1],
        [1, 2, 1],
        [2, 2, 1],
      ];
      return J(
        files.map((f, r) => left(14, y(r) + 5, f, 16)),
        range(3).map((c) => {
          const a = 0.3 + c * 2.7;
          return J(
            c > 0 && parent(s, a, [x(c), 54], [x(c - 1), 54]),
            commit(s, a, [x(c), 54], 'ABC'[c]),
            files.map((_, r) => {
              const t = a + 0.5 + r * 0.5;
              const same = c > 0 && v[c][r] === v[c - 1][r];
              return same
                ? s > t &&
                    J(
                      `<rect x="${x(c) - 29}" y="${y(r) - 22}" width="58" height="44" rx="12" fill="none" stroke="var(--line)" stroke-width="1.8" stroke-dasharray="5 5"/>`,
                      shape(`M${x(c) + 12} ${y(r)}H${x(c) - 51}`, 'none', { line: '#8d76c4', w: 2 }),
                      head([x(c), y(r)], [x(c) - 60, y(r)], '#8d76c4', 9),
                    )
                : s > t && during(s, t, 99, node(x(c), y(r), `v${v[c][r]}`, { c: c ? 'hot' : 'butter', w: 58, h: 44, z: 17 }));
            }),
          );
        }),
        s > 7.6 &&
          J(
            dot(82, 322, 8, 'var(--hot)'),
            left(96, 327, 'new copy', 15),
            shape('M196 322H176', 'none', { line: '#8d76c4', w: 2 }),
            left(204, 327, 'same as before', 15),
          ),
      );
    },
  ],
  [
    'A chain of ids',
    11,
    `Each commit stores its ${term('git-parent', 'parent')}. Its id is a ${term('git-hash', 'hash')}, worked out from everything inside. Change one old commit, and every id after it changes.`,
    (s) => {
      const a = s > 4.4;
      const b = s > 5.6;
      const c = s > 6.8;
      const rows: [string, string, string, boolean][] = [
        ['A', a ? '91d0' : '3f8a', 'none', a],
        ['B', b ? 'c47b' : '7c2e', a ? '91d0' : '3f8a', b],
        ['C', c ? '05ef' : 'e19d', b ? 'c47b' : '7c2e', c],
      ];
      const text = ['add home page', 'fix cart', 'change home text'];
      return J(
        rows.map(([n, id, par, hot], i) => {
          const y = 62 + i * 112;
          const t = 0.3 + i * 0.9;
          return during(
            s,
            t,
            99,
            J(
              bar(64, y - 44, 280, 88, 'card'),
              ball(32, y, n, { c: hot ? 'hot' : 'mint', r: 22 }),
              left(82, y - 17, i === 0 && s > 3.4 ? 'add first page' : text[i], 16, i === 0 && s > 3.4 ? ALERT : ''),
              left(82, y + 9, `id ${id}`, 16, hot ? ALERT : ''),
              left(82, y + 33, `parent ${par}`, 15, i > 0 && rows[i - 1][3] ? ALERT : ''),
              i > 0 && shape(`M32 ${y - 26}V${y - 78}`, 'none', { line: 'line', w: 2.5 }),
              i > 0 && head([32, y - 26], [32, y - 86], '#8d76c4', 10),
            ),
          );
        }),
        s > 3.4 && during(s, 3.4, 99, `<rect x="62" y="16" width="284" height="92" rx="14" fill="none" stroke="${PINK}" stroke-width="2.5"/>`),
        fade(s, 8, 290, 180, 'new ids', 16, ALERT),
      );
    },
    'passwords',
  ],
  [
    'Choose what goes in',
    10,
    `You changed two files, but only one is ready. Git add puts it in the ${term('git-staging', 'staging area')}. Git commit saves only what is there.`,
    (s) => {
      const col = [66, 180, 294];
      const p = s < 4.6 ? move(s, 1.2, 2.4, [66, 110], [180, 110]) : move(s, 4.6, 5.8, [180, 110], [294, 110]);
      return J(
        col.map((x, i) =>
          J(bar(x - 52, 56, 104, 186, ['card', 'butter', 'mint'][i], i ? 0.7 : 0.8), txt(x, 38, ['Your folder', 'Staging area', 'Commit D'][i], 15)),
        ),
        node(66, 110, s > 1.2 && s < 2 ? '' : 'cart.js', { c: s > 5.8 ? 'mint' : 'hot', w: 88, h: 46 }),
        node(66, 182, 'ideas.txt', { c: 'hot', w: 88, h: 46 }),
        s > 1.2 && node(p[0], p[1], 'cart.js', { c: s > 5.8 ? 'mint' : 'hot', w: 88, h: 46 }),
        command(s, 0.6, 104, 280, 'git add cart.js'),
        command(s, 4, 256, 280, 'git commit'),
        fade(s, 7, 180, 334, 'ideas.txt stays in the folder', 17),
      );
    },
  ],
  [
    'A branch is a pointer',
    12.5,
    `A ${term('git-branch', 'branch')} is only a name that points to one commit. Making one copies nothing. Each new commit moves the branch you are on.`,
    (s) => {
      const P: Point[] = [
        [54, 200],
        [138, 200],
        [222, 200],
        [306, 200],
      ];
      const g = s < 7.6 ? move(s, 5, 5.8, P[1], P[2]) : move(s, 7.6, 8.4, P[2], P[3]);
      const on = s > 3;
      return J(
        parent(s, -1, P[1], P[0]),
        parent(s, 4.6, P[2], P[1]),
        parent(s, 7.2, P[3], P[2]),
        commit(s, -1, P[0], 'A'),
        commit(s, -1, P[1], 'B'),
        commit(s, 4.6, P[2], 'C', 'hot'),
        commit(s, 7.2, P[3], 'D', 'hot'),
        label(P[1], 'main', 'mint', true),
        s > 1.4 && during(s, 1.4, 99, label(g, 'gift', 'hot', false)),
        // HEAD shows where you are.
        s > 0 && J(on ? txt(g[0], g[1] + 98, 'you are here', 15, ALERT) : txt(138, 112, 'you are here', 15, ALERT)),
        command(s, 1, 180, 50, s > 4.4 ? 'git commit' : 'git switch -c gift'),
        fade(s, 9.6, 180, 338, 'main has not moved', 17),
      );
    },
  ],
  [
    'Merge',
    10.5,
    `Ravi added E to main while Asha worked on gift. ${term('git-merge', 'Merging')} makes one commit with two parents. Both histories stay as they happened.`,
    (s) => {
      const A: Point = [40, 214];
      const B: Point = [112, 214];
      const E: Point = [196, 214];
      const C: Point = [176, 112];
      const D: Point = [252, 112];
      const M: Point = [314, 214];
      const main = move(s, 6.4, 7.2, E, M);
      return J(
        parent(s, -1, B, A),
        parent(s, 0.3, C, B),
        parent(s, 1, D, C),
        parent(s, 2, E, B),
        parent(s, 5, M, E),
        parent(s, 5.6, M, D),
        commit(s, -1, A, 'A'),
        commit(s, -1, B, 'B'),
        commit(s, 0.3, C, 'C', 'hot'),
        commit(s, 1, D, 'D', 'hot'),
        commit(s, 2, E, 'E'),
        commit(s, 5, M, 'M', 'butter', s < 7.6),
        s > 1.2 && label(D, 'gift', 'hot', true),
        label(s < 2.2 ? move(s, 1.6, 2.2, B, E) : main, 'main', 'mint', false),
        command(s, 4, 110, 322, 'git merge gift'),
        fade(s, 7.8, 282, 327, 'M has two parents', 15),
      );
    },
    'cicd',
  ],
  [
    'How does it join them?',
    12,
    `Git compares both sides with B, the last ${term('git-base', 'commit they share')}. Only main changed line 1. Only gift changed line 2. So it takes both changes.`,
    (s) => {
      const box = (x: number, y: number, l1: string, l2: string, a: { c?: string; ring?: boolean } = {}, b: { c?: string; ring?: boolean } = {}) =>
        J(
          bar(x - 76, y - 42, 152, 84, 'card', 0.6),
          l1 && cell(x, y - 20, l1, { ...a, w: 140, h: 34, z: 15 }),
          l2 && cell(x, y + 20, l2, { ...b, w: 140, h: 34, z: 15 }),
        );
      const take = (a: number, p: Point, q: Point) => {
        const [x, y] = move(s, a, a + 1, p, q);
        return s > a && J(shape(`M${p}L${x} ${y}`, 'none', { line: PINK, w: 3 }), s > a + 0.3 && head(p, [x, y], PINK, 11));
      };
      return J(
        wire([136, 100], [112, 134]),
        wire([224, 100], [248, 134]),
        box(180, 54, 'delivery = 50', 'wrap = no'),
        txt(54, 59, 'B, shared', 16),
        box(92, 184, 'delivery = 40', 'wrap = no', { c: s > 1.2 ? 'mint' : 'card', ring: s > 3.4 && s < 5.4 }),
        box(268, 184, 'delivery = 50', 'wrap = yes', {}, { c: s > 2.4 ? 'hot' : 'card', ring: s > 5.8 && s < 7.8 }),
        txt(38, 132, 'main', 16),
        txt(326, 132, 'gift', 16),
        box(180, 308, '', ''),
        txt(58, 313, 'result', 16),
        take(3.6, [104, 230], [132, 262]),
        take(6, [256, 230], [228, 262]),
        s > 4.5 && during(s, 4.5, 99, cell(180, 288, 'delivery = 40', { c: 'mint', w: 140, h: 34, z: 15 })),
        s > 6.9 && during(s, 6.9, 99, cell(180, 328, 'wrap = yes', { c: 'hot', w: 140, h: 34, z: 15 })),
        fade(s, 7.6, 306, 313, 'no question', 15),
      );
    },
  ],
  [
    'Conflict',
    10,
    `Usually Git joins the changes by itself. If both sides changed the same line, it stops and asks you. This is a ${term('git-conflict', 'conflict')}.`,
    (s) => {
      const line = (x: number, y: number, t: string, c: string, w = 150) => J(bar(x - w / 2, y - 19, w, 38, c), txt(x, y + 5, t, 16));
      const a = move(s, 2, 3.2, [92, 86], [180, 196]);
      const b = move(s, 2, 3.2, [268, 86], [180, 250]);
      const ok = s > 7.4;
      return J(
        txt(92, 34, 'main', 17),
        txt(268, 34, 'gift', 17),
        line(92, 86, 'delivery = 40', 'mint'),
        line(268, 86, 'delivery = 60', 'hot'),
        bar(50, 142, 260, 162, ok ? 'mint' : 'card', ok ? 0.5 : 1),
        (s < 2 || s > 3.1) && txt(180, 166, 'cart.js', 15),
        s > 2 && !ok && J(line(a[0], a[1], 'delivery = 40', 'mint', 170), line(b[0], b[1], 'delivery = 60', 'hot', 170)),
        s > 3.4 && !ok && fade(s, 3.4, 180, 292, 'which one?', 17, ALERT),
        ok && during(s, 7.4, 99, line(180, 222, 'delivery = 60', 'butter', 170)),
        fade(s, 5, 180, 338, ok ? 'you choose, then commit' : 'Git cannot know what is right', 17),
      );
    },
  ],
  [
    'Rebase',
    11,
    `${term('git-rebase', 'Rebase')} copies your commits and puts the copies after E. History becomes one clean line. But the copies are new commits, with new ids.`,
    (s) => {
      const A: Point = [40, 226];
      const B: Point = [108, 226];
      const E: Point = [176, 226];
      const C: Point = [150, 118];
      const D: Point = [220, 118];
      const C2: Point = [244, 226];
      const D2: Point = [314, 226];
      const d = move(s, 2.4, 3.8, C, C2);
      const e = move(s, 4.6, 6, D, D2);
      const old = 1 - 0.65 * grow(s, 2, 2.6);
      const g = move(s, 6.6, 7.6, D, D2);
      return J(
        parent(s, -1, B, A),
        parent(s, -1, E, B),
        parent(s, -1, C, B, old),
        parent(s, -1, D, C, old),
        parent(s, 3.9, C2, E),
        parent(s, 6, D2, C2),
        [A, B, E].map((p, i) => commit(s, -1, p, 'ABE'[i])),
        ball(C[0], C[1], 'C', { c: 'hot', r: 23, z: 17, o: old }),
        ball(D[0], D[1], 'D', { c: 'hot', r: 23, z: 17, o: old }),
        s > 2.4 && ball(d[0], d[1], s > 3 ? 'C2' : '', { c: 'butter', r: 23, z: 16 }),
        s > 4.6 && ball(e[0], e[1], s > 5.2 ? 'D2' : '', { c: 'butter', r: 23, z: 16 }),
        label(E, 'main', 'mint', false),
        label(g, 'gift', 'hot', true),
        command(s, 0.5, 92, 40, 'git rebase main'),
        fade(s, 8, 180, 338, 'So never rebase commits others already use', 16, ALERT),
      );
    },
  ],
  [
    'Your copy and theirs',
    13.5,
    `Ravi pushed E first, so Asha’s push is ${term('git-push', 'refused')}: it would lose E. She fetches E, merges it with her C, and pushes again.`,
    (s) => {
      const X = [50, 130, 210, 300];
      const [top, low] = [26, 204];
      const row = (lane: number, r: number) => lane + [40, 100][r];
      const at = (lane: number, i: number, r = 0): Point => [X[i], row(lane, r)];
      const link = (a: number, p: Point, q: Point) => parent(s, a, p, q);
      const E = move(s, 5, 6, at(top, 2), at(low, 2));
      /** A commit on its way. It passes behind the command. */
      const fly = ([x, y]: Point, t: string, c: string) => `<g class="move">${ball(x, y, t, { c, r: 23, z: 17 }).replace(' class="box"', '')}</g>`;
      const tried = s > 1.4 && s < 4.4;
      const C = s < 2.4 ? move(s, 1.4, 2.4, at(low, 2, 1), at(top, 3, 1)) : move(s, 3.6, 4.4, at(top, 3, 1), at(low, 2, 1));
      const up = (i: number, r: number, a: number) => move(s, a, a + 1, at(low, i, r), at(top, i, r));
      return J(
        bar(8, top, 344, 136, 'sky', 0.7),
        bar(8, low, 344, 136, 'butter', 0.55),
        left(12, 18, 'Shared copy, on a server', 15),
        left(12, 196, 'Asha’s laptop', 15),
        [top, low].map((l) => J(link(-1, at(l, 1), at(l, 0)), commit(s, -1, at(l, 0), 'A'), commit(s, -1, at(l, 1), 'B'))),
        link(-1, at(top, 2), at(top, 1)),
        commit(s, -1, at(top, 2), 'E', 'lav'),
        link(-1, at(low, 2, 1), at(low, 1)),
        commit(s, -1, at(low, 2, 1), 'C', 'hot'),
        tried && fly(C, 'C', s > 2.4 ? 'alarm' : 'hot'),
        s > 2.4 && s < 3.6 && J(cross(X[3], row(top, 1), 20), txt(X[3], row(top, 0) + 4, 'refused', 16, ALERT)),
        s > 5 && fly(E, 'E', 'lav'),
        link(6, at(low, 2), at(low, 1)),
        link(7.4, at(low, 3), at(low, 2)),
        link(7.4, at(low, 3), at(low, 2, 1)),
        commit(s, 7.2, at(low, 3), 'M', 'mint'),
        s > 9.4 && J(fly(up(2, 1, 9.4), 'C', 'hot'), fly(up(3, 0, 9.6), 'M', 'mint')),
        link(10.6, at(top, 2, 1), at(top, 1)),
        link(10.6, at(top, 3), at(top, 2)),
        link(10.6, at(top, 3), at(top, 2, 1)),
        s > 0.6 && s < 4.6 && command(s, 0.6, 290, 183, 'git push'),
        s > 4.6 && s < 6.8 && command(s, 4.6, 290, 183, 'git fetch'),
        s > 6.8 && s < 9 && command(s, 6.8, 290, 183, 'git merge'),
        command(s, 9, 290, 183, 'git push'),
      );
    },
  ],
  [
    'Undo in public: revert',
    9,
    `Commit C broke the cart, and others already have it. ${term('git-revert', 'Revert')} adds a new commit that does the opposite. No history is lost.`,
    (s) => {
      const P: Point[] = [
        [54, 190],
        [138, 190],
        [222, 190],
        [306, 190],
      ];
      const m = move(s, 3.4, 4.2, P[2], P[3]);
      return J(
        [1, 2].map((i) => parent(s, -1, P[i], P[i - 1])),
        parent(s, 2.4, P[3], P[2]),
        commit(s, -1, P[0], 'A'),
        commit(s, -1, P[1], 'B'),
        commit(s, -1, P[2], 'C', 'alarm'),
        commit(s, 2.4, P[3], 'D', 'butter'),
        label(m, 'main', 'mint', true),
        fade(s, 0.4, 222, 240, '+ 3 lines', 16, ALERT),
        fade(s, 3, 306, 240, '- 3 lines', 16, ALERT),
        command(s, 1.2, 138, 50, 'git revert C'),
        s > 4.8 && during(s, 4.8, 99, J(shape('M222 252V276H306V252', 'none', { line: '#8d76c4', w: 2 }), txt(264, 300, 'cancel out', 16))),
        fade(s, 6.2, 150, 338, 'files are as they were at B', 17),
      );
    },
  ],
  [
    'Undo in private: reset',
    9,
    `${term('git-reset', 'Reset')} moves the branch back, as if C never happened. Use it only on commits you have not shared. --hard also deletes edits you did not commit.`,
    (s) => {
      const P: Point[] = [
        [76, 190],
        [180, 190],
        [284, 190],
      ];
      const m = move(s, 2, 3.4, P[2], P[1]);
      const gone = 1 - 0.7 * grow(s, 3.4, 4.2);
      return J(
        parent(s, -1, P[1], P[0]),
        parent(s, -1, P[2], P[1], gone),
        commit(s, -1, P[0], 'A'),
        commit(s, -1, P[1], 'B'),
        ball(P[2][0], P[2][1], 'C', { c: 'alarm', r: 23, z: 17, o: gone }),
        label(m, 'main', 'mint', true),
        command(s, 0.8, 180, 50, 'git reset --hard B'),
        fade(s, 4.4, 284, 240, 'no branch here', 15),
        s > 6 &&
          during(
            s,
            6,
            99,
            J(
              arc([180, 292], [272, 256], 18, {}),
              node(112, 300, 'git reflog', { c: 'butter', w: 130, h: 44, z: 17 }),
              txt(180, 344, 'still finds C for some weeks', 16),
            ),
          ),
      );
    },
  ],
  [
    'Recap',
    9,
    'In an interview, draw the commits and move the branch names. Merge, rebase and reset become easy to explain.',
    recap([
      ['Commit', 'all files, plus a parent'],
      ['Branch', 'a name that moves'],
      ['Merge', 'compare both with the base'],
      ['Rebase', 'only commits still yours'],
      ['Shared mistake', 'revert, never rewrite'],
      ['Private mistake', 'reset, then reflog'],
    ]),
  ],
];

export const page: Page = {
  story: {
    title: 'How Git works',
    summary: 'Snapshots, branches and merges',
    scenes: SCENES,
    more: [
      ['#cicd', 'CI/CD'],
      ['#deploys', 'Releasing without downtime'],
    ],
  },
  words: {
    'git-commit': ['Commit', 'A saved snapshot of your files, with a message, an author, a time and a link to the commit before it.'],
    'git-parent': ['Parent', 'The commit that came just before. The first commit has none, and a merge commit has two or more.'],
    'git-hash': ['Hash', 'A short fingerprint of some data. Git’s ids are normally 40 characters, and people write only the first few.', 'passwords'],
    'git-staging': [
      'Staging area',
      'The place where you prepare the next commit. Files you do not add stay there as in the last commit. It is also called the index.',
    ],
    'git-branch': ['Branch', 'A tiny file that holds the id of one commit. HEAD is Git’s word for where you are now, usually a branch.'],
    'git-merge': ['Merge', 'If main has no new commits of its own, Git simply moves it forward. This is called a fast-forward, and it needs no merge commit.'],
    'git-conflict': ['Conflict', 'Git writes both versions in the file, between lines of arrow marks. You edit it, then add and commit.'],
    'git-rebase': ['Rebase', 'Makes your commits again on top of another commit. Good for cleaning up your own branch before others use it.'],
    'git-revert': ['Revert', 'A new commit that undoes an older one. It is safe on shared branches, because history only grows.'],
    'git-reset': ['Reset', 'Moves the branch. --soft keeps your changes staged, the normal kind keeps them in your files, and --hard throws them away.'],
    'git-base': [
      'Merge base',
      'The newest commit that both branches have in their history. Comparing three versions, both sides and the base, is called a three-way merge.',
    ],
    'git-push': [
      'Refused push',
      'Git accepts a normal push only if the shared branch can simply move forward. A force push skips this rule and can throw away the work of others.',
    ],
  },
  questions: [
    [
      'Merge or rebase: which one, and when?',
      [
        'Merge keeps the true history and adds a commit with two parents.',
        'Rebase copies your commits onto the newest main, so history is one line.',
        'Rebase only commits that nobody else uses, because their ids change.',
        'A common habit: rebase your own branch to update it, then merge it into main.',
      ],
    ],
    [
      'You pushed a bad commit to main. How do you undo it?',
      [
        'Use git revert. It adds a commit with the opposite change.',
        'Do not reset and force push: others have built on that commit, and their history would no longer match.',
        'For a merge commit, say which parent to keep: git revert -m 1.',
        'If the commit held a password, change the password. It stays in the history.',
      ],
    ],
    [
      'What is the difference between git fetch and git pull?',
      [
        'Fetch downloads new commits and moves names such as origin/main. Your own branches and files stay the same.',
        'Pull is a fetch, followed by a merge or a rebase into your branch.',
        'Fetch first when you want to look before you join.',
        'Push sends your commits. It is refused if the other side has commits you do not have.',
      ],
    ],
    [
      'A test broke somewhere in the last 1,000 commits. How do you find the commit?',
      [
        'Use git bisect. Mark one good commit and one bad commit.',
        'Git checks out the one in the middle. You test it and say good or bad, and half of the commits are ruled out.',
        '1,000 commits need about 10 tests, because each test halves what is left.',
        'With a script, git bisect run does all the steps alone.',
        'Small commits that all build make this work much better.',
      ],
    ],
  ],
};
