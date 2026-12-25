import type { MiracleKind } from '../contracts.ts';

export type Power = {
  kind: MiracleKind;
  label: string;
  cost: number;
  key: string;
  aimed: boolean;
  icon: string;
  tells: string;
  prompt: string;
};

export const FAITH_MAX = 12;
export const FAITH_START = 9;
export const WISH_REWARD = 3;

export const POWERS: readonly Power[] = [
  { kind: 'storm', label: 'Storm', cost: 2, key: 'r', aimed: false, icon: 'storm', tells: 'Lightning, and rain for the fields', prompt: '' },
  { kind: 'bloom', label: 'Bloom', cost: 2, key: 'b', aimed: true, icon: 'bloom', tells: 'New forest, and flowers where raiders stood', prompt: 'Tap where the forest should wake.' },
  { kind: 'meteor', label: 'Meteor', cost: 3, key: 't', aimed: true, icon: 'meteor', tells: 'A falling star full of supplies', prompt: 'Tap where the star should land.' },
  { kind: 'champions', label: 'Champions', cost: 4, key: 'v', aimed: true, icon: 'champions', tells: 'Three golden warriors, by lightning', prompt: 'Tap where the champions should strike.' },
  { kind: 'titan', label: 'Titan', cost: 5, key: 'g', aimed: false, icon: 'titan', tells: 'The hill gets up and walks', prompt: '' },
  { kind: 'dragon', label: 'Dragon', cost: 9, key: 'y', aimed: false, icon: 'dragon', tells: 'It lives in the pond', prompt: '' },
];

export const powerOf = (kind: MiracleKind) => POWERS.find((power) => power.kind === kind) as Power;

export type Ledger = {
  readonly faith: number;
  canAfford(kind: MiracleKind): boolean;
  shortfall(kind: MiracleKind): number;
  spend(kind: MiracleKind): boolean;
  earn(amount: number): void;
  accrue(dt: number, believers: number, population: number): void;
};

export const secondsPerFaith = (believers: number, population: number) =>
  70 - 45 * (population > 0 ? Math.min(1, believers / population) : 0);

export function createLedger(start = FAITH_START): Ledger {
  let faith = start;
  let progress = 0;
  const shortfall = (kind: MiracleKind) => Math.max(0, powerOf(kind).cost - faith);
  return {
    get faith() {
      return faith;
    },
    canAfford: (kind) => shortfall(kind) === 0,
    shortfall,
    spend(kind) {
      if (shortfall(kind) > 0) return false;
      faith -= powerOf(kind).cost;
      return true;
    },
    earn(amount) {
      faith = Math.min(FAITH_MAX, faith + Math.max(0, Math.floor(amount)));
    },
    accrue(dt, believers, population) {
      if (faith >= FAITH_MAX) {
        progress = 0;
        return;
      }
      progress += dt / secondsPerFaith(believers, population);
      if (progress >= 1) {
        progress -= 1;
        faith += 1;
      }
    },
  };
}
