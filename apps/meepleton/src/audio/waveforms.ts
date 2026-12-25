import { between, clamp, type Random } from './random.ts';

export type Timbre = { spreadCents: number; harmonics: number; strength(harmonic: number, frequency: number): number };

const bump = (frequency: number, centre: number, width: number): number => Math.exp(-(((frequency - centre) / width) ** 2));

export const TIMBRES = {
  choir: {
    spreadCents: 38,
    harmonics: 24,
    strength: (harmonic, frequency) =>
      (bump(frequency, 560, 420) + 0.45 * bump(frequency, 1080, 260) + 0.14 * bump(frequency, 2700, 500) + 0.06) /
      harmonic ** 0.55,
  },
  strings: {
    spreadCents: 24,
    harmonics: 40,
    strength: (harmonic, frequency) => (0.6 + 0.5 * bump(frequency, 450, 350) + 0.3 * bump(frequency, 2200, 900)) / harmonic,
  },
  brass: {
    spreadCents: 9,
    harmonics: 28,
    strength: (harmonic, frequency) => (0.5 + 0.9 * bump(frequency, 480, 420)) / harmonic ** 0.9 / (1 + (frequency / 2600) ** 3),
  },
  flute: {
    spreadCents: 7,
    harmonics: 6,
    strength: (harmonic) => [1, 0.32, 0.14, 0.05, 0.03, 0.02][harmonic - 1],
  },
} satisfies Record<string, Timbre>;

export type TimbreName = keyof typeof TIMBRES;

const LOOP_SIZE = 1 << 16;
const ENSEMBLE_LOUDNESS = 0.2;

function inverseTransform(real: Float64Array, imaginary: Float64Array): void {
  const size = real.length;
  for (let i = 1, j = 0; i < size; i++) {
    let bit = size >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [real[i], real[j]] = [real[j], real[i]];
      [imaginary[i], imaginary[j]] = [imaginary[j], imaginary[i]];
    }
  }
  const cosines = new Float64Array(size / 2);
  const sines = new Float64Array(size / 2);
  for (let i = 0; i < size / 2; i++) {
    cosines[i] = Math.cos((2 * Math.PI * i) / size);
    sines[i] = Math.sin((2 * Math.PI * i) / size);
  }
  for (let span = 1; span < size; span *= 2) {
    const stride = size / (span * 2);
    for (let start = 0; start < size; start += span * 2) {
      for (let k = 0; k < span; k++) {
        const low = start + k;
        const high = low + span;
        const cosine = cosines[k * stride];
        const sine = sines[k * stride];
        const turnedReal = real[high] * cosine - imaginary[high] * sine;
        const turnedImaginary = real[high] * sine + imaginary[high] * cosine;
        real[high] = real[low] - turnedReal;
        imaginary[high] = imaginary[low] - turnedImaginary;
        real[low] += turnedReal;
        imaginary[low] += turnedImaginary;
      }
    }
  }
}

export function ensembleLoop(rate: number, frequency: number, timbre: Timbre, random: Random): Float32Array {
  const real = new Float64Array(LOOP_SIZE);
  const imaginary = new Float64Array(LOOP_SIZE);
  const binsPerHz = LOOP_SIZE / rate;
  const spread = 2 ** (timbre.spreadCents / 1200) - 1;
  for (let harmonic = 1; harmonic <= timbre.harmonics; harmonic++) {
    const partial = frequency * harmonic;
    if (partial > rate * 0.45) break;
    const centre = partial * binsPerHz;
    const width = Math.max(0.8, spread * centre);
    const strength = timbre.strength(harmonic, partial) / Math.sqrt(width);
    const reach = Math.ceil(width * 3);
    for (let bin = Math.max(1, Math.round(centre) - reach); bin <= Math.min(LOOP_SIZE / 2 - 1, centre + reach); bin++) {
      const amplitude = strength * Math.exp(-(((bin - centre) / width) ** 2));
      const phase = random() * 2 * Math.PI;
      real[bin] += amplitude * Math.cos(phase);
      imaginary[bin] += amplitude * Math.sin(phase);
    }
  }
  inverseTransform(real, imaginary);
  let energy = 0;
  for (const sample of real) energy += sample * sample;
  const scale = ENSEMBLE_LOUDNESS / Math.sqrt(energy / LOOP_SIZE);
  return Float32Array.from(real, (sample) => sample * scale);
}

function normalise(samples: Float32Array): Float32Array {
  let peak = 0;
  for (const sample of samples) peak = Math.max(peak, Math.abs(sample));
  if (peak > 0) for (let i = 0; i < samples.length; i++) samples[i] /= peak;
  return samples;
}

export type StringName = 'harp' | 'lute';

const STRINGS: Record<StringName, { damping: number; loss: number; softness: number; pluckPoint: number }> = {
  harp: { damping: 0.35, loss: 0.9985, softness: 0.72, pluckPoint: 0.42 },
  lute: { damping: 0.5, loss: 0.9965, softness: 0.3, pluckPoint: 0.14 },
};

