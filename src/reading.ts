import { still } from './dom';

/** Stories that share the questions of another one. */
export const PARENT: Record<string, string> = { 'caching-deep': 'caching' };

/**
 * Each scene has two halves, so nobody has to read and watch at the same time.
 * First its caption stands alone for this many seconds, then the picture plays.
 * People who asked for less motion see both together, standing still.
 */
export const readTime = (caption: string) => (still ? 0 : 1 + caption.replace(/<[^>]+>/g, '').split(/\s+/).length * 0.27);
