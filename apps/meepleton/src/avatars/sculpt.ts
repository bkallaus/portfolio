import { lightness, mix, shade } from './dye.ts';
import type { Outfit } from './livery.ts';
import type { Expression, Temper } from './mood.ts';
import { ball, bead, dome, drum, emblemPieces, faceDepth, gem, HAND, HIP, mirror, pair, type Piece, ring, slab, stroke, tip, type Vec } from './piece.ts';
import type { Look } from './traits.ts';

export type Crown = 'hat' | 'hair' | 'wreath';

export const HAT_RISE: Record<Look['hat'], number> = { none: 0, helm: 0.06, hood: 0.03, antlers: 0.05, horns: 0.04, straw: 0.06, paperCrown: 0.02, bigHelm: 0.08 };

const IRON = '#767a80';
const STEEL = '#9ba1a6';
const BONE = '#d8ccb0';
const LEATHER = '#6d4a33';
const LINEN = '#d9ccae';
const INK = '#2a2024';
const BLOOM = ['#c98a96', '#e3d3a6', '#b06a72', '#9aa6c0'];
const SCARVES = ['#9c4238', '#b98f3e', '#47688f', '#55795a', '#a8737f', '#cfc3a8', '#6b5a86'];

const ruff = (color: string, y: number, w: number, d: number, size: number): Piece[] =>
  Array.from({ length: 8 }, (_, k) => {
    const a = (k / 8) * Math.PI * 2;
    return bead(k % 2 ? shade(color, 0.86) : color, [Math.sin(a) * w, y - Math.cos(a) * 0.012, Math.cos(a) * d], [size * 1.25, size, size * 1.1], [0, a, 0]);
  });

function skirt(look: Look, o: Outfit): Piece[] {
  if (look.gown)
    return [
      drum(o.trousers, [0, 0.13, 0], [0.31, 0.22, 0.25], 0.72),
      drum(o.tunic, [0, 0.2, 0], [0.33, 0.2, 0.265], 0.62),
      drum(o.trim, [0, 0.108, 0], [0.34, 0.022, 0.275]),
      drum(o.fold, [0, 0.036, 0], [0.32, 0.02, 0.26]),
    ];
  return [drum(o.tunic, [0, 0.235, 0], [0.32, 0.145, 0.27], 0.68), drum(o.trim, [0, 0.174, 0], [0.328, 0.02, 0.278])];
}

function keepsake(look: Look, o: Outfit): Piece[] {
  if (look.keepsake === 'satchel') return [drum(LEATHER, [0, 0.375, 0], [0.32, 0.03, 0.205], 1, [0, 0, 0.72]), slab(LEATHER, [0.145, 0.24, 0.02], [0.05, 0.09, 0.1], [0, 0, 0.1]), slab(shade(LEATHER, 0.75), [0.158, 0.262, 0.02], [0.045, 0.045, 0.106], [0, 0, 0.1])];
  if (look.keepsake === 'amulet') return [ring(o.metal, [0, 0.425, 0.085], [0.09, 0.09, 0.014], [-0.3, 0, 0]), gem('#5d8f8c', [0, 0.38, 0.106], [0.036, 0.044, 0.028])];
  if (look.keepsake === 'bandolier') return [drum(shade(LEATHER, 0.8), [0, 0.375, 0], [0.32, 0.042, 0.208], 1, [0, 0, -0.72]), ...[-0.055, 0, 0.055].map((x) => drum(['#8a4a42', '#5d8f8c', '#b98f3e'][Math.round(x / 0.055) + 1], [x, 0.37 - x * 0.8, 0.106], [0.024, 0.05, 0.024], 0.8))];
  if (look.keepsake === 'shield') return [drum(o.metal, [0, 0.36, -0.135], [0.25, 0.022, 0.25], 1, [Math.PI / 2, 0, 0]), drum(o.livery.primary, [0, 0.36, -0.143], [0.222, 0.026, 0.222], 1, [-Math.PI / 2, 0, 0]), slab(o.lining, [0, 0.36, -0.156], [0.05, 0.2, 0.01]), slab(o.lining, [0, 0.36, -0.156], [0.2, 0.05, 0.01]), dome(o.metal, [0, 0.36, -0.166], [0.07, 0.03, 0.07], [-Math.PI / 2, 0, 0])];
  return [];
}

