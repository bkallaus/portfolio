import { between, clamp, pick, type Random, seededRandom } from './random.ts';

export type Throat = 'triangle' | 'square' | 'sawtooth';

export type Timbre = { pitch: number; throat: Throat; mouth: number; pace: number; lilt: number };

export type Vowel = { low: number; high: number };

export type Blip = { at: number; seconds: number; frequency: number; bend: number; vowel: Vowel; emphasis: number };

export const MAX_BLIPS = 12;

const LOWEST_PITCH = 190;
const HIGHEST_PITCH = 520;

const VOWELS: readonly Vowel[] = [
  { low: 800, high: 1250 },
  { low: 500, high: 1900 },
  { low: 330, high: 2400 },
  { low: 520, high: 920 },
  { low: 360, high: 800 },
];

export function timbreOf(voice: number): Timbre {
  const random = seededRandom(Number.isFinite(voice) ? Math.imul(Math.round(voice), 2654435761) : 0);
  return {
    pitch: LOWEST_PITCH * (HIGHEST_PITCH / LOWEST_PITCH) ** random(),
    throat: pick(random, ['triangle', 'square', 'sawtooth']),
    mouth: between(random, 0.95, 1.4),
    pace: between(random, 0.075, 0.115),
    lilt: between(random, 1, 4),
  };
}

export function utter(voice: number, words: number, random: Random = Math.random): Blip[] {
  const { pitch, mouth, pace, lilt } = timbreOf(voice);
  const count = clamp(Math.round(words) || 1, 1, MAX_BLIPS);
  let at = 0;
  return Array.from({ length: count }, (_, i) => {
    const progress = count === 1 ? 1 : i / (count - 1);
    const isLast = i === count - 1;
    const semitones = (i === 0 ? 1 : between(random, -0.5, 0.5)) * lilt - progress * 3 - (isLast ? lilt + 1 : 0);
    const { low, high } = pick(random, VOWELS);
    const blip = {
      at,
      seconds: pace * (isLast ? 1.6 : between(random, 0.7, 0.95)),
      frequency: pitch * 2 ** (semitones / 12),
      bend: isLast ? 0.82 : between(random, 0.94, 1.08),
      vowel: { low: low * mouth, high: high * mouth },
      emphasis: i === 0 || random() < 0.3 ? 1 : 0.75,
    };
    at += pace * (random() < 0.18 ? 1.9 : 1.05);
    return blip;
  });
}
