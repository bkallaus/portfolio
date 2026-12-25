import './god/god.css';
import { createAudio } from './audio/index.ts';
import { playOpening } from './god/opening.ts';
import { beginReign, type Reign } from './god/reign.ts';

declare global {
  interface Window {
    __mt?: { reign?: Reign };
  }
}

const realm = window.__realm;

if (realm) {
  const audio = createAudio();
  const reign = beginReign(realm, audio);
  playOpening(realm, () => reign.toggleSound(true));
  if (window.__mt) window.__mt.reign = reign;
}
