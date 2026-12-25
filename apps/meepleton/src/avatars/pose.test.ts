import { GESTURES } from './mood.ts';
import { ease, type Motion, type Pose, POSE_KEYS, restPose, strike } from './pose.ts';

const motion = (over: Partial<Motion> = {}): Motion => ({
  gesture: 'idle', t: 0, beat: 0, clock: 0, stride: 0, moving: false, running: false, frantic: false, elder: false,
  load: 'none', tool: 'none', guard: 'none', manner: 'open', hop: 0, throwing: 0, sink: 0, glide: false, riding: false, bearing: false, seat: 'ground', ...over,
});
const poseAt = (over: Partial<Motion> = {}): Pose => strike(restPose(), motion(over));
const apart = (a: Pose, b: Pose) => Math.max(...POSE_KEYS.map((key) => Math.abs(a[key] - b[key])));
const across = (over: Partial<Motion>, key: keyof Pose) => {
  const values = Array.from({ length: 24 }, (_, k) => poseAt({ ...over, beat: k / 24, stride: (k / 24) * Math.PI * 2, t: k / 8, clock: k / 6 })[key]);
  return Math.max(...values) - Math.min(...values);
};

describe('poses', () => {
  it('gives every gesture a shape of its own', () => {
    const shapes = GESTURES.map((gesture) => ({ gesture, pose: poseAt({ gesture, beat: 0.5, t: 0.7 }) }));
    for (const [k, a] of shapes.entries())
      for (const b of shapes.slice(k + 1)) expect(apart(a.pose, b.pose), `${a.gesture} and ${b.gesture}`).toBeGreaterThan(0.12);
  });

  it('stays finite for every gesture at any moment', () => {
    for (const gesture of GESTURES) for (let k = 0; k < 10; k++) for (const key of POSE_KEYS) expect(Number.isFinite(poseAt({ gesture, beat: k / 10, t: k * 1.7, clock: k * 3.1 })[key])).toBe(true);
  });

  it('swings legs in turn and arms against them when walking', () => {
    const step = poseAt({ moving: true, stride: Math.PI / 2 });
    expect(step.rStep).toBeGreaterThan(0.4);
    expect(step.lStep).toBeLessThan(-0.4);
    expect(step.rLift).toBeLessThan(step.lLift);
  });

  it('runs with longer strides and a deeper lean than a walk', () => {
    expect(across({ moving: true, running: true }, 'rStep')).toBeGreaterThan(across({ moving: true }, 'rStep') + 0.2);
    expect(poseAt({ moving: true, running: true }).lean).toBeGreaterThan(poseAt({ moving: true }).lean + 0.1);
  });

  it('throws both arms in the air only when fleeing in a panic', () => {
    const panic = poseAt({ moving: true, running: true, frantic: true });
    expect(Math.min(panic.rLift, panic.lLift)).toBeGreaterThan(2);
  });

  it('raises both arms to carry overhead and keeps them there on the move', () => {
    for (const moving of [false, true]) {
      const haul = poseAt({ load: 'overhead', moving });
      expect(haul.rLift).toBeGreaterThan(2.4);
      expect(haul.lLift).toBeGreaterThan(2.4);
    }
  });

  it('brings a two-handed swing down on the beat', () => {
    for (const gesture of ['chop', 'mine'] as const) {
      const high = poseAt({ gesture, beat: 0.6 });
      const low = poseAt({ gesture, beat: 0.99 });
      expect(high.rLift).toBeGreaterThan(low.rLift + 1);
      expect(high.lLift).toBeGreaterThan(low.lLift + 1);
      expect(low.haft).toBeGreaterThan(high.haft + 1);
    }
  });

  it('drives a spear forward, cuts across with a blade and shoves with the shield arm', () => {
    const at = (gesture: 'thrust' | 'slash' | 'bash', beat: number) => poseAt({ gesture, beat });
    expect(at('thrust', 0.95).rLift).toBeGreaterThan(at('thrust', 0.5).rLift + 0.6);
    expect(at('slash', 0.55).rLift).toBeGreaterThan(at('slash', 0.95).rLift + 1.5);
    expect(at('bash', 0.95).lLift).toBeGreaterThan(at('bash', 0.5).lLift + 0.6);
  });

  it('favours one leg when wounded', () => {
    expect(across({ moving: true, gesture: 'hobble' }, 'rStep')).toBeLessThan(across({ moving: true, gesture: 'hobble' }, 'lStep') * 0.6);
  });

  it('sits lower on the ground than on a bench, with legs out in front', () => {
    const ground = poseAt({ gesture: 'sit' });
    const bench = poseAt({ gesture: 'sit', seat: 'bench' });
    expect(ground.y).toBeLessThan(bench.y - 0.08);
    for (const pose of [ground, bench]) expect(Math.min(pose.rStep, pose.lStep)).toBeGreaterThan(0.8);
  });

  it('lies flat', () => {
    expect(poseAt({ gesture: 'lie' }).lean).toBeLessThan(-1.2);
    expect(poseAt({ gesture: 'sprawl' }).lean).toBeLessThan(-1.2);
  });

  it('breathes and shifts its weight while idle', () => {
    expect(across({}, 'squash')).toBeGreaterThan(0.005);
    expect(across({}, 'tilt')).toBeGreaterThan(0.005);
  });

  it('stoops with age', () => {
    expect(poseAt({ elder: true }).lean).toBeGreaterThan(poseAt().lean + 0.08);
  });

  it('eases towards a pose without overshooting', () => {
    const now = restPose();
    const goal = poseAt({ gesture: 'stretch' });
    ease(now, goal, 0.5);
    expect(now.rLift).toBeGreaterThan(restPose().rLift);
    expect(now.rLift).toBeLessThan(goal.rLift);
    ease(now, goal, 1);
    expect(apart(now, goal)).toBeCloseTo(0);
  });
});
