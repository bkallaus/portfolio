import { describe, expect, it } from 'vitest';
import { chooseProspects, type Ground, nextClaim, type Prospect, standFor } from './prospects.ts';

const SIZE = 40;
const hearths = [{ i: 9, j: 20 }, { i: 31, j: 20 }];
const meadow: Ground = { size: SIZE, open: (i, j) => i > 0 && j > 0 && i < SIZE - 1 && j < SIZE - 1, trees: () => 0, veins: [] };
const apart = (a: { i: number; j: number }, b: { i: number; j: number }) => Math.hypot(a.i - b.i, a.j - b.j);

const land = (more: Partial<Ground> = {}) => chooseProspects({ ...meadow, ...more }, hearths, 6);

describe('prospects', () => {
  it('are found out in the open, clear of every town and of each other', () => {
    const found = land();
    expect(found).toHaveLength(6);
    for (const spot of found) {
      for (const hearth of hearths) expect(apart(spot, hearth)).toBeGreaterThanOrEqual(9);
      for (const other of found) if (other !== spot) expect(apart(spot, other)).toBeGreaterThanOrEqual(6);
    }
  });

  it('never sit on water, rock or trees', () => {
    const dry = (i: number) => i < 18 || i > 22;
    for (const { i } of land({ open: (a, b) => meadow.open(a, b) && dry(a) })) expect(dry(i) && dry(i + 1)).toBe(true);
  });

  it('put up with a tree or two at the edge of the clearing', () => {
    const lone = (i: number, j: number) => i % 5 === 0 && j % 5 === 0;
    expect(land({ open: (i, j) => meadow.open(i, j) && !lone(i, j) })).toHaveLength(6);
    expect(land({ open: (i, j) => meadow.open(i, j) && (i + j) % 3 !== 0 })).toHaveLength(0);
  });

  it('are shared out so that no clan has all the good land', () => {
    const nearFirst = land().filter((spot) => apart(spot, hearths[0]) < apart(spot, hearths[1])).length;
    expect(nearFirst).toBeGreaterThanOrEqual(2);
    expect(nearFirst).toBeLessThanOrEqual(4);
  });

  it('always include ore, food and somewhere to keep watch', () => {
    expect(new Set(land().map((spot) => spot.kind))).toEqual(new Set(['mine', 'farmstead', 'watch', 'lodge']));
  });

  it('digs near crystal and fells near trees', () => {
    const found = land({ veins: [{ i: 20, j: 6 }], trees: (_i, j) => (j > 30 ? 9 : 0) });
    const mines = found.filter((spot) => spot.kind === 'mine');
    const lodges = found.filter((spot) => spot.kind === 'lodge');
    expect(Math.min(...mines.map((spot) => apart(spot, { i: 20, j: 6 })))).toBeLessThan(12);
    expect(Math.max(...lodges.map((spot) => spot.j))).toBeGreaterThan(20);
  });
});

describe('claiming land', () => {
  const at = (i: number, kind: Prospect['kind']): Prospect => ({ i, j: 20, kind });
  const sites = [at(18, 'mine'), at(19, 'farmstead'), at(20, 'watch')];
  const eager = { hearth: hearths[0], rivals: [hearths[1]], people: 20, day: 6, held: [], temper: 'proud', hungry: false };

  it('waits until the town can spare the hands', () => {
    expect(nextClaim(sites, { ...eager, people: 7 })).toBeNull();
    expect(nextClaim(sites, { ...eager, day: 2 })).toBeNull();
    expect(nextClaim(sites, eager)).not.toBeNull();
  });

  it('asks for more people with every outpost held', () => {
    expect(nextClaim(sites, { ...eager, people: 14, held: ['mine'] })).toBeNull();
    expect(nextClaim(sites, { ...eager, people: 24, held: ['mine'] })?.kind).not.toBe('mine');
  });

  it('goes for food first when the pantry is bare', () => {
    expect(nextClaim(sites, { ...eager, hungry: true })?.kind).toBe('farmstead');
  });

  it('sends each clan after what it values', () => {
    expect(nextClaim(sites, eager)?.kind).toBe('mine');
    expect(nextClaim(sites, { ...eager, temper: 'patient' })?.kind).toBe('watch');
  });

  it('leaves alone what lies at a rival door', () => {
    expect(nextClaim([at(30, 'mine')], eager)).toBeNull();
  });
});

describe('building on a prospect', () => {
  it('faces the door toward home', () => {
    expect(standFor({ i: 20, j: 20 }, 2, { i: 30, j: 21 }).turn).toBe(1);
    expect(standFor({ i: 20, j: 20 }, 2, { i: 30, j: 21 }).entry).toEqual({ i: 22, j: 20 });
    expect(standFor({ i: 20, j: 20 }, 1, { i: 20, j: 5 }).entry).toEqual({ i: 20, j: 19 });
  });
});
