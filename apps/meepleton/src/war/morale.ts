export type Jolt = 'comrade' | 'captain' | 'kill' | 'razed' | 'ambush' | 'fire';

const JOLTS: Record<Jolt, number> = { comrade: -1.15, captain: -0.28, kill: 0.7, razed: 0.12, ambush: -0.1, fire: -0.05 };
const SHARED: readonly Jolt[] = ['comrade', 'kill'];
const LED = 0.012;
const ADRIFT = -0.006;

export function shaken(heart: number, jolt: Jolt, band: number, nerve: number): number {
  const weight = SHARED.includes(jolt) ? 1 / Math.max(3, band) : 1;
  const change = JOLTS[jolt] * weight;
  return Math.min(1.2, heart + (change < 0 ? change * (1.35 - nerve * 0.75) : change));
}

export const steadied = (heart: number, dt: number, led: boolean) => Math.min(1, heart + dt * (led ? LED : ADRIFT));

export const wavers = (heart: number) => heart <= 0.12;

export const rallies = (nerve: number, tried: number, roll: number) => roll < (0.25 + nerve * 0.55) / (1 + tried * 1.6);

export const LAST_STAND = 0.36;

export const cornered = (standing: number, roused: number) => roused > 0 && standing / roused <= LAST_STAND;
