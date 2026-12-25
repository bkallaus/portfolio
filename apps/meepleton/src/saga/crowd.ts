import type { Point } from '../realm.ts';

const apart = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);

export function crowdAt(points: readonly Point[], radius: number): (Point & { size: number }) | null {
  let crowd: readonly Point[] = [];
  for (const point of points) {
    const near = points.filter((other) => apart(point, other) <= radius);
    if (near.length > crowd.length) crowd = near;
  }
  if (!crowd.length) return null;
  const middle = (axis: 'x' | 'z') => crowd.reduce((sum, point) => sum + point[axis], 0) / crowd.length;
  return { x: middle('x'), z: middle('z'), size: crowd.length };
}

export function reachOf(points: readonly Point[], centre: Point): number {
  if (!points.length) return 0;
  const distances = points.map((point) => apart(point, centre)).sort((a, b) => a - b);
  return distances[Math.floor((distances.length - 1) * 0.85)];
}
