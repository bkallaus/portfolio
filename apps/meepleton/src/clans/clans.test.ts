import { createFeud, suesForPeace, TEMPERS, warbandSize } from './feud.ts';
import { chooseHomelands, type Land } from './homelands.ts';

const [proud, grasping, patient] = TEMPERS;
const trio = () => createFeud([proud, grasping, patient]);

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

describe('feuds', () => {
  it('starts wary, with no enemies', () => {
    const feud = trio();
    expect(feud.stance(0, 1)).toBe('wary');
    expect(feud.enemiesOf(0)).toEqual([]);
  });

  it('escalates from slights to war, and both sides know it', () => {
    const feud = trio();
    feud.slight(1, 0, 'theft');
    feud.slight(1, 0, 'theft');
    expect(feud.stance(0, 1)).toBe('feud');
    feud.slight(1, 0, 'killing');
    expect(feud.stance(1, 0)).toBe('war');
    expect(feud.enemiesOf(0)).toEqual([1]);
    expect(feud.enemiesOf(1)).toEqual([0]);
    expect(feud.enemiesOf(2)).toEqual([]);
  });

  it('offends the proud more than the patient', () => {
    const feud = trio();
    feud.slight(1, 0, 'border');
    feud.slight(1, 2, 'border');
    expect(feud.regard(1, 0)).toBeLessThan(feud.regard(1, 2));
  });

  it('does not end a war with one small favour', () => {
    const feud = trio();
    for (let k = 0; k < 3; k++) feud.slight(1, 0, 'killing');
    feud.please(1, 0, 'trade');
    expect(feud.stance(0, 1)).toBe('war');
    expect(feud.settle(0, 1)).toBe('wary');
  });

  it('lets grudges cool in peacetime but never during a war', () => {
    const feud = trio();
    feud.slight(1, 2, 'theft');
    for (let k = 0; k < 4; k++) feud.slight(1, 0, 'killing');
    const grudge = feud.regard(1, 2);
    const war = feud.regard(0, 1);
    feud.passDay();
    expect(feud.regard(1, 2)).toBeGreaterThan(grudge);
    expect(feud.regard(0, 1)).toBe(war);
  });

  it('stops counting a clan that has fallen', () => {
    const feud = trio();
    for (let k = 0; k < 4; k++) feud.slight(1, 0, 'killing');
    feud.forget(1);
    expect(feud.enemiesOf(0)).toEqual([]);
  });
});

describe('warbands', () => {
  it('keeps a small, hungry or battered clan at home', () => {
    expect(warbandSize({ adults: 5, wounded: 0, food: 50 }, proud)).toBe(0);
    expect(warbandSize({ adults: 20, wounded: 0, food: 3 }, proud)).toBe(0);
    expect(warbandSize({ adults: 20, wounded: 16, food: 50 }, proud)).toBe(0);
  });

  it('never empties the town', () => {
    for (let adults = 6; adults <= 64; adults++) {
      const size = warbandSize({ adults, wounded: 0, food: 100 }, proud);
      expect(size).toBeLessThanOrEqual(Math.max(3, adults / 2));
      expect(size).toBeLessThanOrEqual(14);
    }
  });

  it('makes merciful clans ask for peace sooner', () => {
    const clan = { adults: 16, wounded: 0, food: 20 };
    expect(suesForPeace(clan, 3, patient)).toBe(true);
    expect(suesForPeace(clan, 3, proud)).toBe(false);
    expect(suesForPeace(clan, 9, proud)).toBe(true);
  });
});

describe('homelands', () => {
  const river = 32;
  const land: Land = {
    size: 64,
    buildable: (i, j) => i >= 0 && j >= 0 && i < 64 && j < 64 && Math.abs(i - river) > 1,
    connected: () => true,
  };

  it('gives three clans room to grow before they meet', () => {
    for (let seed = 1; seed < 20; seed++) {
      const sites = chooseHomelands(land, 3, seeded(seed));
      expect(sites).toHaveLength(3);
      for (const [k, a] of sites.entries())
        for (const b of sites.slice(k + 1)) expect(Math.hypot(a.i - b.i, a.j - b.j)).toBeGreaterThan(26);
    }
  });

  it('only founds clans that can reach each other', () => {
    const split: Land = { ...land, connected: (a, b) => a.i < river === b.i < river };
    const sites = chooseHomelands(split, 3, seeded(7));
    expect(new Set(sites.map((site) => site.i < river)).size).toBe(1);
  });

  it('is repeatable for a seed and gives up cleanly on open water', () => {
    expect(chooseHomelands(land, 3, seeded(5))).toEqual(chooseHomelands(land, 3, seeded(5)));
    expect(chooseHomelands({ ...land, buildable: () => false }, 3, seeded(5))).toEqual([]);
  });
});