export function pluckedString(
  rate: number,
  target: number,
  seconds: number,
  name: StringName,
  random: Random
): { samples: Float32Array; frequency: number } {
  const { damping, loss, softness, pluckPoint } = STRINGS[name];
  const period = Math.round(rate / target - damping);
  const length = Math.ceil(rate * seconds);
  const excitation = new Float32Array(period);
  let smoothed = 0;
  for (let i = 0; i < period * 2; i++) {
    smoothed = softness * smoothed + (1 - softness) * (random() * 2 - 1);
    excitation[i % period] = smoothed;
  }
  const mean = excitation.reduce((sum, sample) => sum + sample, 0) / period;
  const offset = Math.max(1, Math.round(period * pluckPoint));
  const samples = new Float32Array(length);
  for (let i = 0; i < length; i++) {
    if (i < period) {
      samples[i] = excitation[i] - excitation[(i + period - offset) % period] * 0.9 - mean * 0.1;
    } else {
      const older = i > period ? samples[i - period - 1] : 0;
      samples[i] = loss * ((1 - damping) * samples[i - period] + damping * older);
    }
  }
  normalise(samples);
  const fade = Math.min(length, Math.round(rate * 0.25));
  for (let i = 0; i < fade; i++) samples[length - 1 - i] *= i / fade;
  const onset = Math.round(rate * 0.0015);
  for (let i = 0; i < onset; i++) samples[i] *= i / onset;
  return { samples: normalise(samples), frequency: rate / (period + damping) };
}

const BELL_PARTIALS = [
  { ratio: 1, strength: 1, decay: 3.2 },
  { ratio: 2.004, strength: 0.32, decay: 5 },
  { ratio: 3.01, strength: 0.12, decay: 8 },
  { ratio: 5.42, strength: 0.16, decay: 18 },
];

export function struckBell(rate: number, frequency: number, seconds: number): Float32Array {
  const samples = new Float32Array(Math.ceil(rate * seconds));
  for (const { ratio, strength, decay } of BELL_PARTIALS) {
    if (frequency * ratio > rate * 0.45) continue;
    for (let i = 0; i < samples.length; i++) {
      const time = i / rate;
      const fade = Math.min(1, (seconds - time) * 8, time * 700);
      samples[i] += strength * fade * Math.exp(-decay * time) * Math.sin(2 * Math.PI * frequency * ratio * time);
    }
  }
  return normalise(samples);
}

export function noiseLoop(rate: number, seconds: number, colour: 'white' | 'brown', random: Random): Float32Array {
  const samples = Float32Array.from({ length: Math.ceil(rate * seconds) }, () => random() * 2 - 1);
  if (colour === 'white') return samples;
  const wandering = new Float32Array(samples.length);
  let position = 0;
  for (let i = 0; i < samples.length * 2; i++) {
    position = position * 0.995 + samples[i % samples.length] * 0.06;
    wandering[i % samples.length] = position;
  }
  return normalise(wandering);
}

type Ping = { start: number; seconds: number; frequency: number; strength: number };

function addPing(samples: Float32Array, rate: number, { start, seconds, frequency, strength }: Ping): void {
  const length = Math.round(rate * seconds);
  const first = Math.round(rate * start);
  for (let i = 0; i < length; i++) {
    const progress = i / length;
    const envelope = Math.min(1, progress * 12) * (1 - progress) ** 2;
    samples[(first + i) % samples.length] += strength * envelope * Math.sin((2 * Math.PI * frequency * i) / rate);
  }
}

export function rainLoop(rate: number, seconds: number, random: Random): Float32Array {
  const samples = new Float32Array(Math.ceil(rate * seconds));
  for (let drop = 0; drop < seconds * 220; drop++) {
    addPing(samples, rate, {
      start: random() * seconds,
      seconds: between(random, 0.004, 0.022),
      frequency: between(random, 1400, 6500),
      strength: random() ** 4,
    });
  }
  return normalise(samples);
}

export function cricketLoop(rate: number, seconds: number, random: Random): Float32Array {
  const samples = new Float32Array(Math.ceil(rate * seconds));
  for (let cricket = 0; cricket < 4; cricket++) {
    const frequency = between(random, 3900, 4900);
    const strength = between(random, 0.25, 1);
    const chirps = Math.round(seconds * between(random, 1.3, 2.4));
    const phase = random();
    for (let chirp = 0; chirp < chirps; chirp++) {
      for (let pulse = 0; pulse < 4; pulse++) {
        addPing(samples, rate, {
          start: ((chirp + phase) * seconds) / chirps + pulse * 0.032,
          seconds: 0.026,
          frequency,
          strength: strength * (0.6 + pulse * 0.13),
        });
      }
    }
  }
  return normalise(samples);
}

export function reverbTail(rate: number, seconds: number, random: Random): Float32Array {
  const samples = new Float32Array(Math.ceil(rate * seconds));
  const silence = Math.round(rate * 0.016);
  let dulled = 0;
  for (let i = silence; i < samples.length; i++) {
    const progress = i / samples.length;
    const brightness = 0.75 * (1 - progress) ** 1.6 + 0.06;
    dulled += brightness * (random() * 2 - 1 - dulled);
    const bloom = clamp((i - silence) / (rate * 0.03), 0.25, 1);
    samples[i] = dulled * bloom * Math.exp(-6.9 * progress) * Math.min(1, (1 - progress) * 20);
  }
  return normalise(samples);
}

export function saturationCurve(drive: number): Float32Array<ArrayBuffer> {
  const curve = new Float32Array(1025);
  for (let i = 0; i < curve.length; i++) curve[i] = Math.tanh(((i / 512) - 1) * drive) / Math.tanh(drive);
  return curve;
}

export function ceilingCurve(knee: number, ceiling: number): Float32Array<ArrayBuffer> {
  const curve = new Float32Array(4097);
  for (let i = 0; i < curve.length; i++) {
    const input = i / 2048 - 1;
    const excess = Math.max(0, Math.abs(input) - knee);
    const room = ceiling - knee;
    curve[i] = Math.sign(input) * (Math.min(Math.abs(input), knee) + room * Math.tanh(excess / room));
  }
  return curve;
}
