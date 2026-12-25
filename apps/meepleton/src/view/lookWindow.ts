import type { Souls } from '../contracts.ts';
import type { Building, Meeple, Point, Realm } from '../realm.ts';
import { describeBuilding, describeHearth, describeMeeple, describeStores, describeTree, type Look, PLACES, type Works } from './describe.ts';

const isBuilding = (o: Meeple | Building): o is Building => 'T' in o;
const near = (a: Point, b: Point, reach: number) => Math.hypot(a.x - b.x, a.z - b.z) < reach;

export function openLookWindow(realm: Realm, souls: Pick<Souls, 'epithet' | 'nature'>) {
  const pane = document.createElement('section');
  pane.id = 'look';
  pane.hidden = true;
  pane.setAttribute('aria-label', 'What you clicked');
  const title = document.createElement('h2');
  const note = document.createElement('p');
  note.className = 'note';
  const facts = document.createElement('div');
  facts.id = 'facts';
  const close = document.createElement('button');
  close.type = 'button';
  close.setAttribute('aria-label', 'Close');
  close.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5.300 3.900 6.700 6.700 6.700-6.700 1.400 1.400-6.700 6.700 6.700 6.700-1.400 1.400-6.700-6.700-6.700 6.700-1.400-1.400 6.700-6.700-6.700-6.700z"/></svg>';
  pane.append(title, note, facts, close);
  document.getElementById('tempo')?.before(pane);

  let place: (() => Look | null) | null = null;
  let shown = '';
  let wait = 0;

  const placeAt = (at: Point): (() => Look | null) | null => {
    for (const describe of realm.describers) if (describe(at.x, at.z)) return () => describe(at.x, at.z);
    if (realm.gate && near(at, realm.gate, 1.6)) return () => PLACES.gate;
    for (const clan of realm.clans) {
      const { hearth, pile } = realm.within(clan, () => ({ hearth: realm.hearth, pile: realm.pile }));
      if (near(at, hearth, 0.9)) return () => describeHearth(clan, realm.meeples.filter((m) => m.clan === clan).length);
      if (near(at, pile, 0.8)) return () => realm.within(clan, () => describeStores(clan, realm.stock));
    }
    if (realm.veins.some((vein) => near(at, vein, 0.8))) return () => PLACES.crystal;
    const tree = realm.trees.find((t) => t && t.state !== 'gone' && near(at, t, 0.7));
    if (tree) return () => (tree.state === 'gone' ? null : describeTree(tree.species, tree.state));
    if (realm.isWater(at.x, at.z)) return () => (near(at, realm.lake, 7 * Math.sqrt(realm.N / 40)) ? PLACES.water : PLACES.river);
    return null;
  };

  const current = (): Look | null => {
    const { selected } = realm;
    if (!selected) return place?.() ?? null;
    if (isBuilding(selected)) return selected.scrapped ? null : describeBuilding(selected as Works);
    return describeMeeple(selected, {
      epithet: souls.epithet(selected),
      nature: souls.nature(selected),
      figure: realm.avatars?.title(selected) ?? '',
      day: realm.day,
      children: realm.meeples.filter((m) => m.parents?.includes(selected)).length,
    });
  };

  const refresh = () => {
    const look = current();
    const next = look ? JSON.stringify(look) : '';
    if (next === shown) return;
    shown = next;
    pane.hidden = !look;
    if (!look) return;
    pane.style.setProperty('--clan', look.color);
    title.textContent = look.title;
    note.textContent = look.note;
    facts.replaceChildren(
      ...look.lines.map((line) => {
        const p = document.createElement('p');
        p.textContent = line;
        return p;
      }),
    );
  };

  const shut = () => {
    place = null;
    if (realm.selected) realm.select(null);
    refresh();
  };

  close.addEventListener('click', shut);
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && realm.plainKey(e)) shut();
  });
  realm.on('look', (at) => {
    place = realm.selected || !at ? null : placeAt(at);
    refresh();
    if (!pane.hidden) realm.announce(`${title.textContent}. ${note.textContent}.`);
  });
  realm.on('frame', (_dt, raw) => {
    wait -= raw;
    if (wait > 0) return;
    wait = 0.3;
    refresh();
  });
}
