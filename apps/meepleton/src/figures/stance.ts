export type Moment = {
  act: string | null;
  beat: number;
  moving: boolean;
  running: boolean;
  gliding: boolean;
  sink: number;
  hop: number;
  stride: number;
  clock: number;
  calm: boolean;
};

export type Stance = { lean: number; tilt: number; turn: number; lift: number; reach: number };
export type Wobble = Stance & { leanPull: number; tiltPull: number };

const { abs, cos, max, min, PI, sign, sin } = Math;
const STRIKES = new Set(['chop', 'mine', 'hammer', 'hoe', 'pave', 'plant', 'crank', 'slash', 'bash', 'kick']);
const STABS = new Set(['thrust', 'fish', 'count']);
const RESTS = new Set(['sit', 'crouch', 'pray']);
const TOPPLED = 1.7;
const STIFF = 190;
const DAMP = 11;

export const steady = (): Wobble => ({ lean: 0, tilt: 0, turn: 0, lift: 0, reach: 0, leanPull: 0, tiltPull: 0 });

const still: Stance = { lean: 0, tilt: 0, turn: 0, lift: 0, reach: 0 };
const span = (value: number, from: number, to: number) => max(0, min(1, (value - from) / (to - from)));

function working({ act, beat, clock }: Moment): Stance | null {
  if (STRIKES.has(act)) {
    const wound = span(beat, 0, 0.5) * (1 - span(beat, 0.5, 0.66));
    const struck = span(beat, 0.52, 0.68) * (1 - span(beat, 0.76, 1));
    return { ...still, lean: struck * 0.46 - wound * 0.26, turn: wound * 0.3 - struck * 0.22, reach: struck * 0.09 };
  }
  if (STABS.has(act)) return { ...still, lean: sin(beat * PI) * 0.26, reach: sin(beat * PI) * 0.16 };
  if (act === 'draw') return { ...still, lean: -0.16 * sin(beat * PI), turn: -0.2 };
  if (act === 'dance' || act === 'jump' || act === 'strum' || act === 'roll') return { ...still, tilt: sin(clock * 9) * 0.24, lift: abs(sin(clock * 9)) * (act === 'jump' ? 0.2 : 0.09), turn: sin(clock * 3) * 0.4 };
  if (act === 'chat' || act === 'tell' || act === 'hug' || act === 'kite' || act === 'stretch') return { ...still, tilt: sin(clock * 5) * 0.07, lean: sin(clock * 3.1) * 0.06 };
  return RESTS.has(act) ? { ...still, lean: -0.1 } : null;
}

export function stanceOf(moment: Moment): Stance {
  const { act, moving, running, gliding, sink, hop, stride, clock, calm } = moment;
  if (act === 'lie') return { ...still, lean: -TOPPLED };
  const jump = sin(min(1, hop / 0.3) * PI) * 0.16;
  if (sink > 0.1) return { ...still, tilt: calm ? 0 : sin(clock * 3) * 0.12, lift: -0.34 * sink };
  if (moving && gliding) return { ...still, tilt: calm ? 0 : sin(stride * 0.5) * 0.16, lean: 0.12, lift: jump };
  if (moving) {
    const step = stride * 0.55;
    const bounce = calm ? 0.35 : 1;
    return { lean: running ? 0.2 : 0.06, tilt: sin(step) * (running ? 0.26 : 0.19) * bounce, turn: cos(step) * 0.16 * bounce, lift: abs(cos(step)) * (running ? 0.1 : 0.055) * bounce + jump, reach: 0 };
  }
  const labour = working(moment);
  if (labour) return calm ? { ...labour, tilt: 0, lift: 0 } : { ...labour, lift: labour.lift + jump };
  return { ...still, tilt: calm ? 0 : sin(clock * 0.9) ** 9 * 0.05, lift: jump };
}

export function sway(now: Wobble, goal: Stance, dt: number): void {
  const steps = max(1, Math.ceil(dt / 0.016));
  const step = min(dt, 0.12) / steps;
  for (let k = 0; k < steps; k++) {
    now.leanPull += ((goal.lean - now.lean) * STIFF - now.leanPull * DAMP) * step;
    now.tiltPull += ((goal.tilt - now.tilt) * STIFF - now.tiltPull * DAMP) * step;
    now.lean += now.leanPull * step;
    now.tilt += now.tiltPull * step;
  }
  const settle = 1 - Math.exp(-dt * 22);
  now.turn += (goal.turn - now.turn) * settle;
  now.lift += (goal.lift - now.lift) * settle;
  now.reach += (goal.reach - now.reach) * settle;
}

export function onEdge({ lean, tilt }: Pick<Stance, 'lean' | 'tilt'>, radius: number): { x: number; y: number; z: number } {
  return {
    x: -sign(tilt) * radius * (1 - cos(tilt)),
    y: radius * max(abs(sin(tilt)), abs(sin(lean))),
    z: sign(lean) * radius * (1 - cos(lean)),
  };
}
