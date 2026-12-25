import { useEffect, useRef, useState } from 'react';
import { filmOf } from '../../data/moments';

/** Moving pictures cost data and unsettle some eyes: a still does for both. */
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator as { connection?: { saveData?: boolean } }).connection?.saveData === true;

function Layer({ id, onShown }: { id: string; onShown: () => void }) {
  const [ready, setReady] = useState(false);
  const [running, setRunning] = useState(false);
  const { film, picture } = filmOf(id);
  return <div className="film-layer" data-ready={ready} onTransitionEnd={event => { if (event.target === event.currentTarget) onShown(); }}>
    <img src={picture} alt="" fetchPriority="high" decoding="async" onLoad={() => setReady(true)} onError={() => setReady(true)}/>
    {ready && !still() && <video src={film} autoPlay muted loop playsInline preload="auto" data-running={running}
      onPlaying={() => setRunning(true)}/>}
  </div>;
}

/** Footage of an episode, filmed in the game itself. The last one stays until the next has faded in over it. */
export default function EpisodeFilm({ id }: { id: string }) {
  const [reel, setReel] = useState([id]);
  const box = useRef<HTMLDivElement>(null);
  if (reel[reel.length - 1] !== id) setReel([...reel.filter(other => other !== id).slice(-1), id]);

  useEffect(() => {
    const node = box.current;
    if (!node) return;
    // out of sight it rests
    const watch = new IntersectionObserver(([entry]) => {
      for (const film of node.querySelectorAll('video')) {
        if (entry.isIntersecting) void film.play().catch(() => undefined);
        else film.pause();
      }
    });
    watch.observe(node);
    return () => watch.disconnect();
  }, []);

  return <div className="film" ref={box} aria-hidden="true">
    {reel.map(one => <Layer key={one} id={one} onShown={() => setReel(now => now[now.length - 1] === one ? [one] : now)}/>)}
  </div>;
}
