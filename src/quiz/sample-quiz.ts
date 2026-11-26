import { DEFAULT_SETTINGS, type Quiz } from './types';

/** Played when the link carries no quiz, and used as the editor's starting point. */
export const SAMPLE_QUIZ: Quiz = {
  v: 1,
  settings: { ...DEFAULT_SETTINGS },
  questions: [
    { text: '7 × 8 bằng bao nhiêu?', answers: ['54', '56', '64'], correct: 1 },
    { text: 'Thủ đô của Việt Nam là thành phố nào?', answers: ['Hà Nội', 'Huế', 'Đà Nẵng', 'Cần Thơ'], correct: 0 },
    { text: 'Từ nào viết đúng chính tả?', answers: ['xạch sẽ', 'sạch sẽ'], correct: 1 },
    { text: 'Nước sôi ở bao nhiêu độ C?', answers: ['90 °C', '100 °C', '120 °C'], correct: 1 },
    { text: '"Apple" nghĩa là gì?', answers: ['Quả cam', 'Quả chuối', 'Quả táo', 'Quả nho'], correct: 2 },
  ],
};
