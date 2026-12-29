import { $, all, ms, still } from '../dom';
import { victim, type CacheEntry } from './eviction';

/* ================= 2. inside: a real 3-entry cache ================= */
const USERS: Record<string, string> = { 1: 'Asha', 2: 'Ravi', 3: 'Meena', 4: 'Karthik', 5: 'Divya' },
  SIZE = 3;
const mem = new Map<string, CacheEntry & { v: string; ttl: number; exp: number }>(); // key -> {v, added, used, uses, exp}
let hits = 0,
  misses = 0,
  spent = 0,
  busy = false,
  log: string[] = [],
  tick = 0,
  flash = '';
const POL: Record<string, string> = {
  lru: 'LRU removes the entry that has gone unused for longest.',
  lfu: 'LFU removes the entry used the fewest times.',
  fifo: 'FIFO removes the oldest entry, even if it is popular.',
};
const put = (l: string) => {
  log.push(l);
  log = log.slice(-6);
  $('log').textContent = log.join('\n');
};
$('keys').innerHTML = Object.keys(USERS)
  .map((i) => `<button data-u="${i}">user:${i}</button>`)
  .join('');
$('trip').innerHTML = `<path d="M60 37H280" stroke="var(--line)" stroke-width="1.4"/>${(
  [
    ['App', 2],
    ['Cache', 136],
    ['Database', 270],
  ] as [string, number][]
)
  .map(
    ([n, x]) =>
      `<rect x="${x}" y="16" width="68" height="42" rx="6" fill="var(--card)" stroke="var(--ink)" stroke-width="1.5"/><text x="${x + 34}" y="42" text-anchor="middle">${n}</text>`,
  )
  .join('')}<circle id="dot" cx="36" cy="37" r="8" fill="var(--hot)" opacity="0"/>`;
export function drawMem() {
  const now = Date.now(),
    v = mem.size === SIZE ? victim($('i-pol').value, mem) : null,
    rows = [...mem];
  $('mem').innerHTML = Array.from({ length: SIZE }, (_, i) => {
    if (!rows[i]) return '<li><span class="note">Empty slot</span></li>';
    const [k, e] = rows[i],
      left = Math.max(0, (e.exp - now) / 1000);
    return `<li class="full ${k === flash ? 'flash' : ''}"><code>${k}</code> ${e.v}<span class="r">expires in ${Math.ceil(left)} s</span><br><span class="note">Used ${e.uses === 1 ? 'once' : e.uses + ' times'}</span> ${k === v ? '<span class="out">Next to be removed</span>' : ''}<i style="width:${(left / e.ttl) * 100}%"></i></li>`;
  }).join('');
  $('i-hit').textContent = hits;
  $('i-miss').textContent = misses;
  $('i-avg').textContent = hits + misses ? ms(spent / (hits + misses)) : '–';
  $('i-pols').textContent = POL[$('i-pol').value];
}
const move = (a: number, b: number, t: number) =>
  new Promise<void>((r) => {
    const d = $('dot'),
      t0 = performance.now();
    d.setAttribute('opacity', 1);
    if (still || document.hidden) {
      d.setAttribute('cx', b);
      setTimeout(r, 60);
      return;
    }
    (function f(n: number) {
      const p = Math.min(1, Math.max(0, (n - t0) / t));
      d.setAttribute('cx', a + (b - a) * p);
      p < 1 ? requestAnimationFrame(f) : r();
    })(t0);
  });
async function ask(i: string) {
  if (busy) return;
  busy = true;
  all('#keys button').forEach((b) => (b.disabled = true));
  const k = 'user:' + i,
    say = (t: string) => ($('i-say').innerHTML = t);
  say(`Checking the cache for ${k}.`);
  await move(36, 170, 350);
  const e = mem.get(k);
  if (e && e.exp > Date.now()) {
    e.used = ++tick;
    e.uses++;
    hits++;
    spent += 1;
    flash = k;
    put(`GET ${k}  → "${e.v}"`);
    say(`<b>Hit.</b> It was in memory, so the database did nothing. About 1 ms.`);
    drawMem();
    await move(170, 36, 350);
  } else {
    put(`GET ${k}  → (nil)`);
    say('<b>Miss.</b> Going to the database.');
    await move(170, 304, 450);
    put(`SELECT name FROM users WHERE id = ${i}`);
    await move(304, 170, 450);
    misses++;
    spent += 22;
    let gone = '';
    if (mem.size >= SIZE) {
      gone = victim($('i-pol').value, mem)!;
      mem.delete(gone);
      put(`(cache full, evicts ${gone})`);
    }
    const ttl = +$('i-ttl').value;
    tick++;
    mem.set(k, { v: USERS[i], added: tick, used: tick, uses: 1, ttl, exp: Date.now() + ttl * 1000 });
    flash = k;
    put(`SET ${k} "${USERS[i]}" EX ${ttl}`);
    say(`<b>Miss.</b> The database answered in about 20 ms, and the cache kept a copy.${gone ? ` ${gone} was removed to make room.` : ''}`);
    drawMem();
    await move(170, 36, 350);
  }
  $('dot').setAttribute('opacity', 0);
  busy = false;
  all('#keys button').forEach((b) => (b.disabled = false));
  setTimeout(() => {
    flash = '';
    drawMem();
  }, 500);
}
all('#keys button').forEach((b) => (b.onclick = () => ask(b.dataset.u)));
$('i-pol').onchange = drawMem;
setInterval(() => {
  for (const [k, e] of mem)
    if (e.exp <= Date.now()) {
      mem.delete(k);
      put(`(${k} expired)`);
    }
  if (!$('s-inside').hidden) drawMem();
}, 500);
