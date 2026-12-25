import { chooseSite, choosePit, type Land } from './siting.ts';

const field = (over: Partial<Land> = {}): Land => ({ size: 40, open: () => true, clear: () => true, ours: () => true, ...over });
const HOME = { i: 20, j: 20 };
const away = (a: { i: number; j: number }, b: { i: number; j: number }) => Math.hypot(a.i - b.i, a.j - b.j);

describe('siting a great work', () => {
  it('stands at the edge of town, not on the hearth and not in the wilds', () => {
    const site = chooseSite(field(), { hearth: HOME, town: 8, water: null, rival: null });
    expect(away(site, HOME)).toBeGreaterThan(6);
    expect(away(site, HOME)).toBeLessThan(13);
  });

  it('keeps to its own turf, on ground nothing else is using', () => {
    const land = field({ ours: (i) => i < 22, open: (i, j) => !(i > 8 && i < 14 && j === 20) });
    const site = chooseSite(land, { hearth: HOME, town: 8, water: null, rival: null });
    for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) {
      expect(land.ours(site.i + a, site.j + c)).toBe(true);
      expect(land.open(site.i + a, site.j + c)).toBe(true);
    }
  });

  it('leaves a clear walk all the way round so nobody is walled in', () => {
    const site = chooseSite(field({ clear: (i) => i !== 12 }), { hearth: HOME, town: 8, water: null, rival: null });
    expect(Math.abs(site.i - 12)).toBeGreaterThan(2);
  });

  it('is drawn to water when the work wants it, and faces a rival when it can', () => {
    const lake = { i: 6, j: 20 }, rival = { i: 35, j: 20 };
    expect(chooseSite(field(), { hearth: HOME, town: 8, water: lake, rival: null }).i).toBeLessThan(HOME.i);
    expect(chooseSite(field(), { hearth: HOME, town: 8, water: null, rival }).i).toBeGreaterThan(HOME.i);
  });

  it('gives up when there is no room', () => {
    expect(chooseSite(field({ open: () => false }), { hearth: HOME, town: 8, water: null, rival: null })).toBeNull();
  });

  it('digs its stone pit a short drag from the site', () => {
    const site = { i: 28, j: 20 }, pit = choosePit(field(), site, HOME);
    expect(away(pit, site)).toBeGreaterThan(3);
    expect(away(pit, site)).toBeLessThan(7);
    expect(choosePit(field({ open: () => false }), site, HOME)).toBeNull();
  });
});
