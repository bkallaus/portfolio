export const EIGHTHS_PER_BAR = 6;

export type Hit = { at: number; midi: number; velocity: number };

const hits = (...triples: [at: number, midi: number, velocity: number][]): Hit[] =>
  triples.map(([at, midi, velocity]) => ({ at, midi, velocity }));

const REST = -1;

export const HARP_ROLLS: readonly (readonly number[])[] = [
  [0, 1, 2, 3, 2, 1],
  [0, 2, 3, 4, 3, 2],
  [0, 2, 4, 5, 4, 2],
];

export const NIGHT_ROLLS: readonly (readonly number[])[] = [
  [0, REST, 2, REST, 4, REST],
  [0, REST, REST, 3, REST, REST],
];

const DOUM = 43;
const TEK = 62;

export const JIG_DRUM: readonly Hit[][] = [
  hits([0, DOUM, 0.9], [2, TEK, 0.45], [3, DOUM, 0.65], [4, TEK, 0.35], [5, TEK, 0.55]),
  hits([0, DOUM, 0.9], [1, TEK, 0.3], [2, TEK, 0.5], [3, DOUM, 0.7], [5, TEK, 0.6], [5.5, TEK, 0.4]),
];

export const JIG_STRUM: readonly number[] = [0, 2, 3, 5];

const TAIKO = 36;
const RIM = 48;

const WAR_GROOVE: readonly Hit[][] = [
  hits([0, TAIKO, 1], [1.5, RIM, 0.35], [3, TAIKO, 0.75], [4, RIM, 0.4], [5, TAIKO, 0.55]),
  hits([0, TAIKO, 1], [2, RIM, 0.4], [3, TAIKO, 0.8], [4.5, TAIKO, 0.6], [5, RIM, 0.45]),
];

const WAR_FILL: readonly Hit[] = hits(
  [0, TAIKO, 1],
  [1, TAIKO, 0.5],
  [2, TAIKO, 0.6],
  [3, TAIKO, 0.7],
  [3.5, RIM, 0.5],
  [4, TAIKO, 0.8],
  [4.5, RIM, 0.6],
  [5, TAIKO, 0.9],
  [5.5, TAIKO, 0.8]
);

export const warDrums = (barIndex: number): readonly Hit[] =>
  barIndex % 4 === 3 ? WAR_FILL : WAR_GROOVE[barIndex % 2];

export const GALLOP: readonly { at: number; rung: number; velocity: number }[] = [
  { at: 0, rung: 0, velocity: 0.9 },
  { at: 1, rung: 0, velocity: 0.5 },
  { at: 1.5, rung: 0, velocity: 0.5 },
  { at: 2, rung: 1, velocity: 0.65 },
  { at: 3, rung: 0, velocity: 0.8 },
  { at: 4, rung: 0, velocity: 0.5 },
  { at: 4.5, rung: 0, velocity: 0.5 },
  { at: 5, rung: 2, velocity: 0.7 },
];
