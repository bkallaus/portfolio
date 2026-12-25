import type { Building, Meeple } from '../realm.ts';

export type Look = { title: string; note: string; lines: string[]; color: string };

const TRADES: Record<Meeple['role'], string> = { builder: 'Builder', woodcutter: 'Woodcutter', miner: 'Miner', farmer: 'Farmer' };
const EARTH = '#8a7560';

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const listed = (names: string[]) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`);
const counted = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export function describeMeeple(m: Meeple, about: { epithet: string; nature: string; figure?: string; day: number; children: number }): Look {
  const child = m.age < 1;
  const family: string[] = [];
  if (m.partner) family.push(`Married to ${m.partner.name}`);
  if (about.children) family.push(counted(about.children, 'child', 'children'));
  if (child && m.parents?.length) family.push(`Child of ${listed(m.parents.map((p) => p.name))}`);
  if (m.dog) family.push(`Has a dog called ${m.dog.name}`);
  return {
    title: about.epithet ? `${m.name} ${about.epithet}` : m.name,
    note: `${child ? 'Child' : m.elder ? `Elder ${TRADES[m.role].toLowerCase()}` : TRADES[m.role]} of ${m.clan.name}`,
    lines: [...(about.figure ? [about.figure] : []), m.doing, ...(family.length ? [family.join('. ')] : []), `${about.nature}. Here for ${counted(Math.max(1, about.day - m.since + 1), 'day')}`, ...(m.home ? [] : ['Has no home'])],
    color: m.clan.livery.primary,
  };
}

export type Works = Building & {
  prog?: number;
  crop?: string;
  tend?: number;
  delivered?: { wood: number; stone: number };
  builders?: number;
  honor?: string;
};

function stateOf(b: Works): string[] {
  if (!b.done) {
    const { wood, stone } = b.T.cost;
    const short = [
      wood > (b.delivered?.wood ?? 0) ? `${wood - (b.delivered?.wood ?? 0)} wood` : '',
      stone > (b.delivered?.stone ?? 0) ? `${stone - (b.delivered?.stone ?? 0)} stone` : '',
    ].filter(Boolean);
    if (short.length) return [`Being built. Still needs ${listed(short)}`];
    return [`Being built, ${Math.round((b.prog ?? 0) * 100)}% done`];
  }
  if (b.report) return b.report();
  if (b.type === 'field') {
    const crop = capital(b.crop === 'rice' ? 'silverreed' : (b.crop ?? 'crops'));
    return [(b.grow ?? 0) >= 1 ? `${crop}, ready to harvest` : `${crop}, ${Math.round((b.grow ?? 0) * 100)}% grown`];
  }
  if (b.type === 'statue' && b.honor) return [`Raised in honour of ${b.honor}`];
  if (b.T.cap) return [b.residents.length ? `Home to ${listed(b.residents.map((m) => m.name))}` : 'Nobody lives here yet', b.occupants ? `${counted(b.occupants, 'person', 'people')} inside` : 'Nobody in'];
  return [b.occupants ? `${counted(b.occupants, 'person', 'people')} inside` : 'Quiet for now'];
}

export const describeBuilding = (b: Works): Look => ({
  title: capital(b.tent ? 'war tent' : b.T.label),
  note: `${b.clan.name}, ${b.street}`,
  lines: stateOf(b),
  color: b.clan.livery.primary,
});

const TREES: Record<string, [string, string]> = {
  fir: ['Fir', 'Tall, dark and good for roof beams'],
  oak: ['Oak', 'Slow to grow and slow to fall'],
  birch: ['Birch', 'Pale bark, thin shade'],
  willow: ['Willow', 'Keeps close to the water'],
  aether: ['Aether tree', 'Rare. It glows after dark'],
};

export function describeTree(species: string | undefined, state: string): Look {
  const [title, line] = TREES[species ?? ''] ?? ['Tree', 'Part of the forest'];
  return { title: state === 'stump' ? `${title} stump` : state === 'sapling' ? `Young ${title.toLowerCase()}` : title, note: 'Forest', lines: [state === 'stump' ? 'Felled for timber' : line], color: '#5f7d4a' };
}

export const PLACES = {
  gate: { title: 'The gate', note: 'Older than the island', lines: ['Everyone who lives here came through it'], color: '#3fa8c8' },
  crystal: { title: 'Star crystal', note: 'Grows wild', lines: ['Clans mine it for their great creations'], color: '#8f7cd8' },
  water: { title: 'The lake', note: 'Deep water', lines: ['Good fishing. Something large sleeps at the bottom'], color: '#3f87a0' },
  river: { title: 'The river', note: 'Shallow at the fords', lines: ['It pours off the edge of the island'], color: '#3f87a0' },
} satisfies Record<string, Look>;

export const describeHearth = (clan: Meeple['clan'], people: number): Look => ({
  title: `${clan.name} hearth`,
  note: { proud: 'Conquerors', grasping: 'Raiders', patient: 'Wardens', devout: 'Crusaders' }[clan.temper],
  lines: [clan.fallen ? 'The fire is out' : `${counted(people, 'person', 'people')} call it home`],
  color: clan.livery.primary,
});

export const describeStores = (clan: Meeple['clan'], stock: { wood: number; stone: number; food: number; crystal: number }): Look => ({
  title: `${clan.name} stores`,
  note: 'Stockpile',
  lines: [`${stock.food} food, ${stock.wood} wood, ${stock.stone} stone${stock.crystal ? `, ${stock.crystal} crystal` : ''}`],
  color: EARTH,
});
