export const EXPRESSIONS = ['neutral', 'happy', 'angry', 'scared', 'sleepy', 'awed', 'hurt', 'glum'] as const;
export type Expression = (typeof EXPRESSIONS)[number];
export type Temper = 'level' | 'stern' | 'soft' | 'worried' | 'cocked' | 'merry';

const ACTS = ['chop', 'mine', 'hammer', 'pave', 'hoe', 'fish', 'dance', 'crank', 'plant', 'chat', 'sit', 'stretch', 'kite', 'kick', 'hug', 'jump', 'strum', 'tell', 'roll', 'crouch', 'lie', 'count', 'slash', 'thrust', 'bash', 'draw'] as const;
export const GESTURES = ['idle', ...ACTS, 'pray', 'sprawl', 'wave', 'cheer', 'warm', 'brace', 'hobble', 'mourn'] as const;
export type Gesture = (typeof GESTURES)[number];

export type Scene = {
  act: string | null;
  busy: string;
  doing: string;
  emote: string | null;
  hostile: boolean;
  hungry: boolean;
  tired: boolean;
  meek: boolean;
  offDuty: boolean;
  temper: Temper;
};

const TEMPERS: Record<string, Temper> = {
  Zealot: 'stern',
  Doomsayer: 'worried',
  Braggart: 'cocked',
  Gossip: 'merry',
  Glutton: 'merry',
  Worrier: 'worried',
  Romantic: 'soft',
  Skald: 'cocked',
  Pedant: 'level',
  Grump: 'stern',
};
const EMOTE_FACES: Record<string, Expression> = {
  heart: 'happy',
  smile: 'happy',
  star: 'happy',
  music: 'happy',
  egg: 'happy',
  fish: 'happy',
  paw: 'happy',
  mug: 'happy',
  wave: 'happy',
  zzz: 'sleepy',
  exclaim: 'awed',
};
const JOYS = new Set(['dance', 'jump', 'hug', 'strum', 'kite', 'kick']);
const RESTS = new Set(['sit', 'dance', 'hug', 'strum', 'tell', 'pray', 'sprawl', 'lie']);
const KNOWN = new Set<string>(ACTS);
const BEATEN = /horizontally/;
const FLEEING = /scream|dignified run|^Hiding under|somewhere else/;
const HURTING = /^Limping|^Bleeding/;
const GRIEVING = /^Mourning|^Burying|^Carrying the fallen/;
const SINGING = /^Singing/;
const WONDERS = /titan|champions|dragon|^Stargazing/;

const isGesture = (act: string): act is Gesture => KNOWN.has(act);

export const temperOf = (nature: string): Temper => TEMPERS[nature] ?? 'level';
export const isFleeing = (doing: string): boolean => FLEEING.test(doing);
export const isRunning = (doing: string): boolean => /^Running|Chasing|dignified run/.test(doing);

export function expressionOf(s: Scene): Expression {
  if (BEATEN.test(s.doing) || HURTING.test(s.doing)) return 'hurt';
  if (FLEEING.test(s.doing)) return 'scared';
  if (GRIEVING.test(s.doing)) return 'glum';
  if (SINGING.test(s.doing)) return 'happy';
  if (s.busy === 'war') return s.temper === 'worried' && !s.act ? 'scared' : 'angry';
  if (s.hostile) return s.meek || s.temper === 'worried' ? 'scared' : 'angry';
  if (WONDERS.test(s.doing)) return 'awed';
  if (s.emote && EMOTE_FACES[s.emote]) return EMOTE_FACES[s.emote];
  if (s.act && JOYS.has(s.act)) return 'happy';
  if (s.tired) return 'sleepy';
  return s.hungry ? 'glum' : 'neutral';
}

export function gestureOf(s: Scene): Gesture {
  if (s.act === 'count' && s.doing.startsWith('Praying')) return 'pray';
  if (s.act === 'lie' && BEATEN.test(s.doing)) return 'sprawl';
  if (s.act) return isGesture(s.act) ? s.act : 'idle';
  if (HURTING.test(s.doing)) return 'hobble';
  if (GRIEVING.test(s.doing)) return 'mourn';
  if (SINGING.test(s.doing)) return 'cheer';
  if (s.busy === 'war' && !FLEEING.test(s.doing)) return 'brace';
  if (s.emote === 'wave') return 'wave';
  if (s.doing.startsWith('Cheering')) return 'cheer';
  return s.doing.startsWith('Warming up') ? 'warm' : 'idle';
}

export const hatless = (s: Scene): boolean => s.busy !== 'work' && (s.offDuty || s.busy === 'war' || s.busy === 'perform' || s.busy === 'wed' || RESTS.has(gestureOf(s)));
