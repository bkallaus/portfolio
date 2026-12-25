import type * as Three from 'three';
import type { Building, Realm } from '../realm.ts';

export type Scar = { show(harm: number, ember: number): void; heal(): void; dispose(): void; readonly worn: boolean };

type Wound = { uHarm: { value: number }; uEmber: { value: number }; uTall: { value: number }; uSeed: { value: number } };

const VERTEX = `varying vec3 vWound;
varying float vHigh;
uniform float uTall;
`;
const PLACE = `#include <begin_vertex>
vec4 woundAt = modelMatrix * vec4(transformed, 1.0);
vWound = woundAt.xyz;
vHigh = clamp(woundAt.y / uTall, 0.0, 1.0);`;
const FRAGMENT = `varying vec3 vWound;
varying float vHigh;
uniform float uHarm;
uniform float uEmber;
uniform float uSeed;
float woundHash(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719)) + uSeed) * 43758.5453); }
float woundNoise(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(woundHash(i), woundHash(i + vec3(1, 0, 0)), f.x), mix(woundHash(i + vec3(0, 1, 0)), woundHash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(woundHash(i + vec3(0, 0, 1)), woundHash(i + vec3(1, 0, 1)), f.x), mix(woundHash(i + vec3(0, 1, 1)), woundHash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
`;
const BURN = `
float grit = woundNoise(vWound * 4.2) * 0.68 + woundNoise(vWound * 11.0) * 0.32;
float gone = smoothstep(0.3, 1.0, uHarm) * (0.24 + 0.52 * vHigh);
if (grit < gone) discard;
float rim = 1.0 - smoothstep(0.0, 0.07, grit - gone);
if (gone < 0.02) rim = 0.0;
float soot = clamp(uHarm * 1.5 * (0.25 + 0.95 * vHigh) * (0.45 + 0.95 * grit), 0.0, 0.88);
#include <dithering_fragment>
gl_FragColor.rgb = mix(gl_FragColor.rgb, gl_FragColor.rgb * 0.2 + vec3(0.045, 0.035, 0.032), soot);
if (!gl_FrontFacing) gl_FragColor.rgb = gl_FragColor.rgb * 0.3 + vec3(0.03, 0.02, 0.015);
gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(vec3(0.07, 0.05, 0.045), vec3(1.0, 0.42, 0.1), uEmber), rim * 0.95);
gl_FragColor.rgb += vec3(0.5, 0.16, 0.03) * uEmber * smoothstep(0.62, 0.9, grit) * soot;`;

export function createScar(realm: Realm, b: Building): Scar {
  const { THREE } = realm;
  const wound: Wound = { uHarm: { value: 0 }, uEmber: { value: 0 }, uTall: { value: Math.max(0.6, b.roofTop ?? 1) }, uSeed: { value: (b.id * 7.31) % 19 } };
  const swaps = new Map<Three.Material, Three.Material>();
  const dressed: { mesh: Three.Mesh; was: Three.Material }[] = [];

  function wounded(was: Three.Material): Three.Material {
    let made = swaps.get(was);
    if (!made) {
      made = was.clone();
      made.side = THREE.DoubleSide;
      const inner = was.onBeforeCompile;
      made.onBeforeCompile = (shader, renderer) => {
        inner.call(was, shader, renderer);
        Object.assign(shader.uniforms, wound);
        shader.vertexShader = VERTEX + shader.vertexShader.replace('#include <begin_vertex>', PLACE);
        shader.fragmentShader = FRAGMENT + shader.fragmentShader.replace('#include <dithering_fragment>', BURN);
      };
      const kind = `scarred ${inner.toString()}`;
      made.customProgramCacheKey = () => kind;
      swaps.set(was, made);
    }
    return made;
  }

  function dress(): void {
    b.g.traverse((part) => {
      const mesh = part as Three.Mesh;
      if (!mesh.isMesh || Array.isArray(mesh.material) || mesh.material.type !== 'MeshToonMaterial') return;
      dressed.push({ mesh, was: mesh.material });
      mesh.material = wounded(mesh.material);
    });
  }

  function heal(): void {
    for (const { mesh, was } of dressed) mesh.material = was;
    dressed.length = 0;
  }

  return {
    get worn() {
      return dressed.length > 0;
    },
    show(harm, ember) {
      if (dressed.length && !dressed[0].mesh.parent) dressed.length = 0;
      if (!dressed.length) dress();
      wound.uHarm.value = harm;
      wound.uEmber.value = ember;
    },
    heal,
    dispose() {
      heal();
      for (const material of swaps.values()) material.dispose();
      swaps.clear();
    },
  };
}
