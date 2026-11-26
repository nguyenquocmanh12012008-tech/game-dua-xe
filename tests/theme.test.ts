import { describe, expect, it } from 'vitest';
import { inkFor, luminance } from '../src/ui/theme';

describe('theme', () => {
  it('measures luminance', () => {
    expect(luminance('#000000')).toBe(0);
    expect(luminance('#ffffff')).toBeCloseTo(1);
  });
  it('picks readable text for the accent', () => {
    expect(inkFor('#1b6c80')).toBe('#ffffff');
    expect(inkFor('#ffd400')).toBe('#131416');
    expect(inkFor('#f4f4f0')).toBe('#131416');
  });
});
