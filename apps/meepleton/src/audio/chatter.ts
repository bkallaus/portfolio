import type { Desk } from './desk.ts';
import type { Random } from './random.ts';
import { timbreOf, utter } from './speech.ts';

export type Chatter = { babble(voice: number, words: number): void };

const MAX_SPEAKERS = 3;
const THROAT_LEVEL = { triangle: 1.5, square: 0.5, sawtooth: 0.7 };

export function createChatter(ctx: BaseAudioContext, desk: Desk, random: Random): Chatter {
  let speakingUntil: number[] = [];

  return {
    babble(voice, words) {
      const now = ctx.currentTime;
      speakingUntil = speakingUntil.filter((until) => until > now);
      if (speakingUntil.length >= MAX_SPEAKERS) return;
      const { throat, pitch } = timbreOf(voice);
      const blips = utter(voice, words, random);
      const place = ctx.createStereoPanner();
      place.pan.value = (random() - 0.5) * 0.7;
      place.connect(desk.chatter);
      const mouth = ctx.createGain();
      mouth.gain.value = 0;
      const low = ctx.createBiquadFilter();
      const high = ctx.createBiquadFilter();
      const highLevel = ctx.createGain();
      highLevel.gain.value = 0.55;
      for (const formant of [low, high]) formant.type = 'bandpass';
      low.Q.value = 2.2;
      high.Q.value = 4;
      const oscillator = ctx.createOscillator();
      oscillator.type = throat;
      oscillator.frequency.value = pitch;
      oscillator.connect(low).connect(mouth);
      oscillator.connect(high).connect(highLevel).connect(mouth);
      mouth.connect(place);
      const start = now + 0.01;
      for (const { at, seconds, frequency, bend, vowel, emphasis } of blips) {
        const from = start + at;
        oscillator.frequency.setValueAtTime(frequency, from);
        oscillator.frequency.exponentialRampToValueAtTime(frequency * bend, from + seconds);
        low.frequency.setTargetAtTime(vowel.low, from, 0.012);
        high.frequency.setTargetAtTime(vowel.high, from, 0.012);
        mouth.gain.setTargetAtTime(THROAT_LEVEL[throat] * emphasis, from, 0.007);
        mouth.gain.setTargetAtTime(0, from + seconds * 0.6, 0.014);
      }
      const last = blips[blips.length - 1];
      const end = start + last.at + last.seconds + 0.15;
      oscillator.start(start);
      oscillator.stop(end);
      oscillator.onended = () => place.disconnect();
      speakingUntil.push(end);
    },
  };
}
