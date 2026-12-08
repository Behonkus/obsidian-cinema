import { useEffect, useRef, useState } from "react";

const img = (n) => `${process.env.PUBLIC_URL}/store/roach_${n}.webp`;
const SAYS = {
  wave: ['hi!', 'hey Joe!', 'nice apartment, Joe', "don't tell Kevin", 'free candy, huh?', "is this Joe's place?", "rent's free? we're moving in"],
  dance: ['funky towel!', "we're with the band", "party at Joe's!", 'boogie!'],
  sing: ['♪ funky towel ♪', '♪ la la la ♪', "this one's for Joe", 'thank you, thank you'],
  towel: ['FUNKY TOWEL!', 'towel, towel, towel!', 'get funky!'],
  freeze: ['...', 'you saw nothing', 'act natural'],
};
const POSES = ['wave', 'wave', 'dance', 'sing', 'towel', 'freeze'];
const CANDY_SEL = '[data-testid="store-candy-tower"], [data-testid="store-fridge-corner"], [data-testid="store-candy-rack"], [data-testid="store-basket"]';
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[Math.floor(Math.random() * a.length)];

function edgePoint() {
  const W = window.innerWidth, H = window.innerHeight, side = Math.floor(Math.random() * 4);
  if (side === 0) return { x: rand(0, W), y: -50 };
  if (side === 1) return { x: W + 50, y: rand(0, H) };
  if (side === 2) return { x: rand(0, W), y: H + 50 };
  return { x: -50, y: rand(0, H) };
}

function candySpot() {
  const rects = [...document.querySelectorAll(CANDY_SEL)].map((e) => e.getBoundingClientRect())
    .filter((r) => r.width > 0 && r.bottom > 0 && r.top < window.innerHeight);
  if (!rects.length) return null;
  const r = pick(rects);
  return { x: rand(r.left + 10, r.right - 10), y: rand(r.top + r.height * 0.4, r.bottom - 8) };
}

const Notes = () => (
  <span className="rv-notes" aria-hidden="true"><span>♪</span><span>♫</span><span>♪</span></span>
);

// One cockroach scuttling a path; may stop to wave, dance, sing, twirl a towel or freeze
function Roach({ spec, onDone }) {
  const el = useRef(null);
  const [pose, setPose] = useState(null);
  const [say, setSay] = useState(spec.say || null);
  const fast = useRef(1);
  useEffect(() => {
    const pts = spec.points;
    const segs = pts.slice(1).map((p, i) => ({ a: pts[i], b: p, len: Math.hypot(p.x - pts[i].x, p.y - pts[i].y) }));
    const total = segs.reduce((s, g) => s + g.len, 0);
    let d = 0, last = performance.now() + (spec.delay || 0), raf, until = 0, stopped = !spec.stopAt;
    if (spec.say) setTimeout(() => setSay(null), 2600);
    const place = (now, upright) => {
      let rem = d, g = segs[0];
      for (const s of segs) { if (rem <= s.len) { g = s; break; } rem -= s.len; }
      const t = g.len ? rem / g.len : 0;
      const ang = Math.atan2(g.b.y - g.a.y, g.b.x - g.a.x);
      const wob = upright ? 0 : Math.sin(now / 55) * 1.8;
      const x = g.a.x + (g.b.x - g.a.x) * t - Math.sin(ang) * wob;
      const y = g.a.y + (g.b.y - g.a.y) * t + Math.cos(ang) * wob;
      const size = upright ? spec.size * 2.2 : spec.size;
      const deg = upright ? 0 : (ang * 180) / Math.PI + 90 + Math.sin(now / 40) * 5;
      if (el.current) el.current.style.transform = `translate(${x - size / 2}px, ${y - size / 2}px) rotate(${deg}deg)`;
    };
    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      if (now < last) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (until > now) return;
      if (!stopped && d >= spec.stopAt * total) {
        stopped = true;
        const p = spec.pose;
        until = now + (p === 'freeze' ? rand(900, 1600) : rand(2200, 3600));
        if (p !== 'freeze') { setPose(p); place(now, true); }
        if (Math.random() < 0.75) setSay(pick(SAYS[p]));
        setTimeout(() => { setPose(null); setSay(null); if (p === 'freeze') fast.current = 2.6; }, until - now);
        return;
      }
      const burst = 0.55 + 0.65 * Math.abs(Math.sin(now / 130));
      d += spec.speed * fast.current * burst * dt;
      if (d >= total) { cancelAnimationFrame(raf); onDone(spec.id); return; }
      place(now, false);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const up = !!pose;
  return (
    <div ref={el} className={'rv-roach' + (up ? ' posed pose-' + pose : '')} style={{ width: up ? spec.size * 2.2 : spec.size }}
      onClick={() => { fast.current = 4; setPose(null); setSay(null); }} title="Shoo!" data-testid="store-roach" data-pose={pose || 'run'}>
      <img src={img(pose || 'top')} alt="" draggable="false" />
      {(pose === 'dance' || pose === 'sing' || pose === 'towel' || spec.notes) && <Notes />}
      {say && <span className="rv-roach-say" data-testid="store-roach-say">{say}</span>}
    </div>
  );
}

// A roach popping up from the bottom of the screen for a quick look around
function Peek({ spec, onDone }) {
  useEffect(() => { const t = setTimeout(() => onDone(spec.id), 3400); return () => clearTimeout(t); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="rv-peek" style={{ left: spec.x, width: spec.size * 2 }} data-testid="store-roach-peek">
      <img src={img('wave')} alt="" draggable="false" />
      <span className="rv-roach-say">{spec.say}</span>
    </div>
  );
}

function makeSpec(id, candy) {
  const toCandy = candy && Math.random() < 0.75;
  const points = toCandy ? [edgePoint(), candy, edgePoint()] : [edgePoint(), edgePoint()];
  const stops = toCandy ? Math.random() < 0.7 : Math.random() < 0.4;
  return { id, points, stopAt: stops ? (toCandy ? 0.5 : rand(0.3, 0.7)) : 0, pose: pick(POSES), speed: rand(170, 300), size: rand(36, 50) };
}

// Spawns cockroaches at random, mostly near the candy; now and then a conga line or a peek
export const Roaches = () => {
  const [list, setList] = useState([]);
  const nextId = useRef(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let t;
    const spawn = () => {
      const candy = candySpot();
      const roll = Math.random();
      setList((l) => {
        if (l.length >= 4) return l;
        const id = () => nextId.current++;
        if (roll < 0.08 && l.length === 0) {
          const points = [edgePoint(), candy || edgePoint(), edgePoint()];
          return [...l, ...[0, 1, 2, 3, 4].map((k) => ({ id: id(), points, delay: k * 380, speed: 190, size: 38, notes: k === 0, say: k === 0 ? "party at Joe's! follow me!" : null }))];
        }
        if (roll < 0.16) return [...l, { id: id(), peek: true, x: rand(40, window.innerWidth - 120), size: 44, say: pick(SAYS.wave) }];
        return [...l, makeSpec(id(), candy)];
      });
      t = setTimeout(spawn, candy ? rand(2500, 6000) : rand(6000, 14000));
    };
    t = setTimeout(spawn, rand(2000, 5000));
    return () => clearTimeout(t);
  }, []);
  const done = (id) => setList((l) => l.filter((r) => r.id !== id));
  return (
    <div className="pointer-events-none fixed inset-0 z-[70]" data-testid="store-roaches">
      {list.map((s) => (s.peek ? <Peek key={s.id} spec={s} onDone={done} /> : <Roach key={s.id} spec={s} onDone={done} />))}
    </div>
  );
};
