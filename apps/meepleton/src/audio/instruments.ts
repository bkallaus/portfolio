import { sampleBuffer } from './desk.ts';
import { midiToHz } from './harmony.ts';
import { between, clamp, type Random } from './random.ts';
import {
  ensembleLoop,
  noiseLoop,
  pluckedString,
  saturationCurve,
  type StringName,
  struckBell,
  TIMBRES,
  type TimbreName,
} from './waveforms.ts';

export type Bowing = {
  attack: number;
  release: number;
  cutoff: number;
  bite?: number;
  width?: number;
  glideFrom?: number;
};

export type Tone = {
  wave: OscillatorType;
  from: number;
  to?: number;
  glide?: number;
  delay?: number;
  attack?: number;
  hold?: number;
  decay: number;
  level: number;
  pan?: number;
};

export type Hiss = {
  filter: BiquadFilterType;
  from: number;
  peak?: number;
  to?: number;
  q?: number;
  colour?: 'white' | 'brown';
  delay?: number;
  attack?: number;
  hold?: number;
  decay: number;
  level: number;
  pan?: number;
};

export type Instruments = {
  warm(): boolean;
  bow(out: AudioNode, timbre: TimbreName, at: number, midi: number, seconds: number, level: number, bowing: Bowing): void;
  pluck(out: AudioNode, name: StringName, at: number, midi: number, level: number): void;
  chime(out: AudioNode, at: number, midi: number, level: number, pan?: number): void;
  drum(out: AudioNode, at: number, midi: number, level: number, skin: 'frame' | 'war'): void;
  tone(out: AudioNode, at: number, tone: Tone): void;
  hiss(out: AudioNode, at: number, hiss: Hiss): void;
  growl(out: AudioNode, drive: number, level: number): AudioNode;
};

const ENSEMBLE_RATE = 32000;
const SAMPLE_RATE = 44100;
const ROOT_SPACING = 5;
const SILENCE = 0.0001;

const WARM_ORDER: readonly [TimbreName, number][] = [
  ['strings', 40],
  ['choir', 55],
  ['choir', 60],
  ['choir', 65],
  ['choir', 70],
  ['brass', 50],
  ['brass', 55],
  ['brass', 60],
  ['strings', 45],
  ['strings', 50],
  ['brass', 65],
  ['brass', 70],
  ['brass', 75],
  ['flute', 75],
  ['flute', 80],
  ['flute', 85],
  ['choir', 40],
  ['choir', 45],
];

