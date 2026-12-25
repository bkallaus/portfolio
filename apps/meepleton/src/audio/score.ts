import type { Mood } from '../contracts.ts';
import {
  BATTLE_CHORDS,
  BATTLE_MODE,
  type Chord,
  chordLadder,
  leadVoices,
  SEASONS,
  type SeasonMaterial,
  seasonIndex,
  TONIC,
} from './harmony.ts';
import { inventTale, type Phrase, sing, type SungNote, type Variation, varyMotif } from './melody.ts';
import { between, clamp, pick, type Random } from './random.ts';
import { EIGHTHS_PER_BAR, GALLOP, HARP_ROLLS, JIG_DRUM, JIG_STRUM, NIGHT_ROLLS, warDrums } from './rhythm.ts';

export type Scene = 'day' | 'night' | 'festival' | 'battle' | 'omen';

export type Instrument =
  | 'harp'
  | 'lute'
  | 'choir'
  | 'strings'
  | 'ostinato'
  | 'horn'
  | 'stab'
  | 'flute'
  | 'bell'
  | 'drone'
  | 'cluster'
  | 'frameDrum'
  | 'warDrum';

export type Note = { instrument: Instrument; at: number; midi: number; length: number; velocity: number };

export type Bar = { scene: Scene; seconds: number; notes: Note[] };

export type Composer = { next(mood: Mood): Bar };

type Lead = 'horn' | 'teller' | 'flute' | 'none';
type Section = { harmony: 'verse' | 'refrain'; lead: Lead; variation?: Variation; soaring?: boolean; choir: number };

const DAY_FORM: readonly Section[] = [
  { harmony: 'verse', lead: 'none', choir: 0.5 },
  { harmony: 'refrain', lead: 'horn', variation: 'stated', choir: 0.6 },
  { harmony: 'verse', lead: 'teller', choir: 0.4 },
  { harmony: 'verse', lead: 'flute', variation: 'inverted', choir: 0.45 },
  { harmony: 'refrain', lead: 'horn', variation: 'ornamented', soaring: true, choir: 0.8 },
  { harmony: 'verse', lead: 'teller', choir: 0.35 },
];
const TRIUMPH_SECTION = 4;

const BARS_PER_SECTION = 8;
const BARS_BETWEEN_SEASONS = 4;
const NIGHT_STRETCH = 1.3;
const FESTIVAL_SECONDS = 1.3;
const BATTLE_SECONDS = 1.55;
const OMEN_SECONDS = 2.4;
const OCTAVE = 12;
const OMEN_CLUSTER = [38, 39, 44, 45];

export function chooseScene(mood: Mood, current: Scene): Scene {
  if (mood.battle) return 'battle';
  if (mood.omen > (current === 'omen' ? 0.12 : 0.25)) return 'omen';
  if (mood.festival) return 'festival';
  if (mood.night > (current === 'night' ? 0.4 : 0.6)) return 'night';
  return 'day';
}

