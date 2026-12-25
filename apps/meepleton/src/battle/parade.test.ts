import { describe, expect, it } from 'vitest';
import type { Point } from '../realm.ts';
import { lineUp, paradeGround } from './parade.ts';

const origin = { x: 0, z: 0 };
const everywhere = () => true;
const gap = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);

describe('lineUp', () => {
  it('stands three abreast across the way they face', () => {
    const posts = lineUp(everywhere, origin, 0, 1);
    expect(posts).toHaveLength(3);
    expect(posts.map(({ x }) => Math.round(x)).sort()).toEqual([-1, 0, 1]);
    for (const { z } of posts) expect(z).toBeCloseTo(0);
  });

  it('turns until everybody fits', () => {
    const corridor = ({ x }: Point) => Math.abs(x) < 0.5;
    const posts = lineUp(corridor, origin, 0, 1);
    expect(posts.every(corridor)).toBe(true);
    expect(gap(posts[1], posts[2])).toBeCloseTo(2);
  });

  it('closes ranks when there is no room at all', () => {
    const posts = lineUp(({ x, z }) => Math.hypot(x, z) < 0.5, origin, 0, 1);
    expect(posts).toHaveLength(3);
    for (const post of posts) expect(gap(post, origin)).toBeLessThan(0.5);
  });
});

describe('paradeGround', () => {
  it('takes the side of the hearth it was asked for when that is open', () => {
    const { posts, facing } = paradeGround(everywhere, origin, Math.PI / 2);
    expect(posts[0].x).toBeGreaterThan(1.5);
    expect(posts[0].z).toBeCloseTo(0);
    expect(Math.sin(facing)).toBeCloseTo(-1);
  });

  it('moves round the hearth to open ground with every post clear', () => {
    const open = ({ x }: Point) => x < 0.2;
    const { posts } = paradeGround(open, origin, Math.PI / 2);
    expect(posts.every(open)).toBe(true);
    expect(gap(posts[1], posts[2])).toBeGreaterThan(1.5);
  });
});
