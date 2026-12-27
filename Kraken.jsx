import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { createOctopus } from './octopus';
import { createJellyfish } from './jellyfish';

const FADE = 'radial-gradient(ellipse 70% 68% at center, #000 68%, transparent 100%)';

export default function Kraken() {
  const box = useRef();
  useEffect(() => {
    const el = box.current;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true }); } catch { return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0c0206);
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    const time = { value: 0 }, octopus = createOctopus(time), jellies = createJellyfish();
    const rim = new THREE.PointLight(0xff2d63, 160); rim.position.set(-5, 3, -2.5);
    const rim2 = new THREE.PointLight(0x9b1b5a, 130); rim2.position.set(5, 1, -2.5);
    const key = new THREE.DirectionalLight(0xffe0e6, 1.8); key.position.set(1, 5, 5);
    const dots = new THREE.Points(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 700 }, () =>
      new THREE.Vector3((Math.random() - 0.5) * 18, (Math.random() - 0.5) * 14, -2 - Math.random() * 5))),
      new THREE.PointsMaterial({ color: 0xff9bb4, size: 0.04, transparent: true, opacity: 0.8 }));
    scene.add(octopus, dots, rim, rim2, key, new THREE.AmbientLight(0x4a1224, 1.3), ...jellies.map(j => j.object));

    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(new UnrealBloomPass(new THREE.Vector2(512, 512), 0.65, 0.6, 0.55));
    composer.addPass(new OutputPass());

    let mx = 0, frame;
    const move = e => { mx = e.clientX / innerWidth - 0.5; };
    const size = () => {
      const w = el.clientWidth, h = el.clientHeight;
      renderer.setSize(w, h); composer.setSize(w, h);
      camera.aspect = w / h; camera.position.set(0, 0, Math.max(12.5, 14 / camera.aspect)); camera.updateProjectionMatrix();
    };
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const draw = (ms = 0) => {
      const t = still ? 0 : ms / 1000;
      time.value = t;
      octopus.rotation.y += (mx * 0.6 - octopus.rotation.y) * 0.04;
      octopus.position.y = Math.sin(t * 0.7) * 0.15;
      dots.rotation.z = t * 0.01;
      jellies.forEach(j => j.update(t));
      composer.render();
      frame = requestAnimationFrame(draw);
    };
    size(); draw();
    addEventListener('resize', size); addEventListener('pointermove', move);
    return () => { cancelAnimationFrame(frame); removeEventListener('resize', size); removeEventListener('pointermove', move); composer.dispose(); renderer.dispose(); el.replaceChildren(); };
  }, []);
  return <div className="kraken" ref={box} aria-hidden="true" style={{ maskImage: FADE, WebkitMaskImage: FADE }} />;
}
