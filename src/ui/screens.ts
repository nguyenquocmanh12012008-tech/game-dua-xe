import { isTouchDevice } from '../game/scene';
import type { Quiz } from '../quiz/types';
import { h } from './dom';
import { formatTime, type ResultSummary } from './result-summary';
import { T } from './strings';

/** A centred sheet over the road. Returns the overlay so the caller can remove it. */
function overlay(...content: (Node | null)[]): HTMLElement {
  return h('div', { class: 'overlay' }, h('div', { class: 'sheet' }, ...content));
}

export function startScreen(quiz: Quiz, onStart: () => void, brokenLink = false): HTMLElement {
  const { settings, questions } = quiz;
  const button = h('button', { class: 'btn btn--primary btn--big', type: 'button', onclick: onStart }, T.start);
  const el = overlay(
    h('div', { class: 'brand' }, h('span', { class: 'brand-name' }, settings.title)),
    h('h1', { class: 'sheet-title' }, T.appName),
    brokenLink ? h('p', { class: 'notice', role: 'alert' }, T.brokenLink) : null,
    h('p', { class: 'sheet-lead' }, T.rules),
    h(
      'dl',
      { class: 'facts' },
      h('div', {}, h('dt', {}, 'Số câu'), h('dd', {}, String(questions.length))),
      h('div', {}, h('dt', {}, T.lives), h('dd', {}, String(settings.lives))),
    ),
    button,
    h('p', { class: 'sheet-note' }, isTouchDevice() ? T.controlsTouch : T.controlsKeys),
  );
  return el;
}

export function resultScreen(s: ResultSummary, onAgain: () => void): HTMLElement {
  const button = h('button', { class: 'btn btn--primary btn--big', type: 'button', onclick: onAgain }, T.playAgain);
  const stat = (label: string, value: string, tone = '') =>
    h('div', { class: `stat ${tone}` }, h('dt', {}, label), h('dd', {}, value));
  const el = overlay(
    h('h1', { class: `sheet-title ${s.won ? 'is-won' : 'is-lost'}` }, s.won ? T.won : T.lost),
    h('p', { class: 'sheet-lead' }, s.won ? T.wonLine(s.correct, s.total) : T.lostLine(s.answered, s.total)),
    h('p', { class: 'bigscore' }, h('span', {}, String(s.score)), ` ${T.points}`),
    h(
      'dl',
      { class: 'stats' },
      stat(T.time, formatTime(s.seconds)),
      stat(T.right, String(s.correct), 'is-good'),
      stat(T.wrongCount, String(s.wrong), s.wrong ? 'is-bad' : ''),
      stat(T.livesLeftLabel, String(s.lives)),
    ),
    h(
      'section',
      { class: 'review' },
      h('h2', {}, T.review),
      s.mistakes.length
        ? h(
            'ol',
            {},
            ...s.mistakes.map((m) =>
              h(
                'li',
                {},
                h('p', { class: 'review-q' }, m.question),
                h('p', { class: 'review-a' }, h('span', { class: 'is-bad' }, `${T.youChose}: ${m.chosen}`)),
                h('p', { class: 'review-a' }, h('span', { class: 'is-good' }, `${T.answerIs}: ${m.correct}`)),
              ),
            ),
          )
        : h('p', { class: 'review-none' }, T.allRight),
    ),
    button,
  );
  return el;
}
