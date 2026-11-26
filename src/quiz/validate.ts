import {
  MAX_ANSWERS,
  MAX_ANSWER_LENGTH,
  MAX_LIVES,
  MAX_QUESTION_LENGTH,
  MAX_QUESTION_SECONDS,
  MIN_ANSWERS,
  MIN_LIVES,
  MIN_QUESTION_SECONDS,
  type Question,
  type Quiz,
} from './types';

export interface ValidationError {
  /** Index of the question, or undefined for quiz-level errors. */
  question?: number;
  field: 'questions' | 'text' | 'answers' | 'correct' | 'lives' | 'questionSeconds';
  message: string;
}

export function validateQuestion(q: Question, index?: number): ValidationError[] {
  const errors: ValidationError[] = [];
  const at = { question: index };
  if (!q.text.trim()) errors.push({ ...at, field: 'text', message: 'Chưa nhập nội dung câu hỏi' });
  else if (q.text.length > MAX_QUESTION_LENGTH)
    errors.push({ ...at, field: 'text', message: `Câu hỏi dài quá ${MAX_QUESTION_LENGTH} ký tự` });

  if (q.answers.length < MIN_ANSWERS || q.answers.length > MAX_ANSWERS) {
    errors.push({ ...at, field: 'answers', message: `Cần từ ${MIN_ANSWERS} đến ${MAX_ANSWERS} đáp án` });
  } else if (q.answers.some((a) => !a.trim())) {
    errors.push({ ...at, field: 'answers', message: 'Có đáp án đang để trống' });
  } else if (q.answers.some((a) => a.length > MAX_ANSWER_LENGTH)) {
    errors.push({ ...at, field: 'answers', message: `Mỗi đáp án tối đa ${MAX_ANSWER_LENGTH} ký tự` });
  }

  if (!Number.isInteger(q.correct) || q.correct < 0 || q.correct >= q.answers.length) {
    errors.push({ ...at, field: 'correct', message: 'Chưa chọn đáp án đúng' });
  }
  return errors;
}

export function validateQuiz(quiz: Quiz): ValidationError[] {
  const errors: ValidationError[] = [];
  if (quiz.questions.length === 0) {
    errors.push({ field: 'questions', message: 'Cần ít nhất 1 câu hỏi' });
  }
  quiz.questions.forEach((q, i) => errors.push(...validateQuestion(q, i)));

  const { lives, questionSeconds } = quiz.settings;
  if (!Number.isInteger(lives) || lives < MIN_LIVES || lives > MAX_LIVES) {
    errors.push({ field: 'lives', message: `Số mạng từ ${MIN_LIVES} đến ${MAX_LIVES}` });
  }
  if (!(questionSeconds >= MIN_QUESTION_SECONDS && questionSeconds <= MAX_QUESTION_SECONDS)) {
    errors.push({
      field: 'questionSeconds',
      message: `Thời gian xem câu hỏi từ ${MIN_QUESTION_SECONDS} đến ${MAX_QUESTION_SECONDS} giây`,
    });
  }
  return errors;
}
