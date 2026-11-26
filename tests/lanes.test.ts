import { describe, expect, it } from 'vitest';
import { ROAD_WIDTH, laneCenter, nearestLane } from '../src/game/lanes';
import { gestureToCommand, keyToCommand } from '../src/game/input';

describe('lanes', () => {
  it('splits the road evenly', () => {
    expect(laneCenter(0, 2)).toBeCloseTo(-ROAD_WIDTH / 4);
    expect(laneCenter(1, 2)).toBeCloseTo(ROAD_WIDTH / 4);
    expect(laneCenter(1, 3)).toBeCloseTo(0);
  });
  it('lane centers are inside the road for 2-4 lanes', () => {
    for (const n of [2, 3, 4]) {
      for (let i = 0; i < n; i++) expect(Math.abs(laneCenter(i, n))).toBeLessThan(ROAD_WIDTH / 2);
    }
  });
  it('round-trips center -> nearest lane', () => {
    for (const n of [2, 3, 4]) {
      for (let i = 0; i < n; i++) expect(nearestLane(laneCenter(i, n), n)).toBe(i);
    }
  });
  it('clamps positions outside the road', () => {
    expect(nearestLane(-100, 4)).toBe(0);
    expect(nearestLane(100, 4)).toBe(3);
  });
  it('maps a car between layouts to the closest lane', () => {
    // middle of 3 lanes is x=0; in 4 lanes that sits on the line between 1 and 2.
    expect([1, 2]).toContain(nearestLane(laneCenter(1, 3), 4));
    expect(nearestLane(laneCenter(0, 4), 2)).toBe(0);
  });
});

describe('input', () => {
  it('maps keys', () => {
    expect(keyToCommand('ArrowLeft')).toBe('left');
    expect(keyToCommand('a')).toBe('left');
    expect(keyToCommand('D')).toBe('right');
    expect(keyToCommand(' ')).toBe('boost');
    expect(keyToCommand('x')).toBeNull();
  });
  it('treats a quick horizontal drag as a swipe', () => {
    expect(gestureToCommand({ x: 200, y: 300, t: 0 }, { x: 120, y: 310, t: 200 }, 400)).toBe('left');
    expect(gestureToCommand({ x: 100, y: 300, t: 0 }, { x: 180, y: 290, t: 200 }, 400)).toBe('right');
  });
  it('treats a short touch as a tap on the left or right half', () => {
    expect(gestureToCommand({ x: 50, y: 300, t: 0 }, { x: 52, y: 300, t: 100 }, 400)).toBe('left');
    expect(gestureToCommand({ x: 350, y: 300, t: 0 }, { x: 351, y: 300, t: 100 }, 400)).toBe('right');
  });
  it('ignores a mostly vertical drag', () => {
    expect(gestureToCommand({ x: 200, y: 300, t: 0 }, { x: 210, y: 150, t: 200 }, 400)).toBeNull();
  });
});
