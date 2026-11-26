import { coerceQuiz } from '../../quiz/coerce';
import { SAFE_LINK_LENGTH, buildShareUrl } from '../../quiz/share-link';
import { DEFAULT_SETTINGS, MAX_LIVES, MAX_QUESTION_SECONDS, MIN_LIVES, MIN_QUESTION_SECONDS, type Quiz } from '../../quiz/types';
import { validateQuiz } from '../../quiz/validate';
import { h } from '../dom';
import { icon } from '../icons';
import type { EditorContext, SidePanel } from './editor';
import { P } from './panel-strings';

const LOGO_MAX_BYTES = 50 * 1024;

export function shareUrl(quiz: Quiz): string {
  return buildShareUrl(location.href, quiz);
}

/** Errors that block sharing, worded for the teacher. */
export function blockingErrors(quiz: Quiz): string[] {
  return validateQuiz(quiz).map((e) => (e.question === undefined ? e.message : `${P.questionN(e.question + 1)}: ${e.message}`));
}

async function copyText(text: string, fallbackInput?: HTMLInputElement): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    if (!fallbackInput) return false;
    fallbackInput.select();
    return document.execCommand('copy');
  }
}

export function playTest(ctx: EditorContext): void {
  if (blockingErrors(ctx.quiz).length) {
    document.getElementById('share-panel')?.scrollIntoView({ behavior: 'smooth' });
    return;
  }
  window.open(shareUrl(ctx.quiz), '_blank', 'noopener');
}

export async function copyLink(ctx: EditorContext, button?: HTMLButtonElement): Promise<void> {
  if (blockingErrors(ctx.quiz).length) {
    document.getElementById('share-panel')?.scrollIntoView({ behavior: 'smooth' });
    return;
  }
  const input = document.querySelector<HTMLInputElement>('#share-link') ?? undefined;
  const ok = await copyText(shareUrl(ctx.quiz), input);
  if (button) {
    const label = button.lastChild!;
    const before = label.textContent;
    label.textContent = ok ? P.copied : P.copyFailed;
    window.setTimeout(() => (label.textContent = before), 2000);
  }
}

/** The link to send, or what still needs fixing before there can be one. */
export const sharePanel: SidePanel = (ctx) => {
  const body = h('div', { class: 'share-body' });
  const el = h('section', { class: 'panel panel--share', id: 'share-panel', 'aria-labelledby': 'share-title' }, h('h2', { id: 'share-title' }, P.shareTitle), body);

  const refresh = () => {
    const errors = blockingErrors(ctx.quiz);
    if (errors.length) {
      body.replaceChildren(
        h('p', { class: 'is-bad' }, P.fixFirst(errors.length)),
        h('ul', { class: 'share-errors' }, ...errors.slice(0, 6).map((e) => h('li', {}, e))),
        errors.length > 6 ? h('p', { class: 'muted' }, P.andMore(errors.length - 6)) : '',
      );
      return;
    }
    const url = shareUrl(ctx.quiz);
    const input = h('input', { id: 'share-link', type: 'text', readonly: true, 'aria-label': P.linkLabel, onfocus: ((e: Event) => (e.target as HTMLInputElement).select()) as EventListener });
    input.value = url;
    const copy = h('button', { class: 'btn btn--primary', type: 'button' }, icon('copy'), P.copy);
    copy.addEventListener('click', () => void copyLink(ctx, copy));
    body.replaceChildren(
      h('p', {}, P.shareHelp(ctx.quiz.questions.length, ctx.quiz.settings.lives)),
      input,
      h('div', { class: 'row' }, copy, h('button', { class: 'btn', type: 'button', onclick: () => playTest(ctx) }, icon('play'), P.playTest)),
      url.length > SAFE_LINK_LENGTH ? h('p', { class: 'is-bad' }, P.tooLong(url.length)) : '',
    );
  };
  return { el, refresh };
};

