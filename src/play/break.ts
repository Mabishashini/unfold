import { $, all, fmt } from '../dom';
import { term } from '../content/terms';
import { crash, stale, stampede, type Result } from './failures';
import { replay } from './replay';

type Failure = { n: string; what: string; f?: (fix: string) => Result; fix?: Record<string, string>; cols?: string[] };
const FAILS: Record<string, Failure> = {
  stampede: {
    n: 'Popular key expires',
    f: stampede,
    what: `One very popular key gets 200 requests a second. Rebuilding it takes a 500 ms query. Then it expires. This is a ${term('stampede', 'cache stampede')}.`,
    fix: { none: 'Nothing', lock: 'Single-flight lock', early: 'Refresh early', jitter: 'Add TTL jitter' },
    cols: ['Database queries', 'Slowest response'],
  },
  stale: {
    n: 'Data changes',
    f: stale,
    what: `A price is cached for 10 seconds. After 3 seconds it changes in the database. The cache does not know, so this is a question of ${term('inval', 'invalidation')}.`,
    fix: { none: 'Wait for the TTL', del: 'Delete the key on write', through: 'Write-through' },
    cols: ['Wrong prices shown', 'Database reads', 'On each write'],
  },
  crash: {
    n: 'Cache crashes',
    f: crash,
    what: `Traffic is 2,000 requests a second and the cache answers 90% of them. The database can do 1,000. The cache dies at 2 seconds.`,
    fix: { none: 'Nothing', replica: 'Keep a replica', shed: 'Load shedding' },
    cols: ['Failed requests', 'What users notice'],
  },
  memory: {
    n: 'Cache fills up',
    what: `The cache is too small for everything, so something has to go. Change its size and see which ${term('evict', 'eviction')} rule keeps the right items.`,
  },
};
let cur = 'stampede',
  fix = 'none',
  done: Record<string, (string | number)[]> = {};
$('fails').innerHTML = Object.entries(FAILS)
  .map(([k, f]) => `<button data-f="${k}">${f.n}</button>`)
  .join('');
export function pick(k: string) {
  cur = k;
  fix = 'none';
  done = {};
  const f = FAILS[k];
  all('#fails button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.f === k));
  $('b-what').innerHTML = f.what;
  $('b-run').hidden = k === 'memory';
  $('b-mem').hidden = k !== 'memory';
  $('b-out').hidden = true;
  if (k === 'memory') return memory();
  $('fixes').innerHTML = Object.entries(f.fix!)
    .map(([x, n]) => `<button data-x="${x}" aria-pressed="${x === 'none'}">${n}</button>`)
    .join('');
  all('#fixes button').forEach(
    (b) =>
      (b.onclick = () => {
        fix = b.dataset.x;
        all('#fixes button').forEach((o) => o.setAttribute('aria-pressed', o === b));
        run();
      }),
  );
}
function run() {
  const f = FAILS[cur],
    r = f.f!(fix);
  done[fix] = r.row;
  $('b-out').hidden = false;
  $('b-title').textContent = r.title;
  const peak = Math.max(...r.bars);
  $('b-chart').innerHTML =
    r.marks.map(([x, l]) => `<span class="mark ${x > 60 ? 'l' : ''}" style="left:${x}%">${l}</span>`).join('') +
    `<div class="cols play ${cur}">${r.bars.map((v, i) => `<i class="${(r.hot ? r.hot[i] : cur === 'stampede' && v > 10) ? 'h' : ''}" style="height:${Math.max(0, (v / r.max) * 100)}%"></i>`).join('')}</div><div class="ax"><span>0 s</span><span>${cur !== 'stampede' ? '' : 'peak ' + fmt(peak)}</span><span>${r.end}</span></div>`;
  $('b-why').innerHTML = r.why;
  $('tried').innerHTML =
    `<tr><th>Tried</th>${f.cols!.map((c) => `<th>${c}</th>`).join('')}</tr>` +
    Object.entries(done)
      .map(([k, row]) => `<tr class="${k === fix ? 'on' : ''}"><td>${f.fix![k]}</td>${row.map((c) => `<td>${c}</td>`).join('')}</tr>`)
      .join('');
}
all('#fails button').forEach((b) => (b.onclick = () => pick(b.dataset.f)));
$('b-go').onclick = run;

let scan = false;
function memory() {
  const cap = +$('m-cap').value,
    r = ['lru', 'lfu', 'fifo'].map((p): [string, number] => [p, replay(p, cap, scan)]),
    top = Math.max(...r.map((x) => x[1]));
  $('m-capo').textContent = `${cap} of 500`;
  $('m-bars').innerHTML = r
    .map(
      ([p, v]) =>
        `<div class="${v === top ? 'best' : ''}"><span>${p.toUpperCase()}</span><u><i style="width:${v * 100}%"></i></u><span>${Math.round(v * 100)}%</span></div>`,
    )
    .join('');
  const lru = r[0][1],
    lfu = r[1][1];
  $('m-why').textContent =
    cap >= 500 && !scan
      ? 'Everything fits, so nothing is removed and the rule does not matter.'
      : scan
        ? `The batch job fills the cache with items nobody will ask for again. LRU keeps them because they are recent (${Math.round(lru * 100)}%). LFU protects the popular ones (${Math.round(lfu * 100)}%).`
        : `Holding ${Math.round(cap / 5)}% of the items gives LRU a ${Math.round(lru * 100)}% hit rate, because a few items get most of the requests. Each extra bit of memory helps less than the last.`;
}
$('m-cap').oninput = memory;
$('m-scan').onclick = () => {
  scan = !scan;
  $('m-scan').setAttribute('aria-pressed', scan);
  memory();
};
