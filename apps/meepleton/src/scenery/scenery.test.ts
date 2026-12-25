import { describe, expect, it } from 'vitest';
import { dot, looseEdges, ontoCrack, plateUnder, seedPlates } from './fracture.ts';
import { calmSky, readSkylight } from './skylight.ts';

const wound = { x: 0.6, y: 0.5, z: Math.sqrt(1 - 0.61) };

describe('the fractured world', () => {
  it('seeds every plate on the surface of the sphere', () => {
    for (const plate of seedPlates(90, wound, 0.6)) expect(Math.hypot(plate.x, plate.y, plate.z)).toBeCloseTo(1, 6);
  });

  it('breaks plates around the wound and leaves the far side whole', () => {
    const plates = seedPlates(120, wound, 0.6);
    const broken = plates.filter((p) => p.broken);
    expect(broken.length).toBeGreaterThan(8);
    expect(broken.length).toBeLessThan(45);
    expect(plates.filter((p) => dot(p, wound) < 0.4).every((p) => !p.broken)).toBe(true);
  });

  it('finds the plate under a point and how close the point is to a crack', () => {
    const plates = seedPlates(60, wound, 0.6);
    const centre = plateUnder(plates, plates[7]);
    expect(centre.plate).toBe(7);
    expect(centre.seam).toBeGreaterThan(0.02);
  });

  it('moves a point on a ragged border onto the straight crack between its two plates', () => {
    const plates = seedPlates(60, wound, 0.6);
    const { other } = plateUnder(plates, plates[7]);
    const lean = 0.42;
    const between = { x: plates[7].x * (1 - lean) + plates[other].x * lean, y: plates[7].y * (1 - lean) + plates[other].y * lean, z: plates[7].z * (1 - lean) + plates[other].z * lean };
    const snapped = ontoCrack(plates, between);
    expect(Math.hypot(snapped.x, snapped.y, snapped.z)).toBeCloseTo(1, 6);
    expect(plateUnder(plates, snapped).seam).toBeCloseTo(0, 6);
  });

  it('keeps only the outer edges of a patch of triangles', () => {
    expect(looseEdges(['a', 'b', 'c', 'c', 'b', 'd'])).toEqual([
      [0, 1],
      [2, 0],
      [4, 5],
      [5, 3],
    ]);
  });
});

describe('light on the broken world', () => {
  const at = (hour: number, night = 0, wet = 0) => readSkylight(hour, night, wet, calmSky());

  it('lights the left side at dawn and the right side at dusk', () => {
    expect(at(0.27).sun[0]).toBeLessThan(-0.5);
    expect(at(0.74).sun[0]).toBeGreaterThan(0.5);
  });

  it('always points a unit length at the world', () => {
    for (let hour = 0; hour < 1; hour += 0.05) expect(Math.hypot(...at(hour, hour > 0.8 ? 1 : 0).sun)).toBeCloseTo(1, 6);
  });

  it('turns gold only near sunrise and sunset, and never in heavy rain', () => {
    expect(at(0.75).gold).toBeGreaterThan(0.9);
    expect(at(0.5).gold).toBe(0);
    expect(at(0.75, 0, 1).gold).toBe(0);
  });

  it('is veiled by daylight and clear at night', () => {
    expect(at(0.5).haze).toBe(1);
    expect(at(0.95, 1).haze).toBe(0);
  });
});
