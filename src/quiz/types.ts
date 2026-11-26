export interface Question {
  text: string;
  /** 2 to 4 answers; the order the teacher typed them. */
  answers: string[];
  /** Index into `answers`. */
  correct: number;
}

export interface Settings {
  /** Class or centre name shown on the start and result screens. */
  title: string;
  /** Image URL or small data: URL; empty for none. */
  logo: string;
  /** Main colour for buttons and the HUD, as #rrggbb. */
  accent: string;
  carColor: string;
  lives: number;
  /** Seconds the question is shown before the car reaches the gate. */
  questionSeconds: number;
  shuffle: boolean;
}

export interface Quiz {
  v: 1;
  settings: Settings;
  questions: Question[];
}

export const MIN_ANSWERS = 2;
export const MAX_ANSWERS = 4;
export const MAX_ANSWER_LENGTH = 40;
export const MAX_QUESTION_LENGTH = 160;
export const MIN_LIVES = 1;
export const MAX_LIVES = 5;
export const MIN_QUESTION_SECONDS = 4;
export const MAX_QUESTION_SECONDS = 20;

export const DEFAULT_SETTINGS: Settings = {
  title: 'Lớp học vui',
  logo: '',
  accent: '#1b6c80',
  carColor: '#d8452f',
  lives: 3,
  questionSeconds: 7,
  shuffle: false,
};
