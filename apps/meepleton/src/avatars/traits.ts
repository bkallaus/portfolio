import type { Meeple } from '../realm.ts';
import { contrast } from './dye.ts';

export type Hash = (i: number, j: number, k: number) => number;
export type Person = Pick<Meeple, 'id' | 'role' | 'color' | 'age' | 'elder' | 'style'>;
export type Stage = 'child' | 'adult' | 'elder';

export const HAIR_STYLES = ['cropped', 'braids', 'bowl', 'ponytail', 'spikes', 'long', 'curls', 'mohawk', 'bun', 'swept', 'topknot', 'bald'] as const;
export const KEEPSAKES = ['satchel', 'none', 'amulet', 'shield', 'bandage', 'flower', 'bandolier'] as const;
export type HairStyle = (typeof HAIR_STYLES)[number];
export type Keepsake = (typeof KEEPSAKES)[number];
export type Beard = 'none' | 'stubble' | 'moustache' | 'goatee' | 'full' | 'braided' | 'long';
export type Hat = 'none' | 'helm' | 'hood' | 'antlers' | 'horns' | 'straw' | 'paperCrown' | 'bigHelm';
export type Eyewear = 'none' | 'spectacles' | 'eyepatch';

export type Look = {
  id: number;
  stage: Stage;
  role: Meeple['role'];
  gown: boolean;
  skin: string;
  fey: boolean;
  pointedEars: boolean;
  hair: HairStyle;
  tint: string;
  born: string;
  eyes: string;
  beard: Beard;
  bushy: boolean;
  freckles: boolean;
  scar: boolean;
  eyewear: Eyewear;
  keepsake: Keepsake;
  cloak: boolean;
  hat: Hat;
  sword: boolean;
};

export type Kin = Pick<Look, 'skin' | 'fey' | 'pointedEars' | 'born' | 'eyes'>;

const SKINS = ['#eec3a0', '#e0a67e', '#cd8f62', '#ae7049', '#8a5638', '#643d2b', '#dfae8c', '#744932', '#f1cfb2', '#a06846'];
const FEY_SKINS = ['#93a77d', '#8ba5ba', '#ac97ba', '#7ca79b'];
const HAIR = ['#2f2422', '#523425', '#7c4a28', '#a35a30', '#c08a44', '#d8b878', '#8f3b24', '#3c3340', '#6a5138', '#ddd0b0'];
const FEY_HAIR = ['#3f7f7a', '#64548a', '#a3566a', '#3f5f8c', '#ece6da', '#7c8c4c'];
const GREYS = ['#ece8df', '#c9c6c4', '#a3a3a8', '#7e7d84'];
const EYES = ['#6b4226', '#3f6b4c', '#3f658c', '#5e5284', '#8a6230', '#46525c'];
const ELDER_HAIR: readonly HairStyle[] = ['bun', 'long', 'bald', 'swept', 'braids', 'cropped'];
const YOUNG_BEARDS: readonly Beard[] = ['none', 'full', 'stubble', 'moustache', 'full', 'goatee', 'braided', 'none', 'full', 'stubble'];
const MINER_BEARDS: readonly Beard[] = ['full', 'braided', 'long'];
const ELDER_BEARDS: readonly Beard[] = ['long', 'full', 'long', 'moustache', 'braided'];
const COSTUMES: readonly Hat[] = ['paperCrown', 'none', 'bigHelm', 'none'];
const HATS: Record<Meeple['role'], readonly Hat[]> = { builder: ['helm'], woodcutter: ['hood', 'antlers'], miner: ['horns'], farmer: ['straw'] };
const FEY_EVERY = 7;

export const ageOf = (m: Pick<Person, 'age' | 'elder'>): Stage => (m.age < 1 ? 'child' : m.elder ? 'elder' : 'adult');

export const sundayBest = (look: Look): Look => ({ ...look, role: 'farmer', keepsake: 'amulet', cloak: true });

export function lookOf(m: Person, hash: Hash, kin: readonly Kin[] = []): Look {
  const stage = ageOf(m);
  const roll = (salt: number) => hash(m.id, salt, 6101);
  const draw = <T>(deck: readonly T[], salt: number): T => deck[Math.floor(roll(salt) * deck.length)];
  const deal = <T>(deck: readonly T[], salt: number): T => {
    const round = Math.floor((m.id - 1) / deck.length);
    const order = deck.map((_, k) => k).sort((a, b) => hash(round, a, salt) - hash(round, b, salt));
    return deck[order[(m.id - 1) % deck.length]];
  };
  const inherit = <K extends keyof Kin>(trait: K, salt: number): Kin[K] | undefined => (kin.length ? draw(kin, salt)[trait] : undefined);

  const lineage = kin.length ? draw(kin, 1) : null;
  const fey = lineage ? lineage.fey : (m.id + Math.floor(hash(3, 5, 6102) * FEY_EVERY)) % FEY_EVERY === 0;
  const skin = lineage ? lineage.skin : fey ? draw(FEY_SKINS, 2) : deal(SKINS, 6103);
  const readable = (color: string) => contrast(color, skin) > 0.15;
  const choose = (deck: readonly string[], first: string) => (readable(first) ? first : (deck.find(readable) ?? first));
  const palette = [...HAIR, ...FEY_HAIR];
  const born = inherit('born', 4) ?? choose(palette, fey || roll(3) < 0.1 ? draw(FEY_HAIR, 5) : deal(HAIR, 6104));
  const grown = stage !== 'child';
  const elder = stage === 'elder';
  const gown = m.style === 'gown';
  const beards = elder ? ELDER_BEARDS : m.role === 'miner' ? MINER_BEARDS : YOUNG_BEARDS;
  const sight = roll(6);
  const costume = deal(COSTUMES, 6105);
  const keepsake = grown ? deal(KEEPSAKES, 6108) : roll(16) < 0.3 ? 'satchel' : 'none';

  return {
    id: m.id,
    stage,
    role: m.role,
    gown,
    skin,
    fey,
    pointedEars: inherit('pointedEars', 7) ?? (fey || roll(8) < 0.15),
    hair: elder ? (gown ? ELDER_HAIR[m.id % 2] : draw(ELDER_HAIR, 9)) : deal(HAIR_STYLES, 6106),
    tint: elder ? choose(GREYS, draw(GREYS, 10)) : choose(palette, born),
    born,
    eyes: inherit('eyes', 11) ?? (fey ? '#2f7f8c' : deal(EYES, 6107)),
    beard: grown && !gown ? draw(beards, 12) : 'none',
    bushy: grown && roll(13) < 0.45,
    freckles: !fey && roll(14) < 0.24,
    scar: grown && roll(15) < 0.18,
    eyewear: sight < (elder ? 0.4 : 0.12) ? 'spectacles' : grown && sight > 0.92 ? 'eyepatch' : 'none',
    keepsake,
    cloak: grown && keepsake !== 'shield' && roll(17) < 0.5,
    hat: grown ? draw(HATS[m.role], 18) : costume,
    sword: !grown && (costume === 'none' || roll(19) < 0.35),
  };
}
