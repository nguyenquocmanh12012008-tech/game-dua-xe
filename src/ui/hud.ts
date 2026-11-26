import { SPEED_BASE, type Race, type RaceEvent } from '../game/race';
import { LANE_COLORS, LANE_LETTERS } from '../game/lane-colors';
import { isTouchDevice } from '../game/scene';
import type { Sound } from '../audio/sound';
import { h, heart } from './dom';
import { icon } from './icons';
import { T } from './strings';

const FEEDBACK_MS = 1600;

/** Everything drawn over the road while racing. */
export class Hud {
  readonly el: HTMLElement;
  private readonly hearts = h('div', { class: 'hud-hearts', role: 'img' });
  private readonly progress = h('span', { class: 'hud-progress' });
  private readonly score = h('span', { class: 'hud-score' });
  private readonly card = h('section', { class: 'qcard', 'aria-live': 'polite' });
  private readonly qtext = h('p', { class: 'qcard-text' });
  private readonly answers = h('ol', { class: 'qcard-answers' });
  private readonly timebar = h('div', { class: 'qcard-time' }, h('div', { class: 'qcard-time-fill' }));
  private readonly feedback = h('div', { class: 'feedback', role: 'status' });
  private feedbackTimer = 0;
  private shownScore = -1;
  private shownLives = -1;

  constructor(onBoost: () => void, sound: Sound) {
    this.card.append(this.qtext, this.answers, this.timebar);
    this.card.hidden = true;
    const status = h(
      'div',
      { class: 'hud-status' },
      this.hearts,
      this.progress,
      h(
        'span',
        { class: 'hud-right' },
        h('span', { class: 'hud-score-wrap' }, this.score, h('span', { class: 'hud-score-label' }, T.points)),
        this.muteButton(sound),
      ),
    );
    const boost = isTouchDevice()
      ? h(
          'button',
          {
            class: 'boost',
            type: 'button',
            onpointerdown: ((e: Event) => {
              e.stopPropagation();
              onBoost();
            }) as EventListener,
          },
          T.boost,
        )
      : null;
    this.el = h('div', { class: 'hud' }, h('div', { class: 'hud-top' }, status, this.card), this.feedback, boost);
    this.el.hidden = true;
  }

  private muteButton(sound: Sound): HTMLButtonElement {
    const btn = h('button', { class: 'icon-btn hud-mute', type: 'button' });
    const paint = () => {
      btn.replaceChildren(icon(sound.muted ? 'soundOff' : 'soundOn', 20));
      btn.setAttribute('aria-label', sound.muted ? T.unmute : T.mute);
      btn.setAttribute('aria-pressed', String(sound.muted));
      btn.title = sound.muted ? T.unmute : T.mute;
    };
    btn.addEventListener('pointerdown', (e) => e.stopPropagation());
    btn.addEventListener('click', () => {
      sound.setMuted(!sound.muted);
      paint();
    });
    paint();
    return btn;
  }

  show(race: Race): void {
    this.el.hidden = false;
    this.card.hidden = true;
    this.feedback.className = 'feedback';
    this.shownScore = this.shownLives = -1;
    this.update(race);
  }

  hide(): void {
    this.el.hidden = true;
  }

  onEvent(e: RaceEvent, race: Race): void {
    if (e.type === 'question') this.showQuestion(race, e.index);
    if (e.type === 'answer') {
      const q = race.questions[e.index];
      this.markAnswer(e.chosen, q.correct);
      if (e.correct) this.flash('good', T.correct(e.points));
      else this.flash('bad', T.wrong, `${T.rightAnswer(`${LANE_LETTERS[q.correct]}. ${q.answers[q.correct]}`)} · ${T.livesLeft(e.lives)}`);
      window.setTimeout(() => {
        if (race.phase !== 'question') this.card.hidden = true;
      }, FEEDBACK_MS);
    }
    if (e.type === 'lost' || e.type === 'won') this.card.hidden = true;
  }

  /** Called every frame; touches the DOM only when a value changes. */
  update(race: Race): void {
    if (race.lives !== this.shownLives) {
      this.shownLives = race.lives;
      this.hearts.replaceChildren(...Array.from({ length: race.settings.lives }, (_, i) => heart(i < race.lives)));
      this.hearts.setAttribute('aria-label', `${T.lives}: ${race.lives}/${race.settings.lives}`);
      if (race.lives < race.settings.lives) this.hearts.classList.add('hud-hearts--hit');
      window.setTimeout(() => this.hearts.classList.remove('hud-hearts--hit'), 500);
    }
    if (race.score !== this.shownScore) {
      this.shownScore = race.score;
      this.score.textContent = String(race.score);
    }
    const n = race.questions.length;
    this.progress.textContent = T.progress(Math.min(race.questionIndex + 1, n), n);
    if (race.phase === 'question') {
      const total = race.settings.questionSeconds * SPEED_BASE;
      const left = Math.max(0, Math.min(1, race.toGate / total));
      this.timebar.style.setProperty('--left', left.toFixed(3));
    }
  }

  private showQuestion(race: Race, index: number): void {
    const q = race.questions[index];
    this.qtext.textContent = q.text;
    this.answers.style.setProperty('--n', String(q.answers.length));
    this.answers.replaceChildren(
      ...q.answers.map((a, i) =>
        h(
          'li',
          { style: `--lane:${LANE_COLORS[i]}` },
          h('b', {}, LANE_LETTERS[i]),
          h('span', {}, a),
        ),
      ),
    );
    this.card.hidden = false;
    this.card.classList.remove('qcard--in');
    void this.card.offsetWidth;
    this.card.classList.add('qcard--in');
  }

  private markAnswer(chosen: number, correct: number): void {
    [...this.answers.children].forEach((li, i) => {
      li.classList.toggle('is-correct', i === correct);
      li.classList.toggle('is-wrong', i === chosen && chosen !== correct);
      li.classList.toggle('is-dim', i !== correct && i !== chosen);
    });
  }

  private flash(kind: 'good' | 'bad', title: string, detail?: string): void {
    this.feedback.replaceChildren(h('strong', {}, title), ...(detail ? [h('span', {}, detail)] : []));
    this.feedback.className = `feedback feedback--${kind} feedback--in`;
    window.clearTimeout(this.feedbackTimer);
    this.feedbackTimer = window.setTimeout(() => this.feedback.classList.remove('feedback--in'), FEEDBACK_MS);
  }
}
