import { describe, expect, it } from 'vitest';
import { FLIGHT_SECONDS, bodySpot, girth, omenAt, planFlight, surge, wingbeat } from './flight.ts';

const lakes = [{ x: -11.5, z: -11.5 }, { x: 11.5, z: -10.5 }, { x: -10.5, z: 12.5 }, { x: 11.5, z: 11.5 }];
const spot = () => ({ x: 0, y: 0, z: 0 });

describe('planFlight', () => {
  for (const lake of lakes) for (const azimuth of [0, 1.9, 4]) {
    it(`leaves the pond at ${lake.x},${lake.z} and circles the island seen from ${azimuth}`, () => {
      const plan = planFlight(lake, azimuth);
      const at = spot();
      plan.track.at(plan.surface, at);
      expect(Math.hypot(at.x - lake.x, at.z - lake.z)).toBeLessThan(0.6);
      expect(Math.abs(at.y)).toBeLessThan(0.2);
      let swept = 0, last = 0, seen = false;
      for (let s = plan.crest; s <= plan.dive; s += 0.25) {
        plan.track.at(s, at);
        expect(at.y).toBeGreaterThan(3.6);
        expect(at.y).toBeLessThan(9.2);
        const angle = Math.atan2(at.x, at.z);
        if (seen) swept += Math.atan2(Math.sin(angle - last), Math.cos(angle - last));
        last = angle;
        seen = true;
      }
      expect(Math.abs(swept) / (Math.PI * 2)).toBeGreaterThan(0.9);
      expect(Math.abs(swept) / (Math.PI * 2)).toBeLessThan(1.7);
    });

    it(`passes low over the hearth and climbs away from ${lake.x},${lake.z} seen from ${azimuth}`, () => {
      const plan = planFlight(lake, azimuth);
      const at = spot();
      plan.track.at(plan.hearth, at);
      expect(Math.hypot(at.x, at.z)).toBeLessThan(0.5);
      expect(at.y).toBeLessThan(4.6);
      expect(at.y).toBeGreaterThan(2.8);
      plan.track.at(plan.track.length, at);
      expect(at.y).toBeGreaterThan(20);
      expect(plan.distance(FLIGHT_SECONDS)).toBeCloseTo(plan.track.length, 3);
    });
  }

  it('never lets the body outrun a believable pace before the climb', () => {
    const plan = planFlight(lakes[0], 0.7);
    for (let t = 0; t < 18; t += 0.1) expect((plan.distance(t + 0.1) - plan.distance(t)) / 0.1).toBeLessThan(14);
  });
});

describe('girth', () => {
  it('is thickest at the chest and tapers to the tail', () => {
    const chest = girth(0.2);
    expect(girth(0)).toBeLessThan(chest);
    expect(girth(0.6)).toBeLessThan(chest);
    let last = chest;
    for (let u = 0.25; u <= 1; u += 0.05) {
      expect(girth(u)).toBeLessThanOrEqual(last + 1e-9);
      last = girth(u);
    }
    expect(girth(1)).toBeGreaterThan(0);
    expect(girth(1)).toBeLessThan(chest * 0.25);
  });
});

describe('bodySpot', () => {
  it('keeps the head steady while the tail swings, and stays near the track', () => {
    const plan = planFlight(lakes[1], 0);
    const line = spot(), body = spot();
    let headMost = 0, tailMost = 0;
    for (let t = 6; t < 14; t += 0.07) {
      const s = plan.distance(t);
      bodySpot(plan.track, s, 0, 17, 1, t, body);
      plan.track.at(s, line);
      headMost = Math.max(headMost, Math.hypot(body.x - line.x, body.y - line.y, body.z - line.z));
      bodySpot(plan.track, s, 0.95, 17, 1, t, body);
      plan.track.at(s - 0.95 * 17, line);
      tailMost = Math.max(tailMost, Math.hypot(body.x - line.x, body.y - line.y, body.z - line.z));
    }
    expect(tailMost).toBeGreaterThan(headMost * 2);
    expect(tailMost).toBeLessThan(1.5);
  });
});

describe('wingbeat', () => {
  it('drives down faster than it recovers and folds on the way up', () => {
    let down = 0, foldDown = 0, foldUp = 0;
    const steps = 400;
    for (let k = 0; k < steps; k++) {
      const now = wingbeat(k / steps), next = wingbeat((k + 1) / steps);
      if (next.lift < now.lift) {
        down++;
        foldDown = Math.max(foldDown, now.fold);
      } else foldUp = Math.max(foldUp, now.fold);
    }
    expect(down / steps).toBeLessThan(0.48);
    expect(down / steps).toBeGreaterThan(0.3);
    expect(foldUp).toBeGreaterThan(0.6);
    expect(foldDown).toBeLessThan(0.35);
  });

  it('is continuous across beats', () => {
    expect(wingbeat(0.9999).lift).toBeCloseTo(wingbeat(1.0001).lift, 2);
  });
});

describe('omenAt', () => {
  it('rises from nothing to full and returns to nothing', () => {
    expect(omenAt(0)).toBe(0);
    expect(omenAt(10)).toBe(1);
    expect(omenAt(FLIGHT_SECONDS)).toBe(0);
  });
});

describe('surge', () => {
  it('runs a bright pulse from tail to head as the breath is drawn', () => {
    const brightest = (charge: number) => {
      let best = 0, where = 0;
      for (let u = 0; u <= 1; u += 0.01) if (surge(u, charge) > best) {
        best = surge(u, charge);
        where = u;
      }
      return where;
    };
    expect(brightest(0.2)).toBeGreaterThan(brightest(0.6));
    expect(brightest(0.6)).toBeGreaterThan(brightest(0.95));
  });
});