function tradeGear(look: Look, o: Outfit): Piece[] {
  if (look.role === 'builder')
    return [
      slab('#8a6a48', [0, 0.232, 0.112], [0.15, 0.15, 0.02], [-0.3, 0, 0]),
      slab('#8a6a48', [0, 0.375, 0.094], [0.13, 0.12, 0.016], [0.08, 0, 0]),
      slab(shade('#8a6a48', 0.72), [0, 0.225, 0.126], [0.08, 0.05, 0.016], [-0.3, 0, 0]),
      ...pair(slab(LEATHER, [0.115, 0.268, 0.055], [0.05, 0.058, 0.05])),
      drum('#a08258', [-0.145, 0.25, -0.02], [0.018, 0.13, 0.018]),
      slab(IRON, [-0.145, 0.315, -0.02], [0.03, 0.035, 0.08]),
    ];
  if (look.role === 'woodcutter')
    return [
      ...ruff(o.fur, 0.468, 0.112, 0.084, 0.062),
      ...(look.cloak || look.keepsake === 'shield'
        ? []
        : [drum(LEATHER, [0.03, 0.37, -0.125], [0.085, 0.2, 0.075], 1.12, [0, 0, 0.32]), ...[-0.02, 0.012].map((x) => drum('#b08a5a', [x - 0.012, 0.49, -0.125], [0.03, 0.08, 0.03], 0.35, [0, 0, 0.32]))]),
    ];
  if (look.role === 'miner') return [slab(shade(LEATHER, 0.85), [0, 0.385, 0.09], [0.17, 0.13, 0.024], [0.06, 0, 0]), ...pair(bead(o.metal, [0.06, 0.42, 0.102], [0.02, 0.02, 0.014]), bead(o.metal, [0.06, 0.35, 0.104], [0.02, 0.02, 0.014]))];
  return [drum(o.livery.primary, [0, 0.468, 0.004], [0.21, 0.045, 0.17], 0.66), bead(o.livery.primary, [0, 0.442, 0.094], [0.05, 0.045, 0.034]), slab(o.livery.primary, [0.016, 0.405, 0.1], [0.032, 0.06, 0.012], [0, 0, 0.2])];
}

export function bodyPieces(look: Look, o: Outfit, winter: boolean): Piece[] {
  const child = look.stage === 'child';
  const warm = SCARVES[look.id % SCARVES.length];
  return [
    ...skirt(look, o),
    drum(o.tunic, [0, 0.37, 0], [0.265, 0.17, 0.185], 1.28),
    ball(o.tunic, [0, 0.435, 0], [0.285, 0.1, 0.18]),
    drum(o.belt, [0, 0.3, 0], [0.236, 0.036, 0.178]),
    slab(o.metal, [0, 0.3, 0.09], [0.046, 0.044, 0.018]),
    slab(look.role === 'builder' ? o.shirt : o.trim, [0, 0.425, 0.084], [0.075, 0.075, 0.016], [0.14, 0, 0]),
    drum(look.skin, [0, 0.49, 0.004], [0.09, 0.06, 0.09]),
    drum(o.livery.primary, [0, 0.47, 0], [0.156, 0.036, 0.138], 0.82),
    ...(child ? [] : tradeGear(look, o)),
    ...(child || look.cloak || (look.role !== 'miner' && look.role !== 'woodcutter') ? [] : [slab(o.livery.primary, [0, 0.23, 0.112], [0.085, 0.14, 0.016], [-0.3, 0, 0]), slab(o.metal, [0, 0.168, 0.135], [0.09, 0.016, 0.016], [-0.3, 0, 0])]),
    ...(look.cloak && look.role !== 'woodcutter' ? ruff(o.fur, 0.466, 0.108, 0.08, 0.05) : []),
    ...(look.cloak ? [bead(o.metal, [0.055, 0.45, 0.098], [0.034, 0.034, 0.02])] : []),
    ...keepsake(look, o),
    ...(winter ? [ball(warm, [0, 0.486, 0.004], [0.17, 0.07, 0.16]), slab(shade(warm, 0.85), [0.04, 0.4, 0.112], [0.045, 0.13, 0.018], [0.05, 0, 0.12]), slab(LINEN, [0.047, 0.342, 0.116], [0.047, 0.022, 0.02], [0.05, 0, 0.12])] : []),
  ];
}

