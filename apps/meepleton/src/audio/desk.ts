import type { Random } from './random.ts';
import { ceilingCurve, reverbTail } from './waveforms.ts';

export type Desk = {
  court: AudioNode;
  war: AudioNode;
  beds: AudioNode;
  effects: AudioNode;
  chatter: AudioNode;
  fade(audible: boolean): void;
  goToWar(atWar: boolean, at: number, seconds: number): void;
  duck(depth: number, seconds: number): void;
  tint(airCutoff: number, scoreCutoff: number, chatter: number): void;
};

const LEVELS = { court: 0.33, war: 0.36, beds: 0.4, effects: 0.9, chatter: 0.22 };
const REVERB_SENDS = { court: 0.5, war: 0.35, effects: 0.32, chatter: 0.12 };
const REVERB_SECONDS = 3.4;
const FADE_TIME_CONSTANT = 0.11;

export const FADE_OUT_MILLISECONDS = 600;

export function sampleBuffer(ctx: BaseAudioContext, rate: number, ...channels: Float32Array[]): AudioBuffer {
  const buffer = ctx.createBuffer(channels.length, channels[0].length, rate);
  for (const [channel, samples] of channels.entries()) buffer.getChannelData(channel).set(samples);
  return buffer;
}

export function createDesk(ctx: BaseAudioContext, random: Random): Desk {
  const gain = (level: number, destination: AudioNode): GainNode => {
    const node = ctx.createGain();
    node.gain.value = level;
    node.connect(destination);
    return node;
  };
  const lowpass = (cutoff: number, destination: AudioNode): BiquadFilterNode => {
    const node = ctx.createBiquadFilter();
    node.type = 'lowpass';
    node.frequency.value = cutoff;
    node.Q.value = 0.4;
    node.connect(destination);
    return node;
  };
  const squeeze = (threshold: number, ratio: number, attack: number, release: number, destination: AudioNode) => {
    const node = ctx.createDynamicsCompressor();
    node.threshold.value = threshold;
    node.ratio.value = ratio;
    node.attack.value = attack;
    node.release.value = release;
    node.knee.value = 6;
    node.connect(destination);
    return node;
  };

  const fader = gain(0, ctx.destination);
  const ceiling = ctx.createWaveShaper();
  ceiling.curve = ceilingCurve(0.7, 0.93);
  ceiling.connect(fader);
  const limiter = squeeze(-5, 20, 0.001, 0.12, gain(0.8, ceiling));
  const glue = squeeze(-16, 2.5, 0.012, 0.25, limiter);
  const air = lowpass(18000, glue);

  const hall = ctx.createConvolver();
  hall.buffer = sampleBuffer(
    ctx,
    ctx.sampleRate,
    reverbTail(ctx.sampleRate, REVERB_SECONDS, random),
    reverbTail(ctx.sampleRate, REVERB_SECONDS, random)
  );
  hall.connect(air);

  const score = gain(1, air);
  const scoreSend = gain(1, hall);
  const scoreDucks = [score.gain, scoreSend.gain];
  const veil = lowpass(18000, score);
  veil.connect(scoreSend);

  const bus = (level: number, dry: AudioNode, wet: AudioNode | null, send = 0): GainNode => {
    const node = gain(level, dry);
    if (wet) node.connect(gain(send, wet));
    return node;
  };
  const courtFade = gain(1, veil);
  const warFade = gain(0, score);
  warFade.connect(gain(REVERB_SENDS.war / REVERB_SENDS.court, scoreSend));
  scoreSend.gain.value = REVERB_SENDS.court;

  const court = gain(LEVELS.court, courtFade);
  const war = gain(LEVELS.war, warFade);
  const beds = bus(LEVELS.beds, air, null);
  const effects = bus(LEVELS.effects, air, hall, REVERB_SENDS.effects);
  const chatter = bus(LEVELS.chatter, air, hall, REVERB_SENDS.chatter);

  return {
    court,
    war,
    beds,
    effects,
    chatter,
    fade(audible) {
      fader.gain.setTargetAtTime(audible ? 1 : 0, ctx.currentTime, audible ? FADE_TIME_CONSTANT * 3 : FADE_TIME_CONSTANT);
    },
    goToWar(atWar, at, seconds) {
      courtFade.gain.setTargetAtTime(atWar ? 0 : 1, at, seconds * (atWar ? 0.25 : 0.03));
      warFade.gain.setTargetAtTime(atWar ? 1 : 0, at, seconds * (atWar ? 0.02 : 0.3));
    },
    duck(depth, seconds) {
      const now = ctx.currentTime;
      const resting = [1, REVERB_SENDS.court];
      scoreDucks.forEach((param, i) => {
        param.cancelScheduledValues(now);
        param.setTargetAtTime(resting[i] * (1 - depth), now, 0.04);
        param.setTargetAtTime(resting[i], now + seconds, 0.7);
      });
    },
    tint(airCutoff, scoreCutoff, chatterLevel) {
      const now = ctx.currentTime;
      air.frequency.setTargetAtTime(airCutoff, now, 0.8);
      veil.frequency.setTargetAtTime(scoreCutoff, now, 0.8);
      chatter.gain.setTargetAtTime(LEVELS.chatter * chatterLevel, now, 0.3);
    },
  };
}
