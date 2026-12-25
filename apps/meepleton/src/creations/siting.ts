export type Plot = { i: number; j: number };

export type Land = {
  size: number;
  ours(i: number, j: number): boolean;
  open(i: number, j: number): boolean;
  clear(i: number, j: number): boolean;
};

export type Wants = { hearth: Plot; town: number; water: Plot | null; rival: Plot | null };

const MARGIN = 3, NEAREST = 5, STRAY = 8, SHORE = 3;

const apart = (a: Plot, i: number, j: number) => Math.hypot(a.i - i, a.j - j);

function fits(land: Land, i: number, j: number, reach: number): boolean {
  for (let a = -reach - 1; a <= reach + 1; a++) for (let c = -reach - 1; c <= reach + 1; c++) {
    const inside = Math.max(Math.abs(a), Math.abs(c)) <= reach;
    if (inside ? !land.open(i + a, j + c) || !land.ours(i + a, j + c) : !land.clear(i + a, j + c)) return false;
  }
  return true;
}

function elbowRoom(land: Land, i: number, j: number): number {
  let room = 0;
  for (let a = -4; a <= 4; a++) for (let c = -4; c <= 4; c++) if (land.clear(i + a, j + c)) room++;
  return room / 81;
}

export function chooseSite(land: Land, { hearth, town, water, rival }: Wants): Plot | null {
  const ideal = Math.max(NEAREST + 3, town + 1.5);
  let best: Plot | null = null, bestScore = Number.NEGATIVE_INFINITY;
  for (let j = MARGIN; j < land.size - MARGIN; j++) for (let i = MARGIN; i < land.size - MARGIN; i++) {
    const far = apart(hearth, i, j);
    if (far < NEAREST || far > ideal + STRAY || !fits(land, i, j, 1)) continue;
    let score = elbowRoom(land, i, j) * 5 - Math.abs(far - ideal) * (water ? 0.35 : 0.9);
    if (water) score -= Math.max(0, apart(water, i, j) - SHORE) * 0.6;
    if (rival) score -= apart(rival, i, j) * 0.12;
    if (score <= bestScore) continue;
    bestScore = score;
    best = { i, j };
  }
  return best;
}

export function choosePit(land: Land, site: Plot, hearth: Plot): Plot | null {
  let best: Plot | null = null, bestScore = Number.NEGATIVE_INFINITY;
  for (let a = -6; a <= 6; a++) for (let c = -6; c <= 6; c++) {
    const i = site.i + a, j = site.j + c, far = Math.hypot(a, c);
    if (far < 3.5 || far > 6.5 || i < 2 || j < 2 || i > land.size - 3 || j > land.size - 3 || !fits(land, i, j, 0)) continue;
    const score = Math.min(apart(hearth, i, j), 16) - Math.abs(far - 4.6);
    if (score <= bestScore) continue;
    bestScore = score;
    best = { i, j };
  }
  return best;
}
