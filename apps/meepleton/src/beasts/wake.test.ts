import { type Course, fly, openWake } from './wake.ts';

const at = () => ({ x: 0, y: 0, z: 0 });

describe('a flight made up as it goes', () => {
  it('remembers where the head has been, so the body can follow', () => {
    const wake = openWake({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 1 }), out = at();
    for (let k = 1; k <= 100; k++) wake.advance(0, 0, k * 0.1);
    wake.at(wake.head - 4, out);
    expect(out.z).toBeCloseTo(6, 1);
    wake.headingAt(wake.head - 4, out);
    expect(out.z).toBeCloseTo(1, 3);
  });

  it('stretches back behind the place it began', () => {
    const wake = openWake({ x: 2, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }), out = at();
    wake.at(-5, out);
    expect(out.x).toBeCloseTo(2);
    expect(out.y).toBeCloseTo(-5);
  });

  it('keeps an upright frame that is square to the heading', () => {
    const wake = openWake({ x: 0, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }), heading = at(), up = at();
    for (let k = 1; k <= 300; k++) wake.advance(Math.sin(k / 40) * 4, Math.min(5, k * 0.1), k * 0.08);
    for (let s = 1; s < wake.head; s += 1.7) {
      wake.headingAt(s, heading);
      wake.upAt(s, up);
      expect(Math.abs(heading.x * up.x + heading.y * up.y + heading.z * up.z)).toBeLessThan(0.05);
      expect(Math.hypot(up.x, up.y, up.z)).toBeGreaterThan(0.9);
    }
  });

  it('forgets the distant past without losing the body', () => {
    const wake = openWake({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 1 }), out = at();
    for (let k = 1; k <= 6000; k++) wake.advance(0, 0, k * 0.1);
    wake.at(wake.head - 20, out);
    expect(out.z).toBeCloseTo(580, 0);
  });

  it('banks toward a goal and gets there however finely it is stepped', () => {
    for (const step of [0.01, 0.05]) {
      const course: Course = { x: 0, y: 5, z: 0, hx: 0, hy: 0, hz: 1, pace: 8 }, goal = { x: 14, y: 4, z: -10 };
      let nearest = 1e9;
      for (let t = 0; t < 8; t += step) {
        fly(course, goal, 8, 1.7, step);
        nearest = Math.min(nearest, Math.hypot(course.x - goal.x, course.y - goal.y, course.z - goal.z));
      }
      expect(nearest).toBeLessThan(1.5);
      expect(Math.hypot(course.hx, course.hy, course.hz)).toBeCloseTo(1, 5);
    }
  });
});
