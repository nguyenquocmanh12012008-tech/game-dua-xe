import { livesAfter, pointsFor } from '../quiz/scoring';
import type { Question, Settings } from '../quiz/types';

/** World units per second. */
export const SPEED_BASE = 18;
export const SPEED_BOOST = 28;
export const SPEED_SLOW = 8;
const BOOST_SECONDS = 1.2;
const SLOW_SECONDS = 1.6;
const REWARD_SECONDS = 0.8;
/** Seconds of open road before the first question. */
const LEAD_SECONDS = 2;
/** Seconds between passing a gate and the next question appearing. */
const GAP_SECONDS = 2.5;
/** Seconds of road after the last gate before the finish. */
const FINISH_SECONDS = 2.5;

export type Phase = 'ready' | 'driving' | 'question' | 'won' | 'lost';

export type RaceEvent =
  | { type: 'question'; index: number }
  | { type: 'answer'; index: number; chosen: number; correct: boolean; points: number; lives: number }
  | { type: 'won' }
  | { type: 'lost' };

export interface AnswerResult {
  question: Question;
  chosen: number;
  correct: boolean;
  points: number;
}

/**
 * The race as numbers: distance, gates, score and lives. No three.js here;
 * the 3D layer reads this state and reports which lane the car is in.
 */
export class Race {
  phase: Phase = 'ready';
  distance = 0;
  elapsed = 0;
  score = 0;
  lives: number;
  /** Index of the question currently shown or coming next. */
  questionIndex = 0;
  readonly results: AnswerResult[] = [];
  /** Distance of every gate from the start line. */
  readonly gates: number[];
  readonly finish: number;
  private readonly showAt: number[];
  private boostLeft = 0;
  private slowLeft = 0;
  private shownAtTime = 0;

  constructor(
    readonly questions: Question[],
    readonly settings: Settings,
  ) {
    this.lives = settings.lives;
    const q = settings.questionSeconds * SPEED_BASE;
    const gap = GAP_SECONDS * SPEED_BASE;
    this.gates = questions.map((_, i) => LEAD_SECONDS * SPEED_BASE + q + i * (q + gap));
    this.showAt = this.gates.map((g) => g - q);
    this.finish = (this.gates.at(-1) ?? 0) + FINISH_SECONDS * SPEED_BASE;
  }

  /** Lanes on the road right now: the answer count of the current or next question. */
  get lanes(): number {
    const q = this.questions[Math.min(this.questionIndex, this.questions.length - 1)];
    return q ? q.answers.length : 3;
  }

  get speed(): number {
    if (this.phase === 'won' || this.phase === 'lost' || this.phase === 'ready') return 0;
    if (this.slowLeft > 0) return SPEED_SLOW;
    if (this.boostLeft > 0) return SPEED_BOOST;
    return SPEED_BASE;
  }

  get boosting(): boolean {
    return this.boostLeft > 0 && this.slowLeft <= 0;
  }

  /** Distance from the car to the current gate (negative once passed). */
  get toGate(): number {
    const g = this.gates[this.questionIndex];
    return g === undefined ? Infinity : g - this.distance;
  }

  isOver(): boolean {
    return this.phase === 'won' || this.phase === 'lost';
  }

  start(): void {
    if (this.phase === 'ready') this.phase = 'driving';
  }

  boost(): void {
    if (!this.isOver()) this.boostLeft = BOOST_SECONDS;
  }

  /** Advance by `dt` seconds with the car in `lane`. Returns what happened this step. */
  update(dt: number, lane: number): RaceEvent[] {
    if (this.phase === 'ready' || this.isOver()) return [];
    const events: RaceEvent[] = [];
    this.distance += this.speed * dt;
    this.elapsed += dt;
    this.boostLeft = Math.max(0, this.boostLeft - dt);
    this.slowLeft = Math.max(0, this.slowLeft - dt);

    const i = this.questionIndex;
    if (this.phase === 'driving' && i < this.questions.length && this.distance >= this.showAt[i]) {
      this.phase = 'question';
      this.shownAtTime = this.elapsed;
      events.push({ type: 'question', index: i });
    }

    if (this.phase === 'question' && this.distance >= this.gates[i]) {
      const question = this.questions[i];
      const chosen = Math.min(question.answers.length - 1, Math.max(0, lane));
      const correct = chosen === question.correct;
      const used = (this.elapsed - this.shownAtTime) / this.settings.questionSeconds;
      const points = pointsFor(correct, 1 - used);
      this.score += points;
      this.lives = livesAfter(this.lives, correct);
      this.results.push({ question, chosen, correct, points });
      events.push({ type: 'answer', index: i, chosen, correct, points, lives: this.lives });
      if (correct) this.boostLeft = Math.max(this.boostLeft, REWARD_SECONDS);
      else this.slowLeft = SLOW_SECONDS;
      this.questionIndex++;
      this.phase = 'driving';
      if (this.lives === 0) {
        this.phase = 'lost';
        events.push({ type: 'lost' });
        return events;
      }
    }

    if (this.questionIndex >= this.questions.length && this.distance >= this.finish) {
      this.phase = 'won';
      events.push({ type: 'won' });
    }
    return events;
  }
}
