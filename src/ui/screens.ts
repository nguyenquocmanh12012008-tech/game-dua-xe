import { isTouchDevice } from '../game/scene';
import type { Quiz, Settings } from '../quiz/types';
import { h } from './dom';
import { formatTime, type ResultSummary } from './result-summary';
import { T } from './strings';

const NAME_KEY = 'duaxe.player';

export function rememberedName(): string {
  try {
    return localStorage.getItem(NAME_KEY) ?? '';
  } catch {
    return '';
  }
}

function rememberName(name: string): void {
  try {
    localStorage.setItem(NAME_KEY, name);
  } catch {
    /* private mode: the name just is not remembered */
  }
}

/** A centred sheet over the road. */
function overlay(...content: (Node | null)[]): HTMLElement {
  return h('div', { class: 'overlay' }, h('div', { class: 'sheet' }, ...content));
}

/** The class's logo and name; the logo disappears quietly if it fails to load. */
function brand(settings: Settings): HTMLElement {
  const img = settings.logo
    ? h('img', { src: settings.logo, alt: '', onerror: ((e: Event) => (e.target as HTMLElement).remove()) as EventListener })
    : null;
  return h('div', { class: 'brand' }, img, h('span', { class: 'brand-name' }, settings.title));
}

export function startScreen(quiz: Quiz, onStart: (player: string) => void, brokenLink = false): HTMLElement {
  const { settings, questions } = quiz;
  const name = h('input', {
    id: 'player-name',
    type: 'text',
    class: 'name-input',
    maxlength: 40,
    autocomplete: 'name',
    placeholder: T.namePlaceholder,
  });
  name.value = rememberedName();
  const start = () => {
    const player = name.value.trim();
    rememberName(player);
    onStart(player);
  };
  name.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') start();
  });
  return overlay(
    brand(settings),
    h('h1', { class: 'sheet-title' }, T.appName),
    brokenLink ? h('p', { class: 'notice', role: 'alert' }, T.brokenLink) : null,
    h('p', { class: 'sheet-lead' }, T.rules),
    h(
      'dl',
      { class: 'facts' },
      h('div', {}, h('dt', {}, T.questionsLabel), h('dd', {}, String(questions.length))),
      h('div', {}, h('dt', {}, T.lives), h('dd', {}, String(settings.lives))),
      h('div', {}, h('dt', {}, T.readTime), h('dd', {}, `${settings.questionSeconds} giây`)),
    ),
    h('div', { class: 'name-field' }, h('label', { for: 'player-name' }, T.nameLabel), name),
    h('button', { class: 'btn btn--primary btn--big', type: 'button', onclick: start }, T.start),
    h('p', { class: 'sheet-note' }, isTouchDevice() ? T.controlsTouch : T.controlsKeys),
    h('p', { class: 'sheet-foot' }, h('a', { href: '#editor' }, T.teacherLink)),
  );
}

export function resultScreen(s: ResultSummary, settings: Settings, player: string, onAgain: () => void): HTMLElement {
  const stat = (label: string, value: string, tone = '') =>
    h('div', { class: `stat ${tone}` }, h('dt', {}, label), h('dd', {}, value));
  const when = new Date().toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' });
  return overlay(
    h('div', { class: 'result-head' }, brand(settings), h('p', { class: 'result-who' }, h('strong', {}, player || T.anonymous), h('span', {}, when))),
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
    h('button', { class: 'btn btn--primary btn--big', type: 'button', onclick: onAgain }, T.playAgain),
    h('p', { class: 'sheet-note' }, T.screenshotHint),
  );
}
