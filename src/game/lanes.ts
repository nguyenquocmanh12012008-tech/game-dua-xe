/** Road geometry in world units. The road keeps its width; 2-4 lanes share it. */
export const ROAD_WIDTH = 10;

export function laneCenter(lane: number, lanes: number): number {
  return -ROAD_WIDTH / 2 + (ROAD_WIDTH * (lane + 0.5)) / lanes;
}

export function nearestLane(x: number, lanes: number): number {
  const i = Math.floor(((x + ROAD_WIDTH / 2) / ROAD_WIDTH) * lanes);
  return Math.min(lanes - 1, Math.max(0, i));
}
