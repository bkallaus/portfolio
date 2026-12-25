import { describe, expect, it } from 'vitest';
import { aspect, columnsFor, diversion, EXPOSED, FORMATIONS, formationOf, type Formation, meetingPoint, ranked, replyTo, type Threat } from './tactics.ts';

const spot = () => ({ x: 0, z: 0, face: 0 });
const places = (formation: Formation, count = 10, bows = 2) => Array.from({ length: count }, (_, k) => ({ ...ranked(formation, k, count, bows, { x: 0, z: 0 }, 0, spot()) }));
const width = (formation: Formation) => {
  const across = places(formation).slice(0, 8).map((place) => place.x);
  return Math.max(...across) - Math.min(...across);
};

describe('formations', () => {
  it('gives every clan its own way of standing', () => {
    expect(new Set(['proud', 'grasping', 'patient', 'devout'].map(formationOf)).size).toBe(4);
  });

  it('never puts two fighters in one place', () => {
    for (const formation of FORMATIONS)
      for (const count of [3, 7, 12, 18]) {
        const stood = places(formation, count, Math.floor(count / 4));
        for (let a = 0; a < count; a++) for (let b = a + 1; b < count; b++) expect(Math.hypot(stood[a].x - stood[b].x, stood[a].z - stood[b].z), `${formation} ${count} ${a} ${b}`).toBeGreaterThan(0.4);
      }
  });

  it('keeps the archers behind everyone else', () => {
    for (const formation of FORMATIONS) {
      const stood = places(formation);
      expect(Math.max(...stood.slice(8).map((place) => place.z))).toBeLessThan(Math.min(...stood.slice(0, 3).map((place) => place.z)));
    }
  });

  it('leads a wedge from the front and spreads a wall wide', () => {
    const [tip, ...rest] = places('wedge');
    for (const place of rest) expect(place.z).toBeLessThan(tip.z);
    expect(width('wall')).toBeGreaterThan(width('wedge'));
  });

  it('leaves a gap between the horns', () => {
    expect(places('horns').slice(1, 8).every((place) => Math.abs(place.x) > 0.8)).toBe(true);
  });

  it('turns with the way the band is facing', () => {
    const east = ranked('wedge', 1, 6, 0, { x: 5, z: 5 }, Math.PI / 2, spot());
    expect(east.x).toBeLessThan(5);
    expect(east.face).toBeCloseTo(Math.PI / 2);
  });
});

describe('flanking', () => {
  const foe = { x: 0, z: 0, face: 0 };
  it('knows the front from the side and the back', () => {
    expect(aspect({ x: 0, z: 2 }, foe)).toBe('front');
    expect(aspect({ x: 2, z: 0 }, foe)).toBe('side');
    expect(aspect({ x: 0, z: -2 }, foe)).toBe('rear');
    expect(aspect({ x: -0.3, z: -2 }, { ...foe, face: Math.PI })).toBe('front');
  });

  it('makes a blow from behind the worst one to take', () => {
    expect(EXPOSED.side.harm).toBeGreaterThan(EXPOSED.front.harm);
    expect(EXPOSED.rear.harm).toBeGreaterThan(EXPOSED.side.harm);
    expect(EXPOSED.rear.block).toBe(0);
  });
});

describe('answering a march', () => {
  const threat: Threat = { odds: 1, temper: 'proud', walls: 0, away: 18, night: false, covert: true };

  it('sends the conquerors out to meet a fair fight', () => {
    expect(replyTo(threat)).toBe('meet');
    expect(replyTo({ ...threat, odds: 0.4 })).toBe('hold');
  });

  it('keeps the wardens behind a good wall', () => {
    expect(replyTo({ ...threat, temper: 'patient', walls: 30 })).toBe('hold');
    expect(replyTo({ ...threat, temper: 'patient', walls: 0, odds: 1.2 })).toBe('meet');
  });

  it('has the raiders hide in the trees, if there are trees', () => {
    expect(replyTo({ ...threat, temper: 'grasping', odds: 0.6 })).toBe('waylay');
    expect(replyTo({ ...threat, temper: 'grasping', odds: 0.6, covert: false })).toBe('hold');
  });

  it('will not march out when the enemy is already at the door', () => {
    for (const temper of ['proud', 'grasping', 'patient', 'devout']) expect(replyTo({ ...threat, temper, odds: 2, away: 7 })).toBe('hold');
  });

  it('meets the enemy part way, sooner if the enemy is quick', () => {
    expect(meetingPoint(30, 0, 6)).toBeGreaterThan(8);
    expect(meetingPoint(30, 0, 6)).toBeLessThan(22);
    expect(meetingPoint(30, 12, 6)).toBeGreaterThan(meetingPoint(30, 0, 6));
  });
});

describe('dividing an army', () => {
  it('keeps a small clan together', () => {
    expect(columnsFor(6, 10)).toBe(1);
    expect(diversion(8, 'proud')).toBe(0);
  });

  it('lets a big clan be in two or three places at once', () => {
    expect(columnsFor(14, 10)).toBe(2);
    expect(columnsFor(26, 14)).toBe(3);
    expect(columnsFor(26, 3)).toBe(1);
  });

  it('spares a few for a distraction, but only for those who think that way', () => {
    expect(diversion(18, 'proud')).toBeGreaterThanOrEqual(3);
    expect(diversion(18, 'proud')).toBeLessThan(6);
    expect(diversion(18, 'devout')).toBe(0);
  });
});