export function createInstruments(ctx: BaseAudioContext, random: Random): Instruments {
  const shelf = new Map<string, AudioBuffer>();
  const pending = [...WARM_ORDER];
  const noises = {
    white: sampleBuffer(ctx, SAMPLE_RATE, noiseLoop(SAMPLE_RATE, 3, 'white', random)),
    brown: sampleBuffer(ctx, SAMPLE_RATE, noiseLoop(SAMPLE_RATE, 4, 'brown', random)),
  };

  const fetch = (key: string, make: () => AudioBuffer): AudioBuffer => {
    const kept = shelf.get(key);
    if (kept) return kept;
    const made = make();
    shelf.set(key, made);
    return made;
  };

  const ensemble = (timbre: TimbreName, root: number): AudioBuffer =>
    fetch(`${timbre}${root}`, () =>
      sampleBuffer(ctx, ENSEMBLE_RATE, ensembleLoop(ENSEMBLE_RATE, midiToHz(root), TIMBRES[timbre], random))
    );

  const placed = (out: AudioNode, pan: number): AudioNode => {
    if (!pan) return out;
    const panner = ctx.createStereoPanner();
    panner.pan.value = clamp(pan, -1, 1);
    panner.connect(out);
    return panner;
  };

  const faded = (out: AudioNode, level: number): GainNode => {
    const node = ctx.createGain();
    node.gain.value = level;
    node.connect(out);
    return node;
  };

  const struck = (out: AudioNode, at: number, buffer: AudioBuffer, level: number, pan: number): void => {
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(faded(placed(out, pan), level));
    source.start(at);
  };

  const shaped = (
    out: AudioNode,
    at: number,
    { attack = 0.003, hold = 0, decay, level }: { attack?: number; hold?: number; decay: number; level: number }
  ): { envelope: GainNode; end: number } => {
    const envelope = faded(out, 0);
    envelope.gain.setValueAtTime(0, at);
    envelope.gain.linearRampToValueAtTime(level, at + attack);
    envelope.gain.setTargetAtTime(0, at + attack + hold, decay / 5);
    return { envelope, end: at + attack + hold + decay * 1.4 };
  };

  const sweep = (param: AudioParam, at: number, from: number, to: number, seconds: number): void => {
    param.setValueAtTime(Math.max(from, SILENCE), at);
    param.exponentialRampToValueAtTime(Math.max(to, SILENCE), at + seconds);
  };

  const tone: Instruments['tone'] = (out, at, spec) => {
    const start = at + (spec.delay ?? 0);
    const { envelope, end } = shaped(placed(out, spec.pan ?? 0), start, spec);
    const oscillator = ctx.createOscillator();
    oscillator.type = spec.wave;
    sweep(oscillator.frequency, start, spec.from, spec.to ?? spec.from, spec.glide ?? end - start);
    oscillator.connect(envelope);
    oscillator.start(start);
    oscillator.stop(end);
  };

  const hiss: Instruments['hiss'] = (out, at, spec) => {
    const start = at + (spec.delay ?? 0);
    const { envelope, end } = shaped(placed(out, spec.pan ?? 0), start, spec);
    const filter = ctx.createBiquadFilter();
    filter.type = spec.filter;
    filter.Q.value = spec.q ?? 0.7;
    if (spec.peak) {
      const crest = start + (spec.attack ?? 0.003) + (spec.hold ?? 0) / 2;
      sweep(filter.frequency, start, spec.from, spec.peak, crest - start);
      filter.frequency.exponentialRampToValueAtTime(spec.to ?? spec.from, end);
    } else {
      sweep(filter.frequency, start, spec.from, spec.to ?? spec.from, end - start);
    }
    const source = ctx.createBufferSource();
    source.buffer = noises[spec.colour ?? 'white'];
    source.loop = true;
    source.connect(filter).connect(envelope);
    source.start(start, random() * 2.5);
    source.stop(end);
  };

  return {
    tone,
    hiss,
    warm() {
      const next = pending.shift();
      if (next) ensemble(...next);
      return pending.length === 0;
    },
    bow(out, timbre, at, midi, seconds, level, { attack, release, cutoff, bite = 0, width = 0.5, glideFrom = 0 }) {
      const root = Math.round(midi / ROOT_SPACING) * ROOT_SPACING;
      const buffer = ensemble(timbre, root);
      const rate = 2 ** ((midi - root) / 12);
      const swell = Math.min(attack, seconds * 0.9);
      const end = at + seconds + release * 1.4;
      const envelope = faded(out, 0);
      envelope.gain.setValueAtTime(0, at);
      envelope.gain.linearRampToValueAtTime(level, at + swell);
      envelope.gain.setTargetAtTime(0, at + seconds, release / 5);
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.Q.value = 0.5;
      sweep(filter.frequency, at, cutoff * (1 - bite), cutoff, swell);
      if (bite) filter.frequency.setTargetAtTime(cutoff * (1 - bite * 0.6), at + swell, 0.25);
      filter.connect(envelope);
      for (const side of [-1, 1]) {
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        const pitch = rate * 2 ** ((side * 3) / 1200);
        if (glideFrom) sweep(source.playbackRate, at, pitch * 2 ** (glideFrom / 12), pitch, swell);
        else source.playbackRate.value = pitch;
        source.connect(placed(filter, side * width));
        source.start(at, random() * buffer.duration * 0.95);
        source.stop(end);
      }
    },
    pluck(out, name, at, midi, level) {
      const buffer = fetch(`${name}${midi}`, () => {
        const target = midiToHz(midi);
        const { samples, frequency } = pluckedString(SAMPLE_RATE, target, name === 'harp' ? 2.6 : 1.6, name, random);
        return sampleBuffer(ctx, SAMPLE_RATE * (target / frequency), samples);
      });
      struck(out, at, buffer, level, clamp((midi - 62) / 40, -0.5, 0.5));
    },
    chime(out, at, midi, level, pan = between(random, -0.4, 0.4)) {
      const buffer = fetch(`bell${midi}`, () => sampleBuffer(ctx, SAMPLE_RATE, struckBell(SAMPLE_RATE, midiToHz(midi), 2.2)));
      struck(out, at, buffer, level, pan);
    },
    drum(out, at, midi, level, skin) {
      const frequency = midiToHz(midi);
      const decay = skin === 'war' ? 0.9 : midi > 55 ? 0.12 : 0.35;
      tone(out, at, { wave: 'sine', from: frequency * 1.7, to: frequency, glide: 0.06, decay, level });
      hiss(out, at, {
        filter: 'bandpass',
        from: skin === 'war' ? 320 : midi > 55 ? 3200 : 700,
        decay: skin === 'war' ? 0.16 : 0.07,
        level: level * 0.55,
      });
    },
    growl(out, drive, level) {
      const shaper = ctx.createWaveShaper();
      shaper.curve = saturationCurve(drive);
      shaper.connect(faded(out, level));
      return shaper;
    },
  };
}
