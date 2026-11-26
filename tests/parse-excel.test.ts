import { describe, expect, it } from 'vitest';
import { parseExcelPaste } from '../src/quiz/parse-excel';

const row = (...cells: string[]) => cells.join('\t');

describe('parseExcelPaste', () => {
  it('reads rows with 2, 3 and 4 answers', () => {
    const text = [
      row('2 + 2 = ?', '3', '4', '', '', 'B'),
      row('Thủ đô Việt Nam?', 'Hà Nội', 'Huế', 'Đà Nẵng', '', 'a'),
      row('Màu của lá cây?', 'Đỏ', 'Xanh', 'Vàng', 'Tím', 'b'),
    ].join('\n');
    const { questions, errors } = parseExcelPaste(text);
    expect(errors).toEqual([]);
    expect(questions).toEqual([
      { text: '2 + 2 = ?', answers: ['3', '4'], correct: 1 },
      { text: 'Thủ đô Việt Nam?', answers: ['Hà Nội', 'Huế', 'Đà Nẵng'], correct: 0 },
      { text: 'Màu của lá cây?', answers: ['Đỏ', 'Xanh', 'Vàng', 'Tím'], correct: 1 },
    ]);
  });

  it('accepts rows without blank padding cells', () => {
    const { questions } = parseExcelPaste(row('1 + 1', '2', '3', 'A'));
    expect(questions).toEqual([{ text: '1 + 1', answers: ['2', '3'], correct: 0 }]);
  });

  it('accepts 1-4 as the correct answer', () => {
    const { questions } = parseExcelPaste(row('1 + 2', '2', '3', '4', '2'));
    expect(questions[0].correct).toBe(1);
  });

  it('skips blank lines and a header row, handles Windows line endings', () => {
    const text = [row('Câu hỏi', 'Đáp án A', 'Đáp án B', 'Đáp án C', 'Đáp án D', 'Đáp án đúng'), '', row('a', 'x', 'y', 'B'), '   '].join('\r\n');
    const { questions, errors } = parseExcelPaste(text);
    expect(errors).toEqual([]);
    expect(questions).toHaveLength(1);
  });

  it('strips quotes Excel adds around cells', () => {
    const { questions } = parseExcelPaste(row('"Nói ""xin chào"""', 'a', 'b', 'A'));
    expect(questions[0].text).toBe('Nói "xin chào"');
  });

  it('reports errors per line and keeps the good rows', () => {
    const text = [
      row('Tốt', 'x', 'y', 'A'),
      row('Thiếu cột', 'x'),
      row('Đáp án đúng sai', 'x', 'y', '', '', 'D'),
      row('Không có chữ cái', 'x', 'y', 'Q'),
      row('Ô giữa trống', 'x', '', 'z', 'A'),
      row('Năm đáp án', '1', '2', '3', '4', '5', 'A'),
    ].join('\n');
    const { questions, errors } = parseExcelPaste(text);
    expect(questions).toHaveLength(1);
    expect(errors.map((e) => e.line)).toEqual([2, 3, 4, 5, 6]);
    expect(errors[0].message).toMatch(/Dòng 2/);
  });

  it('returns nothing for empty input', () => {
    expect(parseExcelPaste('')).toEqual({ questions: [], errors: [] });
  });
});
