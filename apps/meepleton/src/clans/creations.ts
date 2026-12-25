export type CreationKind = 'golem' | 'dragon' | 'champions' | 'bonehost';
export type Toll = { stone: number; crystal: number; labour: number };

export type Creation = {
  kind: CreationKind;
  name: string;
  temper: string;
  stages: readonly { sight: string; toll: Toll }[];
};

const toll = (stone: number, crystal: number, labour: number): Toll => ({ stone, crystal, labour });

export const CREATIONS: readonly Creation[] = [
  {
    kind: 'dragon',
    name: 'the Waking of the Dragon',
    temper: 'proud',
    stages: [
      { sight: 'a ring of standing stones by the water', toll: toll(36, 6, 150) },
      { sight: 'braziers that burn blue at night', toll: toll(27, 18, 192) },
      { sight: 'a horn as long as a house', toll: toll(30, 30, 270) },
    ],
  },
  {
    kind: 'bonehost',
    name: 'the Host Below',
    temper: 'grasping',
    stages: [
      { sight: 'a trench nobody will explain', toll: toll(27, 12, 150) },
      { sight: 'green lanterns in the trench', toll: toll(18, 24, 192) },
      { sight: 'something tapping back', toll: toll(27, 36, 228) },
    ],
  },
  {
    kind: 'golem',
    name: 'the Hill That Walks',
    temper: 'patient',
    stages: [
      { sight: 'two stone feet, taller than a door', toll: toll(57, 6, 192) },
      { sight: 'a body in scaffolding, already mossy', toll: toll(66, 12, 270) },
      { sight: 'a face with its eyes shut', toll: toll(45, 30, 228) },
    ],
  },
  {
    kind: 'champions',
    name: 'the Gilded Oath',
    temper: 'devout',
    stages: [
      { sight: 'an anvil under an open sky', toll: toll(30, 12, 150) },
      { sight: 'three empty suits of golden plate', toll: toll(30, 24, 228) },
      { sight: 'a spire that hums before storms', toll: toll(45, 30, 228) },
    ],
  },
];

export const creationFor = (temper: string): Creation => CREATIONS.find((creation) => creation.temper === temper) ?? CREATIONS[2];

export type Undertaking = {
  readonly creation: Creation;
  readonly stage: number;
  readonly progress: number;
  readonly complete: boolean;
  lacks(): Toll;
  give(gift: Partial<Toll>): { used: Toll; raised: boolean };
  damage(share: number): void;
  spendInWar(): boolean;
};

const PARTS = ['stone', 'crystal', 'labour'] as const;
const BARE = 0.03;
const TOPPLES = 0.3;
const LEFT = 0.4;

export function undertake(creation: Creation): Undertaking {
  const { stages } = creation;
  let stage = 0;
  let given = toll(0, 0, 0);
  let wear = 0;
  const wanted = () => stages[stage]?.toll ?? toll(0, 0, 0);
  const share = () => {
    const need = wanted();
    return stage >= stages.length ? 0 : PARTS.reduce((sum, part) => sum + given[part] / need[part], 0) / PARTS.length;
  };
  const lacks = () => {
    const need = wanted();
    return toll(need.stone - given.stone, need.crystal - given.crystal, need.labour - given.labour);
  };
  return {
    creation,
    get stage() {
      return stage;
    },
    get progress() {
      return (stage + share()) / stages.length;
    },
    get complete() {
      return stage >= stages.length;
    },
    lacks,
    give(gift) {
      const short = lacks();
      const used = toll(0, 0, 0);
      for (const part of PARTS) {
        used[part] = Math.max(0, Math.min(short[part], gift[part] ?? 0));
        given[part] += used[part];
      }
      const raised = stage < stages.length && PARTS.every((part) => given[part] >= wanted()[part] - 1e-6);
      if (raised) {
        stage++;
        wear = 0;
        given = toll(0, 0, 0);
      }
      return { used, raised };
    },
    damage(portion) {
      if (stage >= stages.length) return;
      for (const part of PARTS) given[part] = Math.max(0, given[part] * (1 - portion));
      if (stage === 0 || share() > BARE) return;
      wear += portion;
      if (wear < TOPPLES) return;
      stage--;
      wear = 0;
      const need = wanted();
      given = toll(need.stone * LEFT, need.crystal * LEFT, need.labour * LEFT);
    },
    spendInWar() {
      if (stage < stages.length) return false;
      stage = stages.length - 1;
      given = toll(0, 0, 0);
      return true;
    },
  };
}

export function greatestThreat(works: readonly (Undertaking | null)[], self: number): number | null {
  let threat: number | null = null;
  let most = 0.55;
  works.forEach((work, clan) => {
    if (clan === self || !work || work.progress <= most) return;
    most = work.progress;
    threat = clan;
  });
  return threat;
}
