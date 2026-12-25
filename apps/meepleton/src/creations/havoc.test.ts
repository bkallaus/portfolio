import { blowsToFell, deathsAllowed, felled, nearestFoe, ruinsAllowed, worthiest } from './havoc.ts';

const target = (type: string, x: number, z: number, size = 1) => ({ type, cx: x, cz: z, size, done: true });
const HERE = { x: 0, z: 0 };

describe('what an unleashed work may do', () => {
  it('leaves most of a town standing and most of its people alive', () => {
    for (let n = 1; n < 40; n++) {
      expect(ruinsAllowed(n)).toBeLessThanOrEqual(Math.max(2, n * 0.6));
      expect(deathsAllowed(n)).toBeLessThan(Math.max(1, n * 0.4));
    }
    expect(ruinsAllowed(14)).toBeGreaterThan(3);
  });

  it('never kills the last few people itself', () => {
    expect(deathsAllowed(3)).toBe(0);
    expect(deathsAllowed(4)).toBe(0);
  });

  it('takes more than one blow to bring a building down, and a hall takes the most', () => {
    expect(blowsToFell('cottage')).toBeGreaterThan(1);
    expect(blowsToFell('hall')).toBeGreaterThan(blowsToFell('house'));
    expect(felled('cottage', blowsToFell('cottage') - 1)).toBe(false);
    expect(felled('cottage', blowsToFell('cottage'))).toBe(true);
  });

  it('goes for something grand, but not across the whole town for it', () => {
    const field = target('field', 1, 0, 2), hall = target('hall', 5, 0, 2), farHall = target('hall', 60, 0, 2);
    expect(worthiest([field, hall], HERE)).toBe(hall);
    expect(worthiest([field, farHall], HERE)).toBe(field);
    expect(worthiest([], HERE)).toBeNull();
  });

  it('turns on another creation the moment one is near', () => {
    const near = { x: 5, z: 0, alive: true, clan: 'b' }, far = { x: 50, z: 0, alive: true, clan: 'b' }, friend = { x: 1, z: 0, alive: true, clan: 'a' }, dead = { x: 2, z: 0, alive: false, clan: 'b' };
    expect(nearestFoe([far, friend, dead, near], HERE, 'a', 20)).toBe(near);
    expect(nearestFoe([far, friend, dead], HERE, 'a', 20)).toBeNull();
  });
});
