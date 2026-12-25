import { describe, expect, it } from 'vitest';
import { packed, type Solid, unpacked } from './pack.ts';

const solid = (corners: number): Solid => ({
  spots: Float32Array.from({ length: corners * 3 }, (_, k) => Math.sin(k) * 1.7),
  normals: Int8Array.from({ length: corners * 3 }, (_, k) => (k % 255) - 127),
  paint: Uint8Array.from({ length: corners * 4 }, (_, k) => (k * 7) % 256),
  faces: Uint16Array.from({ length: 9 }, (_, k) => k % corners),
});

describe('packed miniatures', () => {
  it('come back the way they went in, whatever their size', () => {
    const before = [solid(3), solid(5), solid(8)];
    const after = unpacked(packed(before).buffer as ArrayBuffer);
    expect(after).toHaveLength(3);
    for (const [k, { spots, normals, paint, faces }] of after.entries()) {
      expect([...normals]).toEqual([...before[k].normals]);
      expect([...paint]).toEqual([...before[k].paint]);
      expect([...faces]).toEqual([...before[k].faces]);
      for (const [n, value] of spots.entries()) expect(value).toBeCloseTo(before[k].spots[n], 3);
    }
  });
});
