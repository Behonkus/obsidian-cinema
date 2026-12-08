import { useEffect, useState } from "react";

const WHISPERS = ['...be kind... rewind...', 'you never returned it...', 'aisle 3 is closed... forever...', '...late fees... are... eternal...', 'who turned off the lights?'];
const rand = (a, b) => a + Math.random() * (b - a);

const boxEl = (id) => document.querySelector(`[data-testid="store-box-${CSS.escape(String(id))}"]`);
const visibleIds = (items) => items.map((m) => m.id).filter((id) => {
  const el = boxEl(id);
  if (!el) return false;
  const r = el.getBoundingClientRect();
  return r.right > 0 && r.left < window.innerWidth && r.bottom > 0 && r.top < window.innerHeight;
});

function flash(el, cls, ms) {
  el.classList.add(cls);
  setTimeout(() => el.classList.remove(cls), ms);
}

function eyesOn(el, ms) {
  const win = el.querySelector('.rv-box-window');
  if (!win) return;
  const eyes = document.createElement('div');
  eyes.className = 'rv-eyes';
  eyes.innerHTML = '<span></span><span></span>';
  win.appendChild(eyes);
  setTimeout(() => eyes.remove(), ms);
}

// Random spooky happenings in the Horror aisle
export const SpookyLayer = ({ items, onSpook }) => {
  const [ghost, setGhost] = useState(null);
  const [whisper, setWhisper] = useState(null);
  const [blackout, setBlackout] = useState(false);
  useEffect(() => {
    let live = true;
    const timers = [];
    const later = (fn, ms) => timers.push(setTimeout(() => live && fn(), ms));
    const events = [
      (id) => flash(boxEl(id), 'rv-shake', 1600),
      (id) => { const el = boxEl(id); el.classList.add('rv-fall'); later(() => { el.classList.remove('rv-fall'); flash(el, 'rv-pop', 700); }, rand(5000, 9000)); },
      (id) => eyesOn(boxEl(id), 4200),
      () => { setGhost({ top: rand(15, 60), dir: Math.random() < 0.5 ? 1 : -1, key: Date.now() }); later(() => setGhost(null), 7000); },
      () => { setWhisper({ text: WHISPERS[Math.floor(Math.random() * WHISPERS.length)], left: rand(10, 60), top: rand(25, 70) }); later(() => setWhisper(null), 4500); },
      (id) => {
        const spots = [...new Set([id, ...visibleIds(items).sort(() => Math.random() - 0.5).slice(0, 3)])].map((x) => {
          const r = boxEl(x).getBoundingClientRect();
          return { x: r.left + r.width / 2, y: r.top + r.height * 0.4 };
        });
        setBlackout(spots);
        later(() => setBlackout(false), 2800);
      },
    ];
    const next = () => {
      const ids = visibleIds(items);
      if (ids.length) {
        const n = Math.floor(Math.random() * events.length);
        events[n](ids[Math.floor(Math.random() * ids.length)]);
        onSpook && onSpook(n);
      }
      later(next, rand(5000, 10000));
    };
    later(next, 3000);
    return () => { live = false; timers.forEach(clearTimeout); document.querySelectorAll('.rv-eyes').forEach((e) => e.remove()); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items]);
  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden" data-testid="store-spooky-layer">
      <div className="rv-horror-tint" />
      {ghost && (
        <div key={ghost.key} className={'rv-ghost ' + (ghost.dir > 0 ? 'ltr' : 'rtl')} style={{ top: ghost.top + '%' }} data-testid="store-ghost">
          <span className="rv-ghost-eye" /><span className="rv-ghost-eye" />
        </div>
      )}
      {whisper && <p className="rv-whisper rv-marker" style={{ left: whisper.left + '%', top: whisper.top + '%' }} data-testid="store-whisper">{whisper.text}</p>}
      <div className={'rv-blackout' + (blackout ? ' on' : '')} data-testid="store-blackout" />
      {blackout && blackout.map((p, i) => (
        <div key={i} className="rv-eyes" style={{ position: 'fixed', left: p.x, top: p.y, animationDelay: i * 0.35 + 's' }} data-testid={`store-dark-eyes-${i}`}><span /><span /></div>
      ))}
    </div>
  );
};
