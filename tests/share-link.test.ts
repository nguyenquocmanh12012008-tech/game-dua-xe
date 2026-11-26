import { describe, expect, it } from 'vitest';
import { buildShareUrl, decodeQuiz, encodeQuiz, readRoute } from '../src/quiz/share-link';
import { SAMPLE_QUIZ } from '../src/quiz/sample-quiz';
import { DEFAULT_SETTINGS, type Quiz } from '../src/quiz/types';

const viet: Quiz = {
  v: 1,
  settings: { ...DEFAULT_SETTINGS, title: 'Trung tâm Ánh Dương 🌞', lives: 2, accent: '#aa3300', shuffle: true },
  questions: [
    { text: 'Con gì kêu "ò ó o"? 🐓', answers: ['Con gà trống', 'Con vịt', 'Con mèo'], correct: 0 },
    { text: 'Tiếng Việt có bao nhiêu dấu thanh?', answers: ['5', '6'], correct: 0 },
  ],
};

function bigQuiz(n: number): Quiz {
  const questions = Array.from({ length: n }, (_, i) => ({
    text: `Câu số ${i + 1}: Trong các phép tính dưới đây, phép tính nào cho kết quả bằng ${i * 7 + 13}?`.slice(0, 100),
    answers: [`${i} + ${i * 6 + 13}`, `${i * 2} × 3 + 1`, `${i * 9} − ${i + 2}`, `Không có đáp án`],
    correct: i % 4,
  }));
  return { v: 1, settings: { ...DEFAULT_SETTINGS }, questions };
}

describe('share link', () => {
  it('round-trips a quiz with Vietnamese text and emoji', () => {
    expect(decodeQuiz(encodeQuiz(viet))).toEqual(viet);
  });

  it('round-trips the sample quiz', () => {
    expect(decodeQuiz(encodeQuiz(SAMPLE_QUIZ))).toEqual(SAMPLE_QUIZ);
  });

  it('keeps a 30-question link under 8000 characters', () => {
    const url = buildShareUrl('https://nguyenquocmanh12012008-tech.github.io/game-dua-xe/', bigQuiz(30));
    expect(url.length).toBeLessThan(8000);
  });

  it('returns null for garbage, truncated or invalid data', () => {
    expect(decodeQuiz('')).toBeNull();
    expect(decodeQuiz('not-a-quiz')).toBeNull();
    const code = encodeQuiz(viet);
    expect(decodeQuiz(code.slice(0, code.length / 2))).toBeNull();
    const broken = encodeQuiz({ ...viet, questions: [{ text: 'x', answers: ['a'], correct: 0 }] });
    expect(decodeQuiz(broken)).toBeNull();
  });

  it('fills missing settings with defaults', () => {
    const partial = { ...viet, settings: { title: 'Lớp 3A' } } as unknown as Quiz;
    const decoded = decodeQuiz(encodeQuiz(partial));
    expect(decoded?.settings).toEqual({ ...DEFAULT_SETTINGS, title: 'Lớp 3A' });
  });

  it('builds a URL with the quiz in the hash', () => {
    const url = buildShareUrl('https://example.com/game/#editor', viet);
    expect(url.startsWith('https://example.com/game/#q=')).toBe(true);
  });
});

describe('readRoute', () => {
  it('opens the editor', () => {
    expect(readRoute('#editor')).toEqual({ view: 'editor' });
  });
  it('plays a quiz from the hash', () => {
    expect(readRoute(`#q=${encodeQuiz(viet)}`)).toEqual({ view: 'play', quiz: viet, source: 'link' });
  });
  it('plays the sample when there is no hash', () => {
    expect(readRoute('')).toEqual({ view: 'play', quiz: SAMPLE_QUIZ, source: 'sample' });
  });
  it('falls back to the sample and flags a broken link', () => {
    expect(readRoute('#q=broken')).toEqual({ view: 'play', quiz: SAMPLE_QUIZ, source: 'broken' });
  });
});
