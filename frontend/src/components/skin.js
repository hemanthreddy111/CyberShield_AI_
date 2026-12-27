import * as THREE from 'three';

// Mottled wet skin, painted on a canvas so no image files are needed.
export function skinTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d'); g.fillStyle = '#1d5a66'; g.fillRect(0, 0, 512, 512);
  const tones = ['#06222b', '#3d8f98', '#0e3a47', '#6fb8b4'];
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = tones[i % 4]; g.globalAlpha = 0.25 + Math.random() * 0.4;
    g.beginPath(); g.arc(Math.random() * 512, Math.random() * 512, 1 + Math.random() ** 3 * 14, 0, 7); g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
