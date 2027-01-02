/**
 * The drawing kit. Every function returns SVG text for one moment in time.
 * `s` is always the number of seconds since the current scene started, so a
 * scene can be paused, slowed down or scrubbed without any extra work.
 */
export type Point = [x: number, y: number];
export type Mood = 'ok' | 'stress' | 'sleep' | 'dead';
/** One entry inside the cache. `hot` paints it pink, `ttl` (0 to 1) draws its timer. */
export type Row = { t: string; v?: string; hot?: unknown; ttl?: number; dx?: number; dy?: number; o?: number };

/** `lines` is the text of a recap. `hold` means: wait here for a tap. */
export type Draw = ((s: number) => string) & { lines?: [string, string][]; hold?: boolean };
/** One scene: chapter title (or ''), length in seconds, caption, how to draw it, and the id of a story that goes deeper into this part. */
export type Scene = [chapter: string, seconds: number, caption: string, draw: Draw, deeper?: string];
export type Story = {
  title: string;
  summary: string;
  scenes: Scene[];
  /** Optional extras to link to under the animation. */
  more: [href: string, label: string][];
};

export const clamp = (v: number) => Math.max(0, Math.min(1, v));
export const seg = (s: number, a: number, b: number) => clamp((s - a) / (b - a));
export const ease = (k: number) => (k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) ** 2);
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const A: Point = [180, 92],
  C: Point = [86, 178],
  B: Point = [284, 184],
  MID: Point = [180, 184];
export const txt = (x: number, y: number, t: string, z = 14, o = '') =>
  `<text x="${x}" y="${y}" text-anchor="middle" style="font-size:${z}px;font-weight:500;${o}">${t}</text>`;
export const bob = (s: number, x: number) => Math.sin(s * 1.6 + x * 0.05) * 1.2;
export const face = (x: number, y: number, m: Mood, s: number) =>
  m === 'dead'
    ? `<path d="M${x - 14} ${y + 4}h28" stroke="var(--ink)" stroke-width="2.5" stroke-linecap="round"/>`
    : m !== 'stress'
      ? ''
      : Array.from({ length: 5 }, (_, i) => {
          const h = 8 + 12 * Math.abs(Math.sin(s * 12 + i * 2.1));
          return `<rect x="${x - 17 + i * 8}" y="${y + 4 - h / 2}" width="4" height="${h}" rx="2" fill="var(--ink)"/>`;
        }).join('');
export const app = (s: number) =>
  `<g class="box" transform="translate(0 ${bob(s, 180).toFixed(2)})" style="color:var(--ink)"><rect x="130" y="16" width="100" height="70" rx="18" fill="var(--mint)" stroke="none"/>${txt(180, 57, 'App', 16)}</g>`;
export const db = (x: number, s: number, m: Mood = 'ok', note = '') => {
  const j = m === 'stress' ? Math.sin(s * 50) * 2.5 : 0,
    y = 190;
  return `<g class="box" transform="translate(${x + j} ${m === 'stress' ? 0 : bob(s, x).toFixed(2)})" style="color:var(--ink)"><path d="M-46 ${y + 12}v76a46 13 0 0 0 92 0v-76" fill="${m === 'stress' ? 'var(--alarm)' : 'var(--butter)'}" stroke="none"/><ellipse cy="${y + 12}" rx="46" ry="13" fill="${m === 'stress' ? '#fab3cc' : '#fff1c9'}" stroke="none"/>${face(0, y + 48, m, s)}${m === 'sleep' ? txt(0, y + 72, 'idle', 12, 'fill:var(--dim)') : ''}</g>${txt(x, y + 122, 'Database', 14)}${note ? txt(x, y + 144, note, 15, 'fill:var(--hotink)') : ''}`;
};
export const row = (i: number, r?: Row | null) =>
  r
    ? `<g transform="translate(${r.dx || 0} ${i * 25 + (r.dy || 0)})" opacity="${r.o ?? 1}"><rect x="-61" y="222" width="122" height="22" rx="8" fill="${r.hot ? 'var(--hot)' : 'var(--card)'}" stroke="none"/>${r.ttl != null ? `<rect x="-61" y="240" width="${122 * r.ttl}" height="4" fill="var(--hot)"/>` : ''}<text x="-55" y="237" style="font-size:12.5px;${r.hot ? 'fill:var(--on)' : ''}">${r.t}</text><text x="55" y="237" text-anchor="end" style="font-size:12px;${r.hot ? 'fill:var(--on)' : ''}">${r.v || ''}</text></g>`
    : `<rect x="-61" y="${222 + i * 25}" width="122" height="22" rx="8" fill="none" stroke="var(--line)" stroke-dasharray="4 3"/>`;
