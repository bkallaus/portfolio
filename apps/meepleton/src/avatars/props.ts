import { shade } from './dye.ts';
import { bead, dome, drum, gem, type Piece, ring, slab, type Vec } from './piece.ts';
import type { Grip, Load } from './pose.ts';

type Sculpt = () => Piece[];
type Burden = { hold: Load; at: Vec; pieces: Sculpt };

const ASH = '#8f6a48';
const OAK = '#6a4a34';
const STEEL = '#a9aeb2';
const IRON = '#6f747a';
const STRAW = '#cfae6a';
const TWINE = '#d9ccae';

const haft = (length: number, below: number, thick = 0.026): Piece[] => [
  drum(ASH, [0, length / 2 - below, 0], [thick, length, thick]),
  drum(OAK, [0, 0, 0], [thick * 1.25, 0.09, thick * 1.25]),
];

export const TOOLS: Record<string, Sculpt> = {
  axe: () => [
    ...haft(0.42, 0.1),
    slab(IRON, [0, 0.27, 0.006], [0.04, 0.06, 0.05]),
    slab(STEEL, [0, 0.27, 0.05], [0.028, 0.09, 0.06]),
    drum(STEEL, [0, 0.27, 0.088], [0.17, 0.05, 0.026], 0.5, [-Math.PI / 2, 0, Math.PI / 2]),
  ],
  hammer: () => [...haft(0.32, 0.08), slab(IRON, [0, 0.235, 0], [0.07, 0.075, 0.13]), slab(STEEL, [0, 0.235, 0.068], [0.078, 0.083, 0.024]), slab(STEEL, [0, 0.235, -0.068], [0.078, 0.083, 0.024])],
  pick: () => [
    ...haft(0.42, 0.1),
    slab(IRON, [0, 0.31, 0], [0.042, 0.055, 0.06]),
    drum(STEEL, [0, 0.303, 0.09], [0.042, 0.15, 0.034], 0.15, [Math.PI / 2 + 0.22, 0, 0]),
    drum(STEEL, [0, 0.303, -0.09], [0.042, 0.15, 0.034], 0.15, [-Math.PI / 2 - 0.22, 0, 0]),
  ],
  hoe: () => [...haft(0.56, 0.12, 0.022), slab(IRON, [0, 0.425, 0.035], [0.1, 0.024, 0.09], [0.35, 0, 0])],
  rake: () => [...haft(0.58, 0.12, 0.022), slab(OAK, [0, 0.45, 0.01], [0.2, 0.028, 0.03]), ...[-0.08, -0.04, 0, 0.04, 0.08].map((x) => drum(IRON, [x, 0.435, 0.04], [0.013, 0.07, 0.013], 0.4, [Math.PI / 2, 0, 0]))],
  pole: () => [drum(OAK, [0, 0.27, 0], [0.024, 0.96, 0.024]), drum(IRON, [0, 0.735, 0], [0.05, 0.03, 0.05], 1.3), gem('#ffd98a', [0, 0.785, 0], [0.056, 0.07, 0.056])],
  rod: () => [drum(ASH, [0, 0.28, 0], [0.02, 0.72, 0.02], 0.35), drum(OAK, [0, -0.02, 0], [0.028, 0.14, 0.028]), bead(STEEL, [0, 0.07, 0.022], [0.036, 0.036, 0.03])],
  lute: () => [
    bead('#8f5a38', [0.06, -0.015, 0.05], [0.19, 0.15, 0.075], [0, 0, 0.3]),
    bead('#c49a63', [0.06, -0.015, 0.082], [0.16, 0.122, 0.022], [0, 0, 0.3]),
    drum('#33241f', [0.055, -0.014, 0.094], [0.045, 0.006, 0.045], 1, [Math.PI / 2, 0, 0]),
    slab(OAK, [0.21, 0.035, 0.06], [0.2, 0.028, 0.026], [0, 0, 0.32]),
    slab('#4a332a', [0.315, 0.075, 0.056], [0.05, 0.045, 0.024], [0, 0, 0.6]),
  ],
  cane: () => [drum(OAK, [0, -0.02, 0], [0.024, 0.4, 0.024], 1.3), bead(ASH, [0, 0.19, 0.012], [0.05, 0.044, 0.062])],
  sword: () => [slab('#c4a273', [0, 0.17, 0], [0.036, 0.24, 0.016]), drum('#c4a273', [0, 0.31, 0], [0.036, 0.05, 0.016], 0.1), slab(ASH, [0, 0.04, 0], [0.11, 0.024, 0.026]), drum(OAK, [0, 0, 0], [0.022, 0.07, 0.022])],
};