export function armPieces(look: Look, o: Outfit): Piece[] {
  const child = look.stage === 'child';
  const bare = !child && (look.role === 'farmer' || look.role === 'builder');
  const gloved = !child && look.role === 'miner';
  const sleeve = look.id % 2 ? o.shirt : o.tunic;
  const palm = gloved ? '#4d382b' : look.skin;
  const heft = gloved ? 1.18 : 1;
  return [
    ball(o.tunic, [0, 0, 0], [0.105, 0.1, 0.11]),
    drum(sleeve, [0, -0.062, 0], [0.09, 0.11, 0.094], 0.92),
    drum(bare ? look.skin : sleeve, [0, -0.152, 0.018], [0.082, 0.11, 0.084], bare ? 1 : 0.92, [-0.35, 0, 0]),
    drum(bare ? o.shirt : gloved ? palm : o.belt, [0, bare ? -0.122 : -0.192, bare ? 0.006 : 0.03], [0.1, bare ? 0.034 : 0.044, 0.1], 0.9, [-0.35, 0, 0]),
    ball(palm, HAND, [0.084 * heft, 0.084 * heft, 0.09 * heft]),
    bead(palm, [0, HAND[1] + 0.006, HAND[2] + 0.044], [0.034, 0.05, 0.034]),
    ...(gloved ? [dome(IRON, [0, 0.034, 0], [0.145, 0.07, 0.145]), drum(o.metal, [0, 0.002, 0], [0.148, 0.014, 0.148])] : []),
    ...(look.role === 'woodcutter' && !child ? [drum(LEATHER, [0, -0.156, 0.02], [0.096, 0.07, 0.096], 0.86, [-0.35, 0, 0])] : []),
  ];
}

export function legPieces(look: Look, o: Outfit): Piece[] {
  const boot = look.role === 'miner' && look.stage !== 'child' ? shade(o.boots, 0.8) : o.boots;
  return [
    look.gown ? drum(o.trousers, [0, -0.1, 0], [0.09, 0.1, 0.1]) : drum(o.trousers, [0, -0.08, 0], [0.1, 0.13, 0.1], 0.94),
    drum(boot, [0, -0.17, 0], [0.108, 0.1, 0.118], 1.08),
    drum(look.stage === 'child' ? shade(boot, 1.2) : o.fur, [0, -0.118, 0], [0.122, 0.034, 0.132], 0.94),
    ball(boot, [0, -0.218, 0.024], [0.112, 0.08, 0.175]),
    slab(shade(boot, 0.6), [0, HIP.y * -1 + 0.012, 0.024], [0.112, 0.024, 0.176]),
  ];
}

export function cloakPieces(look: Look, o: Outfit): Piece[] {
  if (!look.cloak) return [];
  return [
    drum(o.cloak, [0, -0.155, -0.035], [0.31, 0.32, 0.12], 0.66),
    drum(o.lining, [0, -0.308, -0.035], [0.318, 0.022, 0.126]),
    ...emblemPieces(o.emblem, o.lining, [0, -0.15, -0.092], 0.15, true).map((p): Piece => ({ ...p, turn: [0.12, 0, p.turn?.[2] ?? 0] })),
  ];
}

function beard(look: Look): Piece[] {
  const { tint, skin } = look;
  const dim = shade(tint, 0.86);
  const whiskers = pair(bead(tint, [0.034, 0.066, 0.1], [0.07, 0.034, 0.036], [0, 0.35, -0.32]));
  const jaw = [ball(dim, [0, 0.026, 0.044], [0.185, 0.1, 0.13]), ...pair(bead(dim, [0.092, 0.085, 0.024], [0.034, 0.12, 0.07]))];
  if (look.beard === 'stubble') return [ball(mix(skin, tint, 0.4), [0, 0.045, 0.012], [0.196, 0.1, 0.19])];
  if (look.beard === 'moustache') return [...whiskers, ...pair(bead(tint, [0.066, 0.045, 0.09], [0.03, 0.05, 0.03], [0, 0, 0.3]))];
  if (look.beard === 'goatee') return [...whiskers, drum(tint, [0, -0.002, 0.088], [0.066, 0.08, 0.05], 1.9)];
  if (look.beard === 'full') return [...jaw, ...whiskers, ball(tint, [0, -0.012, 0.072], [0.135, 0.1, 0.09])];
  if (look.beard === 'long') return [...jaw, ...whiskers, drum(tint, [0, -0.07, 0.088], [0.15, 0.2, 0.08], 2.6, [-0.12, 0, 0])];
  if (look.beard === 'braided')
    return [...jaw, ...whiskers, ball(tint, [0, -0.01, 0.07], [0.13, 0.08, 0.085]), ...pair(bead(tint, [0.032, -0.055, 0.102], [0.045, 0.06, 0.045]), bead(dim, [0.034, -0.1, 0.11], [0.038, 0.055, 0.04]), drum('#c99a45', [0.034, -0.078, 0.107], [0.036, 0.014, 0.036]))];
  return [];
}

