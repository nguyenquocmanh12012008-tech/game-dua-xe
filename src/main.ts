import './ui/styles.css';
import { Session } from './game/session';
import { readRoute } from './quiz/share-link';
import type { Quiz } from './quiz/types';
import { Hud } from './ui/hud';
import { summarize } from './ui/result-summary';
import { resultScreen, startScreen } from './ui/screens';

const RESULT_DELAY_MS = 1800;

const app = document.getElementById('app')!;
const stage = document.createElement('div');
stage.className = 'stage';
app.appendChild(stage);

await document.fonts.load('600 48px "IBM Plex Sans"').catch(() => undefined);

const route = readRoute(location.hash);
// Changing the hash (opening another link) starts fresh.
window.addEventListener('hashchange', () => location.reload());
const quiz: Quiz = route.view === 'play' ? route.quiz : (await import('./quiz/sample-quiz')).SAMPLE_QUIZ;
let screen: HTMLElement | null = null;

function show(el: HTMLElement | null): void {
  screen?.remove();
  screen = el;
  if (el) app.appendChild(el);
}

// Enter starts or restarts from the keyboard without stealing focus on load.
window.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' || !screen) return;
  const target = e.target as HTMLElement;
  if (target.closest('button, input, textarea, select')) return;
  screen.querySelector<HTMLButtonElement>('.btn--primary')?.click();
});

const hud = new Hud(() => session.boost());
app.appendChild(hud.el);

const session = new Session(stage, {
  onEvent(e, race) {
    hud.onEvent(e, race);
    if (e.type === 'won' || e.type === 'lost') {
      window.setTimeout(() => {
        hud.hide();
        show(resultScreen(summarize(race), play));
      }, RESULT_DELAY_MS);
    }
  },
  onFrame(race) {
    hud.update(race);
  },
});
session.car.setColor(quiz.settings.carColor);

function play(): void {
  show(null);
  const race = session.begin(quiz.questions, quiz.settings);
  hud.show(race);
}

show(startScreen(quiz, play, route.view === 'play' && route.source === 'broken'));
