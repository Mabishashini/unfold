import { TERMS } from '../content/terms';

/** One quiz question: the question, the right answer first and then the wrong ones, why it is right, and the number of the scene that shows it (1 is the first). */
export type Check = [question: string, answers: string[], why: string, scene: number];

/** The quiz at the end of each story. Each file here holds the quizzes of a few stories. */
export const CHECKS: Record<string, Check[]> = {};
type File = { quiz: Record<string, Check[]>; /** Words to tap that the stories of this file use. */ words?: typeof TERMS };
for (const { quiz, words } of Object.values(import.meta.glob<File>(['./*.ts', '!./index.ts'], { eager: true }))) {
  Object.assign(CHECKS, quiz);
  Object.assign(TERMS, words);
}
