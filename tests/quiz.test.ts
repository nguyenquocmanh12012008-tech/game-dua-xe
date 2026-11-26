import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, MAX_ANSWER_LENGTH, type Quiz } from '../src/quiz/types';
import { validateQuiz } from '../src/quiz/validate';
import { livesAfter, pointsFor } from '../src/quiz/scoring';
import { SAMPLE_QUIZ } from '../src/quiz/sample-quiz';

const quiz = (overrides: Partial<Quiz> = {}): Quiz => ({
  v: 1,
  settings: { ...DEFAULT_SETTINGS },
  questions: [{ text: '2 + 2 = ?', answers: ['3', '4'], correct: 1 }],
  ...overrides,
});

describe('validateQuiz', () => {
  it('accepts a valid quiz', () => {
    expect(validateQuiz(quiz())).toEqual([]);
  });

  it('accepts the sample quiz', () => {
    expect(validateQuiz(SAMPLE_QUIZ)).toEqual([]);
  });

  it('rejects an empty question list', () => {
    expect(validateQuiz(quiz({ questions: [] }))[0].message).toMatch(/ít nhất 1 câu/);
  });

  it('rejects fewer than 2 or more than 4 answers', () => {
    const one = validateQuiz(quiz({ questions: [{ text: 'a', answers: ['x'], correct: 0 }] }));
    const five = validateQuiz(quiz({ questions: [{ text: 'a', answers: ['1', '2', '3', '4', '5'], correct: 0 }] }));
    expect(one).toHaveLength(1);
    expect(one[0]).toMatchObject({ question: 0, field: 'answers' });
    expect(five[0]).toMatchObject({ question: 0, field: 'answers' });
  });

  it('rejects empty question text and empty answers', () => {
    const errors = validateQuiz(quiz({ questions: [{ text: '  ', answers: ['a', ' '], correct: 0 }] }));
    expect(errors.map((e) => e.field).sort()).toEqual(['answers', 'text']);
  });

  it('rejects a correct index out of range', () => {
    const errors = validateQuiz(quiz({ questions: [{ text: 'a', answers: ['x', 'y'], correct: 2 }] }));
    expect(errors[0]).toMatchObject({ field: 'correct' });
  });

  it('rejects answers longer than the limit', () => {
    const long = 'x'.repeat(MAX_ANSWER_LENGTH + 1);
    const errors = validateQuiz(quiz({ questions: [{ text: 'a', answers: [long, 'y'], correct: 0 }] }));
    expect(errors[0]).toMatchObject({ field: 'answers' });
  });

  it('rejects lives outside 1-5 and bad question time', () => {
    const errors = validateQuiz(quiz({ settings: { ...DEFAULT_SETTINGS, lives: 0, questionSeconds: 1 } }));
    expect(errors.map((e) => e.field).sort()).toEqual(['lives', 'questionSeconds']);
    expect(validateQuiz(quiz({ settings: { ...DEFAULT_SETTINGS, lives: 6 } }))).toHaveLength(1);
  });
});

describe('pointsFor', () => {
  it('gives 0 for a wrong answer', () => {
    expect(pointsFor(false, 1)).toBe(0);
  });
  it('gives 100 plus up to 50 bonus for time left', () => {
    expect(pointsFor(true, 0)).toBe(100);
    expect(pointsFor(true, 1)).toBe(150);
    expect(pointsFor(true, 0.5)).toBe(125);
  });
  it('clamps the time fraction', () => {
    expect(pointsFor(true, 2)).toBe(150);
    expect(pointsFor(true, -1)).toBe(100);
  });
});

describe('livesAfter', () => {
  it('keeps lives on a correct answer', () => {
    expect(livesAfter(3, true)).toBe(3);
  });
  it('removes exactly one life on a wrong answer', () => {
    expect(livesAfter(3, false)).toBe(2);
  });
  it('never goes below zero', () => {
    expect(livesAfter(0, false)).toBe(0);
  });
});
