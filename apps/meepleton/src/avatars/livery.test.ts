import { contrast, vividness } from './dye.ts';
import { DEFAULT_LIVERY, type Livery, outfitOf } from './livery.ts';
import { lookOf } from './traits.ts';

const hash = (i: number, j: number, k: number) => {
  const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7 + 97.1) * 43758.5453;
  return s - Math.floor(s);
};
const WOOLS = ['#a8483a', '#47688f', '#b98f3e', '#55795a', '#75597f', '#b56a3c', '#b07482', '#4a8580', '#cfc3a8', '#5d6a86', '#84905a', '#8f3f42', '#9a8f7c', '#6d7484', '#8a6f52', '#6b7558'];
const everyone = WOOLS.flatMap((color, c) => Array.from({ length: 8 }, (_, k) => ({ color, look: lookOf({ id: c * 8 + k + 1, role: 'farmer', color, age: 1, style: 'tunic' }, hash) })));

describe('outfits', () => {
  it("wears the person's own colour as the tunic", () => {
    for (const { color, look } of everyone) expect(outfitOf(look, color, DEFAULT_LIVERY).tunic).toBe(color);
  });

  it('never dresses anyone in one flat colour', () => {
    for (const { color, look } of everyone) {
      const worn = outfitOf(look, color, DEFAULT_LIVERY);
      for (const layer of [worn.trousers, worn.trim, worn.cloak, worn.shirt, worn.belt]) expect(contrast(layer, color)).toBeGreaterThan(0.12);
    }
  });

  it('keeps everything but the livery muted', () => {
    for (const { color, look } of everyone) {
      const worn = outfitOf(look, color, DEFAULT_LIVERY);
      for (const layer of [worn.trousers, worn.shirt, worn.fur, worn.boots]) expect(vividness(layer)).toBeLessThan(0.62);
    }
  });

  it('carries the livery through to cloak, metal and emblem', () => {
    const rival: Livery = { primary: '#2a2238', secondary: '#a9b86a', metal: '#b9bdc6', emblem: 'moon' };
    const worn = outfitOf(everyone[0].look, '#a8483a', rival);
    expect(worn.cloak).toBe(rival.primary);
    expect(worn.metal).toBe(rival.metal);
    expect(worn.emblem).toBe('moon');
  });

  it('dresses the betrothed in ivory and gold', () => {
    const { look } = everyone[0];
    const plain = outfitOf(look, '#a8483a', DEFAULT_LIVERY);
    const wed = outfitOf(look, '#a8483a', DEFAULT_LIVERY, true);
    expect(contrast(wed.tunic, '#f3e9d2')).toBeLessThan(contrast(plain.tunic, '#f3e9d2'));
    expect(wed.cloak).not.toBe(plain.cloak);
  });
});
