import { describe, expect, it } from 'vitest';
import { prepareQuestions, seededRandom } from '../src/quiz/shuffle';
import type { Question } from '../src/quiz/types';

const qs: Question[] = [
  { text: 'a', answers: ['a1', 'a2', 'a3', 'a4'], correct: 2 },
  { text: 'b', answers: ['b1', 'b2'], correct: 0 },
  { text: 'c', answers: ['c1', 'c2', 'c3'], correct: 1 },
  { text: 'd', answers: ['d1', 'd2', 'd3', 'd4'], correct: 3 },
];
const right = (q: Question) => q.answers[q.correct];

describe('prepareQuestions', () => {
  it('returns copies unchanged when shuffle is off', () => {
    const out = prepareQuestions(qs, false);
    expect(out).toEqual(qs);
    out[0].answers[0] = 'changed';
    expect(qs[0].answers[0]).toBe('a1');
  });

  it('keeps every question and its correct answer when shuffled', () => {
    for (let seed = 1; seed < 40; seed++) {
      const out = prepareQuestions(qs, true, seededRandom(seed));
      expect(out.map((q) => q.text).sort()).toEqual(['a', 'b', 'c', 'd']);
      for (const q of out) {
        const original = qs.find((o) => o.text === q.text)!;
        expect(right(q)).toBe(right(original));
        expect([...q.answers].sort()).toEqual([...original.answers].sort());
      }
    }
  });

  it('actually changes the order for some seeds', () => {
    const orders = new Set<string>();
    for (let seed = 1; seed < 20; seed++) {
      const out = prepareQuestions(qs, true, seededRandom(seed));
      orders.add(out.map((q) => q.text + q.answers.join()).join('|'));
    }
    expect(orders.size).toBeGreaterThan(5);
  });
});
