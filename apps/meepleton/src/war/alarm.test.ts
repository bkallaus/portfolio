import type { Clan } from '../realm.ts';
import { ringAlarm, underAttack } from './alarm.ts';

const clan = (name: string) => ({ name }) as Clan;

describe('the alarm', () => {
  it('worries those nearby, of that clan, for a while', () => {
    const skarn = clan('Skarn');
    ringAlarm(skarn, { x: 0, z: 0 }, 100);
    expect(underAttack({ clan: skarn, x: 3, z: 4 }, 102)).toBe(true);
    expect(underAttack({ clan: skarn, x: 40, z: 0 }, 102)).toBe(false);
    expect(underAttack({ clan: skarn, x: 3, z: 4 }, 120)).toBe(false);
    expect(underAttack({ clan: clan('Drakmar'), x: 3, z: 4 }, 102)).toBe(false);
  });

  it('copes with nobody in particular', () => {
    expect(underAttack({ clan: undefined, x: 0, z: 0 }, 0)).toBe(false);
  });
});
