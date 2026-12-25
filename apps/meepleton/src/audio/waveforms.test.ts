import { describe, expect, it } from 'vitest';
import { seededRandom } from './random.ts';
import { cricketLoop, ensembleLoop, noiseLoop, pluckedString, rainLoop, reverbTail, struckBell, TIMBRES } from './waveforms.ts';

const peak = (samples: Float32Array) => samples.reduce((most, sample) => Math.max(most, Math.abs(sample)), 0);
const loudness = (samples: Float32Array) =>
  Math.sqrt(samples.reduce((sum, sample) => sum + sample * sample, 0) / samples.length);

function strengthAt(samples: Float32Array, rate: number, frequency: number): number {
  let real = 0;
  let imaginary = 0;
  samples.forEach((sample, i) => {
    real += sample * Math.cos((2 * Math.PI * frequency * i) / rate);
    imaginary += sample * Math.sin((2 * Math.PI * frequency * i) / rate);
  });
  return Math.hypot(real, imaginary) / samples.length;
}

function strengthNear(samples: Float32Array, rate: number, frequency: number): number {
  const offsets = Array.from({ length: 21 }, (_, i) => (i - 10) * 0.5);
  return Math.max(...offsets.map((offset) => strengthAt(samples, rate, frequency + offset)));
}

describe('pluckedString', () => {
  it('rings at its reported pitch and dies away', () => {
    const { samples, frequency } = pluckedString(44100, 220, 1.5, 'harp', seededRandom(1));
    expect(Math.abs(frequency - 220)).toBeLessThan(2);
    expect(peak(samples)).toBeCloseTo(1);
    expect(strengthAt(samples, 44100, frequency)).toBeGreaterThan(5 * strengthAt(samples, 44100, frequency * 1.06));
    expect(loudness(samples.slice(-8000))).toBeLessThan(loudness(samples.slice(0, 8000)) / 4);
  });
});

describe('ensembleLoop', () => {
  it('sings its fundamental and loops without a seam', () => {
    for (const timbre of Object.values(TIMBRES)) {
      const samples = ensembleLoop(32000, 220, timbre, seededRandom(2));
      expect(strengthNear(samples, 32000, 220)).toBeGreaterThan(3 * strengthNear(samples, 32000, 300));
      expect(loudness(samples)).toBeCloseTo(0.2, 2);
      const largestStep = samples.reduce(
        (most, sample, i) => (i ? Math.max(most, Math.abs(sample - samples[i - 1])) : 0),
        0
      );
      expect(Math.abs(samples[0] - samples[samples.length - 1])).toBeLessThanOrEqual(largestStep);
    }
  });
});

describe('generated beds', () => {
  it('stays finite and inside full scale', () => {
    const random = seededRandom(3);
    const beds = [
      noiseLoop(44100, 1, 'white', random),
      noiseLoop(44100, 1, 'brown', random),
      rainLoop(44100, 1, random),
      cricketLoop(44100, 2, random),
      reverbTail(44100, 1, random),
      struckBell(44100, 880, 1),
    ];
    for (const samples of beds) {
      expect(samples.every(Number.isFinite)).toBe(true);
      expect(peak(samples)).toBeGreaterThan(0.1);
      expect(peak(samples)).toBeLessThanOrEqual(1.0001);
    }
  });
});
