import type { Livery } from '../avatars/livery.ts';
import type { Piece } from '../avatars/piece.ts';

export const SLOTS = ['captain', 'shield', 'axe', 'spear', 'bow', 'builder', 'woodcutter', 'miner', 'farmer', 'elder', 'child'] as const;
export type Slot = (typeof SLOTS)[number];
export type Figure = { title: string; sculpt: (livery: Livery) => Piece[] };
export type Warband = Record<Slot, readonly Figure[]>;
