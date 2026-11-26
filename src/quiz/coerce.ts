import { DEFAULT_SETTINGS, type Question, type Quiz, type Settings } from './types';

const str = (v: unknown, fallback: string) => (typeof v === 'string' ? v : fallback);
const num = (v: unknown, fallback: number) => (typeof v === 'number' && Number.isFinite(v) ? v : fallback);
const color = (v: unknown, fallback: string) => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : fallback);

/** Settings from untrusted data, with defaults for anything missing or the wrong type. */
export function coerceSettings(raw: unknown): Settings {
  const s = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const d = DEFAULT_SETTINGS;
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

/** A question from untrusted data; null when its shape is wrong. Content is not validated. */
export function coerceQuestion(raw: unknown): Question | null {
  if (!raw || typeof raw !== 'object') return null;
  const q = raw as Record<string, unknown>;
  if (typeof q.text !== 'string' || !Array.isArray(q.answers) || !q.answers.every((a) => typeof a === 'string')) {
    return null;
  }
  return { text: q.text, answers: [...(q.answers as string[])], correct: num(q.correct, -1) };
}

/** A quiz object (as saved in a draft or a .json file); null when it is not one. */
export function coerceQuiz(raw: unknown): Quiz | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  if (!Array.isArray(o.questions)) return null;
  const questions = o.questions.map(coerceQuestion);
  if (questions.some((q) => q === null)) return null;
  return { v: 1, settings: coerceSettings(o.settings), questions: questions as Question[] };
}