export const box = (x: number, s: number, rows: (Row | null)[] = [], m: Mood = 'ok', name = 'Cache') =>
  `<g class="box" transform="translate(${x} ${m === 'dead' ? 0 : (bob(s, x) * 0.8).toFixed(2)})" style="color:var(--ink)" ${m === 'dead' ? 'opacity=".45"' : ''}><rect x="-70" y="182" width="140" height="120" rx="20" fill="var(--lav)" stroke="none"/>${name ? txt(0, 209, name, 15) : face(0, 197, m, s)}${[0, 1, 2].map((i) => row(i, rows[i])).join('')}</g>`;
export const lines = (db = 1, ca = 1) => `<path d="${ca ? `M${A}L${C}` : ''}${db ? `M${A}L${B}` : ''}" stroke="var(--line)" stroke-width="1.4"/>`;
export const pill = (x: number, y: number, t: string, hot?: unknown, o = 1) => {
  const w = t.length * 8 + 16;
  return `<g class="pill" opacity="${o}"><rect x="${x - w / 2}" y="${y - 13}" width="${w}" height="26" rx="13" fill="${hot ? 'var(--hot)' : 'var(--ink)'}"/>${txt(x, y + 5, t, 13, `fill:${hot ? 'var(--on)' : '#fff'}`)}</g>`;
};
export const burst = (x: number, y: number, k: number) =>
  k <= 0 || k >= 1 ? '' : `<circle cx="${x}" cy="${y}" r="${6 + k * 26}" fill="none" stroke="var(--hot)" stroke-width="${2.5 * (1 - k)}" opacity="${1 - k}"/>`;
export const go = (s: number, a: number, b: number, P: Point, Q: Point, t: string, hot?: unknown) => {
  if (s < a) return '';
  if (s > b) return burst(Q[0], Q[1], (s - b) / 0.5);
  // Stop a little early at both ends, so the label does not cover the boxes there.
  const dx = Q[0] - P[0],
    dy = Q[1] - P[1],
    long = Math.hypot(dx, dy) || 1,
    half = Math.min((Math.abs(dx) / long) * (t.length * 4 + 10) + (Math.abs(dy) / long) * 15, long * 0.42) / long;
  const at = (q: number): Point => {
      const k = mix(half, 1 - half, ease(clamp(q)));
      return [mix(P[0], Q[0], k), mix(P[1], Q[1], k)];
    },
    k = seg(s, a, b),
    [x, y] = at(k);
  return (
    '<g class="move">' +
    [0.24, 0.18, 0.12, 0.06]
      .map((d, i) => {
        const [u, v] = at(k - d);
        return k - d <= 0 ? '' : `<circle cx="${u}" cy="${v}" r="${3 + i * 1.5}" fill="${hot ? 'var(--hot)' : '#b59be8'}" opacity="${0.15 + i * 0.13}"/>`;
      })
      .join('') +
    pill(x, y, t, hot) +
    '</g>'
  );
};
export const tag = (s: number, a: number, x: number, y: number, t: string, z = 24) => {
  if (s < a) return '';
  const k = seg(s, a, a + 0.25),
    q = k < 1 ? 0.88 + 0.12 * k : 1,
    w = t.length * z * 0.56 + 24;
  return `<g transform="translate(${x} ${y}) scale(${q})"><rect x="${-w / 2}" y="${-z * 0.8}" width="${w}" height="${z * 1.6}" rx="${z * 0.8}" fill="var(--hot)"/>${txt(0, z * 0.35, t, z, 'fill:var(--on)')}</g>`;
};
export const rain = (s: number, from: number, n: number, gap: number, P: Point, Q: Point, spread = 30, dur = 0.8) => {
  let o = '';
  for (let i = 0; i < n; i++) {
    const k = (s - from - i * gap) / dur;
    if (k < 0 || k > 1) continue;
    const j = (((i * 37) % 21) / 10 - 1) * spread;
    o += `<circle cx="${mix(P[0] + j * 0.5, Q[0] + j, k)}" cy="${mix(P[1], Q[1], k)}" r="7" fill="#ec7fae"/>`;
  }
  return o;
};
export const big = (g: string) => `<g transform="translate(180 178) scale(1.75) translate(0 -248)">${g}</g>`;
export const U1: Row = { t: 'user:1', v: 'Asha' },
  U2: Row = { t: 'user:2', v: 'Ravi' },
  U3: Row = { t: 'user:3', v: 'Meena' };

