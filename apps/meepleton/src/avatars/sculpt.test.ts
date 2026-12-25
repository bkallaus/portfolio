import { DEFAULT_LIVERY, EMBLEMS, outfitOf } from './livery.ts';
import { EXPRESSIONS } from './mood.ts';
import { faceDepth, NECK, type Piece, SKULL, tip } from './piece.ts';
import { armPieces, bodyPieces, cloakPieces, crownPieces, facePieces, headPieces, legPieces } from './sculpt.ts';
import { HAIR_STYLES, type Look, lookOf, type Person } from './traits.ts';

const hash = (i: number, j: number, k: number) => {
  const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7 + 97.1) * 43758.5453;
  return s - Math.floor(s);
};
const look = (over: Partial<Look> = {}, who: Partial<Person> = {}): Look => ({ ...lookOf({ id: 3, role: 'farmer', color: '#47688f', age: 1, style: 'tunic', ...who }, hash), ...over });
const dressed = (l: Look) => outfitOf(l, '#47688f', DEFAULT_LIVERY);
const sound = (pieces: readonly Piece[]) => pieces.every((p) => [...p.at, ...p.size, ...(p.turn ?? [])].every(Number.isFinite) && p.size.every((s) => s > 0) && /^#[0-9a-f]{6}$/.test(p.color));
const crown = (pieces: readonly Piece[]) => Math.max(...pieces.map((p) => p.at[1] + p.size[1] / 2));
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

describe('sculpting a citizen', () => {
  it('builds sound pieces for every trade, age and style', () => {
    for (let id = 1; id < 60; id++)
      for (const who of [{}, { age: 0.3 }, { elder: true }] as Partial<Person>[]) {
        const l = lookOf({ id, role: (['builder', 'woodcutter', 'miner', 'farmer'] as const)[id % 4], color: '#a8483a', age: 1, style: id % 3 ? 'tunic' : 'gown', ...who }, hash);
        const o = dressed(l);
        for (const part of [bodyPieces(l, o, true), headPieces(l, o), armPieces(l, o), legPieces(l, o), cloakPieces(l, o), crownPieces(l, o, 'hat'), crownPieces(l, o, 'hair'), crownPieces(l, o, 'wreath')]) expect(sound(part)).toBe(true);
      }
  });

  it('stands about as tall as planned, with a head a quarter to a third of the height', () => {
    const height = NECK + crown(headPieces(look({ hair: 'cropped' }), dressed(look())));
    expect(height).toBeGreaterThan(0.7);
    expect(height).toBeLessThan(0.78);
    expect(SKULL.size[1] / height).toBeGreaterThan(0.25);
    expect(SKULL.size[1] / height).toBeLessThan(0.34);
  });

  it('gives every hair style its own shape', () => {
    const shapes = HAIR_STYLES.map((hair) => JSON.stringify([headPieces(look({ hair }), dressed(look())), crownPieces(look({ hair }), dressed(look()), 'hair')]));
    expect(new Set(shapes).size).toBe(HAIR_STYLES.length);
  });

  it('tells the trades apart by body and by hat', () => {
    const roles = ['builder', 'woodcutter', 'miner', 'farmer'] as const;
    const wear = roles.map((role) => {
      const l = look({ keepsake: 'none', cloak: false }, { role });
      return [bodyPieces(l, dressed(l), false), crownPieces(l, dressed(l), 'hat')].map((p) => JSON.stringify(p));
    });
    expect(new Set(wear.map(([body]) => body)).size).toBe(4);
    expect(new Set(wear.map(([, hat]) => hat)).size).toBe(4);
  });

  it('marks every cloak with the emblem of its livery', () => {
    const l = look({ cloak: true });
    const cloaks = EMBLEMS.map((emblem) => cloakPieces(l, outfitOf(l, '#47688f', { ...DEFAULT_LIVERY, emblem })));
    expect(cloaks.every(sound)).toBe(true);
    expect(new Set(cloaks.map((c) => JSON.stringify(c))).size).toBe(EMBLEMS.length);
  });

  it('wraps a scarf on in winter', () => {
    const l = look();
    expect(bodyPieces(l, dressed(l), true).length).toBeGreaterThan(bodyPieces(l, dressed(l), false).length);
  });

  it('draws a different face for every expression and closes the eyes to blink', () => {
    const l = look();
    const faces = EXPRESSIONS.map((expression) => facePieces(l, 'level', expression, false));
    expect(new Set(faces.map((f) => JSON.stringify(f))).size).toBe(EXPRESSIONS.length);
    for (const expression of EXPRESSIONS) expect(sound(facePieces(l, 'level', expression, true))).toBe(true);
    expect(same(facePieces(l, 'level', 'neutral', true), facePieces(l, 'level', 'neutral', false))).toBe(false);
  });

  it('lets temper show in a resting face', () => {
    const l = look();
    expect(same(facePieces(l, 'stern', 'neutral', false), facePieces(l, 'soft', 'neutral', false))).toBe(false);
  });
});

describe('placing pieces', () => {
  it('rests features on the surface of the skull', () => {
    expect(faceDepth(0, SKULL.at[1])).toBeCloseTo(SKULL.size[2] / 2);
    expect(faceDepth(0.05, SKULL.at[1])).toBeLessThan(faceDepth(0, SKULL.at[1]));
    expect(faceDepth(1, 1)).toBe(0);
  });

  it('tips a hat back about the middle of the skull', () => {
    const [p] = tip([{ form: 'slab', color: '#000000', at: [0, SKULL.at[1] + 0.1, 0], size: [1, 1, 1] }], -Math.PI / 2);
    expect(p.at[2]).toBeCloseTo(-0.1);
    expect(p.turn?.[0]).toBeCloseTo(-Math.PI / 2);
  });
});
