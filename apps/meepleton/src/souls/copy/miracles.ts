import type { MiracleKind } from '../../contracts.ts';

export const MIRACLE_NAMES: Record<MiracleKind, string> = {
  storm: 'the great storm',
  bloom: 'the great bloom',
  meteor: 'the falling star',
  champions: 'the golden champions',
  titan: 'the titan',
  dragon: 'the dragon',
};

export const TALES: Record<MiracleKind, string> = {
  storm: 'a bath emptied from above',
  bloom: 'a whole wood wearing bonnets',
  meteor: 'a very hot potato',
  champions: 'three gilded tax collectors',
  titan: 'a hill that had lost its way',
  dragon: 'a very large eel',
};

export const MIRACLE_ICONS: Record<MiracleKind, readonly string[]> = {
  storm: ['drop', 'exclaim'],
  bloom: ['leaf', 'heart'],
  meteor: ['star', 'exclaim'],
  champions: ['star', 'heart'],
  titan: ['stone', 'exclaim'],
  dragon: ['exclaim', 'question'],
};

export const BEHOLDS: Record<MiracleKind, readonly string[]> = {
  storm: [
    'That was not weather. That was somebody answering.',
    'Bring in the washing. No. Leave it. Let it be blessed.',
    'The sky leaned down and watered us like a pot of basil.',
    'There was a hand in that thunder. A careful one.',
  ],
  bloom: [
    'The trees all drew breath at once. I heard them do it.',
    'I sat on that stump this morning. Look at it now.',
    'The whole wood has dressed for a wedding, and nobody told us.',
    'There is blossom up to my boots. I dare not move.',
  ],
  meteor: [
    'A star came down. It is over there. It is cooling.',
    'It missed the tents. It missed everyone. That was aim.',
    'Somebody up there dropped something, and dropped it well.',
    'Is anyone going to claim that?',
  ],
  champions: [
    'They came down on the lightning, and they wiped their feet.',
    'All that gold, and not one of them clanked.',
    'One of them nodded at me. I shall be buried with that nod.',
    'They are so tall. Do we offer them chairs, or stand on them?',
  ],
  titan: [
    'The hill stood up. Excuse me. The hill has stood up.',
    'It stepped over the leeks. All that stone, and it minded the leeks.',
    'I came up to its ankle. It was a courteous ankle.',
    'Nobody shout. He is concentrating.',
  ],
  dragon: [
    'It was in the pond. I have washed my feet in that pond.',
    'Grandmother was right. She will be impossible, wherever she is.',
    'It looked at me with one eye, and I remembered every fib.',
    'It breathed in, and all our hats leaned.',
  ],
};