/** The closing list. Its lines are kept on the function so the transcript can show them. */
export const recap = (items: [string, string][]): Draw =>
  Object.assign(
    (s: number) =>
      items
        .map(([a, b], i) => {
          const k = ease(seg(s, 0.3 + i * 0.9, 0.7 + i * 0.9)),
            y = 42 + i * 55;
          return `<g opacity="${k}" transform="translate(${(1 - k) * -20} 0)"><circle cx="24" cy="${y + 2}" r="5" fill="#ec7fae"/><text x="38" y="${y + 8}" style="font-size:17px;font-weight:500">${a}</text><text x="346" y="${y + 8}" text-anchor="end" style="font-size:14.5px">${b}</text></g>`;
        })
        .join(''),
    { lines: items },
  );

export const srv = (x: number, y: number, s: number, m: Mood = 'ok', label = '', z = 1, col = 'sky') =>
  `<g class="box" transform="translate(${x + (m === 'stress' ? Math.sin(s * 50 + x) * 2 : 0)} ${y + (m === 'dead' || m === 'stress' ? 0 : bob(s, x) * 0.8)}) scale(${z})" style="color:var(--ink)" ${m === 'dead' ? 'opacity=".45"' : ''}><rect x="-34" width="68" height="84" rx="16" fill="${m === 'stress' ? 'var(--alarm)' : `var(--${col})`}" stroke="none"/><path d="M-22 12h20" stroke="var(--ink)" stroke-width="1.5"/><circle cx="20" cy="12" r="2.6" fill="${m === 'dead' ? 'none' : 'var(--hot)'}" stroke="none"/>${face(0, 38, m, s)}</g>${label ? txt(x, y + 84 * z + 18, label, 14) : ''}`;
export const people = (s: number) =>
  (
    [
      [132, 'A', '#f7a8c8'],
      [180, 'R', '#d5c4fb'],
      [228, 'M', '#ffd9bf'],
    ] as [number, string, string][]
  )
    .map(([x, l, c], i) => {
      const y = 40 + Math.sin(s * 1.6 + i) * 1.2;
      return `<circle cx="${x}" cy="${y}" r="22" fill="none" stroke="${c}" stroke-width="1" opacity="${0.35 + 0.25 * Math.sin(s * 2 + i * 2)}"/><circle cx="${x}" cy="${y}" r="17" fill="${c}"/><text x="${x}" y="${y + 6}" text-anchor="middle" style="font:400 19px Figtree,sans-serif;fill:var(--on)">${l}</text>`;
    })
    .join('');
export const balancer = (y = 112) =>
  `<g class="box"><rect x="112" y="${y}" width="136" height="34" rx="17" fill="var(--lav)" stroke="none"/>${txt(180, y + 22, 'Load balancer', 14)}</g>`;
export const phone = (x: number, y: number, s: number, m: Mood = 'ok') =>
  `<g class="box" style="color:var(--ink)"><rect x="${x - 34}" y="${y}" width="68" height="104" rx="18" fill="var(--mint)" stroke="none"/><path d="M${x - 9} ${y + 11}h18M${x - 7} ${y + 93}h14" stroke="var(--ink)" stroke-width="2.5" stroke-linecap="round"/>${face(x, y + 48, m, s)}</g>${txt(x, y + 124, 'App', 14)}`;
export const card = (x: number, y: number, w: number, rows: string[], o = 1, col = 'card') =>
  `<g class="box" opacity="${o}"><rect x="${x}" y="${y}" width="${w}" height="${rows.length * 20 + 14}" rx="12" fill="var(--${col})" stroke="none"/>${rows.map((t, i) => `<text x="${x + 12}" y="${y + 22 + i * 20}" xml:space="preserve" style="font:500 13px 'Geist Mono',monospace">${t}</text>`).join('')}</g>`;
export const show = (s: number, a: number) => ease(seg(s, a, a + 0.4));
