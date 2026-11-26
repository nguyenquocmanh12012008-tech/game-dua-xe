import { Sound } from '../audio/sound';
import { Session } from '../game/session';
import { prepareQuestions } from '../quiz/shuffle';
import type { Quiz } from '../quiz/types';
import { Hud } from './hud';
import { summarize } from './result-summary';
import { resultScreen, startScreen } from './screens';
import { applyTheme } from './theme';

const RESULT_DELAY_MS = 1800;

/** The student's side: start screen, race, result, again. */
export function mountGame(app: HTMLElement, quiz: Quiz, brokenLink: boolean): void {
  applyTheme(quiz.settings);
  let player = '';
  const stage = document.createElement('div');
  stage.className = 'stage';
  app.appendChild(stage);

  let screen: HTMLElement | null = null;
  const show = (el: HTMLElement | null) => {
    screen?.remove();
    screen = el;
    if (el) app.appendChild(el);
  };

  // Enter starts or restarts from the keyboard without stealing focus on load.
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || !screen) return;
    if ((e.target as HTMLElement).closest('button, input, textarea, select, a')) return;
    screen.querySelector<HTMLButtonElement>('.btn--primary')?.click();
  });

  const sound = new Sound();
  const hud = new Hud(() => session.boost(), sound);
  app.appendChild(hud.el);

  const session = new Session(stage, {
    onEvent(e, race) {
      hud.onEvent(e, race);
      if (e.type === 'answer') (e.correct ? sound.correct() : sound.wrong());
      if (e.type === 'won') sound.won();
      if (e.type === 'lost') sound.lost();
      if (e.type === 'won' || e.type === 'lost') {
        window.setTimeout(() => {
          hud.hide();
          show(resultScreen(summarize(race), quiz.settings, player, play));
        }, RESULT_DELAY_MS);
      }
    },
    onFrame(race) {
      hud.update(race);
      sound.engine(race.isOver() ? 0 : race.speed);
    },
  });
  session.car.setColor(quiz.settings.carColor);
  if (new URLSearchParams(location.search).has('debug')) session.scene.enableDebug();

  function play(): void {
    show(null);
    (document.activeElement as HTMLElement | null)?.blur();
    const race = session.begin(prepareQuestions(quiz.questions, quiz.settings.shuffle), quiz.settings);
    hud.show(race);
    sound.unlock();
    sound.startMusic();
  }

  show(
    startScreen(
      quiz,
      (name) => {
        player = name;
        play();
      },
      brokenLink,
    ),
  );
}
