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
    return () => removeEventListener('scroll', dim);
  }, []);
  return <div className="sea" ref={box} aria-hidden="true">
    {['one', 'two', 'three'].map(n => <video key={n} className={`jelly ${n}`} src="/jelly.mp4" autoPlay muted loop playsInline />)}
    <video className="octopus" src="/octopus.webm" autoPlay muted loop playsInline />
  </div>;
}
