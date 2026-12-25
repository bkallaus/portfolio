import { describe, expect, it } from 'vitest';
import { CAPTAIN_HP, RAIDER_HP } from './muster.ts';
import { wrathDamage } from './wrath.ts';

const KINDS = ['storm', 'bloom', 'meteor', 'champions', 'titan', 'dragon'] as const;

describe('wrathDamage', () => {
  it('does nothing outside the radius', () => {
    for (const how of KINDS) expect(wrathDamage(how, 3.1, 3)).toBe(0);
  });

  it('fells an ordinary raider anywhere inside the radius', () => {
    for (const how of KINDS) expect(wrathDamage(how, 2.99, 3)).toBeGreaterThanOrEqual(RAIDER_HP);
  });

  it('lets a captain shrug off one lightning bolt but not a titan', () => {
    expect(wrathDamage('storm', 0, 3)).toBeLessThan(CAPTAIN_HP);
    expect(wrathDamage('titan', 0, 3)).toBeGreaterThanOrEqual(CAPTAIN_HP);
  });

  it('is weaker at the edge', () => {
    expect(wrathDamage('meteor', 2.9, 3)).toBeLessThan(wrathDamage('meteor', 0.5, 3));
  });
});
