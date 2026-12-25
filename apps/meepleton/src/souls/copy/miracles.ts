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

export const WISHES: Record<MiracleKind, readonly string[]> = {
  storm: [
    'The wheat is thirsty. A proper soaking, please, and mind the washing.',
    'The well is low, and the cabbages have started to look at us.',
    'Might we have rain? Not a hint of rain. The kind that means it.',
    'The soil has cracked like an old plate. A little thunder would mend it.',
    'If there is a cloud to spare, we have a field that would be grateful.',
    'Send a storm. We have put out every bucket, and also the good bowls.',
  ],
  bloom: [
    'The forest is looking thin. Could you see your way to some trees?',
    'We have cut more than we planted. We are sorry. Might you lend us a wood?',
    'The stumps look at me when I pass. Please give them something to do.',
    'A little green, if you have it. The squirrels are sharing one tree.',
    'Let the trees come back. The owls have moved in with us, and they are rude.',
    'My axe has been busy, and I was holding it. Send leaves.',
  ],
  meteor: [
    'Something large from the sky, please, and useful. Not on the hens.',
    'We are short of stone. If a star is loose up there, we could find room.',
    'Drop us a mountain. A small one. Over there. By all means, over there.',
    'Nothing has fallen on us in days. One begins to feel forgotten.',
    'The quarry is nearly bare. Have you anything up there you do not need?',
    'I should like to see a star up close, while wearing something sensible.',
  ],
  champions: [
    'Send the golden ones. There is a jar here that will not open.',
    'The bone folk took nine pies. We need heroes, or at least a higher shelf.',
    'Somebody brave, please, and tall. The cheese is out of reach.',
    'We are small, and the gate is not. Could you spare a champion or three?',
    'My sword arm is tired, and so is my sword. Please send the shiny people.',
    'A bully has my wheelbarrow. He is made of bones. Please send gold.',
  ],
  titan: [
    'I should like to meet the big stone fellow. I have baked him a brick.',
    'Is the titan well? He has not been seen in an age. We worry about his knees.',
    'Let the great stone one walk. I have always wanted to wave at a mountain.',
    'There is a boulder on my path, and a titan in your keeping. I say no more.',
    'Might the titan call by? We have a heavy thing and not enough uncles.',
    'Wake the old stone one gently. Tell him the tea is on.',
  ],
  dragon: [
    'My grandmother swore there was a dragon in the pond. Do settle it.',
    'Let the old wyrm rise. I have lost four good hooks to something.',
    'Is there a dragon? A yes would do. A ripple, even. One ripple.',
    'I told the little ones about the dragon. They have begun to ask for proof.',
    'Please show us the dragon. From the side, if it is no trouble.',
    'The ducks know something about that pond. Let them be believed.',
  ],
};

export const THANKS: Record<MiracleKind, readonly string[]> = {
  storm: [
    'It rained until the fields sang. Thank you. My socks forgive you.',
    'The wheat is standing up straight again, and so are we.',
    'Every bucket is full. We have started on the hats.',
    'That was a kind storm. It even did the windows.',
    'The cabbages send their regards. They are not good with words.',
  ],
  bloom: [
    'A forest, before supper. I have introduced myself to every tree.',
    'The wood is back. The owls have packed, and left us a feather.',
    'There is blossom in my hair and in the soup. Thank you for both.',
    'We shall plant one for every one we cut. You have my word and my spade.',
  ],
  meteor: [
    'A star, delivered. It is still warm. We have put the kettle on it.',
    'It is good stone. It hums a little. We hum back.',
    'You missed the hens by a whisker. The hens are composing a hymn.',
    'We asked for stone, and you sent us a story with stone in it.',
  ],
  champions: [
    'The gate is safe and the jar is open. They did the jar first.',
    'The pies are home. One is missing a slice. We have forgiven the hero.',
    'They would not stay to supper. We have left the plates out anyway.',
    'I shook a golden hand. I have not washed mine, nor shall I.',
  ],
  titan: [
    'He waved. The wind of it took my hat. He may keep the hat.',
    'His footprint has filled with rain. The ducks have named it after him.',
    'I stood by his ankle and felt quite safe. Thank you for the loan.',
    'He left the road exactly as he found it, only lower.',
  ],
  dragon: [
    'There is a dragon. Grandmother, wherever you are, I owe you a cake.',
    'It was there the whole time, under the lilies, being polite.',
    'It steamed the whole pond. We have all had a hot bath. Bless you both.',
    'I bowed, and it blinked. I have been telling people it bowed.',
  ],
};