type Hairdo = { head: Piece[]; crest: Piece[] };

function hairdo(look: Look, o: Outfit): Hairdo {
  const { tint, skin } = look;
  const dark = shade(tint, 0.82);
  const cap = ball(tint, [0, 0.158, -0.024], [0.238, 0.205, 0.232]);
  const nape = ball(dark, [0, 0.085, -0.056], [0.205, 0.15, 0.13]);
  const shaved = ball(mix(skin, tint, 0.45), [0, 0.142, -0.018], [0.222, 0.21, 0.212]);
  const fringe = (side: number) => bead(tint, [0.035 * side, 0.212, 0.078], [0.13, 0.05, 0.06], [0.35, 0, -0.22 * side]);
  const styles: Record<Look['hair'], () => Hairdo> = {
    cropped: () => ({ head: [cap, nape, fringe(1)], crest: [bead(tint, [-0.03, 0.245, 0.03], [0.13, 0.05, 0.11], [0, 0, 0.12])] }),
    braids: () => ({
      head: [cap, nape, ...pair(bead(tint, [0.045, 0.205, 0.076], [0.09, 0.05, 0.05], [0.3, 0, -0.35]), ...[0, 1, 2].map((k) => bead(k % 2 ? dark : tint, [0.106 + k * 0.008, 0.062 - k * 0.055, 0.03 + k * 0.016], [0.056 - k * 0.006, 0.07, 0.056 - k * 0.006])), drum(o.metal, [0.122, -0.08, 0.062], [0.04, 0.016, 0.04]), bead(tint, [0.123, -0.104, 0.064], [0.034, 0.045, 0.034]))],
      crest: [],
    }),
    bowl: () => ({ head: [ball(tint, [0, 0.162, -0.012], [0.25, 0.2, 0.244]), nape, bead(tint, [0, 0.198, 0.088], [0.17, 0.052, 0.05]), ...pair(bead(tint, [0.108, 0.13, 0.03], [0.04, 0.11, 0.12]))], crest: [] }),
    ponytail: () => ({ head: [cap, nape, fringe(-1), drum(o.metal, [0, 0.19, -0.13], [0.05, 0.03, 0.05], 1, [1.1, 0, 0]), drum(tint, [0, 0.1, -0.175], [0.085, 0.2, 0.075], 1.7, [0.3, 0, 0])], crest: [bead(tint, [0, 0.215, -0.115], [0.09, 0.08, 0.07])] }),
    spikes: () => ({ head: [cap, nape], crest: [[-0.062, 0.05, 0.35], [0, 0.062, 0], [0.062, 0.05, -0.35], [-0.05, -0.03, 0.4], [0.02, -0.04, -0.1], [0.07, -0.035, -0.45]].map(([x, z, lean]) => drum(tint, [x, 0.255, z], [0.075, 0.1, 0.075], 0.12, [z * 4, 0, lean])) }),
    long: () => ({ head: [cap, drum(dark, [0, 0.055, -0.07], [0.235, 0.26, 0.115], 0.86), fringe(1), ...pair(drum(tint, [0.103, 0.055, 0.034], [0.05, 0.2, 0.07], 1.15))], crest: [] }),
    curls: () => ({ head: [cap, ...pair(bead(tint, [0.106, 0.13, 0.03], [0.085, 0.085, 0.085]), bead(dark, [0.1, 0.07, -0.02], [0.085, 0.085, 0.085])), bead(dark, [0, 0.075, -0.09], [0.13, 0.11, 0.1])], crest: [[-0.07, 0.232, 0.045], [0, 0.248, 0.066], [0.07, 0.232, 0.045], [-0.05, 0.258, -0.03], [0.05, 0.258, -0.03], [0, 0.236, -0.09]].map(([x, y, z]) => bead(tint, [x, y, z], [0.1, 0.09, 0.1])) }),
    mohawk: () => ({ head: [shaved], crest: [0, 1, 2, 3, 4].map((k) => slab(k % 2 ? tint : dark, [0, 0.262 - Math.abs(k - 1.4) * 0.018, 0.072 - k * 0.046], [0.042, 0.105, 0.06], [0.55 - k * 0.42, 0, 0])) }),
    bun: () => ({ head: [cap, nape, ...pair(bead(tint, [0.05, 0.2, 0.074], [0.1, 0.05, 0.05], [0.3, 0, -0.4]))], crest: [ball(tint, [0, 0.262, -0.078], [0.12, 0.1, 0.11]), drum(o.metal, [0, 0.262, -0.078], [0.012, 0.19, 0.012], 1, [0, 0, 1.2])] }),
    swept: () => ({ head: [cap, nape, bead(tint, [0.04, 0.213, 0.074], [0.14, 0.055, 0.07], [0.2, 0, -0.3])], crest: [ball(tint, [0.03, 0.246, 0.012], [0.2, 0.08, 0.19], [-0.2, 0, -0.25]), bead(tint, [0.09, 0.235, 0.05], [0.09, 0.055, 0.12], [0, 0.3, -0.5])] }),
    topknot: () => ({ head: [shaved, bead(tint, [0, 0.2, -0.03], [0.14, 0.12, 0.2])], crest: [drum(o.metal, [0, 0.262, -0.055], [0.05, 0.03, 0.05], 1, [-0.4, 0, 0]), bead(tint, [0, 0.3, -0.075], [0.085, 0.08, 0.085]), drum(tint, [0, 0.26, -0.13], [0.06, 0.12, 0.05], 1.6, [0.7, 0, 0])] }),
    bald: () => ({ head: look.stage === 'child' ? [bead(tint, [0.012, 0.242, 0.02], [0.05, 0.03, 0.05])] : [...pair(bead(tint, [0.103, 0.1, -0.02], [0.036, 0.07, 0.11])), bead(tint, [0, 0.09, -0.09], [0.18, 0.08, 0.05])], crest: [] }),
  };
  return styles[look.hair]();
}

