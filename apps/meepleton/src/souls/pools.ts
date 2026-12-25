import { ACTIVITIES } from './copy/activities.ts';
import { CHILD, CHILD_ACTIVITIES, CHILD_BEHOLDS, CHILD_DREAMS, CHILD_GENERAL, CHILD_SEASONS } from './copy/children.ts';
import { BEHOLDS } from './copy/miracles.ts';
import { DREAMS, ROLES, SEASONS, SHARED, SHARED_GENERAL } from './copy/shared.ts';
import type { NatureVoice } from './copy/voice.ts';
import type { Moment, Situation } from './situation.ts';

export type Pools = { own: readonly string[]; shared: readonly string[] };

const NOTHING: readonly string[] = [];

function childPool(moment: Moment, s: Situation): readonly string[] {
  switch (moment) {
    case 'dream':
      return CHILD_DREAMS;
    case 'awe':
      return s.awe ? [...CHILD.awe, ...CHILD_BEHOLDS[s.awe]] : CHILD.awe;
    case 'activity':
      return (s.activity && CHILD_ACTIVITIES[s.activity]) ?? NOTHING;
    case 'season':
      return CHILD_SEASONS[s.season];
    case 'creed':
      return CHILD[s.faith];
    case 'general':
      return CHILD_GENERAL;
    default:
      return moment in CHILD ? CHILD[moment as keyof typeof CHILD] : NOTHING;
  }
}

function sharedPool(moment: Moment, s: Situation): readonly string[] {
  switch (moment) {
    case 'dream':
      return DREAMS;
    case 'awe':
      return s.awe ? BEHOLDS[s.awe] : NOTHING;
    case 'activity':
      return s.activity && s.activity in ACTIVITIES ? ACTIVITIES[s.activity as keyof typeof ACTIVITIES] : NOTHING;
    case 'season':
      return SEASONS[s.season];
    case 'creed':
      return SHARED[s.faith];
    case 'role':
      return ROLES[s.role];
    case 'general':
      return SHARED_GENERAL;
    default:
      return moment in SHARED ? SHARED[moment as keyof typeof SHARED] : NOTHING;
  }
}

export function poolsFor(moment: Moment, s: Situation, nature: NatureVoice): Pools {
  if (s.child) return { own: childPool(moment, s), shared: NOTHING };
  const own = moment === 'general' ? nature.general : moment in nature.on ? nature.on[moment as keyof NatureVoice['on']] : NOTHING;
  return { own, shared: sharedPool(moment, s) };
}
