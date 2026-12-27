import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { skinTexture } from './skin';

const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);

function limb(points, width, skinParts, suckerParts) {
  const curve = new THREE.CatmullRomCurve3(points), radius = t => width * (1 - t) ** 0.8 + 0.025;
  const geo = new THREE.TubeGeometry(curve, 140, 1, 20), p = geo.attributes.position, v = V();
  for (let j = 0; j < p.count; j++) {
    const t = Math.floor(j / 21) / 140, mid = curve.getPointAt(t);
    const rings = 1 + 0.05 * Math.sin(t * 260);          // creased skin
    v.fromBufferAttribute(p, j).sub(mid).multiplyScalar(radius(t) * rings).add(mid);
    p.setXYZ(j, v.x, v.y, v.z);
  }
  geo.computeVertexNormals(); skinParts.push(geo);
  if (width < 0.35) return;
  const front = V(0, -0.3, 1).normalize(), dummy = new THREE.Object3D();
  for (let k = 6; k < 44; k++) {
    const t = k / 46, r = radius(t), along = curve.getTangentAt(t);
    const out = front.clone().addScaledVector(along, -along.dot(front)).normalize();
    dummy.position.copy(curve.getPointAt(t)).addScaledVector(out, r * 0.93);
    dummy.lookAt(dummy.position.clone().add(out)); dummy.scale.setScalar(r * 0.3); dummy.updateMatrix();
    suckerParts.push(new THREE.TorusGeometry(1, 0.4, 8, 16).applyMatrix4(dummy.matrix));
  }
}

// An arm that sweeps outward, then winds into a spiral.
function arm(side, cx, cy, size, turns, z) {
  const pts = [V(side * 0.4, 0.4), V(side * 1.1, -0.8, z * 0.4), V(side * (cx * 0.6), cy - size * 0.7, z)];
  for (let i = 0; i <= 14; i++) {
    const f = i / 14, a = -Math.PI / 2 + f * Math.PI * 2 * turns, r = size * (1 - f * 0.78);
    pts.push(V(side * (cx + Math.cos(a) * r), cy + Math.sin(a) * r, z + f * 0.4));
  }
  return pts;
}

export function createOctopus(time) {
  const map = skinTexture(); map.repeat.set(3, 1);
  const skin = new THREE.MeshPhysicalMaterial({ map, bumpMap: map, bumpScale: 6, roughness: 0.4, clearcoat: 0.9, clearcoatRoughness: 0.22 });
  const pale = new THREE.MeshPhysicalMaterial({ color: 0xc96a80, roughness: 0.35, clearcoat: 1 });
  [skin, pale].forEach(m => m.onBeforeCompile = shader => {   // tentacles ripple on the GPU
    shader.uniforms.uTime = time;
    shader.vertexShader = 'uniform float uTime;\n' + shader.vertexShader.replace('#include <begin_vertex>',
      `#include <begin_vertex>
       float reach = smoothstep(1.2, 4.5, length(position.xy - vec2(0.0, 0.8))) * step(position.y, 1.0);
       transformed.x += sin(uTime * 1.2 + position.y * 1.7) * 0.16 * reach;
       transformed.y += cos(uTime + position.x * 1.5) * 0.14 * reach;`);
  });

  const skinParts = [], suckers = [];
  [-1, 1].forEach(s => {
    limb(arm(s, 3.9, 0.7, 1.15, 1.25, -0.6), 0.55, skinParts, suckers);
    limb(arm(s, 4.3, -2.0, 1.1, 1.15, 0.2), 0.55, skinParts, suckers);
    limb(arm(s, 2.3, -2.9, 0.95, 1.1, 0.9), 0.5, skinParts, suckers);
    limb(arm(s, 1.9, -0.9, 0.7, 1.3, -1.4), 0.42, skinParts, suckers);
  });
  for (let i = -3; i <= 3; i++) {                           // face tendrils
    const x = i * 0.22, len = 3.4 - Math.abs(i) * 0.35;
    limb([V(x, 0.6, 1.1), V(x * 1.4, -0.3, 1.6), V(x * 1.9 + 0.2, -len * 0.55, 1.4),
      V(x * 2.2 - 0.2, -len * 0.85, 1.7), V(x * 2.8 + Math.sign(i || 1) * 0.3, -len * 0.8, 1.8)], 0.22, skinParts, suckers);
  }

  const head = new THREE.SphereGeometry(1.5, 160, 160), hp = head.attributes.position, v = V();
  for (let i = 0; i < hp.count; i++) {
    v.fromBufferAttribute(hp, i);
    const up = Math.max(v.y / 1.5, 0), brow = Math.exp(-((v.y + 0.15) ** 2) * 14) * Math.max(v.z, 0) * 0.14;
    const wrinkle = 0.035 * Math.sin(v.x * 9 + Math.sin(v.y * 5)) * Math.sin(v.y * 7) + 0.012 * Math.sin(v.z * 23) * Math.sin(v.x * 19);
    v.multiplyScalar(1 + wrinkle + brow);
    hp.setXYZ(i, v.x * (1 + up * 0.12), v.y * (1 + up * 0.45) + 1.3, v.z - up * up * 0.7);
  }
  head.computeVertexNormals(); skinParts.push(head);

  const group = new THREE.Group();
  group.add(new THREE.Mesh(mergeGeometries(skinParts), skin), new THREE.Mesh(mergeGeometries(suckers), pale));
  const iris = new THREE.MeshStandardMaterial({ color: 0xff5a36, emissive: 0xff2a1a, emissiveIntensity: 2.2 });
  [-1, 1].forEach(s => {
    const ball = (r, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 32), mat); m.position.set(x, y, z); group.add(m); return m; };
    ball(0.25, iris, s * 0.66, 0.93, 1.38).scale.set(1.2, 0.8, 0.8);
    ball(0.09, new THREE.MeshBasicMaterial({ color: 0x100004 }), s * 0.65, 0.93, 1.59).scale.set(0.45, 1.5, 0.6);
    const lid = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.55, 8, 16), skin);
    lid.position.set(s * 0.65, 1.15, 1.45); lid.rotation.z = Math.PI / 2 + s * 0.4; group.add(lid);
  });
  return group;
}