export function headPieces(look: Look, o: Outfit): Piece[] {
  const { skin } = look;
  const ruddy = mix(skin, '#a8483a', 0.22);
  const ears = look.pointedEars ? pair(drum(skin, [0.128, 0.14, -0.008], [0.042, 0.1, 0.03], 0.15, [0.1, 0, -1.02])) : pair(bead(skin, [0.108, 0.115, -0.004], [0.034, 0.052, 0.04]));
  return [
    ball(skin, [0, 0.12, 0], [0.215, 0.235, 0.21]),
    ball(skin, [0, 0.048, 0.016], [0.172, 0.085, 0.165]),
    ...ears,
    bead(ruddy, [0, 0.1, faceDepth(0, 0.1) + 0.006], [0.04, 0.046, 0.042], [-0.2, 0, 0]),
    ...beard(look),
    ...hairdo(look, o).head,
    ...(look.keepsake === 'bandage' ? [drum('#e2d8c2', [0, 0.196, -0.004], [0.226, 0.034, 0.222], 0.96, [-0.12, 0, 0.1])] : []),
    ...(look.keepsake === 'flower' ? [0, 1, 2, 3, 4].map((k): Piece => bead(BLOOM[look.id % 4], [0.104 + Math.cos(k * 1.257) * 0.02, 0.182 + Math.sin(k * 1.257) * 0.02, 0.05], [0.026, 0.026, 0.02])).concat(bead('#d9b45a', [0.108, 0.182, 0.058], [0.02, 0.02, 0.02])) : []),
  ];
}

