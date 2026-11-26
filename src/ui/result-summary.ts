import type { Race } from '../game/race';
import { LANE_LETTERS } from '../game/lane-colors';

export interface Mistake {
  question: string;
  chosen: string;
  correct: string;
}

export interface ResultSummary {
  won: boolean;
  score: number;
  seconds: number;
  total: number;
  answered: number;
  correct: number;
  wrong: number;
  lives: number;
  mistakes: Mistake[];
}

export function formatTime(seconds: number): string {
  const s = Math.floor(seconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

const label = (answers: string[], i: number) => `${LANE_LETTERS[i]}. ${answers[i]}`;

export function summarize(race: Race): ResultSummary {
  const correct = race.results.filter((r) => r.correct).length;
  return {
    won: race.phase === 'won',
    score: race.score,
    seconds: race.elapsed,
    total: race.questions.length,
    answered: race.results.length,
    correct,
    wrong: race.results.length - correct,
    lives: race.lives,
    mistakes: race.results
      .filter((r) => !r.correct)
      .map((r) => ({
        question: r.question.text,
        chosen: label(r.question.answers, r.chosen),
        correct: label(r.question.answers, r.question.correct),
      })),
  };
}
