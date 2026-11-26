import type { Question } from './types';

export type Rand = () => number;

/** Small deterministic generator for tests. */
export function seededRandom(seed: number): Rand {
  let s = seed % 2147483647 || 1;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function shuffleInPlace<T>(arr: T[], rand: Rand): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Copies the questions for one race. With `shuffle`, question order and the
 * answers inside each question are mixed, and `correct` follows its answer.
 */
export function prepareQuestions(questions: Question[], shuffle: boolean, rand: Rand = Math.random): Question[] {
  const copies = questions.map((q) => ({ ...q, answers: [...q.answers] }));
  if (!shuffle) return copies;
  return shuffleInPlace(copies, rand).map((q) => {
    const order = shuffleInPlace(
      q.answers.map((_, i) => i),
      rand,
    );
    return { text: q.text, answers: order.map((i) => q.answers[i]), correct: order.indexOf(q.correct) };
  });
}
