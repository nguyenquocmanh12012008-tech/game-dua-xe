import { describe, expect, it } from 'vitest';
import { Race, type RaceEvent } from '../src/game/race';
import { DEFAULT_SETTINGS, type Question } from '../src/quiz/types';

const q = (n: number, correct: number): Question => ({
  text: `Q${n}`,
  answers: Array.from({ length: n }, (_, i) => `A${i}`),
  correct,
});

/** Drive the race at 60 fps, always sitting in `laneFor(questionIndex)`. */
function run(race: Race, laneFor: (i: number) => number, maxSeconds = 300): RaceEvent[] {
  const events: RaceEvent[] = [];
  race.start();
  for (let t = 0; t < maxSeconds && !race.isOver(); t += 1 / 60) {
    events.push(...race.update(1 / 60, laneFor(race.questionIndex)));
  }
  return events;
}

describe('Race', () => {
  it('chooses the answer of the lane the car is in, for 2, 3 and 4 lanes', () => {
    for (const n of [2, 3, 4]) {
      for (let lane = 0; lane < n; lane++) {
        const race = new Race([q(n, 0)], { ...DEFAULT_SETTINGS, lives: 3 });
        const answer = run(race, () => lane).find((e) => e.type === 'answer');
        expect(answer).toMatchObject({ type: 'answer', chosen: lane, correct: lane === 0 });
      }
    }
  });

  it('shows each question before its gate, in order', () => {
    const race = new Race([q(2, 0), q(3, 1)], DEFAULT_SETTINGS);
    const types = run(race, (i) => [0, 1][i] ?? 0).map((e) => e.type);
    expect(types).toEqual(['question', 'answer', 'question', 'answer', 'won']);
  });

  it('wins with all lives when every answer is right', () => {
    const race = new Race([q(2, 1), q(4, 3)], DEFAULT_SETTINGS);
    run(race, (i) => [1, 3][i] ?? 0);
    expect(race.phase).toBe('won');
    expect(race.lives).toBe(DEFAULT_SETTINGS.lives);
    expect(race.score).toBeGreaterThanOrEqual(200);
    expect(race.results.every((r) => r.correct)).toBe(true);
  });

  it('loses one life per wrong answer and ends as soon as lives reach 0', () => {
    const race = new Race([q(2, 0), q(2, 0), q(2, 0), q(2, 0)], { ...DEFAULT_SETTINGS, lives: 2 });
    const events = run(race, () => 1);
    expect(race.phase).toBe('lost');
    expect(race.lives).toBe(0);
    expect(race.results).toHaveLength(2);
    expect(events.at(-1)).toEqual({ type: 'lost' });
    expect(events.filter((e) => e.type === 'question')).toHaveLength(2);
  });

  it('still wins with lives left after some wrong answers', () => {
    const race = new Race([q(2, 0), q(2, 0), q(2, 0)], { ...DEFAULT_SETTINGS, lives: 3 });
    run(race, (i) => (i === 1 ? 1 : 0));
    expect(race.phase).toBe('won');
    expect(race.lives).toBe(2);
    expect(race.results.map((r) => r.correct)).toEqual([true, false, true]);
  });

  it('does nothing before start and after the end', () => {
    const race = new Race([q(2, 0)], DEFAULT_SETTINGS);
    expect(race.update(1, 0)).toEqual([]);
    expect(race.distance).toBe(0);
    run(race, () => 0);
    const d = race.distance;
    expect(race.update(1, 0)).toEqual([]);
    expect(race.distance).toBe(d);
  });

  it('boosting reaches the gate sooner and earns a time bonus', () => {
    const plain = new Race([q(2, 0)], DEFAULT_SETTINGS);
    run(plain, () => 0);
    const boosted = new Race([q(2, 0)], DEFAULT_SETTINGS);
    boosted.start();
    while (!boosted.isOver()) {
      boosted.boost();
      boosted.update(1 / 60, 0);
    }
    expect(boosted.score).toBeGreaterThan(plain.score);
    expect(boosted.elapsed).toBeLessThan(plain.elapsed);
  });

  it('reports the lane count of the upcoming question', () => {
    const race = new Race([q(4, 0), q(2, 0)], DEFAULT_SETTINGS);
    expect(race.lanes).toBe(4);
  });
});
