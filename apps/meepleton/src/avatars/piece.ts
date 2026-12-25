import type { Emblem } from './livery.ts';

export type Vec = readonly [number, number, number];
export type Form = 'slab' | 'ball' | 'bead' | 'drum' | 'dome' | 'ring' | 'gem' | 'blade' | 'drape' | 'turned' | 'plate' | 'quill';
export type Piece = { form: Form; color: string; at: Vec; size: Vec; turn?: Vec; taper?: number; sway?: number; metal?: boolean; glow?: boolean; shape?: readonly (readonly [number, number])[] };

export const HIP = { x: 0.066, y: 0.26 };
export const SHOULDER = { x: 0.142, y: 0.44 };
export const NECK = 0.485;
export const HAND: Vec = [0, -0.24, 0.05];
export const CLOAK_PIN: Vec = [0, 0.465, -0.07];
export const SKULL: { at: Vec; size: Vec } = { at: [0, 0.12, 0], size: [0.215, 0.235, 0.21] };
export const BULGE = 0.8;

const piece = (form: Form) => (color: string, at: Vec, size: Vec, turn?: Vec): Piece => ({ form, color, at, size, turn });

export const slab = piece('slab');
export const ball = piece('ball');
export const bead = piece('bead');
export const dome = piece('dome');
export const ring = piece('ring');
export const gem = piece('gem');
export const drum = (color: string, at: Vec, size: Vec, taper = 1, turn?: Vec): Piece => ({ form: 'drum', color, at, size, taper, turn });

export const mirror = (p: Piece): Piece => ({ ...p, at: [-p.at[0], p.at[1], p.at[2]], turn: p.turn && [p.turn[0], -p.turn[1], -p.turn[2]] });
export const pair = (...pieces: Piece[]): Piece[] => pieces.flatMap((p) => [p, mirror(p)]);

export function tip(pieces: readonly Piece[], angle: number, pivot: Vec = SKULL.at): Piece[] {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return pieces.map((p) => {
    const y = p.at[1] - pivot[1];
    const z = p.at[2] - pivot[2];
    const [x = 0, turnY = 0, turnZ = 0] = p.turn ?? [];
    return { ...p, at: [p.at[0], pivot[1] + y * c - z * s, pivot[2] + y * s + z * c], turn: [x + angle, turnY, turnZ] };
  });
}

export function faceDepth(x: number, y: number): number {
  const power = 2 / BULGE;
  const [w, h, d] = SKULL.size;
  const left = 1 - Math.abs((x * 2) / w) ** power - Math.abs(((y - SKULL.at[1]) * 2) / h) ** power;
  return (d / 2) * Math.max(0, left) ** (1 / power);
}

export function stroke(color: string, points: readonly (readonly [number, number])[], thick: number, proud = 0.004): Piece[] {
  return points.slice(1).map(([x, y], k) => {
    const [px, py] = points[k];
    const mx = (x + px) / 2;
    const my = (y + py) / 2;
    return bead(color, [mx, my, faceDepth(mx, my) + proud], [Math.hypot(x - px, y - py) + thick * 0.7, thick, 0.012], [0, mx * 6, Math.atan2(y - py, x - px)]);
  });
}

const PLATES: Record<Emblem, (color: string) => Piece[]> = {
  star: (color) => [gem(color, [0, 0, 0], [0.3, 1, 0.2]), gem(color, [0, 0, 0], [0.3, 0.9, 0.2], [0, 0, Math.PI / 2]), bead(color, [0, 0, 0], [0.44, 0.44, 0.24])],
  crown: (color) => [slab(color, [0, -0.26, 0], [0.86, 0.24, 0.2]), ...pair(drum(color, [0.34, 0.08, 0], [0.26, 0.54, 0.2], 0.1, [0, 0, -0.16])), drum(color, [0, 0.14, 0], [0.32, 0.66, 0.2], 0.1)],
  moon: (color) => [-1.1, -0.55, 0, 0.55, 1.1].map((a) => bead(color, [-Math.cos(a) * 0.36 + 0.1, Math.sin(a) * 0.4, 0], [0.34 - Math.abs(a) * 0.12, 0.32, 0.2], [0, 0, -a])),
  leaf: (color) => [bead(color, [0.04, 0.12, 0], [0.5, 0.78, 0.2], [0, 0, -0.6]), drum(color, [-0.22, -0.3, 0], [0.1, 0.5, 0.16], 0.6, [0, 0, -0.6])],
  flame: (color) => [bead(color, [0, -0.2, 0], [0.62, 0.54, 0.22]), drum(color, [0.02, 0.16, 0], [0.46, 0.72, 0.2], 0.05, [0, 0, 0.12]), drum(color, [-0.22, 0.02, 0], [0.24, 0.46, 0.18], 0.05, [0, 0, 0.3])],
  tower: (color) => [slab(color, [0, -0.1, 0], [0.5, 0.7, 0.2]), slab(color, [0, 0.24, 0], [0.76, 0.18, 0.22]), ...[-0.29, 0, 0.29].map((x) => slab(color, [x, 0.4, 0], [0.18, 0.2, 0.2]))],
};

export function emblemPieces(emblem: Emblem, color: string, at: Vec, size: number, back = false): Piece[] {
  const side = back ? -1 : 1;
  return PLATES[emblem](color).map((p) => ({
    ...p,
    at: [at[0] + p.at[0] * size * side, at[1] + p.at[1] * size, at[2] + p.at[2] * size],
    size: [p.size[0] * size, p.size[1] * size, p.size[2] * size],
    turn: [0, 0, (p.turn?.[2] ?? 0) * side],
  }));
}
