import type { Realm } from '../realm.ts';

const LINGER_MS = 20_000;

export function playOpening(realm: Realm, wakeWithMusic: () => void) {
  const scene = document.createElement('section');
  scene.id = 'opening';
  scene.setAttribute('aria-label', 'Welcome');
  const title = document.createElement('h2');
  title.textContent = 'Meepleton';
  const story = document.createElement('p');
  story.textContent = 'You are the young god of one small piece of a broken world. Four meeples have come through the gate and lit a fire. They would like some help.';
  const choices = document.createElement('div');
  choices.className = 'choices';
  const loud = document.createElement('button');
  loud.type = 'button';
  loud.className = 'loud';
  loud.textContent = 'Wake with music';
  const quiet = document.createElement('button');
  quiet.type = 'button';
  quiet.textContent = 'Wake quietly';
  choices.append(loud, quiet);
  scene.append(title, story, choices);

  let over = false;
  const end = () => {
    if (over) return;
    over = true;
    clearTimeout(timer);
    removeEventListener('pointerdown', dismiss, true);
    removeEventListener('keydown', dismiss, true);
    removeEventListener('wheel', end, true);
    document.body.classList.remove('intro');
    scene.classList.add('over');
    setTimeout(() => scene.remove(), realm.reduced ? 0 : 650);
  };
  const dismiss = (e: Event) => {
    if (e.target instanceof Node && choices.contains(e.target)) return;
    if (e instanceof KeyboardEvent && (e.key === 'Tab' || e.key === 'Shift')) return;
    end();
  };
  loud.addEventListener('click', () => {
    wakeWithMusic();
    end();
  });
  quiet.addEventListener('click', end);
  addEventListener('pointerdown', dismiss, true);
  addEventListener('keydown', dismiss, true);
  addEventListener('wheel', end, true);
  const timer = setTimeout(end, LINGER_MS);

  document.body.classList.add('intro');
  document.body.append(scene);
  realm.swoop();
}
