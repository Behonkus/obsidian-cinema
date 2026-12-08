import { useEffect, useRef, useState } from "react";

const TOP = `${process.env.PUBLIC_URL}/store/roach_top.webp`;
const WAVE = `${process.env.PUBLIC_URL}/store/roach_wave.webp`;
const SAYS = ['hi!', 'nice basket', 'be kind, rewind', 'free candy, huh?', "don't tell Kevin", 'love this movie'];
const CANDY_SEL = '[data-testid="store-candy-tower"], [data-testid="store-fridge-corner"], [data-testid="store-candy-rack"], [data-testid="store-basket"]';
const rand = (a, b) => a + Math.random() * (b - a);

function edgePoint() {
  const W = window.innerWidth, H = window.innerHeight, side = Math.floor(Math.random() * 4);
  if (side === 0) return { x: rand(0, W), y: -40 };
  if (side === 1) return { x: W + 40, y: rand(0, H) };
  if (side === 2) return { x: rand(0, W), y: H + 40 };
  return { x: -40, y: rand(0, H) };
}

function candySpot() {
  const rects = [...document.querySelectorAll(CANDY_SEL)].map((e) => e.getBoundingClientRect())
    .filter((r) => r.width > 0 && r.bottom > 0 && r.top < window.innerHeight);
  if (!rects.length) return null;
  const r = rects[Math.floor(Math.random() * rects.length)];
  return { x: rand(r.left + 10, r.right - 10), y: rand(r.top + r.height * 0.4, r.bottom - 8) };
}

// One cockroach scuttling along a path, sometimes stopping to wave
function Roach({ spec, onDone }) {
  const el = useRef(null);
  const [waving, setWaving] = useState(false);
  const [say, setSay] = useState(null);
  const fast = useRef(1);
  useEffect(() => {
    const pts = spec.points;
    const segs = pts.slice(1).map((p, i) => ({ a: pts[i], b: p, len: Math.hypot(p.x - pts[i].x, p.y - pts[i].y) }));
    const total = segs.reduce((s, g) => s + g.len, 0);
    let d = 0, last = performance.now(), raf, paused = 0, waved = !spec.waveAt;
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (paused > now) { raf = requestAnimationFrame(tick); return; }
      if (!waved && d >= spec.waveAt * total) {
        waved = true; setWaving(true);
        if (Math.random() < 0.6) setSay(SAYS[Math.floor(Math.random() * SAYS.length)]);
        paused = now + rand(1600, 2600);
        setTimeout(() => { setWaving(false); setSay(null); }, paused - now);
        raf = requestAnimationFrame(tick); return;
      }
      const burst = 0.6 + 0.6 * Math.abs(Math.sin(now / 140));
      d += spec.speed * fast.current * burst * dt;
      if (d >= total) { onDone(spec.id); return; }
      let rem = d, g = segs[0];
      for (const s of segs) { if (rem <= s.len) { g = s; break; } rem -= s.len; }
      const t = g.len ? rem / g.len : 0;
      const ang = Math.atan2(g.b.y - g.a.y, g.b.x - g.a.x);
      const wob = Math.sin(now / 60) * 1.6;
      const x = g.a.x + (g.b.x - g.a.x) * t - Math.sin(ang) * wob;
      const y = g.a.y + (g.b.y - g.a.y) * t + Math.cos(ang) * wob;
      const deg = (ang * 180) / Math.PI + 90 + Math.sin(now / 45) * 4;
      if (el.current) el.current.style.transform = `translate(${x - spec.size / 2}px, ${y - spec.size / 2}px) rotate(${deg}deg)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const style = waving && el.current ? { transform: el.current.style.transform.replace(/rotate\([^)]*\)/, 'rotate(0deg)') } : undefined;
  return (
    <div ref={el} className={'rv-roach' + (waving ? ' waving' : '')} style={{ width: waving ? spec.size * 1.6 : spec.size, ...style }}
      onClick={() => { fast.current = 4; setWaving(false); setSay(null); }} title="Shoo!" data-testid="store-roach">
      <img src={waving ? WAVE : TOP} alt="" draggable="false" />
      {say && <span className="rv-roach-say" data-testid="store-roach-say">{say}</span>}
    </div>
  );
}

// Spawns cockroaches at random, mostly heading for the candy
export const Roaches = () => {
  const [list, setList] = useState([]);
  const nextId = useRef(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let t;
    const spawn = () => {
      const candy = candySpot();
      setList((l) => {
        if (l.length >= 3) return l;
        const toCandy = candy && Math.random() < 0.75;
        const points = toCandy ? [edgePoint(), candy, edgePoint()] : [edgePoint(), edgePoint()];
        const waveAt = toCandy ? (Math.random() < 0.6 ? 0.5 : 0) : (Math.random() < 0.3 ? rand(0.3, 0.7) : 0);
        return [...l, { id: nextId.current++, points, waveAt, speed: rand(170, 300), size: rand(36, 50) }];
      });
      t = setTimeout(spawn, candy ? rand(2500, 6000) : rand(6000, 14000));
    };
    t = setTimeout(spawn, rand(2000, 5000));
    return () => clearTimeout(t);
  }, []);
  const done = (id) => setList((l) => l.filter((r) => r.id !== id));
  return <div className="pointer-events-none fixed inset-0 z-[70]" data-testid="store-roaches">{list.map((s) => <Roach key={s.id} spec={s} onDone={done} />)}</div>;
};
