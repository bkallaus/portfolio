import type { Clan, Spec } from '../realm.ts';

type Temper = Clan['temper'];

export const BLUEPRINTS: Record<string, Spec> = {
  barracks: { size: 2, cost: { wood: 5, stone: 4 }, work: 18, cap: 0, label: 'barracks' },
  smithy: { size: 1, cost: { wood: 2, stone: 4 }, work: 12, cap: 0, label: 'smithy' },
  range: { size: 2, cost: { wood: 4, stone: 0 }, work: 9, cap: 0, label: 'archery range' },
  infirmary: { size: 1, cost: { wood: 3, stone: 2 }, work: 11, cap: 0, label: 'infirmary' },
  granary: { size: 1, cost: { wood: 4, stone: 1 }, work: 10, cap: 0, label: 'granary' },
  warpit: { size: 2, cost: { wood: 3, stone: 6 }, work: 18, cap: 0, label: 'drake pit' },
  hoard: { size: 2, cost: { wood: 5, stone: 2 }, work: 14, cap: 0, label: 'hoard' },
  belfry: { size: 1, cost: { wood: 3, stone: 5 }, work: 16, cap: 0, label: 'warning bell' },
  chapel: { size: 2, cost: { wood: 3, stone: 7 }, work: 20, cap: 0, label: 'chapel' },
  mine: { size: 2, cost: { wood: 4, stone: 0 }, work: 10, cap: 0, label: 'ore mine' },
  farmstead: { size: 2, cost: { wood: 4, stone: 1 }, work: 10, cap: 0, label: 'farmstead' },
  lodge: { size: 2, cost: { wood: 3, stone: 1 }, work: 9, cap: 0, label: 'logging camp' },
  watch: { size: 1, cost: { wood: 4, stone: 2 }, work: 10, cap: 0, label: 'watchtower' },
};

const LABELS: Record<Temper, Record<string, string>> = {
  proud: { cottage: 'longhouse', house: 'great house', hall: 'dragon hall', tavern: 'mead hall', barracks: 'war hall', smithy: 'black forge', range: 'archery yard', infirmary: 'bone-setter', granary: 'grain vault', mine: 'iron delve', farmstead: 'outlying farm', lodge: 'timber yard', watch: 'beacon crag' },
  grasping: { cottage: 'hide hut', house: 'big tent', hall: 'moot tent', tavern: 'brewing tent', barracks: 'brawling ring', smithy: 'scrap forge', range: 'throwing yard', infirmary: 'leech tent', granary: 'food pit', mine: 'scavenger dig', farmstead: 'stolen farm', lodge: 'wood pile', watch: 'crow perch' },
  patient: { cottage: 'round house', house: 'mill house', hall: 'stone keep', tavern: 'alehouse', barracks: 'guard house', smithy: 'smithy', range: 'butts', infirmary: 'herb house', granary: 'stone granary', mine: 'old mine', farmstead: 'hill farm', lodge: 'forester lodge', watch: 'watch cairn' },
  devout: { cottage: 'almshouse', house: 'canon house', hall: 'gilded citadel', tavern: 'refectory', barracks: 'chapter house', smithy: 'gold forge', range: 'archers cloister', infirmary: 'hospital', granary: 'tithe barn', mine: 'silver mine', farmstead: 'abbey farm', lodge: 'pilgrim lodge', watch: 'sun tower' },
};

export const labelFor = (type: string, temper: string): string | null => LABELS[temper as Temper]?.[type] ?? BLUEPRINTS[type]?.label ?? null;

export const FRONTIER: readonly string[] = ['mine', 'farmstead', 'lodge', 'watch'];
