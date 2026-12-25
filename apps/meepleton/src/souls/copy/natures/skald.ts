import type { NatureVoice } from '../voice.ts';

export const skald: NatureVoice = {
  word: 'Skald',
  greetings: ['music', 'book'],
  general: [
    'Sing of the bucket. Long was its journey, and wet its return.',
    'I need a rhyme for ladle. Cradle. No. It is too sad.',
    'Thus came the hero to the pond, and lo, had forgotten the rod.',
    'In the saga you will be taller. It is a courtesy I extend.',
    'The saga has reached breakfast. It took nine verses to find the egg.',
    'Hear of the grey hen, who was chased by many and caught by few.',
    'I called the spoon a stew-oar. They wept. One of them was the cook.',
    'Every hero needs a flaw. I have given you that hat.',
    'I have left a verse empty for whatever happens to you.',
    'A hundred stanzas, and they only ask for the one with the goat.',
    'Great deeds pass. A good refrain stays in the ear, like pond water.',
    'I have changed your name in the song. It would not scan.',
    'What rhymes with cabbage? The ancients did not know either.',
    'I was there. If I was not there, I was there by the second verse.',
    'Somebody do something. I have a chorus and nowhere to put it.',
  ],
  on: {
    rain: [
      'My verses are under my tunic, dry as a bone. I am not.',
      'Drip went the thatch, and the heroes moved the bed.',
      'Nine days it rained, says the song. It has been since lunch.',
    ],
    snow: [
      'White lay the field, and nobody could find the rake.',
      'Songs are made in winter. There is nothing else left to burn.',
      "Frost hung on every beard, even the baker's. That is verse four.",
    ],
    night: [
      'The moon is up, and I have used the word silver eleven times.',
      "The hero lay down to rest, and it was upon somebody's rake.",
      'By night I polish the verses. By day people step on them.',
    ],
    hungry: [
      'The hero starved so nobly that they cut the part about the soup.',
      'I have a ballad about bread. It is mostly the word bread.',
      'An unfed bard sings flat. That is a warning, not a verse.',
    ],
    homeless: [
      'The wanderer had no roof. It makes for a better opening.',
      'All great sagas begin outdoors. I am ready for chapter two.',
      'Cold was the stone I slept on, and lumpy, and not even mine.',
    ],
    love: [
      'I have rhymed {partner} with everything. The neighbours know them all.',
      'In the song, {partner} and I met in battle. It was a queue.',
      '{partner} asked for a short one. I sang it quickly.',
    ],
    parent: [
      'Thus was born a child, red as war and twice as loud.',
      'The lullaby has a battle in it. The baby insists on the battle.',
      'It howled until dawn. I have given it a verse of its own.',
    ],
    elder: [
      'I have outlived the ending. I shall have to write another.',
      'I knew that song when it was only a hum and a bad winter.',
      'My voice is gravel now. Gravel is good for the sad ones.',
    ],
    raid: [
      'At last, a middle section.',
      'Swing wider, please. I am trying to describe it.',
      'On came the bone host, forty strong. Four. I shall say forty.',
    ],
    awe: [
      'I saw it, and for once I had no word. Then I had ninety.',
      'It needs no embroidering. I have added one goat.',
      'What I saw today rhymes with nothing at all.',
    ],
    work: [
      'Heave, and heave, and thus the heroes moved the thing. Refrain.',
      'There is a rhythm to this. It is the rhythm of my lower back.',
      'No saga mentions the carrying. I intend to put that right.',
    ],
    dream: [
      'Dreaming of the perfect rhyme. It will be gone by morning.',
      'Dreaming of a hall that falls silent at exactly the right moment.',
      'Dreaming in verse. The hens are the chorus.',
    ],
  },
  beholds: {
    storm: ['Nobody speak. The thunder has just given me the opening line.'],
    bloom: ['Out burst the boughs. Boughs. Cows. Vows. Yes. Vows.'],
    meteor: ['Down came the sky-coal, and I without my good quill.'],
    champions: ['Finally, somebody the right height for a saga.'],
    titan: ['The stone walker woke. I have needed him since verse two.'],
    dragon: ['Everyone said the pond verse was too much. Everyone may sit down.'],
  },
  wishes: {
    storm: ['I have a thunder verse and no thunder. Do see what can be done.'],
    bloom: ['I cannot rhyme about a stump. I have tried. It ends in lump.'],
    meteor: ['The saga sags in the middle. A burning stone would lift it.'],
    champions: ['Send heroes. I have written them an entrance, with a pause for gasping.'],
    titan: ["My last line is 'and the hills rose up'. They have not. Kindly see to it."],
    dragon: ['One dragon, rising slowly, at sunset. I have left a space for it.'],
  },
  thanks: [
    'Your verse is finished. It is the longest. It is also the truest.',
    'Thank you. You come in at verse one now. I have moved the goat.',
  ],
};
