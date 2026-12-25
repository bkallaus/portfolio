import type { SfxName } from '../contracts.ts';
import type { Desk } from './desk.ts';
import { chordLadder } from './harmony.ts';
import type { Instruments } from './instruments.ts';
import { admit, type Sounding } from './polyphony.ts';
import { between, clamp, pick, type Random } from './random.ts';

export type Effects = { sfx(name: SfxName, power: number): void };

type Stage = { out: GainNode; at: number; random: Random; play: Instruments };

type Recipe = { seconds: number; level: number; duck?: number; perform(stage: Stage): void };

const RISING_GLISSANDO = chordLadder({ root: 0, tones: [0, 2, 4, 7, 9] }, 57, 17);

const times = (count: number): number[] => Array.from({ length: count }, (_, i) => i);

const brassChord = ({ out, play }: Stage, at: number, midis: readonly number[], seconds: number, level: number): void => {
  for (const midi of midis) {
    play.bow(out, 'brass', at, midi, seconds, level, { attack: 0.02, release: 0.5, cutoff: 4200, bite: 0.55, width: 0.6 });
  }
};

const RECIPES: Record<SfxName, Recipe> = {
  thunder: {
    seconds: 6.5,
    level: 0.95,
    duck: 0.5,
    perform: ({ out, at, random, play }) => {
      play.hiss(out, at, { filter: 'highpass', from: 1800, to: 500, decay: 0.16, attack: 0.001, level: 0.9 });
      for (const crackle of times(5)) {
        play.hiss(out, at, {
          filter: 'bandpass',
          from: between(random, 900, 3200),
          q: 1.2,
          delay: 0.03 + crackle * between(random, 0.03, 0.07),
          decay: between(random, 0.05, 0.18),
          level: 0.9 / (1 + crackle * 0.5),
          pan: between(random, -0.6, 0.6),
        });
      }
      play.tone(out, at, { wave: 'sine', from: 95, to: 32, glide: 0.8, delay: 0.04, decay: 1.6, level: 0.75 });
      for (const roll of times(7)) {
        play.hiss(out, at, {
          filter: 'lowpass',
          colour: 'brown',
          from: 620 / (1 + roll * 0.35),
          to: 90,
          delay: 0.12 + roll * between(random, 0.35, 0.55),
          attack: between(random, 0.05, 0.25),
          decay: between(random, 0.9, 1.9),
          level: 1.1 * 0.8 ** roll,
          pan: between(random, -0.7, 0.7),
        });
      }
    },
  },
  bloom: {
    seconds: 3.8,
    level: 0.7,
    perform: ({ out, at, random, play }) => {
      RISING_GLISSANDO.forEach((midi, i) => {
        const when = at + 1.15 * (i / RISING_GLISSANDO.length) ** 0.85;
        play.pluck(out, 'harp', when, midi, 0.3 + i * 0.012);
        if (i % 2) play.chime(out, when + 0.03, midi + 12, 0.07);
      });
      for (const sparkle of times(9)) {
        play.chime(out, at + 1.1 + sparkle * between(random, 0.08, 0.14), pick(random, [86, 90, 93, 95, 98]), 0.1 * 0.88 ** sparkle);
      }
      for (const midi of [62, 66, 69, 74]) {
        play.bow(out, 'choir', at + 0.2, midi, 1.6, 0.3, { attack: 1, release: 1.4, cutoff: 3600, width: 0.9 });
      }
    },
  },
  whistle: {
    seconds: 1.9,
    level: 0.55,
    perform: ({ out, at, play }) => {
      play.tone(out, at, { wave: 'sine', from: 2300, to: 260, glide: 1.5, attack: 0.9, hold: 0.5, decay: 0.2, level: 0.42 });
      play.tone(out, at, { wave: 'triangle', from: 2340, to: 250, glide: 1.5, attack: 1, hold: 0.4, decay: 0.2, level: 0.24 });
      play.hiss(out, at, { filter: 'bandpass', from: 5200, to: 420, q: 1.6, attack: 1.2, hold: 0.2, decay: 0.25, level: 0.95 });
      play.hiss(out, at, { filter: 'lowpass', colour: 'brown', from: 90, to: 500, attack: 1.35, decay: 0.2, level: 0.9 });
    },
  },
  impact: {
    seconds: 4,
    level: 1,
    duck: 0.6,
    perform: ({ out, at, random, play }) => {
      const crushed = play.growl(out, 2.4, 0.75);
      play.tone(crushed, at, { wave: 'sine', from: 130, to: 26, glide: 0.5, attack: 0.002, hold: 0.08, decay: 1.5, level: 0.9 });
      play.hiss(crushed, at, { filter: 'lowpass', from: 5200, to: 110, attack: 0.001, decay: 0.7, level: 0.8 });
      play.hiss(out, at, { filter: 'lowpass', colour: 'brown', from: 420, to: 60, delay: 0.1, attack: 0.1, decay: 2.6, level: 0.9 });
      for (const _rubble of times(14)) {
        play.hiss(out, at, {
          filter: 'bandpass',
          from: between(random, 300, 2200),
          q: 6,
          delay: 0.25 + random() ** 1.6 * 1.8,
          decay: between(random, 0.03, 0.12),
          level: between(random, 0.15, 0.55),
          pan: between(random, -0.8, 0.8),
        });
      }
    },
  },
  arrive: {
    seconds: 3.4,
    level: 0.95,
    duck: 0.45,
    perform: (stage) => {
      const { out, at, random, play } = stage;
      play.hiss(out, at, { filter: 'highpass', from: 3000, to: 900, attack: 0.001, decay: 0.14, level: 0.7 });
      play.tone(out, at, { wave: 'sine', from: 120, to: 36, glide: 0.3, decay: 0.9, level: 0.85 });
      brassChord(stage, at + 0.02, [50, 57, 62, 66], 0.55, 0.6);
      brassChord(stage, at + 0.02, [69, 74], 0.75, 0.42);
      for (const shimmer of times(12)) {
        play.chime(out, at + 0.12 + shimmer * 0.055, pick(random, [81, 86, 90, 93, 98]), 0.16 * 0.88 ** shimmer);
      }
    },
  },
  clash: {
    seconds: 0.9,
    level: 0.6,
    perform: ({ out, at, random, play }) => {
      const blade = between(random, 780, 1250);
      const pan = between(random, -0.5, 0.5);
      [1, 1.47, 2.09, 2.56, 3.39, 4.6].forEach((ratio, i) => {
        play.tone(out, at, {
          wave: i % 2 ? 'square' : 'triangle',
          from: blade * ratio,
          to: blade * ratio * 0.985,
          attack: 0.001,
          decay: 0.55 / (1 + i * 0.35),
          level: 0.26 / (1 + i * 0.55),
          pan,
        });
      });
      play.hiss(out, at, { filter: 'highpass', from: 4200, attack: 0.001, decay: 0.07, level: 0.6, pan });
      play.hiss(out, at, { filter: 'bandpass', from: 2600, to: 5200, q: 3, delay: 0.02, decay: 0.2, level: 0.3, pan });
    },
  },
  step: {
    seconds: 1.5,
    level: 0.95,
    duck: 0.2,
    perform: ({ out, at, random, play }) => {
      play.tone(out, at, { wave: 'sine', from: 88, to: 30, glide: 0.22, attack: 0.004, hold: 0.05, decay: 0.75, level: 1 });
      play.tone(out, at, { wave: 'triangle', from: 150, to: 48, glide: 0.12, decay: 0.22, level: 0.4 });
      play.hiss(out, at, { filter: 'lowpass', from: 900, to: 90, decay: 0.3, level: 0.55 });
      for (const _pebble of times(6)) {
        play.hiss(out, at, {
          filter: 'bandpass',
          from: between(random, 500, 1700),
          q: 5,
          delay: between(random, 0.08, 0.5),
          decay: 0.05,
          level: between(random, 0.12, 0.35),
        });
      }
    },
  },
  rumble: {
    seconds: 4.2,
    level: 0.85,
    duck: 0.25,
    perform: ({ out, at, random, play }) => {
      play.hiss(out, at, { filter: 'lowpass', colour: 'brown', from: 90, peak: 260, to: 70, attack: 0.7, hold: 0.9, decay: 1.6, level: 1.2 });
      play.tone(out, at, { wave: 'sine', from: 34, to: 46, attack: 0.6, hold: 0.8, decay: 1.4, level: 0.5 });
      for (const _shudder of times(10)) {
        play.tone(out, at, {
          wave: 'triangle',
          from: between(random, 50, 85),
          to: 38,
          delay: between(random, 0.1, 2.2),
          attack: 0.02,
          decay: 0.25,
          level: between(random, 0.2, 0.5),
          pan: between(random, -0.5, 0.5),
        });
      }
    },
  },
  roar: {
    seconds: 4.6,
    level: 1,
    duck: 0.65,
    perform: ({ out, at, play }) => {
      const throat = play.growl(out, 3.6, 0.42);
      for (const [from, to, level] of [
        [78, 52, 0.5],
        [117, 71, 0.42],
        [164, 88, 0.3],
        [61, 40, 0.42],
      ]) {
        play.tone(throat, at, { wave: 'sawtooth', from: from * 0.8, to: from * 1.25, glide: 0.35, attack: 0.18, decay: 0.5, level });
        play.tone(throat, at, { wave: 'sawtooth', from: from * 1.25, to, glide: 2, delay: 0.33, attack: 0.05, hold: 1, decay: 1.5, level });
      }
      for (const [from, peak, to, level] of [
        [260, 900, 300, 0.9],
        [700, 2100, 800, 0.6],
      ]) {
        play.hiss(throat, at, { filter: 'bandpass', from, peak, to, q: 2.4, attack: 0.4, hold: 0.9, decay: 1.6, level });
      }
      for (const gargle of times(34)) {
        play.hiss(out, at, { filter: 'bandpass', from: 420 + 260 * Math.sin(gargle / 9), q: 1.4, delay: 0.12 + gargle * 0.055, decay: 0.06, level: 0.75 * Math.sin((Math.PI * (gargle + 2)) / 38) });
      }
      play.tone(out, at, { wave: 'sine', from: 58, to: 30, attack: 0.25, hold: 0.9, decay: 1.6, level: 0.55 });
      play.tone(out, at, { wave: 'sawtooth', from: 940, to: 430, glide: 1.4, delay: 0.25, attack: 0.15, decay: 1.3, level: 0.06 });
    },
  },
  wing: {
    seconds: 1,
    level: 0.75,
    perform: ({ out, at, random, play }) => {
      const pan = between(random, -0.3, 0.3);
      play.hiss(out, at, { filter: 'bandpass', from: 160, peak: 850, to: 180, q: 0.9, attack: 0.16, hold: 0.04, decay: 0.38, level: 1.1, pan });
      play.hiss(out, at, { filter: 'lowpass', colour: 'brown', from: 260, to: 80, delay: 0.1, attack: 0.06, decay: 0.4, level: 0.9, pan });
      play.tone(out, at, { wave: 'sine', from: 72, to: 38, delay: 0.13, attack: 0.03, decay: 0.32, level: 0.45 });
    },
  },
  breath: {
    seconds: 3.6,
    level: 0.85,
    duck: 0.4,
    perform: ({ out, at, random, play }) => {
      const furnace = play.growl(out, 1.8, 0.7);
      play.hiss(furnace, at, { filter: 'lowpass', from: 350, peak: 3800, to: 260, attack: 0.3, hold: 1.1, decay: 1.4, level: 0.55 });
      play.hiss(furnace, at, { filter: 'lowpass', colour: 'brown', from: 160, peak: 700, to: 120, attack: 0.2, hold: 1.2, decay: 1.6, level: 1.2 });
      play.hiss(out, at, { filter: 'bandpass', from: 900, peak: 2600, to: 500, q: 1.8, attack: 0.15, hold: 0.9, decay: 1, level: 0.5, pan: -0.4 });
      for (const _spark of times(26)) {
        play.hiss(out, at, {
          filter: 'highpass',
          from: between(random, 1800, 5000),
          delay: between(random, 0.2, 2.3),
          decay: between(random, 0.008, 0.035),
          level: between(random, 0.15, 0.6),
          pan: between(random, -0.7, 0.7),
        });
      }
    },
  },
  splash: {
    seconds: 1.7,
    level: 0.75,
    perform: ({ out, at, random, play }) => {
      play.hiss(out, at, { filter: 'bandpass', from: 700, peak: 2400, to: 900, q: 0.6, attack: 0.025, hold: 0.05, decay: 0.55, level: 1 });
      play.tone(out, at, { wave: 'sine', from: 210, to: 75, glide: 0.14, decay: 0.2, level: 0.55 });
      for (const _droplet of times(11)) {
        const pitch = between(random, 420, 1500);
        play.tone(out, at, {
          wave: 'sine',
          from: pitch,
          to: pitch * 1.9,
          glide: 0.05,
          delay: 0.1 + random() ** 1.5 * 0.9,
          decay: 0.07,
          level: between(random, 0.08, 0.24),
          pan: between(random, -0.6, 0.6),
        });
      }
    },
  },
  horn: {
    seconds: 4,
    level: 0.95,
    duck: 0.4,
    perform: ({ out, at, play }) => {
      const bell = play.growl(out, 1.6, 0.8);
      const blast = (delay: number, midi: number, seconds: number, level: number) => {
        play.bow(bell, 'brass', at + delay, midi, seconds, level, { attack: 0.12, release: 0.5, cutoff: 2800, bite: 0.7, width: 0.25, glideFrom: -1.5 });
        play.bow(bell, 'brass', at + delay, midi - 12, seconds, level * 0.7, { attack: 0.16, release: 0.6, cutoff: 1600, bite: 0.6, width: 0.4 });
      };
      blast(0, 50, 0.75, 1);
      blast(0.95, 57, 1.7, 1.15);
      blast(1, 56, 0.5, 0.25);
    },
  },
  bones: {
    seconds: 1.4,
    level: 0.75,
    perform: ({ out, at, random, play }) => {
      for (const knuckle of times(15)) {
        const delay = (knuckle / 15) ** 1.3 * 0.85 + between(random, 0, 0.035);
        const pitch = between(random, 620, 1900);
        const pan = between(random, -0.6, 0.6);
        const level = 0.75 * (1 - knuckle / 22);
        play.tone(out, at, { wave: 'triangle', from: pitch, to: pitch * 0.82, delay, attack: 0.001, decay: 0.055, level: level * 0.6, pan });
        play.hiss(out, at, { filter: 'bandpass', from: pitch * 1.7, q: 7, delay, attack: 0.001, decay: 0.035, level, pan });
      }
    },
  },
  granted: {
    seconds: 3,
    level: 0.65,
    perform: ({ out, at, play }) => {
      for (const [i, midi] of [74, 78, 81, 86].entries()) play.chime(out, at + i * 0.11, midi, 0.34 - i * 0.03, (i - 1.5) * 0.2);
      for (const [i, midi] of [50, 57, 62, 66].entries()) play.pluck(out, 'harp', at + i * 0.03, midi, 0.36);
      for (const midi of [62, 66, 69]) {
        play.bow(out, 'choir', at, midi, 0.7, 0.32, { attack: 0.25, release: 1.2, cutoff: 2600, width: 0.8 });
      }
    },
  },
  denied: {
    seconds: 0.6,
    level: 0.75,
    perform: ({ out, at, play }) => {
      [0, 0.14].forEach((delay, i) => {
        play.tone(out, at, { wave: 'sine', from: 190 - i * 35, to: 105 - i * 15, glide: 0.07, delay, decay: 0.16, level: 0.7 });
        play.hiss(out, at, { filter: 'lowpass', from: 620, to: 200, delay, decay: 0.06, level: 0.45 });
      });
    },
  },
  arm: {
    seconds: 0.2,
    level: 0.5,
    perform: ({ out, at, play }) => {
      play.tone(out, at, { wave: 'triangle', from: 1180, to: 1560, glide: 0.03, attack: 0.001, decay: 0.07, level: 0.4 });
      play.hiss(out, at, { filter: 'bandpass', from: 3600, q: 3, attack: 0.001, decay: 0.025, level: 0.4 });
    },
  },
  gate: {
    seconds: 4,
    level: 0.85,
    duck: 0.3,
    perform: ({ out, at, random, play }) => {
      play.hiss(out, at, { filter: 'bandpass', from: 140, peak: 2600, to: 220, q: 2.2, attack: 0.9, hold: 0.2, decay: 1.4, level: 1, pan: -0.45 });
      play.hiss(out, at, { filter: 'bandpass', from: 200, peak: 1700, to: 130, q: 2.8, delay: 0.12, attack: 1, hold: 0.2, decay: 1.5, level: 1, pan: 0.45 });
      play.tone(out, at, { wave: 'sine', from: 36, to: 74, glide: 1, attack: 0.8, hold: 0.2, decay: 1.2, level: 0.6 });
      for (const midi of [50, 57, 62, 64, 69]) {
        play.bow(out, 'choir', at, midi, 1.5, 0.36, { attack: 1.1, release: 1.4, cutoff: 3200, bite: 0.8, width: 0.9, glideFrom: -7 });
      }
      for (const mote of times(8)) {
        play.chime(out, at + 0.9 + mote * 0.09, pick(random, [81, 86, 88, 93]), 0.08);
      }
    },
  },
};

