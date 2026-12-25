import type { Clan, Meeple, Realm } from '../realm.ts';

type Ledger = Clan & { meeples?: Meeple[] };

export function defect(realm: Realm, m: Meeple, to: Clan): void {
  const from = m.clan as Ledger;
  const kin = (to as Ledger).meeples;
  if (!from.meeples || !kin) return;
  realm.within(from, () => {
    m.co?.return(undefined);
    m.co = null;
    if (m.inside) {
      m.x = m.inside.doorWorld.x;
      m.z = m.inside.doorWorld.z;
      m.inside.occupants--;
      m.inside = null;
      m.g.visible = true;
    }
    if (m.home) {
      m.home.residents.splice(m.home.residents.indexOf(m), 1);
      m.home = null;
    }
    from.meeples.splice(from.meeples.indexOf(m), 1);
    kin.push(m);
    m.clan = to;
    m.act = null;
    m.busy = '';
  });
}