function hat(look: Look, o: Outfit): Piece[] {
  const { primary } = o.livery;
  switch (look.hat) {
    case 'helm':
      return tip([
        dome(STEEL, [0, 0.253, -0.006], [0.262, 0.125, 0.268]),
        drum(o.metal, [0, 0.194, -0.004], [0.276, 0.026, 0.282]),
        slab(primary, [0, 0.318, -0.02], [0.03, 0.075, 0.2]),
        slab(shade(primary, 0.8), [0, 0.268, -0.135], [0.03, 0.12, 0.05], [0.3, 0, 0]),
        ...pair(slab(STEEL, [0.118, 0.14, 0.0], [0.022, 0.09, 0.075], [0, 0, 0.08])),
        slab(o.metal, [0, 0.192, 0.138], [0.03, 0.05, 0.022]),
      ], -0.12);
    case 'hood':
      return tip([
        ball('#56684a', [0, 0.145, -0.036], [0.27, 0.25, 0.236]),
        drum('#56684a', [0, 0.27, -0.078], [0.17, 0.14, 0.17], 0.14, [-0.75, 0, 0]),
        ring('#434f3a', [0, 0.135, 0.05], [0.262, 0.285, 0.05], [-0.16, 0, 0]),
        bead(o.metal, [0, 0.27, 0.06], [0.028, 0.028, 0.02]),
      ], -0.06);
    case 'antlers':
      return tip([
        dome('#6b5140', [0, 0.25, -0.006], [0.256, 0.12, 0.262]),
        ...ruff('#8b7058', 0.2, 0.114, 0.118, 0.05),
        ...pair(drum(BONE, [0.115, 0.305, -0.015], [0.026, 0.13, 0.026], 0.8, [0, 0, -0.95]), drum(BONE, [0.182, 0.375, -0.02], [0.022, 0.11, 0.022], 0.5, [0, 0, -0.15]), drum(BONE, [0.135, 0.36, -0.01], [0.018, 0.08, 0.018], 0.4, [0.3, 0, 0.15])),
      ], -0.12);
    case 'horns':
      return tip([
        dome(IRON, [0, 0.252, -0.006], [0.262, 0.125, 0.268]),
        drum('#8a6240', [0, 0.196, -0.004], [0.278, 0.034, 0.284]),
        slab('#8a6240', [0, 0.27, -0.006], [0.034, 0.105, 0.276]),
        ...pair(drum(shade(BONE, 0.85), [0.15, 0.232, -0.01], [0.058, 0.07, 0.058], 0.8, [0, 0, -1.25]), drum(BONE, [0.196, 0.282, -0.01], [0.046, 0.12, 0.046], 0.12, [0, 0, -0.22])),
        drum(o.metal, [0, 0.224, 0.142], [0.066, 0.034, 0.066], 0.9, [Math.PI / 2, 0, 0]),
        bead('#f4dc9a', [0, 0.224, 0.158], [0.044, 0.044, 0.026]),
      ], -0.12);
    case 'straw':
      return tip([
        drum('#c4a160', [0, 0.214, -0.01], [0.44, 0.022, 0.43], 0.93),
        drum('#a98647', [0, 0.2, -0.01], [0.4, 0.014, 0.39], 1.05),
        drum('#cfae6e', [0, 0.268, -0.01], [0.24, 0.11, 0.236], 0.76),
        drum(primary, [0, 0.236, -0.01], [0.246, 0.032, 0.242], 0.95),
        ...[0, 1].map((k) => slab('#dcc486', [0.118, 0.27 + k * 0.012, 0.03 - k * 0.03], [0.012, 0.09, 0.012], [0.2, 0, -0.5 - k * 0.3])),
      ], -0.27);
    case 'paperCrown':
      return tip([
        drum('#d8c48e', [0, 0.222, -0.01], [0.226, 0.046, 0.222], 1.06),
        ...Array.from({ length: 7 }, (_, k) => {
          const a = (k / 7) * Math.PI * 2;
          return drum('#d8c48e', [Math.sin(a) * 0.106, 0.262, Math.cos(a) * 0.104 - 0.01], [0.062, 0.06, 0.03], 0.05, [0, a, 0]);
        }),
        bead('#9c4238', [0, 0.226, 0.108], [0.03, 0.03, 0.016]),
      ], -0.1);
    case 'bigHelm':
      return tip([
        dome(STEEL, [0, 0.25, -0.006], [0.31, 0.17, 0.31]),
        drum(o.metal, [0, 0.172, -0.004], [0.324, 0.028, 0.324]),
        slab(primary, [0, 0.345, -0.02], [0.034, 0.08, 0.2]),
      ], -0.2).map((p) => ({ ...p, turn: [p.turn?.[0] ?? 0, p.turn?.[1] ?? 0, (p.turn?.[2] ?? 0) + 0.12] as Vec }));
    default:
      return [];
  }
}

export function crownPieces(look: Look, o: Outfit, crown: Crown): Piece[] {
  const { crest } = hairdo(look, o);
  if (crown === 'hat' && look.hat !== 'none') return hat(look, o);
  if (crown !== 'wreath') return crest;
  const jewels = Array.from({ length: 9 }, (_, k) => {
    const a = (k / 9) * Math.PI * 2;
    const at: Vec = [Math.sin(a) * 0.118, 0.212, Math.cos(a) * 0.116 - 0.01];
    return look.gown ? bead(BLOOM[k % 3], at, [0.044, 0.04, 0.044]) : gem(k % 3 ? o.metal : '#9c4238', at, [0.034, 0.052, 0.034]);
  });
  return [...crest, ...tip([drum(look.gown ? '#6b7f52' : o.metal, [0, 0.205, -0.01], [0.24, 0.022, 0.236]), ...jewels], -0.1)];
}

