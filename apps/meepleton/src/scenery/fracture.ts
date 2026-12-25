export type Spot = { x: number; y: number; z: number };
export type Plate = Spot & { broken: boolean; floor: number; flung: number };

export const scatter = (k: number, salt: number) => {
  const s = Math.sin(k * 127.1 + salt * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export const dot = (a: Spot, b: Spot) => a.x * b.x + a.y * b.y + a.z * b.z;

const GOLDEN = Math.PI * (3 - Math.sqrt(5));

export function seedPlates(count: number, wound: Spot, reach: number): Plate[] {
  return Array.from({ length: count }, (_, k) => {
    const y = Math.max(-1, Math.min(1, 1 - ((k + 0.5 + (scatter(k, 1) - 0.5) * 0.9) / count) * 2));
    const r = Math.sqrt(1 - y * y);
    const a = k * GOLDEN + (scatter(k, 2) - 0.5) * 0.5;
    const seed = { x: Math.cos(a) * r, y, z: Math.sin(a) * r };
    const facing = dot(seed, wound);
    return { ...seed, broken: facing > reach + (scatter(k, 3) - 0.5) * 0.22, floor: 0.5 + scatter(k, 4) * 0.26, flung: Math.max(0, facing - reach + 0.12) * (0.5 + scatter(k, 5) * 1.5) };
  });
}

export function plateUnder(plates: readonly Plate[], at: Spot) {
  let nearest = 0;
  let other = 0;
  let first = -2;
  let second = -2;
  for (let k = 0; k < plates.length; k++) {
    const near = dot(plates[k], at);
    if (near > first) {
      second = first;
      other = nearest;
      first = near;
      nearest = k;
    } else if (near > second) {
      second = near;
      other = k;
    }
  }
  return { plate: nearest, other, seam: first - second };
}

export function ontoCrack(plates: readonly Plate[], at: Spot): Spot {
  const { plate, other } = plateUnder(plates, at);
  const [a, b] = [plates[plate], plates[other]];
  const across = { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
  const slide = dot(at, across) / dot(across, across);
  const moved = { x: at.x - across.x * slide, y: at.y - across.y * slide, z: at.z - across.z * slide };
  const reach = Math.hypot(moved.x, moved.y, moved.z);
  return { x: moved.x / reach, y: moved.y / reach, z: moved.z / reach };
}

export function looseEdges(corners: readonly string[]): [number, number][] {
  const seen = new Map<string, [number, number]>();
  for (let t = 0; t < corners.length; t += 3)
    for (let e = 0; e < 3; e++) {
      const a = t + e;
      const b = t + ((e + 1) % 3);
      const back = `${corners[b]}|${corners[a]}`;
      if (seen.has(back)) seen.delete(back);
      else seen.set(`${corners[a]}|${corners[b]}`, [a, b]);
    }
  return [...seen.values()];
}
