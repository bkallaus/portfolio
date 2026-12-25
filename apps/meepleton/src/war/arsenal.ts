export type Soldier = { veteran: number; drill: number; steel: boolean; unfed: number };
export type Forge = { arms: number; ore: number; wood: number; adults: number };

const LESSON = 0.3;
const TRAINED = 0.85;

export const mightOf = ({ veteran, drill, steel, unfed }: Soldier): number =>
  (1 + Math.min(0.3, veteran * 0.06) + drill * 0.14 + (steel ? 0.16 : 0)) * (1 - Math.min(4, unfed) * 0.06);

export const vigour = (steel: boolean): number => (steel ? 1.2 : 1);

export const bowShare = (range: boolean): number => (range ? 0.38 : 0.22);

export const drilled = (skill: number): number => Math.min(1, skill + (1 - skill) * LESSON);

export const enough = (skill: number): boolean => skill >= TRAINED;

export const wantsArms = ({ arms, ore, wood, adults }: Forge): boolean => ore > 0 && wood > 0 && arms < Math.ceil(adults * 0.8);

export const mending = (nursed: boolean): number => (nursed ? 2.2 : 1);

export const survives = (roll: number, nursed: boolean): boolean => roll < (nursed ? 0.78 : 0.5);
