import LZString from 'lz-string';
import { SAMPLE_QUIZ } from './sample-quiz';
import { DEFAULT_SETTINGS, type Question, type Quiz, type Settings } from './types';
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

const str = (v: unknown, fallback: string) => (typeof v === 'string' ? v : fallback);
const num = (v: unknown, fallback: number) => (typeof v === 'number' && Number.isFinite(v) ? v : fallback);

function readSettings(raw: unknown): Settings {
  const s = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const d = DEFAULT_SETTINGS;
  const color = (v: unknown, f: string) => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : f);
  return {
    title: str(s.title, d.title),
    logo: str(s.logo, d.logo),
    accent: color(s.accent, d.accent),
    carColor: color(s.carColor, d.carColor),
    lives: num(s.lives, d.lives),
    questionSeconds: num(s.questionSeconds, d.questionSeconds),
    shuffle: typeof s.shuffle === 'boolean' ? s.shuffle : d.shuffle,
  };
}

function readQuestion(raw: unknown): Question | null {
  if (!Array.isArray(raw)) return null;
  const [text, answers, correct] = raw;
  if (typeof text !== 'string' || !Array.isArray(answers) || !answers.every((a) => typeof a === 'string')) return null;
  return { text, answers, correct: num(correct, -1) };
}

/** Decode a link payload; null when it is damaged or fails validation. */
export function decodeQuiz(code: string): Quiz | null {
  if (!code) return null;
  try {
    const json = LZString.decompressFromEncodedURIComponent(code);
    if (!json) return null;
    const data = JSON.parse(json) as unknown;
    if (!Array.isArray(data) || data[0] !== 1 || !Array.isArray(data[2])) return null;
    const questions = data[2].map(readQuestion);
    if (questions.some((q) => q === null)) return null;
    const quiz: Quiz = { v: 1, settings: readSettings(data[1]), questions: questions as Question[] };
    return validateQuiz(quiz).length ? null : quiz;
  } catch {
    return null;
  }
}

export function buildShareUrl(base: string, quiz: Quiz): string {
  return `${base.split('#')[0]}#q=${encodeQuiz(quiz)}`;
}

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
