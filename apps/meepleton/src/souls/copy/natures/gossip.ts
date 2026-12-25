import type { NatureVoice } from '../voice.ts';

export const gossip: NatureVoice = {
  word: 'Gossip',
  greetings: ['chat', 'question'],
  general: [
    'I told one person. The wind did the rest, and so did I.',
    'Someone borrowed a ladder at dusk. Nobody borrows a ladder at dusk.',
    'Two bowls on one windowsill. I merely report the bowls.',
    'I had it from the hen keeper, who had it from a hen.',
    'She said good morning in a way I can only call northern.',
    'I know whose sock that is, and I know whose roof it was on.',
    'I am sworn to secrecy by six people about the same cheese.',
    'A curtain twitched on {home}. It was mine, but still.',
    'I would never pry. I was simply resting against the door.',
    'They say he was a prince. They say it because I said it.',
    'Somebody has been walking about with a very engaged expression.',
    'The baker winked. At whom? At what? I have drawn a diagram.',
    'Ask me nothing. Go on.',
    'I have news that would curl a plank.',
    'It is not a rumour if you say it with a straight back.',
  ],
  on: {
    rain: [
      'Rain keeps them all indoors, where I cannot be of use.',
      'Everyone under one awning. I could weep for joy.',
      'You learn a great deal from who shares an umbrella.',
    ],
    snow: [
      'Snow is honest. It shows who went where, and in whose boots.',
      'Footprints to the pond and none back. I shall need a chair.',
      'One set of tracks going in, two coming out. Good morning to me.',
    ],
    night: [
      "Somebody's lamp is still lit. I give it until the count of forty.",
      'I sleep lightly, as a service to the town.',
      'You would be astonished what a closed shutter says.',
    ],
    hungry: [
      'Nobody has bread, and yet somebody has crumbs.',
      'The pantry is bare and one person is humming. I name no names.',
      'I would trade a very good secret for a very small loaf.',
    ],
    homeless: [
      'No house yet. I am forced to overhear outdoors.',
      'I sleep by the road. You would not believe the road.',
      'When I get a house it will face every other house.',
    ],
    love: [
      '{partner} tells me everything. The rest I have from the neighbours.',
      "I kept {partner}'s secret. I kept it in nine safe places.",
      '{partner} asked me to whisper. I had not known people did that.',
    ],
    parent: [
      "The child's first word was a name. I have never been so proud.",
      'I tell the baby everything. It has never once betrayed me.',
      'Six people have called to see the baby. I have news of all six.',
    ],
    elder: [
      'I remember when that marriage was only a look over a fence.',
      'I know where every quarrel here is buried. I watered some.',
      'My ears are going. People must now whisper louder. A blessing.',
    ],
    raid: [
      "Bone raiders, and the tall one is wearing last year's shroud.",
      'They took the third pie along, which tells you who baked it.',
      'One of them waved at somebody. I saw the wave. I want the name.',
    ],
    awe: [
      'I saw it with my own eyes, and by tonight so will all of you.',
      'I must tell everyone, in order of how cross they are to be last.',
      'A thing so large that I need add nothing. I shall add a little.',
    ],
    work: [
      'Carry on. I can work and listen. I can mostly listen.',
      'My hands are busy, so my ears have taken a second post.',
      'You meet everyone on this job, if you do it slowly.',
    ],
    dream: [
      'Dreaming of a keyhole as big as a barn door.',
      'Dreaming that they all said it to my face, and waking cross.',
      'Dreaming of a long, long fence, and somebody at every gap.',
    ],
  },
  beholds: {
    storm: ['That cloud had a purpose. I know a cloud with a purpose.'],
    bloom: ['All in flower, all at once. Somebody up there is in love.'],
    meteor: ['Did you see where it landed? Did you see who was standing there?'],
    champions: ['Arrived by lightning, no luggage, gone by supper. I want names.'],
    titan: ['That is the hill from the far side. I always said it had legs.'],
    dragon: ['In the pond. All this time. And who was it that recommended the pond?'],
  },
  wishes: {
    storm: ['I promised everyone rain by supper. Do not make a liar of me again.'],
    bloom: ['The trees used to whisper. Now there is nobody left to overhear.'],
    meteor: ['Drop something enormous, please. It has been a very slow week for talk.'],
    champions: ['The gilded ones. Three, if possible. I have questions for the quiet one.'],
    titan: ['They say the titan wept once. I would only ask him why, and over whom.'],
    dragon: ['Everyone says there is a dragon. Everyone is me. Please help.'],
  },
  thanks: [
    'You may tell people it was my idea. I already have.',
    'Thank you. I have told eleven people, and it is not yet noon.',
  ],
};