/** Name, logo, colours and the rules of the race. */
export const settingsPanel: SidePanel = (ctx) => {
  const s = () => ctx.quiz.settings;
  const field = (label: string, control: HTMLElement, hint?: string) =>
    h('div', { class: 'field' }, h('label', { class: 'field-label', for: control.id }, label), control, hint ? h('p', { class: 'field-hint' }, hint) : null);

  const title = h('input', { id: 'set-title', type: 'text', maxlength: 40, placeholder: DEFAULT_SETTINGS.title });
  title.value = s().title;
  title.addEventListener('input', () => {
    s().title = title.value;
    ctx.changed();
  });

  // Logo: a link, or a small uploaded image kept inside the link.
  const logoPreview = h('div', { class: 'logo-preview' });
  const logoUrl = h('input', { id: 'set-logo', type: 'url', placeholder: 'https://...' });
  const logoMsg = h('p', { class: 'field-hint', role: 'status' });
  const logoFile = h('input', { type: 'file', accept: 'image/png,image/jpeg,image/svg+xml,image/webp', class: 'visually-hidden', id: 'set-logo-file' });
  const showLogo = () => {
    const src = s().logo;
    logoUrl.value = src.startsWith('data:') ? '' : src;
    logoPreview.replaceChildren(
      ...(src
        ? [
            h('img', { src, alt: P.logoAlt, onerror: (() => (logoMsg.textContent = P.logoBroken)) as EventListener }),
            h('button', { class: 'btn btn--ghost btn--small', type: 'button', onclick: () => setLogo('') }, P.logoRemove),
          ]
        : []),
    );
  };
  const setLogo = (src: string) => {
    s().logo = src;
    logoMsg.textContent = '';
    showLogo();
    ctx.changed();
  };
  logoUrl.addEventListener('change', () => setLogo(logoUrl.value.trim()));
  logoFile.addEventListener('change', () => {
    const file = logoFile.files?.[0];
    logoFile.value = '';
    if (!file) return;
    if (file.size > LOGO_MAX_BYTES) {
      logoMsg.textContent = P.logoTooBig(Math.round(file.size / 1024));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setLogo(String(reader.result));
    reader.readAsDataURL(file);
  });
  showLogo();

  const color = (id: string, key: 'accent' | 'carColor') => {
    const input = h('input', { id, type: 'color', class: 'color-input' });
    input.value = s()[key];
    input.addEventListener('input', () => {
      s()[key] = input.value;
      if (key === 'accent') document.body.style.setProperty('--accent', input.value);
      ctx.changed();
    });
    return input;
  };

  const lives = h('div', { class: 'segmented', role: 'radiogroup', id: 'set-lives', 'aria-label': P.lives });
  const renderLives = () =>
    lives.replaceChildren(
      ...Array.from({ length: MAX_LIVES - MIN_LIVES + 1 }, (_, k) => {
        const n = MIN_LIVES + k;
        return h(
          'button',
          {
            type: 'button',
            role: 'radio',
            'aria-checked': String(s().lives === n),
            class: s().lives === n ? 'is-on' : '',
            onclick: () => {
              s().lives = n;
              renderLives();
              ctx.changed();
            },
          },
          String(n),
        );
      }),
    );
  renderLives();

  const secondsOut = h('output', { class: 'range-value' });
  const seconds = h('input', { id: 'set-seconds', type: 'range', min: MIN_QUESTION_SECONDS, max: MAX_QUESTION_SECONDS, step: 1 });
  seconds.value = String(s().questionSeconds);
  secondsOut.textContent = P.seconds(s().questionSeconds);
  seconds.addEventListener('input', () => {
    s().questionSeconds = Number(seconds.value);
    secondsOut.textContent = P.seconds(s().questionSeconds);
    ctx.changed();
  });

  const shuffle = h('input', { id: 'set-shuffle', type: 'checkbox', checked: s().shuffle });
  shuffle.addEventListener('change', () => {
    s().shuffle = shuffle.checked;
    ctx.changed();
  });

  document.body.style.setProperty('--accent', s().accent);

  const el = h(
    'section',
    { class: 'panel', 'aria-labelledby': 'settings-title' },
    h('h2', { id: 'settings-title' }, P.settingsTitle),
    field(P.titleLabel, title, P.titleHint),
    h(
      'div',
      { class: 'field' },
      h('label', { class: 'field-label', for: 'set-logo' }, P.logo),
      h('div', { class: 'row row--nowrap' }, logoUrl, h('label', { class: 'btn', for: 'set-logo-file' }, P.logoUpload)),
      logoFile,
      logoPreview,
      logoMsg,
    ),
    h('div', { class: 'field-pair' }, field(P.accent, color('set-accent', 'accent')), field(P.carColor, color('set-car', 'carColor'))),
    h('div', { class: 'field' }, h('span', { class: 'field-label', id: 'lives-label' }, P.lives), lives, h('p', { class: 'field-hint' }, P.livesHint)),
    h('div', { class: 'field' }, h('div', { class: 'field-label-row' }, h('label', { class: 'field-label', for: 'set-seconds' }, P.secondsLabel), secondsOut), seconds, h('p', { class: 'field-hint' }, P.secondsHint)),
    h('label', { class: 'check' }, shuffle, h('span', {}, P.shuffle)),
  );
  lives.setAttribute('aria-labelledby', 'lives-label');
  return { el, refresh: () => undefined };
};

/** Save to and open from a .json file; start over. */
export const filePanel: SidePanel = (ctx) => {
  const msg = h('p', { class: 'field-hint', role: 'status' });
  const open = h('input', { type: 'file', accept: '.json,application/json', class: 'visually-hidden', id: 'open-file' });
  open.addEventListener('change', async () => {
    const file = open.files?.[0];
    open.value = '';
    if (!file) return;
    try {
      const quiz = coerceQuiz(JSON.parse(await file.text()));
      if (!quiz) throw new Error('shape');
      if (window.confirm(P.confirmOpen(quiz.questions.length))) {
        ctx.replace(quiz);
        msg.textContent = P.opened(file.name);
      }
    } catch {
      msg.textContent = P.openFailed;
    }
  });
  const save = () => {
    const blob = new Blob([JSON.stringify(ctx.quiz, null, 2)], { type: 'application/json' });
    const a = h('a', { href: URL.createObjectURL(blob), download: `${slug(ctx.quiz.settings.title)}.json` });
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const reset = () => {
    if (!window.confirm(P.confirmNew)) return;
    ctx.replace({ v: 1, settings: { ...ctx.quiz.settings }, questions: [{ text: '', answers: ['', '', ''], correct: -1 }] });
  };
  const el = h(
    'section',
    { class: 'panel', 'aria-labelledby': 'file-title' },
    h('h2', { id: 'file-title' }, P.fileTitle),
    h('p', { class: 'muted' }, P.fileHelp),
    h(
      'div',
      { class: 'row' },
      h('button', { class: 'btn', type: 'button', onclick: save }, P.save),
      h('label', { class: 'btn', for: 'open-file' }, P.open),
      h('button', { class: 'btn btn--ghost', type: 'button', onclick: reset }, P.newSet),
    ),
    open,
    msg,
  );
  return { el, refresh: () => undefined };
};

export function slug(title: string): string {
  const base = title
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `bo-cau-hoi-${base || 'moi'}`;
}
