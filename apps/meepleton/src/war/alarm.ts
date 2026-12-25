import type { Clan, Point } from '../realm.ts';

type Alarm = Point & { until: number };

const EARSHOT = 18;
const RINGS_FOR = 6;
const alarms = new WeakMap<Clan, Alarm>();

export function ringAlarm(clan: Clan, at: Point, clock: number): void {
  alarms.set(clan, { x: at.x, z: at.z, until: clock + RINGS_FOR });
}

export function underAttack(who: Point & { clan: Clan }, clock: number): boolean {
  const alarm = who.clan && alarms.get(who.clan);
  return !!alarm && alarm.until > clock && Math.hypot(alarm.x - who.x, alarm.z - who.z) < EARSHOT;
}
