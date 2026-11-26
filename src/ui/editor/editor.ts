import { parseExcelPaste } from '../../quiz/parse-excel';
import { SAMPLE_QUIZ } from '../../quiz/sample-quiz';
import type { Question, Quiz } from '../../quiz/types';
import { h } from '../dom';
import { icon, mark } from '../icons';
import { T } from '../strings';
import './editor.css';
import { copyLink, filePanel, playTest, settingsPanel, sharePanel } from './panels';
import { P } from './panel-strings';
import { questionCard } from './question-card';
import { loadDraft, saveDraft } from './storage';
import { E } from './strings';

export interface EditorContext {
  quiz: Quiz;
  /** Call after any change: saves the draft and refreshes summaries. */
  changed(): void;
  /** Replace the whole quiz (import) and re-render everything. */
  replace(next: Quiz): void;
}

/** Extra panels for the right-hand column, mounted after the question list. */
export type SidePanel = (ctx: EditorContext) => { el: HTMLElement; refresh(): void };

const blankQuestion = (): Question => ({ text: '', answers: ['', '', ''], correct: -1 });

export function mountEditor(app: HTMLElement, panels: SidePanel[] = [sharePanel, settingsPanel, filePanel]): void {
  document.body.classList.add('is-editor');
  let quiz: Quiz = loadDraft() ?? structuredClone(SAMPLE_QUIZ);

  const list = h('ol', { class: 'qlist' });
  const count = h('span', { class: 'ed-count' });
  const saveState = h('span', { class: 'ed-saved', role: 'status' });
  let saveTimer = 0;
  const refreshers: (() => void)[] = [];

  const ctx: EditorContext = {
    get quiz() {
      return quiz;
    },
    changed() {
      count.textContent = E.count(quiz.questions.length);
      window.clearTimeout(saveTimer);
      saveTimer = window.setTimeout(() => {
        saveState.textContent = saveDraft(quiz) ? E.saved : E.notSaved;
      }, 300);
      refreshers.forEach((r) => r());
    },
    replace(next) {
      quiz = next;
      renderList();
      sideRefresh();
      ctx.changed();
    },
  };

  function renderList(): void {
    const qs = quiz.questions;
    if (!qs.length) {
      list.replaceChildren(h('li', { class: 'qlist-empty' }, E.empty));
      return;
    }
    list.replaceChildren(
      ...qs.map((q, i) =>
        questionCard(q, i, qs.length, {
          onChange: () => ctx.changed(),
          onMove: (dir) => {
            const j = i + dir;
            [qs[i], qs[j]] = [qs[j], qs[i]];
            renderList();
            ctx.changed();
            list.children[j]?.querySelector<HTMLButtonElement>(dir < 0 ? '[aria-label="Chuyển lên"]' : '[aria-label="Chuyển xuống"]')?.focus();
          },
          onRemove: () => {
            qs.splice(i, 1);
            renderList();
            ctx.changed();
          },
        }),
      ),
    );
  }

  // ---- Paste from Excel ----
  const pasteBox = h('textarea', { class: 'paste-input', rows: 6, placeholder: E.pastePlaceholder, 'aria-label': E.pasteTitle });
  const pasteResult = h('div', { class: 'paste-result', role: 'status' });
  const applyPaste = (mode: 'append' | 'replace') => {
    const { questions, errors } = parseExcelPaste(pasteBox.value);
    pasteResult.replaceChildren(
      h('p', { class: questions.length ? 'is-good' : 'is-bad' }, questions.length ? E.pasteAdded(questions.length) : E.pasteNone),
      ...(errors.length ? [h('ul', { class: 'paste-errors' }, ...errors.map((e) => h('li', {}, e.message)))] : []),
    );
    if (!questions.length) return;
    if (mode === 'replace' && quiz.questions.length && !window.confirm(E.confirmReplace(quiz.questions.length))) return;
    quiz.questions = mode === 'replace' ? questions : [...quiz.questions, ...questions];
    if (!errors.length) pasteBox.value = '';
    renderList();
    ctx.changed();
  };
  const paste = h(
    'section',
    { class: 'paste', 'aria-labelledby': 'paste-title' },
    h('div', { class: 'paste-head' }, h('h3', { id: 'paste-title' }, E.pasteTitle)),
    h('p', { class: 'paste-help' }, E.pasteHelp),
    pasteBox,
    h(
      'div',
      { class: 'row' },
      h('button', { class: 'btn btn--dark', type: 'button', onclick: () => applyPaste('append') }, E.pasteAppend),
      h('button', { class: 'btn', type: 'button', onclick: () => applyPaste('replace') }, E.pasteReplace),
      h('button', { class: 'btn btn--ghost', type: 'button', onclick: () => (paste.hidden = true) }, E.pasteClose),
    ),
    pasteResult,
  );
  paste.hidden = true;

  const addBtn = h(
    'button',
    {
      class: 'btn btn--dark',
      type: 'button',
      onclick: () => {
        quiz.questions.push(blankQuestion());
        renderList();
        ctx.changed();
        const last = list.lastElementChild;
        last?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        last?.querySelector<HTMLTextAreaElement>('textarea')?.focus({ preventScroll: true });
      },
    },
    icon('plus'),
    E.addQuestion,
  );
  const pasteBtn = h(
    'button',
    {
      class: 'btn',
      type: 'button',
      onclick: () => {
        paste.hidden = false;
        pasteBox.focus();
      },
    },
    E.pasteToggle,
  );

  // ---- Layout ----
  const side = h('aside', { class: 'ed-side' });
  const sideRefresh = () => {
    refreshers.length = 0;
    side.replaceChildren(
      ...panels.map((p) => {
        const panel = p(ctx);
        refreshers.push(panel.refresh);
        return panel.el;
      }),
    );
  };

  const copyTop = h('button', { class: 'btn btn--dark', type: 'button' }, icon('link'), P.copy);
  copyTop.addEventListener('click', () => void copyLink(ctx, copyTop));
  const actions = h(
    'div',
    { class: 'ed-actions' },
    h('button', { class: 'btn btn--ghost ed-play', type: 'button', onclick: () => playTest(ctx) }, icon('play'), P.playTest),
    copyTop,
  );
  const bar = h(
    'header',
    { class: 'ed-bar' },
    h('a', { class: 'ed-mark', href: './', title: T.appName }, mark(24), h('span', {}, T.appName)),
    h('h1', { class: 'ed-title' }, E.title),
    actions,
  );
  const main = h(
    'section',
    { class: 'ed-main', 'aria-labelledby': 'ed-questions' },
    h('div', { class: 'ed-head' }, h('h2', { id: 'ed-questions' }, E.questions), count, saveState),
    list,
    h('div', { class: 'row ed-add' }, addBtn, pasteBtn),
    paste,
  );
  app.replaceChildren(h('div', { class: 'ed' }, bar, h('main', { class: 'ed-sheet' }, h('div', { class: 'ed-grid' }, main, side))));

  renderList();
  sideRefresh();
  count.textContent = E.count(quiz.questions.length);
  refreshers.forEach((r) => r());
}
