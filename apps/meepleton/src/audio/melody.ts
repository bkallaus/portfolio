import { type Chord, degreeToMidi, type Mode, scaleUnder } from './harmony.ts';
import { pick, type Random } from './random.ts';

export type Step = { degree: number; length: number };
export type Phrase = readonly (readonly Step[])[];
export type Variation = 'stated' | 'ornamented' | 'inverted' | 'fragmented';
export type SungNote = { at: number; midi: number; length: number };

const bar = (...pairs: [degree: number, length: number][]): Step[] =>
  pairs.map(([degree, length]) => ({ degree, length }));

export const MOTIF: Phrase = [
  bar([0, 2], [2, 1], [4, 3]),
  bar([6, 2], [5, 1], [4, 3]),
  bar([3, 2], [4, 1], [5, 2], [3, 1]),
  bar([4, 6]),
  bar([0, 2], [2, 1], [4, 3]),
  bar([7, 2], [6, 1], [5, 3]),
  bar([4, 2], [2, 1], [1, 3]),
  bar([0, 6]),
];

const ornament = ({ degree, length }: Step): Step[] => {
  if (length === 3) return bar([degree, 1.5], [degree + 1, 0.5], [degree, 1]);
  if (length === 6) return bar([degree, 3], [degree + 1, 1], [degree, 1], [degree - 1, 1]);
  return [{ degree, length }];
};

const INVERSION_AXIS = 4;

export function varyMotif(variation: Variation): Phrase {
  const last = MOTIF.length - 1;
  if (variation === 'ornamented') return MOTIF.map((steps, i) => (i === last ? steps : steps.flatMap(ornament)));
  if (variation === 'inverted') {
    return MOTIF.map((steps, i) =>
      i === last ? steps : steps.map(({ degree, length }) => ({ degree: INVERSION_AXIS - degree, length }))
    );
  }
  if (variation === 'fragmented') return MOTIF.map((steps, i) => (i % 4 < 2 || i === last ? steps : []));
  return MOTIF;
}

const pitchClassOf = (midi: number, tonic: number): number => (((midi - tonic) % 12) + 12) % 12;

function settle(midi: number, chord: Chord, tonic: number): number {
  const isChordTone = (candidate: number) => chord.tones.includes(pitchClassOf(candidate, tonic));
  if (isChordTone(midi)) return midi;
  return [midi - 1, midi + 1].find(isChordTone) ?? midi;
}

export function sing(steps: readonly Step[], mode: Mode, chord: Chord, tonic: number): SungNote[] {
  const scale = scaleUnder(mode, chord);
  let at = 0;
  return steps.map(({ degree, length }) => {
    const midi = degreeToMidi(scale, degree, tonic);
    const note = { at, midi: at % 3 === 0 ? settle(midi, chord, tonic) : midi, length };
    at += length;
    return note;
  });
}

const TALE_RHYTHMS: readonly (readonly number[])[] = [
  [2, 1, 3],
  [2, 1, 2, 1],
  [3, 2, 1],
  [2, 1, 1, 1, 1],
];
const LOWEST_DEGREE = -3;
const HIGHEST_DEGREE = 9;

function nearestChordDegree(from: number, chord: Chord, mode: Mode, random: Random): number {
  const scale = scaleUnder(mode, chord);
  const isChordDegree = (degree: number) => chord.tones.includes(scale[((degree % 7) + 7) % 7] % 12);
  const reachable = [-3, -2, -1, 1, 2, 3]
    .map((move) => from + move)
    .filter((degree) => degree >= LOWEST_DEGREE && degree <= HIGHEST_DEGREE && isChordDegree(degree));
  return reachable.length ? pick(random, reachable) : from;
}

export function inventTale(chords: readonly Chord[], mode: Mode, random: Random): Phrase {
  const openingRhythm = pick(random, TALE_RHYTHMS);
  const answeringRhythm = pick(random, TALE_RHYTHMS);
  let degree = 4;
  let heading = 1;
  return chords.map((chord, i) => {
    const isCadence = i % 4 === 3;
    const rhythm = isCadence ? [6] : i % 2 ? answeringRhythm : openingRhythm;
    let at = 0;
    return rhythm.map((length) => {
      if (at % 3 === 0) {
        degree = nearestChordDegree(degree, chord, mode, random);
        heading = degree > 5 ? -1 : degree < 1 ? 1 : pick(random, [-1, 1]);
      } else {
        degree += heading;
      }
      at += length;
      return { degree, length };
    });
  });
}
