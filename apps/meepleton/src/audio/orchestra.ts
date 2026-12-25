import type { Mood } from '../contracts.ts';
import type { Desk } from './desk.ts';
import type { Instruments } from './instruments.ts';
import type { Random } from './random.ts';
import { EIGHTHS_PER_BAR } from './rhythm.ts';
import { createComposer, type Instrument } from './score.ts';

export type Orchestra = { play(mood: Mood): void };

type Player = (out: AudioNode, at: number, midi: number, seconds: number, velocity: number) => void;

const LOOKAHEAD_SECONDS = 0.3;
const PICKUP_SECONDS = 0.12;

const createPlayers = (instruments: Instruments): Record<Instrument, Player> => ({
  harp: (out, at, midi, _seconds, velocity) => instruments.pluck(out, 'harp', at, midi, velocity * 0.42),
  lute: (out, at, midi, _seconds, velocity) => instruments.pluck(out, 'lute', at, midi, velocity * 0.4),
  choir: (out, at, midi, seconds, velocity) =>
    instruments.bow(out, 'choir', at, midi, seconds, velocity * 0.42, {
      attack: 0.55,
      release: 1.6,
      cutoff: 1100 + velocity * 2600,
      width: 0.8,
    }),
  strings: (out, at, midi, seconds, velocity) =>
    instruments.bow(out, 'strings', at, midi, seconds, velocity * 0.6, {
      attack: 0.16,
      release: 0.6,
      cutoff: 900 + velocity * 1400,
      width: 0.35,
    }),
  ostinato: (out, at, midi, seconds, velocity) =>
    instruments.bow(out, 'strings', at, midi, seconds * 0.7, velocity * 0.8, {
      attack: 0.012,
      release: 0.16,
      cutoff: 700 + velocity * 2400,
      bite: 0.3,
      width: 0.4,
    }),
  horn: (out, at, midi, seconds, velocity) =>
    instruments.bow(out, 'brass', at, midi, seconds * 0.96, velocity * 0.62, {
      attack: 0.07,
      release: 0.35,
      cutoff: 700 + velocity * 2600,
      bite: 0.6,
      width: 0.3,
    }),
  stab: (out, at, midi, seconds, velocity) =>
    instruments.bow(out, 'brass', at, midi, seconds * 0.8, velocity * 0.55, {
      attack: 0.025,
      release: 0.25,
      cutoff: 900 + velocity * 3600,
      bite: 0.5,
      width: 0.6,
    }),
  flute: (out, at, midi, seconds, velocity) => {
    instruments.bow(out, 'flute', at, midi, seconds * 0.94, velocity * 0.42, {
      attack: 0.045,
      release: 0.2,
      cutoff: 5000,
      width: 0.2,
    });
    instruments.hiss(out, at, { filter: 'bandpass', from: 3400, decay: 0.12, attack: 0.02, level: velocity * 0.035 });
  },
  bell: (out, at, midi, _seconds, velocity) => instruments.chime(out, at, midi, velocity * 0.32),
  drone: (out, at, midi, seconds, velocity) =>
    instruments.bow(out, 'strings', at, midi, seconds, velocity * 0.5, { attack: 1.4, release: 2, cutoff: 420, width: 0.6 }),
  cluster: (out, at, midi, seconds, velocity) =>
    instruments.bow(out, 'choir', at, midi, seconds, velocity * 0.55, {
      attack: seconds * 0.6,
      release: 1.8,
      cutoff: 500 + velocity * 1500,
      bite: 0.7,
      width: 0.9,
    }),
  frameDrum: (out, at, midi, _seconds, velocity) => instruments.drum(out, at, midi, velocity * 0.5, 'frame'),
  warDrum: (out, at, midi, _seconds, velocity) => instruments.drum(out, at, midi, velocity * 0.75, 'war'),
});

export function createOrchestra(ctx: BaseAudioContext, desk: Desk, instruments: Instruments, random: Random): Orchestra {
  const composer = createComposer(random);
  const players = createPlayers(instruments);
  let downbeat = 0;
  let atWar = false;

  return {
    play(mood) {
      if (!instruments.warm()) return;
      const now = ctx.currentTime;
      if (downbeat < now) downbeat = now + PICKUP_SECONDS;
      while (downbeat < now + LOOKAHEAD_SECONDS) {
        const { scene, seconds, notes } = composer.next(mood);
        if ((scene === 'battle') !== atWar) {
          atWar = !atWar;
          desk.goToWar(atWar, downbeat, seconds);
        }
        const eighth = seconds / EIGHTHS_PER_BAR;
        for (const { instrument, at, midi, length, velocity } of notes) {
          players[instrument](atWar ? desk.war : desk.court, downbeat + at * eighth, midi, length * eighth, velocity);
        }
        downbeat += seconds;
      }
    },
  };
}
