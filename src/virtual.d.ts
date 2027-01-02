declare module 'virtual:library' {
  /** `reading` and `playing` are seconds. */
  export const CATALOG: Record<string, { title: string; reading: number; playing: number; scenes: number; quiz: boolean; questions: boolean }>;
  export const WORDS: Record<string, [title: string, meaning: string, topic?: string]>;
  export const FETCH: Record<string, () => Promise<import('./library').Pack>>;
}
declare module 'virtual:search' {
  export const SAID: Record<string, string>;
}
