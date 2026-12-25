import './view/view.css';
import { createAudio } from './audio/index.ts';
import { createAvatars } from './avatars/index.ts';
import { playOpening } from './view/opening.ts';
import { connectSound } from './view/soundSwitch.ts';
import { beginWorld, type World } from './world.ts';

declare global {
  interface Window {
    __mt?: { world?: World };
  }
}

const realm = window.__realm;

if (realm) {
  const audio = createAudio();
  createAvatars(realm);
  const world = beginWorld(realm, audio);
  playOpening(realm);
  connectSound(realm, audio);
  if (window.__mt) window.__mt.world = world;
}
