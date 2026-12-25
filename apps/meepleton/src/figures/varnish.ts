import type * as Three from 'three';
import type { Realm } from '../realm.ts';

const LAST_COAT = `
    float metalled = step(0.3, vGloss) * step(vGloss, 0.8);
    float glowing2 = step(0.8, vGloss);
    vec3 toEye = normalize(vViewPosition);
    vec3 bounced = reflect(-toEye, normal);
    float sky = smoothstep(-0.25, 0.8, bounced.y);
    float horizon = exp(-pow((bounced.y - 0.08) * 5.0, 2.0));
    vec3 polished = gl_FragColor.rgb * (0.62 + 0.72 * sky + 0.22 * horizon);
    #if NUM_DIR_LIGHTS > 0
      polished += directionalLights[0].color * pow(max(dot(bounced, directionalLights[0].direction), 0.0), 22.0) * 0.5 * (0.35 + diffuseColor.rgb);
    #endif
    gl_FragColor.rgb = mix(gl_FragColor.rgb * 1.08, polished, metalled);
    vec3 lit = gl_FragColor.rgb;`;

export function varnish(realm: Realm): Three.Material {
  const { THREE } = realm;
  const swatch = new THREE.Group();
  realm.part(swatch, realm.boxG(0.01, 0.01, 0.01), '#ffffff');
  realm.bake(swatch);
  const paint = ((swatch.children[0] as Three.Mesh).material as Three.Material).clone();
  paint.side = THREE.DoubleSide;
  paint.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute float gloss;\nvarying float vGloss;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGloss = gloss;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vGloss;')
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat bare = step(0.3, vGloss) * step(vGloss, 0.8);\ndiffuseColor.rgb = pow(diffuseColor.rgb, vec3(mix(0.84, 1.0, bare))) * mix(1.06, 1.12, bare);\ndiffuseColor.rgb = max(vec3(0.0), mix(vec3(dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114))), diffuseColor.rgb, 1.3));')
      .replace('vec3 lit = gl_FragColor.rgb;', LAST_COAT)
      .replace('gl_FragColor.rgb = lit;', 'gl_FragColor.rgb = mix(lit, min(vec3(1.0), diffuseColor.rgb * 1.35 + 0.08), glowing2);');
  };
  return paint;
}
