import { contrast } from './dye.ts';
import { ageOf, HAIR_STYLES, KEEPSAKES, type Look, lookOf, type Person, sundayBest } from './traits.ts';

const hash = (i: number, j: number, k: number) => {
  const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7 + 431.7) * 43758.5453;
  return s - Math.floor(s);
};
const person = (id: number, over: Partial<Person> = {}): Person => ({ id, role: 'builder', color: '#47688f', age: 1, style: 'tunic', ...over });
const town = (over: Partial<Person> = {}, size = 48): Look[] => Array.from({ length: size }, (_, k) => lookOf(person(k + 1, over), hash));

describe('who a citizen looks like', () => {
  it('gives the same person the same face every time', () => {
    expect(lookOf(person(7), hash)).toEqual(lookOf(person(7), hash));
  });

  it('fills a street with many hair styles, skins and a few fey folk', () => {
    const looks = town();
    expect(HAIR_STYLES.length).toBeGreaterThanOrEqual(8);
    expect(new Set(looks.map((l) => l.hair)).size).toBeGreaterThanOrEqual(8);
    expect(new Set(looks.map((l) => l.skin)).size).toBeGreaterThanOrEqual(8);
    const fey = looks.filter((l) => l.fey).length;
    expect(fey).toBeGreaterThan(2);
    expect(fey).toBeLessThan(looks.length / 3);
  });

  it('never deals neighbours by arrival the same hair style', () => {
    const founders = town({}, HAIR_STYLES.length);
    expect(new Set(founders.map((l) => l.hair)).size).toBe(HAIR_STYLES.length);
  });

  it('keeps hair readable against skin', () => {
    for (const look of [...town(), ...town({ elder: true })]) expect(contrast(look.tint, look.skin)).toBeGreaterThan(0.12);
  });

  it('gives miners in tunics a proper beard and children none', () => {
    for (const look of town({ role: 'miner' })) expect(['full', 'braided', 'long']).toContain(look.beard);
    for (const look of town({ role: 'miner', age: 0.4 })) expect(look.beard).toBe('none');
  });

  it('hands each trade its own hat and children a costume', () => {
    const hatsOf = (over: Partial<Person>) => new Set(town(over).map((l) => l.hat));
    expect(hatsOf({ role: 'farmer' })).toEqual(new Set(['straw']));
    expect(hatsOf({ role: 'miner' })).toEqual(new Set(['horns']));
    expect(hatsOf({ role: 'builder' })).toEqual(new Set(['helm']));
    expect(hatsOf({ role: 'woodcutter' })).toEqual(new Set(['hood', 'antlers']));
    expect(hatsOf({ age: 0.2 })).toEqual(new Set(['paperCrown', 'bigHelm', 'none']));
  });

  it('turns hair grey with age but remembers what it was', () => {
    const young = lookOf(person(5), hash);
    const old = lookOf(person(5, { elder: true }), hash);
    expect(old.stage).toBe('elder');
    expect(old.tint).not.toBe(young.tint);
    expect(old.born).toBe(young.born);
    expect(old.skin).toBe(young.skin);
  });

  it('passes skin and hair from parents to child', () => {
    const kin = [lookOf(person(1), hash), lookOf(person(2), hash)];
    for (let id = 10; id < 30; id++) {
      const child = lookOf(person(id, { age: 0 }), hash, kin);
      expect(kin.map((k) => k.skin)).toContain(child.skin);
      expect(kin.map((k) => k.born)).toContain(child.born);
    }
  });

  it('spreads scars, spectacles, freckles, patches and keepsakes around', () => {
    const looks = town({}, 80);
    expect(looks.some((l) => l.scar)).toBe(true);
    expect(looks.some((l) => l.freckles)).toBe(true);
    expect(new Set(looks.map((l) => l.eyewear))).toEqual(new Set(['none', 'spectacles', 'eyepatch']));
    expect(new Set(looks.map((l) => l.keepsake))).toEqual(new Set(KEEPSAKES));
    expect(new Set(looks.map((l) => l.cloak)).size).toBe(2);
  });

  it('leaves the tool belt at home on a wedding day', () => {
    for (const look of town({ role: 'miner' })) {
      const best = sundayBest(look);
      expect(best).toMatchObject({ role: 'farmer', keepsake: 'amulet', cloak: true, skin: look.skin, hair: look.hair, beard: look.beard });
    }
  });

  it('knows the three ages of a meeple', () => {
    expect(ageOf({ age: 0.99 })).toBe('child');
    expect(ageOf({ age: 1 })).toBe('adult');
    expect(ageOf({ age: 1, elder: true })).toBe('elder');
  });
});
