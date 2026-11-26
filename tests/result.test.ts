import { describe, expect, it } from 'vitest';
import { formatTime, summarize } from '../src/ui/result-summary';
import { Race } from '../src/game/race';
import { DEFAULT_SETTINGS, type Question } from '../src/quiz/types';

const qs: Question[] = [
  { text: '1+1', answers: ['1', '2'], correct: 1 },
  { text: '2+2', answers: ['4', '5', '6'], correct: 0 },
  { text: '3+3', answers: ['6', '7'], correct: 0 },
];

function play(race: Race, lanes: number[]) {
  race.start();
  while (!race.isOver()) race.update(1 / 30, lanes[race.questionIndex] ?? 0);
}

describe('formatTime', () => {
  it('formats seconds as m:ss', () => {
    expect(formatTime(0)).toBe('0:00');
    expect(formatTime(65.4)).toBe('1:05');
    expect(formatTime(600)).toBe('10:00');
  });
});

describe('summarize', () => {
  it('summarises a won race with one mistake', () => {
    const race = new Race(qs, { ...DEFAULT_SETTINGS, lives: 3 });
    play(race, [1, 2, 0]);
    const s = summarize(race);
    expect(s).toMatchObject({ won: true, total: 3, answered: 3, correct: 2, wrong: 1, lives: 2, score: race.score });
    expect(s.mistakes).toEqual([{ question: '2+2', chosen: 'C. 6', correct: 'A. 4' }]);
  });

  it('summarises a lost race', () => {
    const race = new Race(qs, { ...DEFAULT_SETTINGS, lives: 1 });
    play(race, [0]);
    const s = summarize(race);
    expect(s).toMatchObject({ won: false, answered: 1, correct: 0, wrong: 1, lives: 0, score: 0 });
    expect(s.mistakes[0]).toEqual({ question: '1+1', chosen: 'A. 1', correct: 'B. 2' });
  });
});
