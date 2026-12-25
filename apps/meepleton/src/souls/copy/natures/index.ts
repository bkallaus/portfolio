import type { NatureVoice } from '../voice.ts';
import { braggart } from './braggart.ts';
import { doomsayer } from './doomsayer.ts';
import { glutton } from './glutton.ts';
import { gossip } from './gossip.ts';
import { grump } from './grump.ts';
import { pedant } from './pedant.ts';
import { romantic } from './romantic.ts';
import { skald } from './skald.ts';
import { worrier } from './worrier.ts';
import { zealot } from './zealot.ts';

export const NATURES: readonly NatureVoice[] = [zealot, doomsayer, braggart, gossip, glutton, worrier, romantic, skald, pedant, grump];
