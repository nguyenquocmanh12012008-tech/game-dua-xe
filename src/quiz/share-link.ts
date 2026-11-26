import LZString from 'lz-string';
import { coerceQuiz } from './coerce';
import { SAMPLE_QUIZ } from './sample-quiz';
import type { Quiz, Settings } from './types';
import { validateQuiz } from './validate';

/**
 * Link format, version 1: `#q=` + lz-string(JSON of [v, settings, questions]),
 * questions as [text, answers, correct] to keep links short.
 */
type Packed = [1, Partial<Settings>, [string, string[], number][]];

export function encodeQuiz(quiz: Quiz): string {
  const packed: Packed = [1, quiz.settings, quiz.questions.map((q) => [q.text, q.answers, q.correct])];
  return LZString.compressToEncodedURIComponent(JSON.stringify(packed));
}

/** Decode a link payload; null when it is damaged or fails validation. */
export function decodeQuiz(code: string): Quiz | null {
  if (!code) return null;
  try {
    const json = LZString.decompressFromEncodedURIComponent(code);
    if (!json) return null;
    const data = JSON.parse(json) as unknown;
    if (!Array.isArray(data) || data[0] !== 1 || !Array.isArray(data[2])) return null;
    const questions = data[2].map((q: unknown) =>
      Array.isArray(q) ? { text: q[0], answers: q[1], correct: q[2] } : null,
    );
    const quiz = coerceQuiz({ settings: data[1], questions });
    return quiz && validateQuiz(quiz).length === 0 ? quiz : null;
  } catch {
    return null;
  }
}

export function buildShareUrl(base: string, quiz: Quiz): string {
  return `${base.split('#')[0]}#q=${encodeQuiz(quiz)}`;
}

/** Links longer than this may be cut off by chat apps. */
export const SAFE_LINK_LENGTH = 8000;

export type Route =
  | { view: 'editor' }
  | { view: 'play'; quiz: Quiz; source: 'link' | 'sample' | 'broken' };

export function readRoute(hash: string): Route {
  const h = hash.replace(/^#/, '');
  if (h === 'editor') return { view: 'editor' };
  if (h.startsWith('q=')) {
    const quiz = decodeQuiz(h.slice(2));
    return quiz ? { view: 'play', quiz, source: 'link' } : { view: 'play', quiz: SAMPLE_QUIZ, source: 'broken' };
  }
  return { view: 'play', quiz: SAMPLE_QUIZ, source: 'sample' };
}
