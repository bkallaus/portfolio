import type { Piece } from './piece.ts';
import { gripOf, holdOf, LOADS, TOOLS, umbrellaPieces } from './props.ts';

const reach = (pieces: readonly Piece[]) => Math.max(...pieces.map((p) => p.at[1] + p.size[1] / 2));

describe('things people hold', () => {
  it('models every tool and burden the engine hands out', () => {
    for (const tool of ['axe', 'hammer', 'pick', 'hoe', 'pole', 'rod', 'rake', 'lute', 'cane', 'sword']) expect(TOOLS[tool]().length, tool).toBeGreaterThan(1);
    for (const load of ['log', 'stone', 'wheat', 'fish', 'bucket', 'bindle', 'sapling', 'flower', 'basket']) expect(LOADS[load].pieces().length, load).toBeGreaterThan(1);
  });

  it('knows how each tool is carried', () => {
    expect(gripOf('axe')).toBe('swing');
    expect(gripOf('pole')).toBe('staff');
    expect(gripOf('lute')).toBe('lute');
    expect(gripOf(null)).toBe('none');
  });

  it('puts heavy things overhead and leaves empty hands free', () => {
    expect(holdOf('log')).toBe('overhead');
    expect(holdOf('stone')).toBe('overhead');
    expect(holdOf('basket')).toBe('front');
    expect(holdOf(null)).toBe('none');
  });

  it('opens an umbrella well above the hand', () => {
    expect(reach(umbrellaPieces(3))).toBeGreaterThan(0.6);
  });
});
