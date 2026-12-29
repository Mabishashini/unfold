import { fmt, ms } from '../dom';
import { term } from '../content/terms';

/** What each simulation hands to the chart: bars over time, markers, a result row and the reason. */
export type Result = {
  title: string;
  bars: number[];
  hot?: boolean[];
  max: number;
  end: string;
  marks: [percent: number, label: string][];
  row: (string | number)[];
  why: string;
};
const DB_LIMIT = 1000; // queries the database can finish each second

export function stampede(fix: string): Result {
  // 200 requests/s for one key, query takes 500 ms, 10 connections
  const START = 1000,
    Q = 500,
    END = 7000,
    exp = fix === 'jitter' ? 1130 : START,
    free: number[] = Array(10).fill(0),
    jobs: [number, number][] = [];
  let filled = Infinity,
    slow = 1;
  const query = (t: number) => {
    const i = free.indexOf(Math.min(...free)),
      s = Math.max(t, free[i]);
    free[i] = s + Q;
    jobs.push([t, s + Q]);
    return s + Q;
  };
  if (fix === 'early') query(exp - Q - 200);
  else
    for (let t = 0; t < 3000; t += 5) {
      if (t < exp || t >= filled) continue;
      if (fix === 'lock' && jobs.length) {
        slow = Math.max(slow, filled - t);
        continue;
      }
      const end = query(t);
      filled = Math.min(filled, end);
      slow = Math.max(slow, end - t);
    }
  const bars: number[] = [];
  for (let t = 0; t < END; t += 100) bars.push(jobs.filter((j) => j[0] <= t && j[1] > t).length);
  const n = jobs.length;
  return {
    title: 'Queries running or waiting in the database',
    bars,
    max: 100,
    end: '7 s',
    marks: [[(exp / END) * 100, fix === 'early' ? 'would have expired' : 'key expires']],
    row: [n, ms(slow)],
    why: (
      {
        none: `For half a second nobody has the answer, so ${n} requests each run the same slow query. The database can run 10 at once, and the rest wait in line.`,
        lock: `The first request runs the query and the rest wait for its answer. The database does the work once, but those users still wait up to half a second.`,
        early: `The key is refreshed in the background just before it expires, so nobody waits. The cost is extra logic, and some refreshes for keys nobody asks for again.`,
        jitter: `Jitter only moved the moment it expired, so the pile-up is the same. It helps when many different keys would expire together, not when one key is very popular.`,
      } as Record<string, string>
    )[fix],
  };
}
export function stale(fix: string): Result {
  // price changes at 3 s, TTL 10 s, 10 reads/s
  let db = 499,
    c: number | null = 499,
    exp = 10,
    bad = 0,
    q = 0;
  const bars: number[] = [],
    hot: boolean[] = [];
  for (let b = 0; b < 75; b++) {
    let s = 0;
    for (let k = 0; k < 2; k++) {
      const i = b * 2 + k;
      if (i === 30) {
        db = 599;
        if (fix === 'del') c = null;
        if (fix === 'through') {
          c = 599;
          exp = 13;
        }
      }
      if (c === null || i / 10 >= exp) {
        c = db;
        exp = i / 10 + 10;
        q++;
      }
      if (c !== db) {
        s++;
        bad++;
      }
    }
    bars.push(1);
    hot.push(s > 0);
  }
  return {
    title: 'Reads over time. Pink ones show the old price',
    bars,
    hot,
    max: 1.4,
    end: '15 s',
    marks: [[20, 'price changes to ₹599']],
    row: [bad, q, ({ none: 'Nothing', del: 'Delete the key', through: 'Write to both' } as Record<string, string>)[fix]],
    why: (
      {
        none: `Users see ₹499 for 7 seconds after the change, until the TTL runs out. For a profile photo that is fine. For a price or a bank balance it is not.`,
        del: `The app updates the database, then deletes the key. The next read misses and loads the new price. A read that was already in progress can still put the old value back, so keep a TTL as a safety net.`,
        through: `The app writes the new price to both places, so the next read is a hit and correct. Each write does more work, and you also need a plan for when only one of the two writes succeeds.`,
      } as Record<string, string>
    )[fix],
  };
}
export function crash(fix: string): Result {
  // 2000 requests/s, 90% hits, database limit 1000/s, 1 s timeout
  const DT = 0.1,
    RPS = 2000,
    bars: number[] = [];
  let q = 0,
    fill = 0,
    ok = 0,
    total = 0;
  for (let i = 0; i < 140; i++) {
    const t = i * DT;
    const hit = t < 2 ? 0.9 : fix === 'replica' ? (t < 2.5 ? 0 : 0.9) : t < 6 ? 0 : 0.9 * (1 - Math.exp(-fill / 1500));
    const inn = RPS * DT,
      need = inn * (1 - hit);
    total += inn;
    const take = fix === 'shed' ? Math.min(need, Math.max(0, 200 + DB_LIMIT * DT - q)) : need;
    q += take;
    const wait = q / DB_LIMIT,
      served = Math.min(q, DB_LIMIT * DT);
    q -= served;
    const good = wait <= 1 ? served : 0;
    if (t >= 6) fill += good;
    const done = inn * hit + good;
    ok += done;
    bars.push(done / DT);
  }
  const lost = Math.max(0, Math.round((total - ok) / 100) * 100);
  return {
    title: 'Requests answered each second',
    bars,
    max: 2800,
    end: '14 s',
    marks:
      fix === 'replica'
        ? [[(2 / 14) * 100, 'cache dies']]
        : [
            [(2 / 14) * 100, 'dies'],
            [(6 / 14) * 100, 'cache is back, empty'],
          ],
    row: [fmt(lost), fix === 'shed' ? 'Fast error' : fix === 'replica' ? 'Short slowdown' : 'Timeout'],
    why: (
      {
        none: `All 2,000 requests a second fall on a database that can do 1,000. The ${term('queue', 'backlog')} grows until every answer arrives after the user has given up. When the cache returns it is empty, so the system stays down.`,
        replica: `A ${term('replica', 'replica')} takes over after half a second. The database absorbs a short spike and then recovers. The cost is paying for a second cache.`,
        shed: `The database takes only what it can finish and refuses the rest at once. Half the users get an error, but the other half are served, and those answers refill the cache when it returns.`,
      } as Record<string, string>
    )[fix],
  };
}
