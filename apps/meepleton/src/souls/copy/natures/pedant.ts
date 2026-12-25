import type { NatureVoice } from '../voice.ts';

export const pedant: NatureVoice = {
  word: 'Pedant',
  greetings: ['book', 'exclaim'],
  general: [
    'It is a shard, not an island. An island would be somewhere.',
    'Strictly speaking, that is a stool.',
    'It is eleven steps to the pond. People will tell you ten.',
    "One does not have 'a few' turnips. One has four.",
    'I corrected the sign. Then I corrected the correction.',
    "The hen is not 'late'. The hen was never given a time.",
    'I have put the stew in alphabetical order.',
    'It is said exactly as it is spelled, if you spell it properly.',
    'If it has two legs it is no dragon. I would say so to its face.',
    'I measured the street. It is a lane. I have informed the street.',
    'That is not a heap. A heap requires intent.',
    'I let one error pass, the winter before last. I think of it still.',
    'Nobody asked, which is precisely why I prepared an answer.',
    "She said 'less' when she meant 'fewer'. I was very brave about it.",
    'The sundial is wrong. I have told the sun.',
  ],
  on: {
    rain: [
      'This is not rain. This is drizzle with ambitions.',
      'An umbrella is a roof. I wipe my feet before I go under.',
      'Precisely nine drops down my neck. I had allowed for seven.',
    ],
    snow: [
      'No two flakes are alike, they say. Who checked? I have begun.',
      "That is sleet. I will allow 'snow' for the sake of the children.",
      'A snowman has three parts. That one has two and an excuse.',
    ],
    night: [
      'Midnight was a moment ago. It is now merely late.',
      'I counted the stars. One was a lamp. I have started again.',
      'It is not pitch dark. I have seen pitch. This is a very deep blue.',
    ],
    hungry: [
      'We are not out of bread. We are out of bread that exists.',
      'I have recounted the pantry. Nought, with nothing carried over.',
      'A crumb is food. It is also, strictly, all of the food.',
    ],
    homeless: [
      'A tent is a dwelling. A bush is not. I have lost this argument.',
      "I have no address. My letters come to 'the one by the cart'.",
      'I asked for a house in writing. It rained on the writing.',
    ],
    love: [
      '{partner} says I am always right. I corrected the tone.',
      "{partner} says we wed 'a while ago'. I know the number.",
      '{partner} folds blankets in thirds. I have forgiven this. It is love.',
    ],
    parent: [
      "The baby says 'ba'. I say 'bread'. We are getting nearer.",
      'The child has ten toes. I checked. Then I had it checked.',
      'The baby is not bald. It is early.',
    ],
    elder: [
      'I am not old. I am thoroughly annotated.',
      'In my time this road was four stones wider. I have the four stones.',
      'I have been right for two years running. It is lonely work.',
    ],
    raid: [
      'A siege requires a wall. This is a visit.',
      'That one was holding his sword backwards. I told him. He thanked me.',
      'Four raiders is not a horde. It is barely a committee.',
    ],
    awe: [
      'I saw it. I have made a drawing, to scale, with arrows.',
      'It was a miracle, in the strict sense. I looked for a lesser word.',
      'I wrote forty feet. I have since crossed that out twice.',
    ],
    work: [
      'Measure, mark, and then explain to the others what you did.',
      'There is a right way to do this. Then there is what they are doing.',
      "It is out by a hair's breadth. Whose hair? These things matter.",
    ],
    dream: [
      'Dreaming of a shelf where everything is the same height.',
      'Dreaming of a very long list with every item ticked.',
      'Dreaming that I am falling, and making a note of the distance.',
    ],
  },
  beholds: {
    storm: ['That was two storms, properly, with a shared middle.'],
    bloom: ['Blossom before leaf. Irregular. Beautiful, but irregular.'],
    meteor: ['While it falls it is a meteor. Now that it has landed it is ours.'],
    champions: ["'Champion' is a title, not a description. Here it is both."],
    titan: ['A titan, not a giant. A giant would have trodden on the leeks.'],
    dragon: ['Four legs and two wings. A true dragon. I owe someone an apology.'],
  },
  wishes: {
    storm: ['One inch of rain, evenly spread. I have put out a cup with a line on it.'],
    bloom: ['We had more trees than this. I can supply the exact figure.'],
    meteor: ['One meteor, no wider than a cart, on the mark. Not near the mark. On it.'],
    champions: ['Three champions, please. Two is a conversation, and four is a crowd.'],
    titan: ['I wish to measure the titan. I have brought a stool and a long string.'],
    dragon: ['A dragon or an eel. I have an egg wagered on it. Do settle the matter.'],
  },
  thanks: [
    "Thank you. It was as requested, to within a hand's breadth.",
    'A correction to my earlier doubts. They were wrong. I was wrong. Thank you.',
  ],
};
