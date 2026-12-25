import type { Audio } from '../contracts.ts';
import type { Realm } from '../realm.ts';

export function connectSound(realm: Pick<Realm, 'on' | 'speed' | 'plainKey' | 'loadPref' | 'savePref'>, audio: Pick<Audio, 'on' | 'toggle'>) {
  const button = document.getElementById('sound');
  let muted = realm.loadPref('sound') === '0';
  let touched = false;

  const show = () => button?.setAttribute('aria-pressed', String(touched && !muted));
  const touch = () => {
    touched = true;
    show();
  };
  const flip = () => {
    muted = touched && !muted;
    realm.savePref('sound', muted ? 0 : 1);
    touch();
  };
  const onSwitch = (e: Event) => e.target instanceof Node && !!button?.contains(e.target);

  button?.addEventListener('click', flip);
  addEventListener('pointerdown', (e) => {
    if (!touched && !onSwitch(e)) touch();
  });
  addEventListener('keydown', (e) => {
    if (!realm.plainKey(e) || e.repeat) return;
    if (e.key.toLowerCase() === 'm') flip();
    else if (!touched && e.key !== 'Tab' && !onSwitch(e)) touch();
  });
  realm.on('frame', () => {
    const wanted = touched && !muted && realm.speed > 0;
    if (wanted !== audio.on) audio.toggle(wanted);
  });
  show();
}
