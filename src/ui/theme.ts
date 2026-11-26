import type { Settings } from '../quiz/types';

/** Relative luminance of a #rrggbb colour (WCAG). */
export function luminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** White text on dark colours, near-black on light ones. */
export function inkFor(hex: string): string {
  return luminance(hex) > 0.4 ? '#131416' : '#ffffff';
}

export function applyTheme(settings: Settings): void {
  const root = document.documentElement.style;
  root.setProperty('--accent', settings.accent);
  root.setProperty('--accent-ink', inkFor(settings.accent));
}