type Brow = { inner: number; outer: number; lift: number };
const BROWS: Record<Temper, readonly [Brow, Brow]> = {
  level: [{ inner: 0, outer: 0, lift: 0 }, { inner: 0, outer: 0, lift: 0 }],
  stern: [{ inner: -0.014, outer: 0.004, lift: -0.004 }, { inner: -0.014, outer: 0.004, lift: -0.004 }],
  soft: [{ inner: 0.005, outer: -0.005, lift: 0.007 }, { inner: 0.005, outer: -0.005, lift: 0.007 }],
  worried: [{ inner: 0.012, outer: -0.008, lift: 0.002 }, { inner: 0.012, outer: -0.008, lift: 0.002 }],
  cocked: [{ inner: -0.006, outer: 0.002, lift: -0.002 }, { inner: 0.002, outer: 0.004, lift: 0.014 }],
  merry: [{ inner: 0, outer: -0.004, lift: 0.009 }, { inner: 0, outer: -0.004, lift: 0.009 }],
};
const FELT_BROWS: Partial<Record<Expression, Brow>> = {
  angry: { inner: -0.021, outer: 0.009, lift: -0.004 },
  scared: { inner: 0.018, outer: -0.008, lift: 0.012 },
  awed: { inner: 0.004, outer: 0, lift: 0.022 },
  hurt: { inner: -0.014, outer: 0.002, lift: -0.008 },
  glum: { inner: 0.016, outer: -0.01, lift: 0 },
  happy: { inner: 0, outer: -0.005, lift: 0.013 },
  sleepy: { inner: 0.002, outer: -0.004, lift: 0.004 },
};
const MOUTHS: Record<Exclude<Expression, 'neutral' | 'happy' | 'awed'> | Temper, readonly (readonly [number, number])[]> = {
  level: [[-0.026, 0.004], [-0.01, -0.002], [0.01, -0.002], [0.026, 0.004]],
  stern: [[-0.028, -0.007], [0, 0.002], [0.028, -0.007]],
  soft: [[-0.028, 0.008], [-0.01, -0.003], [0.01, -0.003], [0.028, 0.008]],
  worried: [[-0.022, -0.003], [-0.006, 0.003], [0.008, -0.002], [0.022, 0.002]],
  cocked: [[-0.026, -0.004], [0.004, -0.003], [0.03, 0.01]],
  merry: [[-0.032, 0.009], [-0.014, -0.004], [0.014, -0.004], [0.032, 0.009]],
  angry: [[-0.03, -0.01], [-0.012, 0.003], [0.012, 0.003], [0.03, -0.01]],
  scared: [[-0.03, -0.006], [-0.015, 0.005], [0, -0.005], [0.015, 0.005], [0.03, -0.006]],
  sleepy: [[-0.012, 0], [0.012, 0]],
  hurt: [[-0.028, 0.004], [-0.01, -0.005], [0.008, 0.005], [0.028, -0.006]],
  glum: [[-0.026, -0.01], [0, 0.003], [0.026, -0.01]],
};
const EYE = { x: 0.045, y: 0.136 };

function eye(look: Look, expression: Expression, blink: boolean): Piece[] {
  const { x, y } = EYE;
  const z = faceDepth(x, y);
  const lash = INK;
  const big = look.stage === 'child' ? 1.16 : 1;
  if (blink) return stroke(lash, [[x - 0.026, y + 0.002], [x, y - 0.008], [x + 0.026, y + 0.002]], 0.012);
  if (expression === 'happy') return stroke(lash, [[x - 0.027, y - 0.007], [x, y + 0.012], [x + 0.027, y - 0.007]], 0.014);
  if (expression === 'hurt') return [...stroke(lash, [[x - 0.022, y], [x + 0.022, y + 0.018]], 0.013), ...stroke(lash, [[x - 0.022, y], [x + 0.022, y - 0.016]], 0.013)];
  const wide = expression === 'awed' || expression === 'scared' ? 1.16 : expression === 'angry' ? 0.86 : expression === 'sleepy' ? 0.7 : 1;
  const iris = (expression === 'scared' ? 0.72 : expression === 'awed' ? 1.14 : 1) * big;
  const droop = expression === 'sleepy' ? -0.01 : 0;
  const turn: Vec = [-0.06, x * 7, 0];
  return [
    bead('#f3ede0', [x, y + droop, z - 0.002], [0.056 * big, 0.062 * wide * big, 0.022], turn),
    bead(look.eyes, [x - 0.004, y + droop - 0.002, z + 0.006], [0.036 * iris, 0.044 * iris * Math.min(1, wide), 0.016], turn),
    bead(INK, [x - 0.005, y + droop - 0.002, z + 0.011], [0.021 * iris, 0.029 * iris * Math.min(1, wide), 0.013], turn),
    bead('#fffaf0', [x + 0.004, y + droop + 0.009, z + 0.016], [0.012, 0.012, 0.008]),
    bead(lash, [x, y + droop + 0.031 * wide * big, z + 0.002], [0.062 * big, 0.012, 0.022], [0, x * 7, expression === 'angry' ? 0.25 : -0.08]),
  ];
}

