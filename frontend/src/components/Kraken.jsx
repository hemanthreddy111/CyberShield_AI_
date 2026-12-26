import { useEffect, useRef } from 'react';
import * as THREE from 'three';

// The guardian: a procedural 3D octopus that follows the pointer.
export default function Kraken() {
  const box = useRef();
  useEffect(() => {
    const el = box.current;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene(), body = new THREE.Group();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.z = 11;
    const skin = new THREE.MeshStandardMaterial({ color: 0x8a0f35, roughness: 0.35, metalness: 0.45 });
    const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); body.add(m); return m; };
    add(new THREE.SphereGeometry(1.5, 48, 48), skin, 0, 1.2, 0).scale.set(1, 1.25, 1);
    const eye = new THREE.MeshBasicMaterial({ color: 0xff2d63 });
    [-0.55, 0.55].forEach(x => add(new THREE.SphereGeometry(0.17, 20, 20), eye, x, 0.75, 1.4));
    const arms = Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2 + 0.4, c = Math.cos(a), s = Math.sin(a);
      const pts = [[0.6, 0.1], [1.7, -1], [2.8, -1.4], [3.5, -0.8], [3.2, -0.2]]
        .map(([r, y]) => new THREE.Vector3(c * r, y, s * r * 0.7));
      const curve = new THREE.CatmullRomCurve3(pts);
      const geo = new THREE.TubeGeometry(curve, 60, 0.38, 14);
      const p = geo.attributes.position;
      for (let j = 0; j < p.count; j++) {       // taper toward the tip
        const t = Math.floor(j / 15) / 60, mid = curve.getPointAt(t);
        const v = new THREE.Vector3().fromBufferAttribute(p, j).sub(mid).multiplyScalar(1 - t * 0.93).add(mid);
        p.setXYZ(j, v.x, v.y, v.z);
      }
      return add(geo, skin, 0, 0, 0);
    });
    const ring = add(new THREE.TorusGeometry(3.1, 0.025, 8, 120), eye, 0, 0.8, -2);
    const rim = new THREE.PointLight(0xff2d63, 90); rim.position.set(-4, 3, -1);
    const key = new THREE.DirectionalLight(0xffd0da, 1.6); key.position.set(3, 4, 6);
    scene.add(body, rim, key, new THREE.AmbientLight(0x551122, 1.5));
    let mx = 0, frame;
    const move = e => { mx = e.clientX / innerWidth - 0.5; };
    const size = () => { renderer.setSize(el.clientWidth, el.clientHeight); camera.aspect = el.clientWidth / el.clientHeight; camera.updateProjectionMatrix(); };
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const draw = (ms = 0) => {
      const t = still ? 0 : ms / 1000;
      body.rotation.y += (mx * 0.9 - body.rotation.y) * 0.05;
      body.position.y = Math.sin(t) * 0.15;
      arms.forEach((m, i) => { m.rotation.z = Math.sin(t * 1.3 + i) * 0.05; });
      ring.rotation.z = t * 0.1;
      renderer.render(scene, camera);
      frame = requestAnimationFrame(draw);
    };
    size(); draw();
    addEventListener('resize', size); addEventListener('pointermove', move);
    return () => { cancelAnimationFrame(frame); removeEventListener('resize', size); removeEventListener('pointermove', move); renderer.dispose(); el.replaceChildren(); };
  }, []);
  return <div className="kraken" ref={box} aria-hidden="true" />;
}