const GRIPS: Record<string, Grip> = { axe: 'swing', hammer: 'swing', pick: 'swing', hoe: 'swing', rake: 'swing', pole: 'staff', cane: 'staff', rod: 'rod', lute: 'lute', sword: 'toy' };
export const gripOf = (tool: string | null): Grip => (tool ? (GRIPS[tool] ?? 'swing') : 'none');

const FRONT: Vec = [0, 0.33, 0.2];
const CROWN: Vec = [0, 0.77, 0.01];
export const LOADS: Record<string, Burden> = {
  log: {
    hold: 'overhead',
    at: CROWN,
    pieces: () => [
      drum('#6f4f38', [0, 0.05, 0], [0.13, 0.52, 0.13], 0.94, [0, 0, Math.PI / 2]),
      ...[-0.262, 0.262].map((x) => drum('#d0a878', [x, 0.05, 0], [0.11, 0.012, 0.11], 1, [0, 0, Math.PI / 2])),
      drum('#6f4f38', [0.08, 0.12, 0.02], [0.05, 0.07, 0.05], 0.8, [0.3, 0, -0.4]),
      bead('#66794a', [-0.1, 0.105, 0.01], [0.13, 0.035, 0.1]),
    ],
  },
  stone: { hold: 'overhead', at: CROWN, pieces: () => [gem('#9a968e', [0, 0.075, 0], [0.24, 0.19, 0.2], [0.2, 0.4, 0.1]), gem('#8b877f', [0.05, 0.06, 0.03], [0.17, 0.15, 0.17], [0.5, 1, 0.3])] },
  wheat: {
    hold: 'front',
    at: FRONT,
    pieces: () => [
      ...[-0.06, -0.03, 0, 0.03, 0.06].map((x, k) => drum(k % 2 ? STRAW : shade(STRAW, 0.88), [x, 0.03, 0], [0.036, 0.3, 0.036], 1, [0.08 * (k - 2), 0, -x * 3.2])),
      ...[-0.1, -0.05, 0, 0.05, 0.1].map((x, k) => bead(k % 2 ? '#dcc07c' : STRAW, [x, 0.2 - Math.abs(x) * 0.3, 0], [0.045, 0.1, 0.045], [0, 0, -x * 4])),
      drum('#8c4038', [0, -0.01, 0], [0.13, 0.03, 0.08]),
    ],
  },
  fish: { hold: 'aloft', at: [-0.12, 0.74, 0.1], pieces: () => [bead('#7d98a4', [0, 0.02, 0], [0.24, 0.1, 0.06]), bead('#cfd3c8', [0, -0.002, 0.004], [0.2, 0.06, 0.056]), drum('#6a8490', [0.135, 0.02, 0], [0.1, 0.07, 0.02], 0.25, [0, 0, Math.PI / 2]), bead('#2a2024', [-0.085, 0.032, 0.026], [0.018, 0.018, 0.012])] },
  bucket: { hold: 'front', at: FRONT, pieces: () => [drum(ASH, [0, -0.03, 0], [0.17, 0.15, 0.17], 1.18), drum(IRON, [0, -0.07, 0], [0.166, 0.018, 0.166]), drum(IRON, [0, 0.014, 0], [0.178, 0.018, 0.178]), drum('#7fa3b4', [0, 0.042, 0], [0.145, 0.01, 0.145]), ring(IRON, [0, 0.06, 0], [0.17, 0.17, 0.014])] },
  bindle: { hold: 'shoulder', at: [-0.17, 0.5, -0.02], pieces: () => [drum(ASH, [0, 0.04, -0.03], [0.022, 0.5, 0.022], 1, [-0.95, 0, 0]), bead('#8c4038', [0, 0.16, -0.23], [0.17, 0.16, 0.17]), drum('#a85a4a', [0, 0.235, -0.24], [0.06, 0.05, 0.06], 1.6), bead('#cfc3a8', [0.05, 0.17, -0.19], [0.05, 0.05, 0.05])] },
  sapling: { hold: 'front', at: FRONT, pieces: () => [drum('#a2664a', [0, -0.04, 0], [0.13, 0.11, 0.13], 1.3), drum(OAK, [0, 0.06, 0], [0.02, 0.12, 0.02]), bead('#6b8a4e', [0, 0.14, 0], [0.15, 0.13, 0.15]), bead('#7f9c5c', [0.02, 0.2, 0.01], [0.09, 0.08, 0.09])] },
  flower: { hold: 'front', at: FRONT, pieces: () => [drum(TWINE, [0, -0.03, 0], [0.05, 0.09, 0.05], 1.4), ...[['#b8737f', -0.045, 0.07], ['#e3d3a6', 0, 0.1], ['#8f97b8', 0.045, 0.07], ['#a8483a', 0.01, 0.05]].map(([color, x, y], k) => bead(String(color), [Number(x), Number(y), k === 3 ? 0.04 : 0], [0.066, 0.06, 0.066])), bead('#66794a', [0, 0.03, 0], [0.11, 0.05, 0.09])] },
  basket: {
    hold: 'front',
    at: FRONT,
    pieces: () => [
      drum('#a37d50', [0, -0.03, 0], [0.21, 0.11, 0.17], 1.2),
      drum('#876440', [0, 0.024, 0], [0.222, 0.022, 0.18]),
      ring('#876440', [0, 0.05, 0], [0.19, 0.2, 0.02]),
      ...([['#a8483a', -0.05, 0.02], ['#e6dcc2', 0.02, 0.035], ['#84905a', 0.06, -0.015], ['#c08a44', -0.01, -0.035]] as const).map(([color, x, z]) => bead(color, [x, 0.045, z], [0.066, 0.06, 0.066])),
    ],
  },
};
export const holdOf = (load: string | null): Load => (load ? (LOADS[load]?.hold ?? 'front') : 'none');

