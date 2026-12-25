import type { MiracleKind } from '../../contracts.ts';
import type { Activity } from './activities.ts';

export const CHILD_GREETINGS = ['smile', 'wave', 'paw', 'egg'];

export const CHILD_GENERAL = [
  'I am three turnips tall. Before that I was two.',
  'I have a sword. It is a stick. It is a sword.',
  'When I grow up I am going to be a gate.',
  'I know a secret. A worm has five hearts and is still sad.',
  'I asked the hen to marry me. She is thinking.',
  'I found a bone in the grass. He is called Martin. He lives with us.',
  'If I stand very still I am a statue, and nobody can bath me.',
  'I am not small. I am far away.',
  'I ate a button. It was not the right time to say so.',
  'A dragon can smell a lie. That is why I told about the jam.',
  'I can count to ten. There is a second ten, but it is private.',
  'My tooth is loose. When it comes out I shall be in charge of it.',
  'The elders say the realm broke. I did not do it.',
  'This is my snail. He is faster than he looks. He is not fast.',
  'I buried my carrot like treasure. Now I have to remember forever.',
  'When they find the crown it will be too big for everyone but me.',
  'I drew a map of the whole world. This is our house. That is all.',
  'I have been good since the morning. It is making me tired.',
  'I am guarding this stone. I cannot say from what.',
  '{parent} can lift anything. I have been lifted by {parent}.',
  "{parent} says 'soon'. Soon is the longest of the numbers.",
  'My shadow is taller than me. I am not cross. I am a bit cross.',
];

export const CHILD = {
  rain: [
    'I caught some rain. It got out.',
    'The sky is leaking, and nobody is cross with it.',
    'I have two wet feet. That is all of my feet.',
    'The worms came up for the rain. I said good morning to each one.',
  ],
  storm: [
    'The sky is having a tantrum. It should have a nap.',
    'I shouted back at the thunder. It went first, so it is fair.',
    'I am not scared. I am only under here to see what it is like.',
  ],
  snow: [
    'The snow fell all the way down, and it did not cry.',
    'I ate some snow, and now my thoughts are cold.',
    'Somebody has put the ground away.',
    'I made a snow warrior. He is lying down because he is tired.',
  ],
  night: [
    'The moon followed me home. I said it could stay.',
    'I am not tired. My eyes are only practising.',
    'There is a monster under the bed. We have a side each.',
    'The dark is only the day with its eyes shut.',
  ],
  hungry: [
    'My tummy said a word. I do not know where it learned it.',
    'I gave my crust to a duck. Now we are both a bit hungry.',
    'I could eat a horse. A small one. One that did not mind.',
    'When I am king there will be bread, and then second bread.',
  ],
  homeless: [
    'I made us a house out of sticks. It has one room. The room is a door.',
    'We live outside. The ceiling is very high and has birds in it.',
    'If we had a house I would know where to run away from.',
  ],
  raid: [
    'Can we keep one?',
    'I know that one. He is a leg.',
    'The bone men can have my peas.',
    'I shouted at the skeleton, and it said sorry.',
    'I would fight them, but it is nearly my bedtime.',
    'Where do they put the pie?',
  ],
  awe: [
    'Again.',
    'I saw it first. Everyone else saw it after me.',
    'It was as big as two mothers.',
    'I waved. It was busy, but it saw.',
    'I am going to be that when I grow up.',
  ],
  news: [
    '{from} says it was {tale}. I want one.',
    '{from} knows all about it. I was having a nap. I shall never nap again.',
    'I told the snail what {from} told me. He went in.',
  ],
  doubt: [
    'Who lives on top of the sky? How do they get down for supper?',
    'I left a biscuit for the god. It was gone. There was also a duck.',
    'I shouted hello at the sky. I am waiting my turn.',
  ],
  hearsay: [
    'There is a god, but it is shy. I am leaving the window open.',
    'I am saving the god a seat. It is this bit of log.',
  ],
  faith: [
    'I said good night to the god. It is little too, I think.',
    'It has very big hands, but it is being careful.',
    'I drew the god a picture. I held it up for ages.',
  ],
  festival: [
    'I am allowed to stay up until I fall over.',
    'They let me hold the ceremonial spoon. I licked it. It is mine now.',
    'I have eaten four cakes. The fifth one is for being brave.',
  ],
};

export const CHILD_SEASONS: readonly (readonly string[])[] = [
  ['A lamb looked at me. We are the same age. We both know it.', 'The mud took my boot. I let it. It seemed to want one.'],
  ['The sun is out too late. Who is in charge of it?', 'I am as hot as a pie. Do not eat me.'],
  ['I have found the best leaf. Nobody else may look for it now.', 'The trees are taking off their clothes, and nobody has told them.'],
  ['The pond has a lid on it.', 'I can see my breath. It is mine. Give it back.'],
];

