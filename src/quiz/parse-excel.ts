import { MAX_ANSWERS, MIN_ANSWERS, type Question } from './types';
import { validateQuestion } from './validate';

export interface ParseError {
  line: number;
  message: string;
}

export interface ParseResult {
  questions: Question[];
  errors: ParseError[];
}

const LETTERS = ['A', 'B', 'C', 'D'];

function unquote(cell: string): string {
  const c = cell.trim();
  return c.length >= 2 && c.startsWith('"') && c.endsWith('"') ? c.slice(1, -1).replace(/""/g, '"').trim() : c;
}

function correctIndex(cell: string): number {
  const c = cell.trim().toUpperCase();
  const letter = LETTERS.indexOf(c);
  if (letter >= 0) return letter;
  const n = Number(c);
  return Number.isInteger(n) && n >= 1 && n <= MAX_ANSWERS ? n - 1 : -1;
}

const looksLikeHeader = (cells: string[]) => /câu hỏi|đáp án|question|answer/i.test(cells.join(' '));

/**
 * Rows copied from Excel or Google Sheets: question, 2-4 answers, then the
 * correct answer as A-D (or 1-4). Blank padding cells between the answers and
 * the last column are ignored.
 */
export function parseExcelPaste(text: string): ParseResult {
  const questions: Question[] = [];
  const errors: ParseError[] = [];
  const lines = text.split(/\r?\n/);
  let firstContent = true;

  lines.forEach((raw, i) => {
    const line = i + 1;
    if (!raw.trim()) return;
    const cells = raw.split('\t').map(unquote);
    while (cells.length && !cells[cells.length - 1]) cells.pop();
    const isFirst = firstContent;
    firstContent = false;

    const fail = (message: string) => {
      if (isFirst && looksLikeHeader(cells)) return;
      errors.push({ line, message: `Dòng ${line}: ${message}` });
    };

    if (cells.length < 1 + MIN_ANSWERS + 1) return fail('cần câu hỏi, ít nhất 2 đáp án và đáp án đúng');
    const correct = correctIndex(cells[cells.length - 1]);
    if (correct < 0) return fail('cột cuối phải là đáp án đúng (A, B, C hoặc D)');

    const answers = cells.slice(1, -1);
    while (answers.length && !answers[answers.length - 1]) answers.pop();
    if (answers.length > MAX_ANSWERS) return fail(`tối đa ${MAX_ANSWERS} đáp án`);
    const blank = answers.findIndex((a) => !a);
    if (blank >= 0) return fail(`đáp án ${LETTERS[blank]} đang trống`);
    if (correct >= answers.length) return fail(`đáp án đúng là ${LETTERS[correct]} nhưng chỉ có ${answers.length} đáp án`);

    const q: Question = { text: cells[0], answers, correct };
    const problems = validateQuestion(q);
    if (problems.length) return fail(problems[0].message.toLowerCase());
    questions.push(q);
  });
  return { questions, errors };
}
