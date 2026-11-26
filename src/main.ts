import './ui/styles.css';
import { readRoute } from './quiz/share-link';

const app = document.getElementById('app')!;
const route = readRoute(location.hash);
// Opening another link or switching to the editor starts fresh.
window.addEventListener('hashchange', () => location.reload());

await document.fonts.load('600 48px "IBM Plex Sans"').catch(() => undefined);

if (route.view === 'editor') {
  const { mountEditor } = await import('./ui/editor/editor');
  mountEditor(app);
} else {
  const { mountGame } = await import('./ui/game-app');
  mountGame(app, route.quiz, route.source === 'broken');
}
