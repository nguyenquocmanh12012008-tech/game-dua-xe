import * as THREE from 'three';

export const SIGN_FONT = '"IBM Plex Sans", system-ui, sans-serif';

/** Break `text` into lines that fit `maxWidth` at the context's current font. */
export function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (ctx.measureText(next).width <= maxWidth || !line) line = next;
    else {
      lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** A lane sign: the letter on the left, the answer filling the rest at the largest size that fits. */
export function makeSignTexture(letter: string, text: string, color: string, aspect: number): THREE.CanvasTexture {
  const H = 224;
  const W = Math.round(H * aspect);
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(0, 0, 112, H);
  ctx.fillStyle = '#ffffff';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.font = `700 96px ${SIGN_FONT}`;
  ctx.fillText(letter, 56, H / 2 + 4);

  const left = 136;
  const maxW = W - left - 24;
  ctx.textAlign = 'left';
  let size = 96;
  let lines: string[] = [];
  for (; size >= 26; size -= 4) {
    ctx.font = `600 ${size}px ${SIGN_FONT}`;
    lines = wrapLines(ctx, text, maxW);
    const tooWide = lines.some((l) => ctx.measureText(l).width > maxW);
    if (!tooWide && lines.length * size * 1.1 <= H - 32) break;
  }
  const lh = size * 1.1;
  const top = H / 2 - ((lines.length - 1) * lh) / 2;
  lines.forEach((l, i) => ctx.fillText(l, left, top + i * lh + 2, maxW));

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