function mouth(look: Look, temper: Temper, expression: Expression): Piece[] {
  const bearded = look.beard === 'full' || look.beard === 'long' || look.beard === 'braided';
  const y = bearded ? 0.04 : 0.052;
  const proud = bearded ? 0.03 : 0.004;
  const z = faceDepth(0, y) + proud;
  if (expression === 'happy') return [bead('#5a2428', [0, y - 0.002, z], [0.062, 0.036, 0.014]), slab('#f3ede0', [0, y + 0.009, z + 0.004], [0.042, 0.01, 0.01]), bead('#b0605c', [0, y - 0.011, z + 0.004], [0.034, 0.013, 0.01])];
  if (expression === 'awed') return [bead('#5a2428', [0, y - 0.004, z], [0.034, 0.042, 0.014])];
  return stroke(lightness(look.skin) < 0.4 ? '#2a1518' : '#5a2c2c', MOUTHS[expression === 'neutral' ? temper : expression].map(([px, py]) => [px, py + y] as const), 0.011, proud);
}

export function facePieces(look: Look, temper: Temper, expression: Expression, blink: boolean): Piece[] {
  const hue = mix(look.tint, INK, look.stage === 'elder' ? 0.1 : 0.3);
  const thick = look.bushy || look.stage === 'elder' ? 0.021 : 0.014;
  const brow = (side: number): Piece[] => {
    const { inner, outer, lift } = FELT_BROWS[expression] ?? BROWS[temper][side > 0 ? 1 : 0];
    const y = EYE.y + 0.05 + lift;
    return stroke(hue, [[side * 0.016, y + inner], [side * 0.046, y + 0.004], [side * 0.075, y + outer - 0.004]], thick, 0.006);
  };
  const open = eye(look, expression, blink);
  const patched = look.eyewear === 'eyepatch';
  const rosy = mix(look.skin, look.fey ? '#8a6aa0' : '#b4524a', expression === 'happy' || look.stage === 'child' ? 0.42 : 0.24);
  const cheek = 0.072;
  const freckle = shade(look.skin, 0.74);
  return [
    ...(patched ? [] : open.map(mirror)),
    ...open,
    ...(patched ? [bead('#352a2c', [-EYE.x, EYE.y, faceDepth(EYE.x, EYE.y) + 0.004], [0.07, 0.07, 0.026], [0, -0.3, 0]), ...stroke('#352a2c', [[-0.098, 0.12], [-0.045, 0.158], [0.02, 0.196], [0.075, 0.216]], 0.013, 0.005)] : []),
    ...brow(1),
    ...brow(-1),
    ...mouth(look, temper, expression),
    ...pair(bead(rosy, [cheek, 0.088, faceDepth(cheek, 0.088) - 0.001], [0.042, 0.026, 0.01], [0, 0.65, 0])),
    ...(look.freckles ? pair(...[[0.05, 0.098], [0.064, 0.088], [0.036, 0.09]].map(([x, y]) => bead(freckle, [x, y, faceDepth(x, y) + 0.002], [0.009, 0.009, 0.006]))) : []),
    ...(look.scar ? stroke(mix(look.skin, '#f0c8b8', 0.5), [[0.058, 0.196], [0.05, 0.17]], 0.01, 0.007).concat(stroke(mix(look.skin, '#a85a50', 0.5), [[0.046, 0.106], [0.038, 0.076]], 0.01, 0.005)) : []),
    ...(look.eyewear === 'spectacles' ? [...pair(ring('#4a3a30', [EYE.x + 0.001, EYE.y, faceDepth(EYE.x, EYE.y) + 0.018], [0.08, 0.08, 0.012], [0, 0.32, 0])), slab('#4a3a30', [0, EYE.y + 0.004, faceDepth(0, EYE.y) + 0.018], [0.022, 0.008, 0.008])] : []),
    ...(expression === 'scared' ? [bead('#a9c6d6', [0.094, 0.168, faceDepth(0.09, 0.168) + 0.006], [0.018, 0.03, 0.014])] : []),
    ...(expression === 'hurt' ? [bead('#a9c6d6', [0.066, 0.1, faceDepth(0.066, 0.1) + 0.005], [0.016, 0.028, 0.012])] : []),
  ];
}
