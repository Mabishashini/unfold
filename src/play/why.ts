import { $, fmt, ms } from '../dom';
import { dbTime, LIMIT } from './queue';

/* ================= 1. why: M/M/c queue, 10 connections, 10 ms each ================= */
export function why() {
  const rps = +$('w-rps').value,
    hit = $('w-hit').value / 100,
    q = rps * (1 - hit),
    over = q >= LIMIT,
    load = q / LIMIT;
  $('w-rpso').textContent = fmt(rps) + ' requests/s';
  $('w-hito').textContent = hit ? Math.round(hit * 100) + '%' : 'No cache';
  $('w-load').textContent = Math.round(load * 100) + '%';
  $('w-load').className = load > 0.9 ? 'bad' : '';
  $('w-lat').textContent = over ? 'Timing out' : ms(hit ? 1 + (1 - hit) * dbTime(q) : dbTime(q));
  $('w-lat').className = over ? 'bad' : '';
  $('w-fail').textContent = over ? fmt(q - LIMIT) + (q === LIMIT ? '' : '+') : '0';
  $('w-fail').className = over ? 'bad' : '';
  $('w-say').textContent = over
    ? `The database gets ${fmt(q)} queries a second and can finish 1,000, so the line of waiting requests never ends. ${hit ? 'Raise the share answered by the cache.' : 'Now give some of those reads to a cache.'}`
    : load > 0.9
      ? 'It still works, but there is almost no spare room. One small spike and requests start to pile up.'
      : hit
        ? `The cache answers ${fmt(rps * hit)} reads a second. The database only sees the ${fmt(q)} that missed.`
        : 'The database is coping. Raise the traffic.';
  const w = (n: number) => (n ? Math.max(1.5, (n / 5000) * 30) : 0),
    lvl = Math.min(1, load) * 66;
  $('flow').innerHTML =
    `<path d="M70 58H136" stroke="var(--ink)" stroke-width="${w(rps)}"/><path d="M${hit ? 204 : 136} 58H270" stroke="var(--hot)" stroke-width="${w(q)}"/>
  <rect x="2" y="25" width="68" height="66" rx="6" fill="var(--ink)"/><text x="36" y="63" text-anchor="middle" style="fill:var(--bg)">App</text>
  ${hit ? `<rect x="136" y="25" width="68" height="66" rx="6" fill="var(--ink)"/><text x="170" y="63" text-anchor="middle" style="fill:var(--bg)">Cache</text>` : ''}
  <rect x="270" y="25" width="68" height="66" rx="6" fill="var(--bg)" stroke="var(--ink)" stroke-width="1.5"/><rect x="271" y="${91 - lvl}" width="66" height="${lvl}" fill="var(--hot)" opacity=".85"/><text x="304" y="63" text-anchor="middle">Database</text>
  <text x="103" y="${20}" text-anchor="middle">${fmt(rps)}/s</text>${hit ? `<text x="237" y="20" text-anchor="middle">${fmt(q)}/s</text><text x="170" y="112" text-anchor="middle">${fmt(rps * hit)}/s answered here</text>` : ''}`;
}
$('w-rps').oninput = $('w-hit').oninput = why;
