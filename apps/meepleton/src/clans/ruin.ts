export type Blow = 'torch' | 'axe' | 'ram' | 'golem' | 'dragon' | 'meteor' | 'bones';
export type Fabric = 'hide' | 'timber' | 'stone';
export type Condition = 'sound' | 'scarred' | 'burning' | 'rubble';

export type Structure = { hp: number; full: number; fabric: Fabric; fire: number };

const FULL: Record<string, number> = {
  cottage: 60, house: 130, tavern: 130, hall: 320, bakery: 80, windmill: 90, stall: 35, well: 70,
  field: 30, garden: 30, pen: 45, fountain: 80, statue: 120, wall: 90, creation: 260,
  barracks: 130, smithy: 90, range: 60, infirmary: 80, granary: 80, warpit: 160, hoard: 110, belfry: 120, chapel: 180,
  mine: 110, farmstead: 80, lodge: 80, watch: 100,
};
const TENT = 32;

const HARM: Record<Blow, Record<Fabric, number>> = {
  torch: { hide: 6, timber: 4, stone: 1 },
  axe: { hide: 5, timber: 4, stone: 2 },
  ram: { hide: 12, timber: 14, stone: 12 },
  golem: { hide: 60, timber: 48, stone: 40 },
  dragon: { hide: 40, timber: 30, stone: 14 },
  meteor: { hide: 80, timber: 70, stone: 55 },
  bones: { hide: 4, timber: 3, stone: 1 },
};
const KINDLES: readonly Blow[] = ['torch', 'dragon', 'meteor'];
const BURN: Record<Fabric, number> = { hide: 3.4, timber: 2.2, stone: 0.5 };

export function raise(type: string, tent = false): Structure {
  const full = tent ? TENT : (FULL[type] ?? 60);
  const fabric: Fabric = tent || type === 'stall' ? 'hide' : ['hall', 'well', 'fountain', 'statue', 'wall', 'creation', 'warpit', 'belfry', 'chapel', 'mine', 'watch'].includes(type) ? 'stone' : 'timber';
  return { hp: full, full, fabric, fire: 0 };
}

export function condition(structure: Structure): Condition {
  if (structure.hp <= 0) return 'rubble';
  if (structure.fire > 0) return 'burning';
  return structure.hp < structure.full * 0.6 ? 'scarred' : 'sound';
}

export function strike(structure: Structure, how: Blow, strength = 1): Condition {
  if (structure.hp <= 0) return 'rubble';
  structure.hp = Math.max(0, structure.hp - HARM[how][structure.fabric] * strength);
  if (KINDLES.includes(how) && structure.fabric !== 'stone') structure.fire = Math.max(structure.fire, 14);
  return condition(structure);
}

export function smoulder(structure: Structure, dt: number, rain: number): Condition {
  if (structure.fire > 0 && structure.hp > 0) {
    structure.fire = Math.max(0, structure.fire - dt * (1 + rain * 6));
    structure.hp = Math.max(0, structure.hp - BURN[structure.fabric] * dt * (1 - rain * 0.7));
  }
  return condition(structure);
}

export function mend(structure: Structure, labour: number): Condition {
  if (structure.hp > 0) {
    structure.fire = Math.max(0, structure.fire - labour * 2);
    if (structure.fire === 0) structure.hp = Math.min(structure.full, structure.hp + labour * 3);
  }
  return condition(structure);
}

export function salvage(cost: { wood: number; stone: number }): { wood: number; stone: number } {
  return { wood: Math.floor(cost.wood * 0.3), stone: Math.floor(cost.stone * 0.5) };
}
