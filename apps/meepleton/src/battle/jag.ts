export type JagNode = { x: number; y: number; z: number; width: number };
export type Jag = { trunk: JagNode[]; branches: JagNode[][] };

const TRUNK_TOP = 0.2, TRUNK_FOOT = 0.09, BRANCH_FLOOR = 0.3;

function branchFrom(rng: () => number, root: JagNode, lean: number): JagNode[] {
  const width = root.width * 0.62, heading = lean > 0 ? 0 : Math.PI;
  const branch: JagNode[] = [{ ...root, width }];
  const joints = 2 + Math.floor(rng() * 3);
  let { x, y, z } = root;
  for (let k = 1; k <= joints; k++) {
    const swing = heading + (rng() - 0.5) * 1.6, step = 0.55 + rng() * 0.75;
    x += Math.cos(swing) * step;
    z += Math.sin(swing) * step;
    y -= k % 2 ? 0.25 + rng() * 0.4 : 0.8 + rng() * 0.7;
    if (y <= BRANCH_FLOOR) break;
    branch.push({ x, y, z, width: width * (1 - k / (joints + 0.6)) });
  }
  return branch;
}

export function jaggedBolt(rng: () => number, height: number): Jag {
  const joints = Math.max(7, Math.round(height * 1.15)), trunk: JagNode[] = [];
  let side = rng() < 0.5 ? -1 : 1;
  for (let k = 0; k <= joints; k++) {
    const down = k / joints, taper = Math.min(1, (1 - down) * 3), sway = k === joints ? 0 : (0.35 + rng() * 0.6) * taper;
    const crook = k % 2 ? 0.78 : 0.22;
    trunk.push({
      x: k === joints ? 0 : side * sway,
      y: k === 0 ? height : k === joints ? 0 : height * (1 - (k - 0.5 + crook) / joints),
      z: k === joints ? 0 : (rng() - 0.5) * 1.1 * taper,
      width: TRUNK_TOP + (TRUNK_FOOT - TRUNK_TOP) * down,
    });
    if (rng() < 0.88) side = -side;
  }
  const wanted = 3 + Math.floor(rng() * 3), branches: JagNode[][] = [];
  for (let k = 0; k < wanted; k++) {
    const root = trunk[2 + Math.floor(((k + rng() * 0.8) / wanted) * (joints - 5))];
    branches.push(branchFrom(rng, root, Math.sign(root.x) || 1));
  }
  return { trunk, branches };
}
