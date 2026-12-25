import { breaksOff, decide, doctrineFor, DOCTRINES, nextPrize, type Outlook, type Prize, type Rival } from './doctrine.ts';
import { TEMPERS } from './feud.ts';
import { condition, mend, raise, salvage, smoulder, strike } from './ruin.ts';

const rival = (over: Partial<Rival> = {}): Rival => ({ clan: 1, strength: 10, distance: 28, atWar: false, creation: 0.2, wealth: 20, ...over });
const outlook = (over: Partial<Outlook> = {}): Outlook => ({
  strength: 12, food: 40, mouths: 20, underAttack: false, recentLosses: 0, daysSinceMarch: 10, creationReady: false, rivals: [rival()], ...over,
});
const [proud, grasping, patient, devout] = ['proud', 'grasping', 'patient', 'devout'].map(doctrineFor);

describe('doctrines', () => {
  it('gives every temperament its own way of fighting', () => {
    expect(TEMPERS.map((temper) => doctrineFor(temper.name).temper)).toEqual(TEMPERS.map((temper) => temper.name));
    expect(new Set(DOCTRINES.map((d) => d.opening)).size).toBe(DOCTRINES.length);
    expect(new Set(DOCTRINES.map((d) => d.prizes[0])).size).toBeGreaterThanOrEqual(3);
  });

  it('sends conquerors to besiege, raiders to steal and crusaders to march in force', () => {
    expect(decide(outlook(), proud)).toMatchObject({ order: 'siege', march: true, target: 1 });
    expect(decide(outlook({ rivals: [rival({ wealth: 60 })] }), grasping)).toMatchObject({ order: 'raid', march: true });
    const crusade = decide(outlook({ rivals: [rival({ strength: 7 })] }), devout);
    expect(crusade).toMatchObject({ order: 'crusade', march: true });
    expect(crusade.share).toBeGreaterThan(decide(outlook(), proud).share);
  });

  it('never has wardens start a war, only finish one', () => {
    for (let strength = 5; strength < 60; strength += 5) expect(decide(outlook({ strength }), patient).march).toBe(false);
    expect(decide(outlook({ strength: 20, rivals: [rival({ atWar: true })] }), patient)).toMatchObject({ order: 'siege', march: true });
  });

  it('brings everyone home when the town is attacked', () => {
    for (const doctrine of DOCTRINES) expect(decide(outlook({ underAttack: true }), doctrine).order).toBe('rally');
  });

  it('does not march while weak, tired or outmatched', () => {
    expect(decide(outlook({ strength: 3 }), proud).march).toBe(false);
    expect(decide(outlook({ daysSinceMarch: 0.2 }), proud).march).toBe(false);
    expect(decide(outlook({ strength: 5, rivals: [rival({ strength: 40 })] }), devout).march).toBe(false);
  });

  it('marches sooner once a creation is ready', () => {
    expect(decide(outlook({ daysSinceMarch: 0.8 }), proud).march).toBe(false);
    expect(decide(outlook({ daysSinceMarch: 0.8, creationReady: true }), proud).march).toBe(true);
  });

  it('turns on whoever is closest to finishing their creation', () => {
    const rivals = [rival({ clan: 1 }), rival({ clan: 2, creation: 0.95 })];
    expect(decide(outlook({ rivals }), proud).target).toBe(2);
  });

  it('asks for peace after heavy losses, the timid sooner', () => {
    const beaten = outlook({ recentLosses: 6, rivals: [rival({ atWar: true })] });
    expect(decide(beaten, grasping).order).toBe('sue');
    expect(decide(beaten, devout).order).not.toBe('sue');
    expect(breaksOff(4, 10, grasping)).toBe(true);
    expect(breaksOff(4, 10, devout)).toBe(false);
  });

  it('picks prizes by doctrine, then by distance, and skips rubble', () => {
    const at = (prize: Prize, distance: number, standing = true) => ({ prize, distance, standing });
    const town = [at('home', 2), at('pantry', 5), at('altar', 6), at('hall', 7)];
    expect(nextPrize(town, grasping)?.prize).toBe('pantry');
    expect(nextPrize(town, devout)?.prize).toBe('altar');
    expect(nextPrize([at('altar', 1, false), at('hall', 7)], devout)?.prize).toBe('hall');
    expect(nextPrize([], proud)).toBeNull();
  });
});

describe('ruin', () => {
  it('burns tents quickly and barely scorches a citadel', () => {
    const tent = raise('cottage', true);
    const citadel = raise('hall');
    for (let k = 0; k < 3; k++) {
      strike(tent, 'torch');
      strike(citadel, 'torch');
    }
    for (let s = 0; s < 8; s++) {
      smoulder(tent, 1, 0);
      smoulder(citadel, 1, 0);
    }
    expect(condition(tent)).toBe('rubble');
    expect(condition(citadel)).toBe('sound');
  });

  it('needs rams, a golem or worse to bring down stone', () => {
    const blows = (how: 'axe' | 'ram' | 'golem') => {
      const wall = raise('wall');
      let count = 0;
      while (condition(wall) !== 'rubble') {
        strike(wall, how);
        count++;
      }
      return count;
    };
    expect(blows('ram')).toBeLessThan(blows('axe') / 3);
    expect(blows('golem')).toBeLessThanOrEqual(3);
  });

  it('lets rain and neighbours put a fire out', () => {
    const wet = raise('house');
    const dry = raise('house');
    strike(wet, 'torch');
    strike(dry, 'torch');
    for (let s = 0; s < 10; s++) {
      smoulder(wet, 1, 1);
      smoulder(dry, 1, 0);
    }
    expect(wet.hp).toBeGreaterThan(dry.hp);
    expect(wet.fire).toBe(0);
    for (let s = 0; s < 60; s++) mend(dry, 1);
    expect(condition(dry)).toBe('sound');
  });

  it('cannot mend rubble, only salvage it', () => {
    const home = raise('cottage');
    strike(home, 'meteor');
    expect(condition(home)).toBe('rubble');
    mend(home, 100);
    expect(condition(home)).toBe('rubble');
    expect(salvage({ wood: 6, stone: 4 })).toEqual({ wood: 1, stone: 2 });
  });
});
