export type Mode = readonly number[];

export type Chord = { root: number; tones: readonly number[] };

export type Teller = 'lute' | 'strings' | 'bell';

export type SeasonMaterial = {
  mode: Mode;
  verse: readonly Chord[];
  refrain: readonly Chord[];
  barSeconds: number;
  teller: Teller;
};

export const TONIC = 50;

const MIXOLYDIAN: Mode = [0, 2, 4, 5, 7, 9, 10];
const DORIAN: Mode = [0, 2, 3, 5, 7, 9, 10];
const AEOLIAN: Mode = [0, 2, 3, 5, 7, 8, 10];

const wrap = (semitones: number): number => ((semitones % 12) + 12) % 12;

const stack = (root: number, third: number): Chord => ({ root, tones: [root, wrap(root + third), wrap(root + 7)] });

export const major = (root: number): Chord => stack(root, 4);
export const minor = (root: number): Chord => stack(root, 3);

export const SEASONS: readonly SeasonMaterial[] = [
  {
    mode: MIXOLYDIAN,
    verse: [major(0), major(5), minor(9), major(5), major(0), major(10), major(5), major(10)],
    refrain: [major(0), minor(7), major(5), major(0), major(0), major(5), major(10), major(0)],
    barSeconds: 2,
    teller: 'lute',
  },
  {
    mode: DORIAN,
    verse: [minor(0), major(10), major(5), minor(0), major(3), major(10), major(5), minor(7)],
    refrain: [minor(0), major(3), major(5), minor(0), minor(0), major(5), major(10), minor(0)],
    barSeconds: 2.1,
    teller: 'lute',
  },
  {
    mode: AEOLIAN,
    verse: [minor(0), major(8), major(3), major(10), minor(5), minor(0), major(8), major(10)],
    refrain: [minor(0), major(3), major(8), major(3), minor(0), major(8), major(10), minor(0)],
    barSeconds: 2.25,
    teller: 'strings',
  },
  {
    mode: AEOLIAN,
    verse: [minor(0), major(8), minor(5), minor(0), major(8), major(3), minor(5), major(7)],
    refrain: [minor(0), major(3), minor(5), major(7), minor(0), major(8), major(7), minor(0)],
    barSeconds: 2.5,
    teller: 'bell',
  },
];

export const BATTLE_CHORDS: readonly Chord[] = [
  minor(0),
  minor(0),
  major(8),
  major(10),
  minor(0),
  minor(5),
  major(8),
  major(7),
];

export const BATTLE_MODE = AEOLIAN;

export const midiToHz = (midi: number): number => 440 * 2 ** ((midi - 69) / 12);

export const seasonIndex = (season: number): number => (Number.isFinite(season) ? ((Math.floor(season) % 4) + 4) % 4 : 0);

export function scaleUnder(mode: Mode, chord: Chord): number[] {
  return mode.map((degree) => {
    const raised = degree + 1;
    const borrowed = chord.tones.includes(raised) && !chord.tones.includes(degree) && !mode.includes(raised);
    return borrowed ? raised : degree;
  });
}

export function degreeToMidi(scale: Mode, degree: number, tonic: number): number {
  const octave = Math.floor(degree / scale.length);
  return tonic + octave * 12 + scale[degree - octave * scale.length];
}

export function chordLadder(chord: Chord, lowest: number, count: number): number[] {
  const rungs: number[] = [];
  for (let midi = lowest; rungs.length < count; midi++) {
    if (chord.tones.includes(wrap(midi - TONIC))) rungs.push(midi);
  }
  return rungs;
}

const CHOIR_FLOOR = 53;
const CHOIR_VOICES = 4;
const CHOIR_CENTRE = [57, 62, 66, 69];

export function leadVoices(chord: Chord, previous: readonly number[]): number[] {
  const target = previous.length === CHOIR_VOICES ? previous : CHOIR_CENTRE;
  const travel = (voices: readonly number[]) =>
    voices.reduce((sum, midi, i) => sum + Math.abs(midi - target[i]) + Math.abs(midi - CHOIR_CENTRE[i]) * 0.2, 0);
  const rungs = chordLadder(chord, CHOIR_FLOOR, CHOIR_VOICES + 3);
  const voicings = [0, 1, 2, 3].map((start) => rungs.slice(start, start + CHOIR_VOICES));
  return voicings.reduce((best, voicing) => (travel(voicing) < travel(best) ? voicing : best));
}