const CANOPIES = ['#8f4038', '#b98f3e', '#3f6488', '#4f7358', '#b39a72', '#8a5a6c'];

export function umbrellaPieces(style: number): Piece[] {
  const color = CANOPIES[style % CANOPIES.length];
  return [
    drum(OAK, [0, 0.3, 0], [0.02, 0.7, 0.02]),
    dome(color, [0, 0.62, 0], [0.62, 0.17, 0.62]),
    drum(shade(color, 0.72), [0, 0.538, 0], [0.625, 0.014, 0.625]),
    bead(TWINE, [0, 0.72, 0], [0.036, 0.05, 0.036]),
  ];
}

export const CANOPY_COUNT = CANOPIES.length;

export const lanternPieces = (): Piece[] => [
  ring(IRON, [0, -0.03, 0], [0.05, 0.05, 0.01]),
  drum(IRON, [0, -0.064, 0], [0.085, 0.034, 0.085], 0.4),
  drum('#ffdc96', [0, -0.115, 0], [0.066, 0.075, 0.066]),
  ...[0, 1, 2, 3].map((k) => slab(IRON, [Math.sin((k * Math.PI) / 2 + 0.78) * 0.034, -0.115, Math.cos((k * Math.PI) / 2 + 0.78) * 0.034], [0.01, 0.08, 0.01])),
  drum(IRON, [0, -0.16, 0], [0.085, 0.022, 0.085], 0.9),
];
