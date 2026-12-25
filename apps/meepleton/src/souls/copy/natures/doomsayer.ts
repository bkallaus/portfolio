import type { NatureVoice } from '../voice.ts';

export const doomsayer: NatureVoice = {
  word: 'Doomsayer',
  greetings: ['exclaim', 'question'],
  general: [
    'It begins with a loose button. It always begins with a loose button.',
    'The end will come at breakfast. I have started eating earlier.',
    'Enjoy the pie. It also believed it had until tomorrow.',
    'I foresee a great sorrow. Or a small sorrow standing very close.',
    'The realm broke once already. I give the spoons a year.',
    'I counted the crows. There were none. That is how they want it.',
    'All towers fall. That one will fall on the washing.',
    'Mark my words. Somebody should. I have run out of chalk.',
    'I have seen our doom in the porridge. It was lumpy.',
    'We live on a floating rock. I mention it daily. Nobody sits down.',
    'Good morning, they say. We shall see.',
    'My left knee foretold the last disaster. It was my right knee.',
    'Nothing has gone wrong all day. I have never been so frightened.',
    'I have packed for the end. Two socks, a candle, the good cheese.',
    'When the sky opens I shall be ready, and wearing the hat.',
  ],
  on: {
    rain: [
      'So it starts. Damp first, then everything.',
      'The last town said it was only a shower. Where is the last town?',
      'I said flood. They said drizzle. We shall see who owns a boat.',
    ],
    snow: [
      'The long winter. I have been practising my long winter face.',
      'White, silent, endless. Also, I have lost a glove.',
      'It is covering our tracks. Ask yourself why.',
    ],
    night: [
      'The dark comes earlier every time I dread it.',
      'One day the sun will simply not bother. I would understand.',
      'Something moved by the woodpile. It was the end, or a hedgehog.',
    ],
    hungry: [
      'The pantry is bare. I take no pleasure in this. I take a little.',
      'First the bread goes, then the manners, then somebody eyes the hens.',
      'Famine. I saved one pea. I will not say where.',
    ],
    homeless: [
      'No roof. So nothing can fall on me but the sky, which will.',
      'They have not given me a house. They know about me and beams.',
      'I sleep in the open. The end will find me first, and in a mood.',
    ],
    love: [
      '{partner} loves me. This will end, as rivers do, and cheese.',
      'I told {partner} we are doomed. I was told to bring in the washing.',
      "If the sky falls I shall hold {partner}'s hand, and the good pan.",
    ],
    parent: [
      'The child will inherit all this. I have apologised in advance.',
      'The baby laughed at nothing. What does it know that we do not?',
      'I sang the child a gentle song about the collapse of kingdoms.',
    ],
    elder: [
      'I have outlived nine of my own prophecies. It is embarrassing.',
      'I am old. I had not planned for this. I had planned for ash.',
      'They bring me soup now. I foresaw soup. Nobody wrote it down.',
    ],
    raid: [
      'At last. I mean, alas.',
      'I said green light in the gate. I said it at breakfast.',
      'They come for the pies, as foretold by me, twice, during supper.',
    ],
    awe: [
      'It was not the end. I have never been so let down and so grateful.',
      'I foresaw this. I foresaw it slightly to the left.',
      'There is something up there, and it has aim.',
    ],
    work: [
      'We toil, and the dust wins. Still, a good straight edge.',
      'I will finish this before the end. It is going to be close.',
      "Another day's work for the flood to admire.",
    ],
    dream: [
      'Dreaming of the end. It is very well attended.',
      'Dreaming that nothing happens at all, and waking in a sweat.',
      'Dreaming of a great darkness, and somebody humming in it.',
    ],
  },
  beholds: {
    storm: ['Flood. Flood. Oh. It has stopped at exactly the right amount.'],
    bloom: ['Flowers. That is how it starts. It does smell nice, how it starts.'],
    meteor: ['The sky is falling, as I said it would. Only one piece. Typical.'],
    champions: ['Golden warriors come only in dark days. I knew these were dark days.'],
    titan: ['The mountains walk. That is page one. That is page one.'],
    dragon: ['The wyrm of the last day. It has gone back in. I can wait.'],
  },
  wishes: {
    storm: ['Send the flood. A small flood. Say, ankle height, over the wheat.'],
    bloom: ['When the last tree falls, so do we. Kindly send several more.'],
    meteor: ['If the sky must fall, let it be a little at a time and near the quarry.'],
    champions: ['Send heroes. They will be too late, but I should like to have met them.'],
    titan: ['Wake the titan. If we are to be trodden on, let it be by somebody grand.'],
    dragon: ['Raise the wyrm. I have waited all week for the end, and brought a cushion.'],
  },
  thanks: [
    'You answered. I had prepared only for the other thing. Thank you.',
    'Thank you. I shall say nothing of the end until at least tomorrow.',
  ],
};
