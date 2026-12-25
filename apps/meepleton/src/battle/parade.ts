import type { Point } from '../realm.ts';

type Open = (at: Point) => boolean;
export type Parade = { centre: Point; facing: number; posts: Point[] };

const FILES = [0, -1, 1], ABREAST = 0.95, CLOSE_ORDER = 0.3;
const DISTANCES = [2.6, 2.1, 3.2, 3.9];
const TURNS = Array.from({ length: 16 }, (_, k) => (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (Math.PI / 8));

const abreast = (centre: Point, facing: number, spacing: number): Point[] =>
  FILES.map((file) => ({ x: centre.x + Math.cos(facing) * file * spacing, z: centre.z - Math.sin(facing) * file * spacing }));

export function lineUp(open: Open, centre: Point, facing: number, spacing = ABREAST): Point[] {
  for (const turn of TURNS) {
    const posts = abreast(centre, facing + turn, spacing);
    if (posts.every(open)) return posts;
  }
  return abreast(centre, facing, CLOSE_ORDER);
}

export function paradeGround(open: Open, hearth: Point, side: number): Parade | null {
  for (const turn of TURNS) {
    for (const out of DISTANCES) {
      const a = side + turn, centre = { x: hearth.x + Math.sin(a) * out, z: hearth.z + Math.cos(a) * out }, facing = a + Math.PI;
      const posts = abreast(centre, facing, ABREAST);
      if (posts.every(open)) return { centre, facing, posts };
    }
  }
  return null;
}
