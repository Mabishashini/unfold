import { bob, clamp, ease, face, go, seg, txt, type Mood, type Point } from '../draw';

/** Shapes and moves that most stories share. */

/** Joins the parts of a picture and skips the ones that are switched off. */
export const J = (...parts: (string | false | (string | false)[])[]) => parts.flat().filter(Boolean).join('');
export const range = (n: number) => Array.from({ length: n }, (_, i) => i);
export const wire = (a: Point, b: Point, on = false) => `<path d="M${a}L${b}" stroke="${on ? '#ec7fae' : 'var(--line)'}" stroke-width="${on ? 3 : 1.4}"/>`;

type NodeLook = { c?: string; w?: number; h?: number; sub?: string; o?: number; z?: number };
/** A labelled box, centred on x and y. */
export const node = (x: number, y: number, label: string, { c = 'lav', w = 96, h = 46, sub = '', o = 1, z = 15 }: NodeLook = {}) =>
  `<g opacity="${o}"><rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${Math.min(16, h / 2)}" fill="var(--${c})"/>${txt(x, y + (sub ? -3 : z * 0.35), label, z)}${sub ? txt(x, y + 15, sub, 13) : ''}</g>`;

/** Text that fades in at second `a`. */
export const fade = (s: number, a: number, x: number, y: number, t: string, z = 16, more = '') =>
  s < a ? '' : `<g opacity="${ease(clamp((s - a) / 0.4))}">${txt(x, y, t, z, more)}</g>`;
export const ALERT = 'fill:var(--hotink)';

/** One message that visits each point in turn, `d` seconds for each hop. */
export const trip = (s: number, start: number, points: Point[], label: string, hot?: unknown, d = 0.8) =>
  points
    .slice(1)
    .map((p, i) => go(s, start + i * (d + 0.1), start + i * (d + 0.1) + d, points[i], p, label, hot))
    .join('');

export const dot = (x: number, y: number, r = 5, color = '#ec7fae', o = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" opacity="${o}"/>`;
export const bar = (x: number, y: number, w: number, h: number, c: string, o = 1) =>
  `<rect x="${x}" y="${y}" width="${Math.max(0, w)}" height="${h}" rx="${Math.max(0, Math.min(10, h / 2, w / 2))}" fill="var(--${c})" opacity="${o}"/>`;
export const left = (x: number, y: number, t: string, z = 15, more = '') =>
  `<text x="${x}" y="${y}" style="font-size:${z}px;font-weight:500;${more}">${t}</text>`;
/** Grows from 0 to 1 between two moments, with a soft start and end. */
export const grow = (s: number, a: number, b: number) => ease(seg(s, a, b));

export type Look = { v?: string; label?: string; mood?: Mood; color?: string; side?: boolean; o?: number };
/** A small database. `v` is the value it holds, `side` puts its label on the right. */
export const store = (x: number, y: number, s: number, { v = '', label = '', mood = 'ok', color = 'butter', side = false, o = 1 }: Look = {}) => {
  const bad = mood === 'stress';
  const shake = bad ? Math.sin(s * 50) * 2 : 0;
  const top = bad ? '#fab3cc' : color === 'butter' ? '#fff1c9' : '#e8dffd';
  return (
    `<g transform="translate(${x + shake} ${y + bob(s, x) * 0.7})" opacity="${mood === 'dead' ? 0.4 : o}"><path d="M-38 10v44a38 10 0 0 0 76 0v-44" fill="var(--${bad ? 'alarm' : color})"/><ellipse cy="10" rx="38" ry="10" fill="${top}"/>${v ? txt(0, 44, v, 14) : face(0, 36, mood, s)}</g>` +
    (label ? (side ? `<text x="${x + 46}" y="${y + 38}" style="font-size:14px;font-weight:500">${label}</text>` : txt(x, y + 84, label, 14)) : '')
  );
};
