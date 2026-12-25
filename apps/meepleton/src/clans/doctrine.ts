import type { Temper } from './feud.ts';

export type Order = 'grow' | 'fortify' | 'raid' | 'siege' | 'crusade' | 'rally' | 'sue' | 'meet' | 'waylay' | 'relief' | 'seize' | 'prey';
export type Prize = 'pantry' | 'field' | 'home' | 'hall' | 'creation' | 'altar' | 'wall' | 'yard' | 'outpost' | 'cart';

export type Doctrine = {
  temper: Temper['name'];
  title: string;
  aggression: number;
  patience: number;
  nerve: number;
  commit: number;
  walls: number;
  opening: Order;
  answer: Order;
  prizes: readonly Prize[];
  arson: number;
};

export const DOCTRINES: readonly Doctrine[] = [
  { temper: 'proud', title: 'conquerors', aggression: 0.85, patience: 1.5, nerve: 0.65, commit: 0.55, walls: 0.3, opening: 'siege', answer: 'siege', prizes: ['creation', 'yard', 'hall', 'home', 'pantry'], arson: 0.7 },
  { temper: 'grasping', title: 'raiders', aggression: 0.7, patience: 0.8, nerve: 0.25, commit: 0.45, walls: 0.2, opening: 'raid', answer: 'raid', prizes: ['pantry', 'field', 'home', 'creation'], arson: 0.5 },
  { temper: 'patient', title: 'wardens', aggression: 0.2, patience: 3.5, nerve: 0.8, commit: 0.45, walls: 0.95, opening: 'fortify', answer: 'siege', prizes: ['creation', 'yard', 'wall', 'hall', 'pantry'], arson: 0.15 },
  { temper: 'devout', title: 'crusaders', aggression: 0.5, patience: 5, nerve: 0.7, commit: 0.62, walls: 0.5, opening: 'crusade', answer: 'crusade', prizes: ['altar', 'creation', 'hall', 'yard', 'home'], arson: 0.9 },
];

export const doctrineFor = (temper: string): Doctrine => DOCTRINES.find((doctrine) => doctrine.temper === temper) ?? DOCTRINES[2];

export type Rival = { clan: number; strength: number; distance: number; atWar: boolean; creation: number; wealth: number };

export type Outlook = {
  strength: number;
  food: number;
  mouths: number;
  underAttack: boolean;
  recentLosses: number;
  daysSinceMarch: number;
  creationReady: boolean;
  rivals: readonly Rival[];
};

export type Decision = { order: Order; target: number | null; share: number; march: boolean };

const stay = (order: Order): Decision => ({ order, target: null, share: 0, march: false });

export function appeal(rival: Rival, self: Outlook, doctrine: Doctrine): number {
  const odds = self.strength / Math.max(1, rival.strength);
  const greed = doctrine.prizes[0] === 'pantry' ? rival.wealth / 60 : 0;
  const alarm = rival.creation > 0.55 ? (rival.creation - 0.55) * (doctrine.prizes.includes('creation') ? 3 : 1) : 0;
  return Math.min(2, odds) + greed + alarm - rival.distance / 60 + (rival.atWar ? 0.6 : 0);
}

export function decide(self: Outlook, doctrine: Doctrine): Decision {
  if (self.underAttack) return stay('rally');
  const wars = self.rivals.filter((rival) => rival.atWar);
  if (wars.length && self.recentLosses / Math.max(1, self.strength + self.recentLosses) > 0.2 + doctrine.nerve * 0.4)
    return { order: 'sue', target: wars[0].clan, share: 0, march: false };
  const fed = self.food > self.mouths * 0.6;
  const ready = self.strength >= 5 && (fed || doctrine.opening === 'raid');
  const rested = self.daysSinceMarch >= doctrine.patience * (self.creationReady ? 0.4 : 1);
  if (!ready || !rested) return stay(doctrine.walls > 0.5 && wars.length ? 'fortify' : 'grow');

  const choices = (wars.length ? wars : doctrine.aggression >= 0.5 ? self.rivals : [])
    .map((rival) => ({ rival, worth: appeal(rival, self, doctrine) }))
    .sort((a, b) => b.worth - a.worth);
  const best = choices[0];
  const bar = 1.4 - doctrine.aggression * 0.9 - (self.creationReady ? 0.5 : 0);
  if (!best || best.worth < bar) return stay(doctrine.walls > 0.5 ? 'fortify' : 'grow');
  const order = best.rival.atWar ? doctrine.answer : doctrine.opening;
  if (order === 'fortify') return stay('fortify');
  return { order, target: best.rival.clan, share: doctrine.commit, march: true };
}

export function nextPrize<T extends { prize: Prize; standing: boolean; distance: number }>(targets: readonly T[], doctrine: Doctrine): T | null {
  let best: T | null = null;
  let least = Infinity;
  for (const target of targets) {
    if (!target.standing) continue;
    const rank = doctrine.prizes.indexOf(target.prize);
    const cost = (rank < 0 ? doctrine.prizes.length + 1 : rank) * 6 + target.distance;
    if (cost < least) {
      least = cost;
      best = target;
    }
  }
  return best;
}

export const breaksOff = (fallen: number, marched: number, doctrine: Doctrine) => marched > 0 && fallen / marched >= 0.25 + doctrine.nerve * 0.6;
