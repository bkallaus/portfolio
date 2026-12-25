import type { Point } from '../realm.ts';

export type View = Point & { half: number };

const CALM = { pan: 0.62, zoom: 0.5 };
const URGENT = { pan: 0.8, zoom: 0.7 };
const RISE = 0.45;
const SHORTEST = 1.6;
const SAMPLES = 40;
const STEADY = 2.6;
const KEEPING_UP = 0.75;
const CEILING = 0.9;
const ENGINE_PAN = 1.2;
const ENGINE_ZOOM = 0.7;
const FORESIGHT = 6;

const ease = (s: number) => s * s * s * (s * (s * 6 - 15) + 10);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function plotMove(from: View, to: View, widest: number, urgent: boolean, atLeast = SHORTEST) {
  const distance = Math.hypot(to.x - from.x, to.z - from.z);
  const middle = Math.sqrt(from.half * to.half);
  const rise = Math.max(1, Math.min(widest, distance * RISE) / middle);
  const viewAt = (share: number, target: View): View => {
    const s = ease(Math.min(1, Math.max(0, share)));
    return {
      x: mix(from.x, target.x, s),
      z: mix(from.z, target.z, s),
      half: Math.exp(mix(Math.log(from.half), Math.log(target.half), s)) * rise ** (Math.sin(Math.PI * s) ** 2),
    };
  };

  let pan = 0;
  let zoom = 0;
  for (let k = 0, before = viewAt(0, to); k < SAMPLES; k++) {
    const after = viewAt((k + 1) / SAMPLES, to);
    pan = Math.max(pan, (Math.hypot(after.x - before.x, after.z - before.z) / Math.min(before.half, after.half)) * SAMPLES);
    zoom = Math.max(zoom, Math.abs(Math.log(after.half / before.half)) * SAMPLES);
    before = after;
  }
  const limit = urgent ? URGENT : CALM;
  const seconds = Math.max(SHORTEST, atLeast, pan / limit.pan, zoom / limit.zoom);
  return { seconds, at: (t: number, target: View) => viewAt(t / seconds, target) };
}

export function createDolly(widest: number) {
  let move: ReturnType<typeof plotMove> | null = null;
  let t = 0;
  let aim: View = { x: 0, z: 0, half: 10 };
  let last: View = aim;
  let drift: View = { x: 0, z: 0, half: 0 };

  return {
    get arrived() {
      return !move || t >= move.seconds;
    },
    depart(eye: View, target: View, urgent: boolean, atLeast?: number): number {
      move = plotMove({ ...eye }, target, widest, urgent, atLeast);
      t = 0;
      aim = { ...target };
      last = { x: eye.x, z: eye.z, half: eye.half };
      drift = { x: 0, z: 0, half: 0 };
      return move.seconds;
    },
    step(raw: number, target: View): View {
      if (raw <= 0 || !move) return last;
      t += raw;
      const settle = 1 - Math.exp(-raw * STEADY);
      const reach = Math.hypot(target.x - aim.x, target.z - aim.z) * settle;
      const pull = settle * Math.min(1, (KEEPING_UP * aim.half * raw) / Math.max(reach, 1e-6));
      aim = { x: mix(aim.x, target.x, pull), z: mix(aim.z, target.z, pull), half: mix(aim.half, target.half, settle) };
      const wanted = move.at(t, aim);
      const stride = Math.hypot(wanted.x - last.x, wanted.z - last.z);
      const allowed = Math.min(1, (CEILING * last.half * raw) / Math.max(stride, 1e-6));
      const next = { x: mix(last.x, wanted.x, allowed), z: mix(last.z, wanted.z, allowed), half: wanted.half };
      const learn = 1 - Math.exp(-raw * FORESIGHT);
      drift = {
        x: mix(drift.x, (next.x - last.x) / raw, learn),
        z: mix(drift.z, (next.z - last.z) / raw, learn),
        half: mix(drift.half, (next.half - last.half) / raw, learn),
      };
      last = next;
      return {
        x: next.x + drift.x / ENGINE_PAN,
        z: next.z + drift.z / ENGINE_PAN,
        half: Math.max(1.5, next.half + drift.half / ENGINE_ZOOM),
      };
    },
  };
}

export type Dolly = ReturnType<typeof createDolly>;
