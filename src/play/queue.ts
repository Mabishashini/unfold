/** 10 connections, 10 ms for each query, so 1,000 queries a second at most. */
const CONN = 10;
const SVC = 10;
export const LIMIT = 1000;
/** Average time for one query, using the standard M/M/c queueing formula. */
export function dbTime(qps: number) {
  const a = (qps * SVC) / 1000,
    rho = a / CONN;
  let term = 1,
    sum = 1;
  for (let k = 1; k < CONN; k++) {
    term *= a / k;
    sum += term;
  }
  const top = (term * a) / CONN / (1 - rho);
  return SVC + ((top / (sum + top)) * 1000) / (LIMIT - qps);
}
