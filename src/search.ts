import type { Topic } from './content/topics';

export const plain = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[^a-z0-9 ]+/g, '');
/** Topics that match every word typed. A match in the title counts more than one in the summary or the words of the story. */
export function search(text: string, topics: Topic[], words: Record<string, string> = {}): Topic[] {
  const typed = plain(text).split(' ').filter(Boolean);
  if (!typed.length) return [];
  const score = ([id, title, summary]: Topic) => {
    const places: [string, number][] = [
      [plain(title), 10],
      [id.replaceAll('-', ' '), 6],
      [plain(summary), 4],
      [words[id] ?? '', 1],
    ];
    let sum = 0;
    for (const word of typed) {
      const hit = Math.max(0, ...places.map(([place, worth]) => (place.startsWith(word) ? worth * 2 : ` ${place}`.includes(` ${word}`) ? worth : 0)));
      if (!hit) return 0;
      sum += hit;
    }
    return sum;
  };
  return topics
    .map((topic) => [topic, score(topic)] as const)
    .filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([topic]) => topic);
}
