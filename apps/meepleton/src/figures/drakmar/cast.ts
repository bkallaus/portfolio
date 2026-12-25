import { mix } from '../../avatars/dye.ts';
import type { Piece, Vec } from '../../avatars/piece.ts';
import { set } from '../kit.ts';
import type { Hide } from './drakes.ts';
import { face, type Look, neckOf } from './faces.ts';
import { apronFlap, bareArm, belt, type Cape, cape, cuirass, faulds, foot, type Guard, grip, legReach, palm, pauldron, pelvis, pleats, type Skirt, scaleGuard, sleeve, trouserLeg, warArm, warLeg } from './garb.ts';
import { mantle, minus, orient, type Paint, plus, unit } from './parts.ts';
import { type Arm, pin, pose, type Rig, type Stance } from './rig.ts';

export const SKINS = { ash: '#bd8662', tan: '#a06c45', umber: '#754a32', deep: '#573826', ruddy: '#b3714f', olive: '#94694a' };
export const HAIRS = { coal: '#2a2023', rust: '#8a3a1c', ember: '#b4501e', ash: '#8d8580', snow: '#cfc6b8', bark: '#4d3324', straw: '#b88a48' };

export type Hold = { pole: Vec } | { out: Vec; spread?: number; curl?: number } | null;

export function wield(pieces: readonly Piece[], low: Vec, high: Vec, lowAt: number, normal: Vec, scale = 1): Piece[] {
  return set(set(pieces, [0, -lowAt, 0]), low, orient(minus(high, low), normal), scale);
}

export function hold(arm: Arm, how: Hold, color: string, shiny: boolean): Piece[] {
  if (!how) return [];
  if ('pole' in how) return grip(color, arm.hand, how.pole, arm.wrist, arm.side, shiny);
  return palm(color, arm.hand, arm.wrist, how.out, arm.side, how.spread, how.curl, shiny);
}

const headed = (rig: Rig, look: Look, top: readonly Piece[], size: number): Piece[] => [neckOf(look.skin, rig.neck, rig.head.at), ...pin(rig.head, face(look), size), ...pin(rig.head, top, size)];

export type Warrior = {
  look: Look;
  helm: readonly Piece[];
  guards: readonly [Guard | null, Guard | null];
  holds: readonly [Hold, Hold];
  bare?: readonly [boolean, boolean];
  chest?: readonly Piece[];
  over?: readonly Piece[];
  cloak?: Cape;
  fur?: number;
  tabard?: number;
  slim?: number;
  hot?: boolean;
  buckle?: Hide;
  size?: number;
  guardSize?: number;
};

export function warrior(paint: Paint, stance: Stance, gear: Warrior): { rig: Rig; pieces: Piece[] } {
  const rig = pose(stance);
  const { hot = true, bare = [false, false], slim = 1, size = 1.06, guardSize = 1 } = gear;
  const arms = rig.arms.flatMap((arm, k) => [
    ...(bare[k] ? bareArm(paint, arm, gear.look.skin, { brawn: slim < 1 ? 0.92 : 1.12, mark: paint.red }) : warArm(paint, arm, { hot })),
    ...hold(arm, gear.holds[k], bare[k] ? gear.look.skin : mix(paint.iron, paint.bronze, 0.25), !bare[k]),
  ]);
  const shoulders = rig.arms.flatMap((arm, k) => {
    const style = gear.guards[k];
    if (!style) return [];
    const way = unit(minus(arm.elbow, arm.shoulder));
    const lift = Math.max(-0.35, Math.min(0.75, Math.atan2(arm.side * way[0], -way[1]) - 0.35));
    return set(set(pauldron(paint, arm.side, style, guardSize), [0, 0, 0], [0, 0, arm.side * lift]), plus(arm.shoulder, [arm.side * 0.014, 0.022, 0]), rig.torso.turn);
  });
  return {
    rig,
    pieces: [
      ...pelvis(paint.soot, rig.hips),
      ...rig.legs.flatMap((leg) => warLeg(paint, leg, { hot })),
      ...pin(rig.torso, [...(gear.chest ?? [...cuirass(paint, { hot, slim }), ...belt(paint, { buckle: gear.buckle })]), ...faulds(paint, { tabard: gear.tabard, wide: slim }), ...(gear.over ?? []), ...(gear.fur ? mantle(paint, { long: gear.fur }) : [])]),
      ...(gear.cloak ? cape(paint, rig.torso, gear.cloak) : []),
      ...headed(rig, gear.look, gear.helm, size),
      ...arms,
      ...shoulders,
    ],
  };
}

export type Civilian = {
  look: Look;
  top?: readonly Piece[];
  body: readonly Piece[];
  skirts?: readonly (Omit<Skirt, 'reach' | 'long'> & { long: number })[];
  flap?: { hide: string; long: number };
  cloth: string;
  trousers: string;
  boot?: string;
  knee?: string;
  furry?: boolean;
  robed?: boolean;
  arms: readonly ['bare' | 'rolled' | 'long', 'bare' | 'rolled' | 'long'];
  holds: readonly [Hold, Hold];
  gloved?: string;
  scales?: readonly [readonly string[] | null, readonly string[] | null];
  brawn?: number;
  sooty?: boolean;
  cloak?: Cape;
  size?: number;
};

export function civilian(paint: Paint, stance: Stance, gear: Civilian): { rig: Rig; pieces: Piece[] } {
  const rig = pose(stance);
  const { skin } = gear.look;
  const { yaw = 0 } = stance;
  return {
    rig,
    pieces: [
      ...pelvis(gear.skirts?.[0].cloth ?? gear.trousers, rig.hips),
      ...rig.legs.flatMap((leg) => gear.robed ? foot(leg, { sole: '#1f1715', upper: gear.boot ?? paint.leather, trim: paint.strap }) : trouserLeg(paint, leg, { cloth: gear.trousers, boot: gear.boot, knee: gear.knee, furry: gear.furry })),
      ...pin(rig.torso, gear.body),
      ...pin({ at: rig.hips, turn: [0, yaw, 0] }, [
        ...(gear.skirts ?? []).flatMap((skirt, k) => pleats({ ...skirt, reach: (a) => legReach(rig.hips, rig.legs, yaw, skirt.long, gear.robed)(a) + k * 0.012 })),
        ...(gear.flap ? apronFlap(paint, gear.flap.hide, gear.flap.long, legReach(rig.hips, rig.legs, yaw, gear.flap.long)(0) + 0.04) : []),
      ]),
      ...(gear.cloak ? cape(paint, rig.torso, gear.cloak) : []),
      ...headed(rig, gear.look, gear.top ?? [], gear.size ?? 1.05),
      ...rig.arms.flatMap((arm, k) => [
        ...(gear.arms[k] === 'bare' ? bareArm(paint, arm, skin, { brawn: gear.brawn ?? 1, sooty: gear.sooty }) : sleeve(paint, arm, gear.cloth, { skin, long: gear.arms[k] === 'long', gloved: gear.gloved })),
        ...(gear.scales?.[k] ? scaleGuard(paint, arm, gear.scales[k]) : []),
        ...hold(arm, gear.holds[k], gear.gloved ?? skin, false),
      ]),
    ],
  };
}
