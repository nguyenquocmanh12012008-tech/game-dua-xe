export type Command = 'left' | 'right' | 'boost';

export interface TouchPoint {
  x: number;
  y: number;
  t: number;
}

const SWIPE_MIN_PX = 30;
const TAP_MAX_PX = 12;

export function keyToCommand(key: string): Command | null {
  switch (key.toLowerCase()) {
    case 'arrowleft':
    case 'a':
      return 'left';
    case 'arrowright':
    case 'd':
      return 'right';
    case ' ':
    case 'arrowup':
    case 'w':
      return 'boost';
    default:
      return null;
  }
}

/** A swipe changes lane in its direction; a tap changes lane toward the tapped half. */
export function gestureToCommand(start: TouchPoint, end: TouchPoint, screenWidth: number): Command | null {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  if (Math.abs(dx) >= SWIPE_MIN_PX && Math.abs(dx) > Math.abs(dy)) return dx < 0 ? 'left' : 'right';
  if (Math.abs(dx) <= TAP_MAX_PX && Math.abs(dy) <= TAP_MAX_PX) return start.x < screenWidth / 2 ? 'left' : 'right';
  return null;
}

/** Wires keyboard and touch on `target` to `onCommand`. Returns an unsubscribe function. */
export function bindInput(target: HTMLElement, onCommand: (c: Command) => void): () => void {
  const onKey = (e: KeyboardEvent) => {
    if (e.repeat && e.key !== ' ') return;
    const c = keyToCommand(e.key);
    if (c) {
      e.preventDefault();
      onCommand(c);
    }
  };
  let start: TouchPoint | null = null;
  const onDown = (e: PointerEvent) => {
    if (e.pointerType === 'mouse') return;
    start = { x: e.clientX, y: e.clientY, t: e.timeStamp };
  };
  const onUp = (e: PointerEvent) => {
    if (!start || e.pointerType === 'mouse') return;
    const c = gestureToCommand(start, { x: e.clientX, y: e.clientY, t: e.timeStamp }, target.clientWidth);
    start = null;
    if (c) onCommand(c);
  };
  window.addEventListener('keydown', onKey);
  target.addEventListener('pointerdown', onDown);
  target.addEventListener('pointerup', onUp);
  return () => {
    window.removeEventListener('keydown', onKey);
    target.removeEventListener('pointerdown', onDown);
    target.removeEventListener('pointerup', onUp);
  };
}
