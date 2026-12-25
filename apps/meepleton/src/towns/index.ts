import type { Clan, Realm } from '../realm.ts';
import { BLUEPRINTS, labelFor } from './blueprints.ts';
import { MODELS, openDraughtsman } from './models.ts';
import { larderOf, leaning, nextYard, STREETS } from './plans.ts';

const SPECIAL = 0.75;

export function planTowns(realm: Realm, pressed: (clan: Clan) => boolean): void {
  const { plans } = realm;
  const draughtsman = openDraughtsman(realm);
  for (const type of Object.keys(MODELS)) realm.draft(type, BLUEPRINTS[type] ?? null, draughtsman.draw(type));

  const rivalBearing = (clan: Clan): number => {
    let bearing = 0;
    let least = Number.POSITIVE_INFINITY;
    for (const other of realm.clans) {
      const away = Math.hypot(other.i - clan.i, other.j - clan.j);
      if (other === clan || other.fallen || away >= least) continue;
      least = away;
      bearing = Math.atan2(other.i - clan.i, other.j - clan.j);
    }
    return bearing;
  };
  const owned = (clan: Clan) => realm.buildings.filter((b) => b.clan === clan && !b.scrapped && !b.outpost);

  plans.choose = (clan) => {
    if (!realm.chance(SPECIAL)) return null;
    const town = owned(clan);
    return nextYard(clan.temper, { people: realm.meeples.filter((m) => m.clan === clan).length, pressed: pressed(clan), has: (type) => town.some((b) => b.type === type) });
  };
  plans.lean = (clan, type, di, dj) => leaning(clan.temper, type, di, dj, rivalBearing(clan));
  plans.street = (clan) => STREETS[clan.temper] ?? null;
  plans.label = (type, clan) => labelFor(type, clan.temper);
  plans.larder = (clan) => larderOf(owned(clan).filter((b) => b.done && b.type === 'granary').length);

  for (const b of realm.buildings) realm.refit(b);
}
