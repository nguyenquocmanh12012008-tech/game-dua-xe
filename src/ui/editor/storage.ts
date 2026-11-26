import { coerceQuiz } from '../../quiz/coerce';
import type { Quiz } from '../../quiz/types';

const KEY = 'duaxe.editor.v1';

/** The teacher's unsaved work, kept in this browser only. Never throws. */
export function loadDraft(): Quiz | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? coerceQuiz(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function saveDraft(quiz: Quiz): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(quiz));
    return true;
  } catch {
    return false;
  }
}