export function createComposer(random: Random = Math.random): Composer {
  let scene: Scene = 'day';
  let started = false;
  let barIndex = 0;
  let season = 0;
  let choirVoices: number[] = [];
  let tale: Phrase = [];

  const phraseSwell = () => 0.82 + 0.18 * Math.sin((Math.PI * ((barIndex % BARS_PER_SECTION) + 0.5)) / BARS_PER_SECTION);

  const note = (instrument: Instrument, at: number, midi: number, length: number, velocity: number): Note => ({
    instrument,
    at,
    midi,
    length,
    velocity: clamp(velocity * between(random, 0.92, 1.06), 0.02, 1),
  });

  const melody = (instrument: Instrument, sung: readonly SungNote[], velocity: number, octaves = 0): Note[] =>
    sung.map(({ at, midi, length }) =>
      note(instrument, at, midi + octaves * OCTAVE, length, velocity * phraseSwell() * (at % 3 === 0 ? 1 : 0.85))
    );

  const choir = (chord: Chord, velocity: number): Note[] => {
    choirVoices = leadVoices(chord, choirVoices);
    return choirVoices.map((midi) => note('choir', 0, midi, EIGHTHS_PER_BAR, velocity * phraseSwell()));
  };

  const roll = (instrument: Instrument, pattern: readonly number[], chord: Chord, lowest: number, velocity: number): Note[] => {
    const rungs = chordLadder(chord, lowest, 6);
    return pattern.flatMap((rung, at) =>
      rung < 0 ? [] : [note(instrument, at, rungs[rung], EIGHTHS_PER_BAR - at, velocity * (at % 3 === 0 ? 1 : 0.7))]
    );
  };

  const drone = (velocity: number): Note[] =>
    barIndex % 2 ? [] : [note('drone', 0, TONIC - OCTAVE, EIGHTHS_PER_BAR * 2, velocity)];

  const rootBelow = (chord: Chord): number => TONIC - OCTAVE + (chord.root > 7 ? chord.root - OCTAVE : chord.root);

  const day = (material: SeasonMaterial): Note[] => {
    const position = barIndex % BARS_PER_SECTION;
    const section = DAY_FORM[Math.floor(barIndex / BARS_PER_SECTION) % DAY_FORM.length];
    const chord = material[section.harmony][position];
    if (section.lead === 'teller' && (position === 0 || !tale.length)) tale = inventTale(material.verse, material.mode, random);
    const steps = section.lead === 'teller' ? tale[position] : varyMotif(section.variation ?? 'stated')[position];
    const sung = sing(steps, material.mode, chord, TONIC);
    const notes = [
      ...drone(0.5),
      ...choir(chord, section.choir),
      ...roll('harp', HARP_ROLLS[Math.floor(barIndex / 4) % HARP_ROLLS.length], chord, TONIC, 0.55),
    ];
    if (section.lead === 'horn') {
      notes.push(...melody('horn', sung, section.soaring ? 0.85 : 0.65, section.soaring ? 1 : 0));
      notes.push(note('strings', 0, rootBelow(chord), EIGHTHS_PER_BAR, 0.6));
    }
    if (section.soaring) {
      notes.push(...melody('horn', sung, 0.55), ...melody('lute', sung, 0.45, 1));
      if (position % 4 === 0) notes.push(note('warDrum', 0, 36, 1, 0.35));
    }
    if (section.lead === 'flute') notes.push(...melody('flute', sung, 0.5, 2));
    if (section.lead === 'teller') {
      notes.push(...melody(material.teller, sung, 0.75, material.teller === 'bell' ? 2 : 1));
    }
    return notes;
  };

  const night = (material: SeasonMaterial): Note[] => {
    const position = barIndex % BARS_PER_SECTION;
    const isRefrain = Math.floor(barIndex / BARS_PER_SECTION) % 2 === 0;
    const chord = (isRefrain ? material.refrain : material.verse)[position];
    const notes = [
      ...drone(0.4),
      ...choir(chord, 0.3),
      ...roll('harp', NIGHT_ROLLS[position % 2], chord, TONIC + (isRefrain ? 0 : OCTAVE), 0.35),
    ];
    if (isRefrain) {
      notes.push(...melody('bell', sing(varyMotif('fragmented')[position], material.mode, chord, TONIC), 0.6, 2));
    } else if (position % 2 === 0) {
      notes.push(note('bell', pick(random, [1, 2, 4]), pick(random, chordLadder(chord, 74, 4)), 3, 0.4));
    }
    return notes;
  };

  const festival = (): Note[] => {
    const material = SEASONS[season < 2 ? 0 : 1];
    const position = barIndex % BARS_PER_SECTION;
    const passage = Math.floor(barIndex / BARS_PER_SECTION) % 3;
    const chord = (passage === 2 ? material.verse : material.refrain)[position];
    if (passage === 2 && (position === 0 || !tale.length)) tale = inventTale(material.verse, material.mode, random);
    const steps = passage === 2 ? tale[position] : varyMotif(passage === 0 ? 'stated' : 'ornamented')[position];
    const strummed = chordLadder(chord, TONIC + 4, 3);
    return [
      ...drone(0.45),
      ...JIG_DRUM[position % 4 === 3 ? 1 : 0].map(({ at, midi, velocity }) => note('frameDrum', at, midi, 1, velocity)),
      ...JIG_STRUM.flatMap((at) =>
        strummed.map((midi, i) => note('lute', at + i * 0.05, midi, 1, at % 3 === 0 ? 0.5 : 0.32))
      ),
      note('strings', 0, rootBelow(chord), 2, 0.5),
      ...melody(passage === 1 ? 'lute' : 'flute', sing(steps, material.mode, chord, TONIC), 0.75, passage === 1 ? 1 : 2),
      ...(passage === 1 ? melody('flute', sing(steps, material.mode, chord, TONIC), 0.5, 2) : []),
      ...choir(chord, 0.35),
    ];
  };

  const cluster = (omen: number, velocity: number): Note[] =>
    barIndex % 2
      ? []
      : OMEN_CLUSTER.map((midi) => note('cluster', 0, midi, EIGHTHS_PER_BAR * 1.8, velocity * (0.35 + 0.65 * clamp(omen, 0, 1))));

  const battle = (omen: number): Note[] => {
    const position = barIndex % BARS_PER_SECTION;
    const chord = BATTLE_CHORDS[position];
    const isAnthem = Math.floor(barIndex / BARS_PER_SECTION) % 2 === 1;
    const root = rootBelow(chord);
    const bass = [root, chordLadder(chord, root + 1, 1)[0], chordLadder(chord, root + 1, 2)[1]];
    const notes = [
      ...warDrums(barIndex).map(({ at, midi, velocity }) => note('warDrum', at, midi, 1, velocity)),
      ...GALLOP.map(({ at, rung, velocity }) => note('ostinato', at, bass[rung], 0.8, velocity)),
      ...choir(chord, isAnthem ? 0.7 : 0.4),
    ];
    if (isAnthem) {
      notes.push(...melody('horn', sing(varyMotif('stated')[position], BATTLE_MODE, chord, TONIC), 0.9, 1));
    } else if (position % 2 === 0) {
      const brass = chordLadder(chord, TONIC, 3);
      notes.push(...[0, 1.5].flatMap((at) => brass.map((midi) => note('stab', at, midi, at ? 2 : 1, at ? 0.75 : 0.9))));
    }
    return omen > 0.25 ? [...notes, ...cluster(omen, 0.6)] : notes;
  };

  const omenBar = (omen: number): Note[] => [
    ...cluster(omen, 0.95),
    ...drone(0.7),
    note('warDrum', 0, 33, 1, 0.3 + 0.35 * omen),
    note('warDrum', 0.8, 33, 1, 0.18 + 0.2 * omen),
    ...(barIndex % 4 === 2 ? [note('bell', 3, pick(random, [74, 75, 80]), 3, 0.3)] : []),
    ...(barIndex % 4 === 3 ? sing([{ degree: 0, length: 3 }, { degree: 1, length: 3 }], BATTLE_MODE, BATTLE_CHORDS[0], TONIC).map(
      ({ at, midi, length }) => note('horn', at, midi - (at ? 1 : 0), length, 0.45)
    ) : []),
  ];

  const aftermath = (): Note[] => [
    note('warDrum', 0, 33, 1, 0.9),
    ...chordLadder(BATTLE_CHORDS[0], TONIC, 3).map((midi) => note('horn', 0, midi, EIGHTHS_PER_BAR, 0.6)),
  ];

  const secondsFor = (material: SeasonMaterial): number => {
    if (scene === 'battle') return BATTLE_SECONDS;
    if (scene === 'omen') return OMEN_SECONDS;
    if (scene === 'festival') return FESTIVAL_SECONDS;
    return material.barSeconds * (scene === 'night' ? NIGHT_STRETCH : 1);
  };

  return {
    next(mood) {
      const nextScene = chooseScene(mood, scene);
      const isAftermath = scene === 'battle' && nextScene !== 'battle';
      if (nextScene !== scene) {
        barIndex = isAftermath && nextScene === 'day' ? TRIUMPH_SECTION * BARS_PER_SECTION : 0;
        scene = nextScene;
        tale = [];
      }
      if (!started || barIndex % BARS_BETWEEN_SEASONS === 0) {
        const turned = seasonIndex(mood.season);
        if (turned !== season) tale = [];
        season = turned;
        started = true;
      }
      const material = SEASONS[season];
      const notes = {
        day: () => day(material),
        night: () => night(material),
        festival,
        battle: () => battle(mood.omen),
        omen: () => omenBar(mood.omen),
      }[scene]();
      if (isAftermath) notes.push(...aftermath());
      barIndex += 1;
      return { scene, seconds: secondsFor(material), notes };
    },
  };
}
