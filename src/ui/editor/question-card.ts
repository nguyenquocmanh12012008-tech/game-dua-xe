import { LANE_COLORS, LANE_LETTERS } from '../../game/lane-colors';
import { MAX_ANSWERS, MAX_ANSWER_LENGTH, MAX_QUESTION_LENGTH, MIN_ANSWERS, type Question } from '../../quiz/types';
import { validateQuestion } from '../../quiz/validate';
import { h } from '../dom';
import { icon } from '../icons';
import { E } from './strings';

export interface CardHandlers {
  /** Text or choice changed: save, nothing to re-render. */
  onChange(): void;
  onMove(dir: -1 | 1): void;
  onRemove(): void;
}

let uid = 0;

/** One question being edited. Mutates `q` in place and re-renders only itself. */
export function questionCard(q: Question, index: number, total: number, on: CardHandlers): HTMLElement {
  const id = `q${++uid}`;
  const card = h('li', { class: 'qedit' });
  const errors = h('p', { class: 'qedit-errors', role: 'status' });

  const showErrors = () => {
    const list = validateQuestion(q);
    errors.textContent = list.map((e) => e.message).join(' · ');
    card.classList.toggle('has-errors', list.length > 0);
  };

  const render = () => {
    const iconBtn = (name: 'up' | 'down' | 'trash', label: string, action: () => void, disabled = false) =>
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': label, title: label, disabled, onclick: action }, icon(name));

    const head = h(
      'div',
      { class: 'qedit-head' },
      h('label', { class: 'qedit-num', for: `${id}-text` }, E.questionN(index + 1)),
      h(
        'div',
        { class: 'qedit-tools' },
        iconBtn('up', E.moveUp, () => on.onMove(-1), index === 0),
        iconBtn('down', E.moveDown, () => on.onMove(1), index === total - 1),
        iconBtn('trash', E.remove, () => {
          if (!q.text.trim() || window.confirm(E.confirmRemove)) on.onRemove();
        }),
      ),
    );

    const text = h('textarea', {
      id: `${id}-text`,
      class: 'qedit-text',
      rows: 2,
      maxlength: MAX_QUESTION_LENGTH,
      placeholder: E.questionPlaceholder,
      oninput: ((e: Event) => {
        q.text = (e.target as HTMLTextAreaElement).value;
        showErrors();
        on.onChange();
      }) as EventListener,
    });
    text.value = q.text;

    const answers = h(
      'div',
      { class: 'qedit-answers', role: 'radiogroup', 'aria-label': E.answersFor(index + 1) },
      ...q.answers.map((a, i) => {
        const radio = h('input', {
          type: 'radio',
          name: `${id}-correct`,
          class: 'ans-radio',
          'aria-label': E.markCorrect(LANE_LETTERS[i]),
          checked: q.correct === i,
          onchange: (() => {
            q.correct = i;
            render();
            on.onChange();
          }) as EventListener,
        });
        const input = h('input', {
          type: 'text',
          class: 'ans-input',
          maxlength: MAX_ANSWER_LENGTH,
          placeholder: E.answerPlaceholder(LANE_LETTERS[i]),
          'aria-label': E.answerLabel(LANE_LETTERS[i]),
          oninput: ((e: Event) => {
            q.answers[i] = (e.target as HTMLInputElement).value;
            showErrors();
            on.onChange();
          }) as EventListener,
        });
        input.value = a;
        const removable = q.answers.length > MIN_ANSWERS;
        return h(
          'div',
          { class: `ans${q.correct === i ? ' is-correct' : ''}`, style: `--lane:${LANE_COLORS[i]}` },
          h('label', { class: 'ans-pick' }, radio, h('span', { class: 'ans-letter' }, LANE_LETTERS[i])),
          input,
          q.correct === i ? h('span', { class: 'ans-tag' }, E.correctTag) : null,
          removable
            ? h(
                'button',
                {
                  class: 'icon-btn',
                  type: 'button',
                  'aria-label': E.removeAnswer(LANE_LETTERS[i]),
                  title: E.removeAnswer(LANE_LETTERS[i]),
                  onclick: () => {
                    q.answers.splice(i, 1);
                    if (q.correct === i) q.correct = -1;
                    else if (q.correct > i) q.correct--;
                    render();
                    on.onChange();
                  },
                },
                icon('close'),
              )
            : null,
        );
      }),
    );

    const addAnswer =
      q.answers.length < MAX_ANSWERS
        ? h(
            'button',
            {
              class: 'btn btn--ghost btn--small',
              type: 'button',
              onclick: () => {
                q.answers.push('');
                render();
                on.onChange();
                card.querySelectorAll<HTMLInputElement>('.ans-input')[q.answers.length - 1]?.focus();
              },
            },
            icon('plus'),
            E.addAnswer,
          )
        : null;

    card.replaceChildren(head, text, answers, addAnswer ?? '', errors);
    showErrors();
  };

  render();
  return card;
}
