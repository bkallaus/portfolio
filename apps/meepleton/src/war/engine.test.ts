import type { Clan, Meeple, Realm } from '../realm.ts';
import { defect } from './engine.ts';

const town = (name: string) => ({ name, meeples: [] as Meeple[] }) as unknown as Clan & { meeples: Meeple[] };
const within = (clan: Clan, fn: (clan: Clan) => unknown) => fn(clan);

describe('changing sides', () => {
  it('moves someone, bed and all, from one clan to another', () => {
    const from = town('Skarn');
    const to = town('Drakmar');
    const home = { residents: [] as Meeple[], occupants: 1, doorWorld: { x: 3, z: 4 } };
    const stop = vi.fn();
    const m = { clan: from, home, inside: home, co: { return: stop }, g: { visible: false }, x: 0, z: 0, act: 'lie', busy: 'sleep' } as unknown as Meeple;
    from.meeples.push(m);
    home.residents.push(m);
    defect({ within } as unknown as Realm, m, to);
    expect(from.meeples).toEqual([]);
    expect(to.meeples).toEqual([m]);
    expect(home).toMatchObject({ residents: [], occupants: 0 });
    expect(m).toMatchObject({ clan: to, home: null, inside: null, co: null, x: 3, z: 4, busy: '' });
    expect(m.g.visible).toBe(true);
    expect(stop).toHaveBeenCalled();
  });
});
