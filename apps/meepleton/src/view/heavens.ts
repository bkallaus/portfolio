import type { Realm } from '../realm.ts';
import { sculptBrokenWorld } from '../scenery/brokenWorld.ts';
import { calmSky, readSkylight } from '../scenery/skylight.ts';

const FAR = -196;
const FLATTEN = 3;

export function hangBrokenWorld(realm: Realm) {
  const light = calmSky();
  const { hung, shine } = sculptBrokenWorld(realm, light);
  const offset = new realm.THREE.Vector3();
  let last = performance.now();
  realm.scene.add(hung);
  return () => {
    const now = performance.now();
    const raw = Math.min(0.05, (now - last) / 1000);
    last = now;
    const { camera, weather } = realm;
    const wide = camera.right / camera.top;
    const size = camera.top * Math.min(0.29, wide * 0.36);
    hung.visible = weather.wet < 0.97;
    hung.scale.set(size, size, FLATTEN);
    hung.quaternion.copy(camera.quaternion);
    offset.set(camera.right * (wide < 1 ? 0.42 : 0.56), camera.top * 0.54, FAR).applyQuaternion(camera.quaternion);
    hung.position.copy(camera.position).add(offset);
    readSkylight(realm.dayT(), realm.nightF, weather.wet, light);
    shine(raw);
  };
}
