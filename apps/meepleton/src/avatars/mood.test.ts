import { expressionOf, gestureOf, hatless, isFleeing, isRunning, type Scene, temperOf } from './mood.ts';

const scene = (over: Partial<Scene> = {}): Scene => ({ act: null, busy: '', doing: 'Looking around', emote: null, hostile: false, hungry: false, tired: false, meek: false, offDuty: false, temper: 'level', ...over });

describe('expressions', () => {
  it('rests on a neutral face', () => {
    expect(expressionOf(scene())).toBe('neutral');
  });

  it('scares the meek and angers everyone else when the gate turns hostile', () => {
    expect(expressionOf(scene({ hostile: true }))).toBe('angry');
    expect(expressionOf(scene({ hostile: true, meek: true }))).toBe('scared');
    expect(expressionOf(scene({ hostile: true, doing: 'Running home, screaming politely' }))).toBe('scared');
    expect(expressionOf(scene({ hostile: true, temper: 'worried' }))).toBe('scared');
  });

  it('hurts when knocked flat, and only then', () => {
    expect(expressionOf(scene({ act: 'lie', doing: 'Reconsidering, horizontally' }))).toBe('hurt');
    expect(expressionOf(scene({ act: 'lie', doing: 'Stargazing' }))).toBe('awed');
  });

  it('shows what an emote says', () => {
    expect(expressionOf(scene({ emote: 'heart' }))).toBe('happy');
    expect(expressionOf(scene({ emote: 'zzz' }))).toBe('sleepy');
    expect(expressionOf(scene({ emote: 'exclaim' }))).toBe('awed');
    expect(expressionOf(scene({ emote: 'exclaim', hostile: true }))).toBe('angry');
  });

  it('is awed by miracles, glad to play, glum when hungry and sleepy when tired', () => {
    expect(expressionOf(scene({ doing: 'Greeting the stone titan', act: 'jump' }))).toBe('awed');
    for (const act of ['dance', 'jump', 'hug', 'strum', 'kite']) expect(expressionOf(scene({ act }))).toBe('happy');
    expect(expressionOf(scene({ hungry: true }))).toBe('glum');
    expect(expressionOf(scene({ tired: true }))).toBe('sleepy');
  });

  it('goes to war grim, wavers when worried, and shows how it went', () => {
    expect(expressionOf(scene({ busy: 'war', doing: 'Marching on Skarn' }))).toBe('angry');
    expect(expressionOf(scene({ busy: 'war', doing: 'Marching on Skarn', temper: 'worried' }))).toBe('scared');
    expect(expressionOf(scene({ busy: 'war', act: 'slash', temper: 'worried' }))).toBe('angry');
    expect(expressionOf(scene({ busy: 'war', doing: 'Running home, screaming politely' }))).toBe('scared');
    expect(expressionOf(scene({ busy: 'war', doing: 'Limping home' }))).toBe('hurt');
    expect(expressionOf(scene({ busy: 'war', doing: 'Singing about it already' }))).toBe('happy');
    expect(expressionOf(scene({ busy: 'mourn', doing: 'Mourning Bram' }))).toBe('glum');
  });

  it('reads a temper from every nature', () => {
    expect(temperOf('Grump')).not.toBe(temperOf('Romantic'));
    expect(temperOf('Worrier')).toBe('worried');
    expect(temperOf('Somebody new')).toBe('level');
  });
});

describe('gestures', () => {
  it('keeps every act the engine already uses', () => {
    for (const act of ['chop', 'mine', 'hammer', 'pave', 'hoe', 'fish', 'dance', 'crank', 'plant', 'chat', 'sit', 'stretch', 'kite', 'kick', 'hug', 'jump', 'strum', 'tell', 'roll', 'crouch', 'lie', 'count']) expect(gestureOf(scene({ act }))).toBe(act);
  });

  it('prays when the counting is done at the altar or hearth', () => {
    expect(gestureOf(scene({ act: 'count', doing: 'Praying at the altar' }))).toBe('pray');
    expect(gestureOf(scene({ act: 'count', doing: 'Praying by the Hearth' }))).toBe('pray');
    expect(gestureOf(scene({ act: 'count', doing: 'Counting to ten' }))).toBe('count');
  });

  it('sprawls when beaten rather than lying down to watch stars', () => {
    expect(gestureOf(scene({ act: 'lie', doing: 'Reconsidering, horizontally' }))).toBe('sprawl');
  });

  it('waves, cheers and warms its hands when nothing else is going on', () => {
    expect(gestureOf(scene({ emote: 'wave' }))).toBe('wave');
    expect(gestureOf(scene({ doing: 'Cheering on the cottage crew' }))).toBe('cheer');
    expect(gestureOf(scene({ doing: 'Warming up by the fire' }))).toBe('warm');
    expect(gestureOf(scene())).toBe('idle');
    expect(gestureOf(scene({ act: 'chop', emote: 'wave' }))).toBe('chop');
  });

  it('fights, braces, limps, grieves and sings', () => {
    for (const act of ['slash', 'thrust', 'bash', 'draw']) expect(gestureOf(scene({ busy: 'war', act }))).toBe(act);
    expect(gestureOf(scene({ busy: 'war', doing: 'Holding the line' }))).toBe('brace');
    expect(gestureOf(scene({ busy: 'war', doing: 'Limping home' }))).toBe('hobble');
    expect(gestureOf(scene({ busy: 'mourn', doing: 'Mourning Bram' }))).toBe('mourn');
    expect(gestureOf(scene({ busy: 'war', doing: 'Singing about it already' }))).toBe('cheer');
    expect(hatless(scene({ busy: 'war' }))).toBe(true);
  });

  it('knows who is running', () => {
    expect(isRunning('Running home, screaming politely')).toBe(true);
    expect(isRunning('It! Chasing Bram in a game of tag')).toBe(true);
    expect(isFleeing('Running home, screaming politely')).toBe(true);
    expect(isFleeing('It! Chasing Bram in a game of tag')).toBe(false);
    expect(isRunning('Hauling stone to the manor')).toBe(false);
  });

  it('takes hats off for rest, music and vows but not for work', () => {
    expect(hatless(scene({ busy: 'perform', act: 'strum' }))).toBe(true);
    expect(hatless(scene({ act: 'sit' }))).toBe(true);
    expect(hatless(scene({ busy: 'work', act: 'chop' }))).toBe(false);
    expect(hatless(scene({ offDuty: true }))).toBe(true);
    expect(hatless(scene())).toBe(false);
  });
});
