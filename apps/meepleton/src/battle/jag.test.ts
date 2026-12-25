import { describe, expect, it } from 'vitest';
import { jaggedBolt } from './jag.ts';

function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

describe('jaggedBolt', () => {
  it('runs unbroken from the sky to the exact spot on the ground', () => {
    const { trunk } = jaggedBolt(seeded(7), 16);
    expect(trunk[0].y).toBe(16);
    expect(trunk[trunk.length - 1]).toMatchObject({ x: 0, y: 0, z: 0 });
  });

  it('always falls and never strays far from its mark', () => {
    for (let seed = 1; seed < 60; seed++) {
      const { trunk } = jaggedBolt(seeded(seed), 16);
      for (let k = 1; k < trunk.length; k++) expect(trunk[k].y).toBeLessThan(trunk[k - 1].y);
      for (const node of trunk) expect(Math.hypot(node.x, node.z)).toBeLessThan(3);
    }
  });

  it('is jagged rather than straight', () => {
    const { trunk } = jaggedBolt(seeded(3), 16);
    const bends = trunk.slice(2).filter((node, k) => Math.sign(node.x - trunk[k + 1].x) !== Math.sign(trunk[k + 1].x - trunk[k].x));
    expect(bends.length).toBeGreaterThan(2);
  });

  it('grows thinner branches that start on the trunk and stay off the ground', () => {
    for (let seed = 1; seed < 60; seed++) {
      const { trunk, branches } = jaggedBolt(seeded(seed), 16);
      expect(branches.length).toBeGreaterThanOrEqual(3);
      for (const branch of branches) {
        const root = trunk.find((node) => node.x === branch[0].x && node.y === branch[0].y && node.z === branch[0].z);
        expect(root).toBeDefined();
        for (const node of branch) {
          expect(node.y).toBeGreaterThan(0.2);
          expect(node.width).toBeLessThan(root.width);
        }
      }
    }
  });
});
