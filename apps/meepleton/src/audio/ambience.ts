import type { Mood } from '../contracts.ts';
import { type Desk, sampleBuffer } from './desk.ts';
import type { Random } from './random.ts';
import { listenTo } from './weather.ts';
import { cricketLoop, noiseLoop, rainLoop } from './waveforms.ts';

export type Ambience = { follow(mood: Mood): void };

const RATE = 44100;
const UPDATE_SECONDS = 0.1;
const EASE_SECONDS = 0.6;

export function createAmbience(ctx: BaseAudioContext, desk: Desk, random: Random): Ambience {
  const bed = (make: () => Float32Array, filterType: BiquadFilterType, cutoff: number, q: number) => {
    const source = ctx.createBufferSource();
    source.buffer = sampleBuffer(ctx, RATE, make(), make());
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = cutoff;
    filter.Q.value = q;
    const level = ctx.createGain();
    level.gain.value = 0;
    source.connect(filter).connect(level).connect(desk.beds);
    source.start();
    return { filter, level };
  };

  const wander = (param: AudioParam, cyclesPerSecond: number, depth: number): void => {
    const oscillator = ctx.createOscillator();
    oscillator.frequency.value = cyclesPerSecond;
    const amount = ctx.createGain();
    amount.gain.value = depth;
    oscillator.connect(amount).connect(param);
    oscillator.start();
  };

  const wind = bed(() => noiseLoop(RATE, 5, 'brown', random), 'lowpass', 400, 0.8);
  const gust = bed(() => noiseLoop(RATE, 3.7, 'white', random), 'bandpass', 620, 5);
  const patter = bed(() => rainLoop(RATE, 4, random), 'highpass', 900, 0.5);
  const downpour = bed(() => noiseLoop(RATE, 3, 'white', random), 'bandpass', 2600, 0.35);
  const crickets = bed(() => cricketLoop(RATE, 6, random), 'highpass', 2500, 0.5);

  wander(wind.filter.frequency, 0.07, 110);
  wander(wind.filter.frequency, 0.19, 60);
  wander(gust.filter.frequency, 0.05, 210);
  wander(gust.filter.frequency, 0.13, 90);

  let nextUpdate = 0;
  return {
    follow(mood) {
      const now = ctx.currentTime;
      if (now < nextUpdate) return;
      nextUpdate = now + UPDATE_SECONDS;
      const sounds = listenTo(mood);
      const ease = (param: AudioParam, value: number) => param.setTargetAtTime(value, now, EASE_SECONDS);
      ease(wind.level.gain, sounds.wind * 0.26);
      ease(wind.filter.frequency, sounds.windPitch);
      ease(gust.level.gain, sounds.wind ** 2 * 0.045);
      ease(patter.level.gain, sounds.rain * 0.3);
      ease(downpour.level.gain, sounds.rain ** 1.3 * 0.12);
      ease(crickets.level.gain, sounds.crickets * 0.05);
      desk.tint(sounds.airCutoff, sounds.scoreCutoff, sounds.chatter);
    },
  };
}