type Performance = Sounding & { out: GainNode };

const LOUDEST_POWER = 1.5;
const EVICTION_TIME_CONSTANT = 0.02;
const TAIL_SECONDS = 1.5;

export function createEffects(ctx: BaseAudioContext, desk: Desk, play: Instruments, random: Random): Effects {
  let performances: Performance[] = [];

  const retire = (now: number): void => {
    for (const { out, endsAt } of performances) if (endsAt + TAIL_SECONDS < now) out.disconnect();
    performances = performances.filter(({ endsAt }) => endsAt + TAIL_SECONDS >= now);
  };

  return {
    sfx(name, power) {
      const recipe = RECIPES[name];
      const strength = clamp(power, 0, LOUDEST_POWER);
      if (!recipe || !(strength > 0.01)) return;
      const now = ctx.currentTime;
      retire(now);
      const { play: allowed, scale, evict } = admit(performances, name, now);
      if (!allowed) return;
      for (const performance of evict) {
        performance.endsAt = now;
        performance.out.gain.setTargetAtTime(0, now, EVICTION_TIME_CONSTANT);
      }
      const out = ctx.createGain();
      out.gain.value = recipe.level * strength * scale;
      out.connect(desk.effects);
      performances.push({ name, startedAt: now, endsAt: now + recipe.seconds, out });
      if (recipe.duck) desk.duck(recipe.duck * Math.min(1, strength), Math.min(1.6, recipe.seconds / 3));
      recipe.perform({ out, at: now + 0.005, random, play });
    },
  };
}
