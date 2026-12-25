import type { Realm } from '../realm.ts';

const LINGER_MS = 6000;

export function playOpening(realm: Realm) {
  const scene = document.createElement('section');
  scene.id = 'opening';
  const title = document.createElement('h1');
  title.textContent = 'Meepleton';
  scene.append(title);

  let over = false;
  const end = () => {
    if (over) return;
    over = true;
    clearTimeout(timer);
    for (const kind of ['pointerdown', 'keydown', 'wheel']) removeEventListener(kind, end, true);
    document.body.classList.remove('intro');
    scene.classList.add('over');
    setTimeout(() => scene.remove(), realm.reduced ? 0 : 1100);
  };
  for (const kind of ['pointerdown', 'keydown', 'wheel']) addEventListener(kind, end, true);
  const timer = setTimeout(end, LINGER_MS);

  document.body.classList.add('intro');
  document.body.append(scene);
  realm.swoop();
}
