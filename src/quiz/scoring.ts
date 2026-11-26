export const POINTS_CORRECT = 100;
export const POINTS_TIME_BONUS = 50;

/**
 * Points for one gate. `timeLeftFraction` is how much of the question time was
 * still left when the car crossed the gate (boosting gets there sooner).
 */
export function pointsFor(correct: boolean, timeLeftFraction: number): number {
  if (!correct) return 0;
  const f = Math.min(1, Math.max(0, timeLeftFraction));
  return POINTS_CORRECT + Math.round(POINTS_TIME_BONUS * f);
}

export function livesAfter(lives: number, correct: boolean): number {
  return correct ? lives : Math.max(0, lives - 1);
}
