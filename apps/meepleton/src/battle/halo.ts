import type * as Three from 'three';
import type { Realm } from '../realm.ts';

type PixelShade = (distance: number, i: number, j: number) => number;
type Discs = { glow: Three.Texture; scorch: Three.Texture };

const discsByRealm = new WeakMap<Realm, Discs>();

function pixelDisc(realm: Realm, size: number, ink: string, shade: PixelShade): Three.Texture {
  const { THREE } = realm, canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const pen = canvas.getContext('2d'), middle = (size - 1) / 2;
  pen.fillStyle = ink;
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      pen.globalAlpha = shade(Math.hypot(i - middle, j - middle) / (size / 2), i, j);
      pen.fillRect(i, j, 1, 1);
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.magFilter = texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  return texture;
}

function discs(realm: Realm): Discs {
  let made = discsByRealm.get(realm);
  if (!made) {
    made = {
      glow: pixelDisc(realm, 16, '#ffffff', (d) => (d < 0.3 ? 0.62 : d < 0.55 ? 0.36 : d < 0.78 ? 0.18 : d < 1 ? 0.07 : 0)),
      scorch: pixelDisc(realm, 18, '#1b1426', (d, i, j) => {
        const ragged = d + (realm.hash(i, j, 77) - 0.5) * 0.42;
        return ragged < 0.34 ? 0.85 : ragged < 0.62 ? 0.6 : ragged < 0.86 ? 0.3 : 0;
      }),
    };
    discsByRealm.set(realm, made);
  }
  return made;
}

export function glowMaterial(realm: Realm, color: string, opacity: number): Three.SpriteMaterial {
  const { THREE } = realm;
  return new THREE.SpriteMaterial({ map: discs(realm).glow, color, opacity, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
}

export function scorchMaterial(realm: Realm): Three.MeshBasicMaterial {
  return new realm.THREE.MeshBasicMaterial({ map: discs(realm).scorch, transparent: true, depthWrite: false });
}