export const CHILD_ACTIVITIES: Partial<Record<Activity, readonly string[]>> = {
  game: [
    'I am not behind the woodpile. Do not look there.',
    'I was it, and now I am not it. I feel no different.',
    'The rules have changed. I win now.',
    'I counted to ten, but I went around some of the numbers.',
  ],
  ride: ['I can see the whole world from here, and the top of a head.', 'Faster. A king would go faster.'],
  learn: ['I held the nail. The nail was held by me.', 'I am helping. They said so twice, quite loudly.'],
  oath: ['I swore to be brave until supper. After that we shall see.', 'I gave an elder my word, and I got a cake. It is a good system.'],
  hens: ['The hen ran, so I ran. Nobody remembers who began it.', 'I nearly caught her. I would not have known what to do next.'],
  kite: ['The sky is holding the other end.', 'If it pulls me up, tell them I went on purpose.'],
  leaves: ['I was a leaf for a bit. It is quite easy.', 'I jumped in, and I found another boot. It is not one of ours.'],
  puddles: ['There is another me in the puddle, and that one is wetter.', 'This is the sea. I have decided. You may cross it.'],
  snowman: ['He is my friend. I gave him my carrot. I did not want the carrot.', 'We put him facing the gate, so he can see who comes.'],
  snowball: ['You are vanquished. Now you do me.', 'It went down my neck. I am brave, but my neck is not.'],
  cat: ['This cat is my cousin.', 'I told the cat a secret, and it washed its foot.'],
  ducks: ['That duck is called Duck. The others are his brothers, Duck.', 'I gave them bread, and they told me about the pond.'],
  knuckle: ['I kicked it four times. Four is nearly all of them.', 'The bone goes up, the bone comes down. I am its king.'],
  swim: ['I opened my eyes underwater. It was busy down there.', 'I am a fish. Do not catch me.'],
  skate: ['I am very fast and I cannot stop. It was nice to know you.', 'The pond is holding me up with both hands.'],
  story: ['I like the bit with the ogre. I am the ogre.', 'I asked if it was true. They said it was nearly bedtime.'],
  dance: ['I am dancing. It is like falling, but you do not finish.', 'My feet know this one. I am only watching them.'],
  chat: ['We are talking about whose stick is longest. It is mine.', 'I told them about the snail. All about the snail.'],
  fetch: ['{dog} is a good dog. I am also a good dog.'],
};

export const CHILD_DREAMS = [
  'Dreaming of a hen the size of a house. She is kind.',
  'Dreaming of being tall, and seeing into all the cupboards.',
  'Dreaming that the snail won.',
  'Dreaming of a boat made of bread. Nobody has eaten it yet.',
];

export const CHILD_BEHOLDS: Record<MiracleKind, readonly string[]> = {
  storm: ['The sky shouted, and then it cried, and then it was all right.', 'I was not scared. My hands were.'],
  bloom: ['The trees sneezed flowers.', 'I want to live in that one.'],
  meteor: ['The sky dropped its ball.', 'It is my rock. I saw it when it was still up there.'],
  champions: ['They are made of spoons.', 'He let me hold his hammer. I held it by being next to it.'],
  titan: ['That rock has a face. I told you and told you.', 'Is he a baby mountain?'],
  dragon: ['I knew about the dragon. Nobody asked me.', 'It is not a bad one. It has nice ears.'],
};

export const CHILD_WISHES: Record<MiracleKind, readonly string[]> = {
  storm: ['Please make it rain a lot. I have a boat. It is a shoe.', 'Could you do the big bang noise? I will hold on to somebody.'],
  bloom: ['Please may I have a tree. I will feed it and walk it.', 'My climbing tree is a table now. Please send another one.'],
  meteor: ['Please throw down a star. I will catch it in my hat. My hat is ready.', 'Please drop a big rock. Not on a person. On my peas.'],
  champions: ['Please send the gold people. A skeleton has my ball.', 'Can a hero come to tea? I have a cup for him. It is an acorn.'],
  titan: ['Please may the big rock man come out to play. I will be gentle.', "I want to sit on the titan's foot and be very high up."],
  dragon: ['Please let me see the dragon. I told everyone it is called Susan.', 'Does the dragon have a mother? Could you show me them both?'],
};

export const CHILD_THANKS = [
  'Thank you. You can have a turn with my stick.',
  'You did it. I knew you would. I told the snail.',
  'Thank you. I am doing a bow. This is the bow.',
];
