import type { SfxName } from '../contracts.ts';

export type Sounding = { name: SfxName; startedAt: number; endsAt: number };

export type Admission<S extends Sounding> = { play: boolean; scale: number; evict: S[] };

export const MAX_SOUNDING = 12;
export const MAX_PER_NAME = 4;

const SHORTEST_REPEAT = 0.045;

const oldest = <S extends Sounding>(sounds: readonly S[]): S =>
  sounds.reduce((first, sound) => (sound.startedAt < first.startedAt ? sound : first));

export function admit<S extends Sounding>(sounds: readonly S[], name: SfxName, now: number): Admission<S> {
  const sounding = sounds.filter(({ endsAt }) => endsAt > now);
  const repeats = sounding.filter((sound) => sound.name === name);
  if (repeats.some(({ startedAt }) => now - startedAt < SHORTEST_REPEAT)) return { play: false, scale: 0, evict: [] };
  const scale = 1 / Math.sqrt(1 + repeats.length);
  if (repeats.length >= MAX_PER_NAME) return { play: true, scale, evict: [oldest(repeats)] };
  if (sounding.length >= MAX_SOUNDING) return { play: true, scale, evict: [oldest(sounding)] };
  return { play: true, scale, evict: [] };
}
