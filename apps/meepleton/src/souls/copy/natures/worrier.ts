import type { NatureVoice } from '../voice.ts';

export const worrier: NatureVoice = {
  word: 'Worrier',
  greetings: ['question', 'drop'],
  general: [
    'What if the gate closes? What if it does not?',
    'I have checked the door. I have checked that I checked the door.',
    'If the island tips, which side should I stand on? Nobody will say.',
    'I waved, and they did not wave back. I shall have to move.',
    'I keep a list of things to fret over. I fear I have lost it.',
    'Are mushrooms meant to look at you like that?',
    'Somebody laughed. Was it my walk? I have only the one.',
    'I sit on the very edge of chairs, in case of news.',
    'I left a pot on. I do not own a pot. Whose pot did I leave on?',
    'I tied a rope around my waist. Now, what is safe to tie it to?',
    'It is very quiet. It was quiet before the last loud thing, too.',
    'I said good evening at noon. I have thought of little else since.',
    'What holds the island up? I asked, and everyone went home.',
    'I brought two spoons, in case one loses heart.',
    'All is well. I would like somebody else to say it.',
  ],
  on: {
    rain: [
      'Is it meant to come down this hard? Can it be asked?',
      'I put a bucket out. What if it is full? What if it is lonely?',
      'I have moved the bed twice. The drip is following me.',
    ],
    snow: [
      'The snow is very high, or I have got shorter. Both are bad.',
      'I can hear the roof thinking about it.',
      'I cannot feel my nose. Is it there? Would you look?',
    ],
    night: [
      'I counted sheep. One was missing. I have been up ever since.',
      'If I snuff the candle it is dark. If I do not, it is a fire.',
      'What was that? And what was it before I said what was that?',
    ],
    hungry: [
      'There are six peas left. I have named them, which was a mistake.',
      'I am not hungry. I am, but I did not want to trouble you.',
      'Suppose the wheat has simply decided against it.',
    ],
    homeless: [
      "I have been sleeping in a bush. I think it was somebody's bush.",
      'When they give me a house, what if it is the wrong shape of house?',
      'I do not mind the cold. I mind the owl. It has views.',
    ],
    love: [
      "{partner} said 'we are fine'. I have been turning it over all day.",
      'What if {partner} sneezes in the night and I am not awake for it?',
      '{partner} holds my hand so that I do not check the door again.',
    ],
    parent: [
      'The baby is asleep. Is it meant to be this good at it?',
      'I have padded the corners. I have padded the cat.',
      'It took one step. There are so many steps. There are actual steps.',
    ],
    elder: [
      'I worried for years, and it all came out well. Suspicious.',
      'I have been careful for so long that I have nearly run out.',
      'They call me wise. I only looked both ways at everything.',
    ],
    raid: [
      'Are those swords? Are they clean?',
      'I should never have left the pie where it could be happy.',
      'I have hidden. Please do not say how well. They may hear.',
    ],
    awe: [
      'It was magnificent. Was it cross? It looked a little cross.',
      'Did it see me? Should I have worn the other tunic?',
      'If that was a blessing, I should hate to be scolded.',
    ],
    work: [
      'I have measured it twice. Both times it was a number.',
      'What if I do this so well that they ask me again?',
      'Is it level? Am I level? Somebody look at both of us.',
    ],
    dream: [
      'Dreaming that I locked the door. Or only dreaming it.',
      'Dreaming of standing before the king in the wrong hat.',
      "Dreaming of a bridge that asks 'are you sure' at every plank.",
    ],
  },
  beholds: {
    storm: ['It knew where the fields were. What else does it know?'],
    bloom: ['They were not like that before. Did I touch one? I touched one.'],
    meteor: ['There will not be another? Nobody can promise? Nobody?'],
    champions: ['Are we in trouble? They look like people sent about trouble.'],
    titan: ['Mind the tents. Oh, he is minding the tents. Oh, bless him.'],
    dragon: ['I have been in that water. With my whole self.'],
  },
  wishes: {
    storm: ['Rain, please. Not too much. Not too little. I shall stop talking now.'],
    bloom: ['What if there is one tree left, and I am the one who leans on it?'],
    meteor: ['If you must drop something, could you shout first? Say, a day before?'],
    champions: ['I do not want to be a bother, but there is a skeleton, and he has seen me.'],
    titan: ['Could the titan visit, and could he visit from quite far away?'],
    dragon: ['Is there a dragon? I would sleep better for knowing. No. No, I would not.'],
  },
  thanks: [
    'Thank you. Are you sure? Was it a great deal of trouble? Thank you.',
    'It went well. I keep going back to look at it. It is still going well.',
  ],
};
