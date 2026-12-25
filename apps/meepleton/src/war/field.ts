import type { GreatWorks, Herald, Stage } from '../contracts.ts';
import type { Doctrine } from '../clans/doctrine.ts';
import type { Clan, Meeple, Point, Realm } from '../realm.ts';
import type { Armoury } from './arms.ts';
import type { Arrows } from './arrows.ts';
import type { Frontier } from '../land/frontier.ts';
import type { Company } from './company.ts';
import type { Roster } from './fighter.ts';
import type { Flames } from './flames.ts';
import type { Graves } from './graves.ts';
import type { Puffs } from './puffs.ts';
import type { Rubble } from './rubble.ts';
import type { Town } from './town.ts';
import type { Walls } from './walls.ts';
import type { Ways } from './ways.ts';
import type { Yards } from './yards.ts';

export type Field = {
  realm: Realm;
  works: GreatWorks;
  herald: Herald;
  sfx: Stage['sfx'];
  companies: Company[];
  roster: Roster;
  ways: Ways;
  walls: Walls;
  town: Town;
  rubble: Rubble;
  graves: Graves;
  armoury: Armoury;
  arrows: Arrows;
  flames: Flames;
  puffs: Puffs;
  frontier: Frontier;
  yards: Yards;
  doctrine(clan: Clan): Doctrine;
  hearth(clan: Clan): Point;
  hostile(a: Clan, b: Clan): boolean;
  zeal(): number;
  threatened(at: Point, clan: Clan, radius: number): boolean;
};

export type Task = Generator<undefined, void, number>;

export const gap = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z);

const SPARE_TIME = new Set(['', 'idle', 'work']);

export function spareHands(field: Field, clan: Clan, near: Point, most: number, urgent = false): Meeple[] {
  const { realm, roster } = field;
  if (most <= 0) return [];
  return realm.meeples
    .filter((m) => m.clan === clan && m.age >= 1 && !m.riding && !m.carry && SPARE_TIME.has(m.busy) && (urgent || !m.elder) && !roster.all.get(m)?.enlisted && (!m.inside || urgent))
    .sort((a, b) => gap(a, near) - gap(b, near))
    .slice(0, most);
}
