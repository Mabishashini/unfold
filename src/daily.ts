import LEDGER from './content/added.json' with { type: 'json' };

/**
 * The concept and the word of the day. Nobody chooses them, and no server is needed: every phone works out the same answer from the date.
 *
 * added.json says on which day each one joined (`npm run dates` fills it in). To find today's, the days since the start are played through:
 * each day takes the one that has waited longest, out of those that had joined by then. So adding more never changes today or any day before,
 * and nothing repeats until everything has had its turn.
 */
export type Ledger = Record<string, { concepts: string[]; words: string[] }>;
type Kind = 'concepts' | 'words';

/** Mixes the order, always in the same way, so neighbours in the list do not follow each other. */
function mix(text: string) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.codePointAt(0)!, 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  return (h ^ (h >>> 13)) >>> 0;
}
const after = (day: string) => new Date(Date.parse(`${day}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10);

export function daily(kind: Kind, today: string, ledger: Ledger = LEDGER): string {
  const joining = Object.keys(ledger).sort();
  const pool: string[] = [];
  const last = new Map<string, number>();
  const join = (day: string) => {
    while (joining.length && joining[0] <= day) pool.push(...ledger[joining.shift()!][kind]);
  };
  let pick = '';
  let n = 0;
  for (let day = joining[0]; ; day = after(day), n++) {
    join(day);
    const waited = (x: string) => last.get(x) ?? -1;
    pick = pool.reduce((a, b) => (waited(b) < waited(a) || (waited(b) === waited(a) && mix(b) < mix(a)) ? b : a));
    last.set(pick, n);
    if (day >= today) return pick;
  }
}
