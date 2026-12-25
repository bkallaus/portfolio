export type Census = { people: number; pressed: boolean; has(type: string): boolean };

type Step = readonly [type: string, people: number];

export const OWN: Record<string, string> = { proud: 'warpit', grasping: 'hoard', patient: 'belfry', devout: 'chapel' };

const ORDERS: Record<string, readonly Step[]> = {
  proud: [['barracks', 10], ['warpit', 13], ['hall', 15], ['smithy', 16], ['granary', 20], ['infirmary', 23], ['range', 26]],
  grasping: [['hoard', 10], ['range', 13], ['hall', 16], ['smithy', 17], ['barracks', 20], ['granary', 23], ['infirmary', 27]],
  patient: [['granary', 10], ['belfry', 13], ['hall', 15], ['range', 17], ['smithy', 18], ['infirmary', 22], ['barracks', 25]],
  devout: [['chapel', 10], ['infirmary', 14], ['barracks', 16], ['hall', 17], ['smithy', 19], ['granary', 22], ['range', 26]],
};

export const STREETS: Record<string, { straight: number; least: number; most: number }> = {
  proud: { straight: 0.85, least: 5, most: 8 },
  grasping: { straight: 0.15, least: 3, most: 4 },
  patient: { straight: 0.4, least: 3, most: 5 },
  devout: { straight: 0.95, least: 5, most: 7 },
};

const MARTIAL = new Set(['barracks', 'smithy', 'range', 'warpit']);
const RING = 5;
const GRANARY = 24;

export function nextYard(temper: string, { people, pressed, has }: Census): string | null {
  const wanted = (ORDERS[temper] ?? []).filter(([type, needs]) => people >= needs && !has(type));
  const urgent = pressed ? wanted.find(([type]) => MARTIAL.has(type)) : undefined;
  return (urgent ?? wanted[0])?.[0] ?? null;
}

export function leaning(temper: string, type: string, di: number, dj: number, rival: number): number {
  const away = Math.hypot(di, dj);
  switch (temper) {
    case 'proud':
      return MARTIAL.has(type) ? -4 * Math.cos(Math.atan2(di, dj) - rival) : away * 0.35;
    case 'grasping':
      return type === OWN.grasping ? 0 : -away * 0.7;
    case 'patient':
      return Math.abs(away - RING) * 1.6 - away * 0.6;
    case 'devout':
      return Math.min(Math.abs(di), Math.abs(dj)) * 1.6 - away * 0.4;
    default:
      return 0;
  }
}

export const larderOf = (granaries: number): number => granaries * GRANARY;
