import { useEffect, useRef } from 'react';
import '../styles/sea.css';

// Full-page animated sea: three jellyfish and the octopus.
export default function Kraken() {
  const box = useRef();
  useEffect(() => {
    const videos = [...box.current.querySelectorAll('video')];
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) videos.forEach(v => v.pause());
    else videos.forEach(v => { v.muted = true; v.play().catch(() => {}); });
    const dim = () => { box.current.style.opacity = 1 - Math.min(scrollY / innerHeight, 1) * 0.6; };
    addEventListener('scroll', dim, { passive: true });

    // The octopus swims toward the pointer (or your finger on a phone).
    const octopus = box.current.querySelector('.octopus');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let x = 0, y = 0, targetX = 0, targetY = 0, frame;
    const follow = e => {
      targetX = e.clientX / innerWidth - 0.5;    // -0.5 (left) to 0.5 (right)
      targetY = e.clientY / innerHeight - 0.5;
    };
    const swim = () => {
      x += (targetX - x) * 0.05;                 // higher = follows faster
      y += (targetY - y) * 0.05;
      octopus.style.transform = `translate(${x * 40}vw, ${y * 30}vh) rotate(${x * 18}deg)`;
      frame = requestAnimationFrame(swim);
    };
    if (!still) { addEventListener('pointermove', follow); swim(); }
    return () => {
      removeEventListener('scroll', dim);
      removeEventListener('pointermove', follow);
      cancelAnimationFrame(frame);
    };
  }, []);
  return <div className="sea" ref={box} aria-hidden="true">
    {['one', 'two', 'three'].map(n => <video key={n} className={`jelly ${n}`} src="/jelly.mp4" autoPlay muted loop playsInline />)}
    <video className="octopus" src="/octopus.webm" autoPlay muted loop playsInline />
  </div>;
}
