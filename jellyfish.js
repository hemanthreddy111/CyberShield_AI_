import * as THREE from 'three';

export function createJellyfish() {
  return [[-4.6, 2.6, 0.34], [4.9, 3.1, 0.42], [-5.2, -1.2, 0.24], [3.0, 2.2, 0.18], [-2.8, 3.4, 0.2], [5.4, -0.4, 0.28]]
    .map(([x, y, s], n) => {
      const mat = new THREE.MeshStandardMaterial({ color: 0xff7a9c, emissive: 0xc2184b, emissiveIntensity: 0.9, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false });
      const jelly = new THREE.Group();
      const bell = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.55), mat);
      jelly.add(bell);
      const tails = Array.from({ length: 9 }, (_, i) => {
        const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 20 }, () => new THREE.Vector3())),
          new THREE.LineBasicMaterial({ color: 0xff8fab, transparent: true, opacity: 0.6 }));
        line.frustumCulled = false; jelly.add(line); return { line, a: (i / 9) * Math.PI * 2 };
      });
      jelly.scale.setScalar(s);
      const update = t => {
        const beat = Math.sin(t * 2.2 + n);
        bell.scale.set(1 - beat * 0.12, 1 + beat * 0.16, 1 - beat * 0.12);
        jelly.position.set(x + Math.sin(t * 0.3 + n) * 0.5, y + Math.sin(t * 0.55 + n * 2) * 0.45, 0.5);
        jelly.rotation.z = Math.sin(t * 0.4 + n) * 0.2;
        tails.forEach(({ line, a }) => {
          const p = line.geometry.attributes.position;
          for (let k = 0; k < 20; k++) p.setXYZ(k, Math.cos(a) * (0.75 - k * 0.018) + Math.sin(t * 2 - k * 0.45 + a) * k * 0.018, -0.1 - k * 0.17, Math.sin(a) * 0.7);
          p.needsUpdate = true;
        });
      };
      return { object: jelly, update };
    });
}
