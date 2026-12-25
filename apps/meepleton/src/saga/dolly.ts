import type { Point } from '../realm.ts';

export type View = Point & { half: number };

const PAN = 0.3;
const ZOOM = 0.25;
const SHORTEST = 3;
const STEEPEST = 1.875;
const ENGINE_PAN = 1.2;
const ENGINE_ZOOM = 0.7;
const FORESIGHT = 6;

const ease = (s: number) => s * s * s * (s * (s * 6 - 15) + 10);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function plotGlide(from: View, to: View) {
  const pan = Math.hypot(to.x - from.x, to.z - from.z) / Math.min(from.half, to.half);
  const zoom = Math.abs(Math.log(to.half / from.half));
  const seconds = Math.max(SHORTEST, (STEEPEST * pan) / PAN, (STEEPEST * zoom) / ZOOM);
  return {
    seconds,
    at(t: number): View {
      const s = ease(Math.min(1, Math.max(0, t / seconds)));
      return { x: mix(from.x, to.x, s), z: mix(from.z, to.z, s), half: from.half * (to.half / from.half) ** s };
    },
  };
}

export function createDolly() {
  let glide: ReturnType<typeof plotGlide> | null = null;
  let t = 0;
  let last: View = { x: 0, z: 0, half: 10 };
  let speed: View = { x: 0, z: 0, half: 0 };

  return {
    get still() {
      return !glide;
    },
    rest(view: View): void {
      glide = null;
      last = { ...view };
    },
    depart(eye: View, target: View): number {
      glide = plotGlide({ ...eye }, { ...target });
      t = 0;
      last = { ...eye };
      speed = { x: 0, z: 0, half: 0 };
      return glide.seconds;
    },
    step(raw: number): View {
      if (raw <= 0 || !glide) return last;
      t += raw;
      const next = glide.at(t);
      const learn = 1 - Math.exp(-raw * FORESIGHT);
      speed = {
        x: mix(speed.x, (next.x - last.x) / raw, learn),
        z: mix(speed.z, (next.z - last.z) / raw, learn),
        half: mix(speed.half, (next.half - last.half) / raw, learn),
      };
      last = next;
      if (t >= glide.seconds) glide = null;
      return { x: next.x + speed.x / ENGINE_PAN, z: next.z + speed.z / ENGINE_PAN, half: next.half + speed.half / ENGINE_ZOOM };
    },
  };
}

export type Dolly = ReturnType<typeof createDolly>;
