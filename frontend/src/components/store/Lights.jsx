import { useEffect, useState } from "react";

const POS = [6, 30, 54, 78];
const rand = (a, b) => a + Math.random() * (b - a);

// Ceiling tubes that flicker, stutter and now and then burn out for a moment
export const Lights = ({ horror, onBuzz }) => {
  const [state, setState] = useState(['', '', '', '']);
  useEffect(() => {
    let live = true;
    const timers = [];
    const later = (fn, ms) => timers.push(setTimeout(() => live && fn(), ms));
    const set = (i, v) => setState((s) => s.map((x, k) => (k === i ? v : x)));
    const dead = horror ? 2 : -1;
    const next = () => {
      const i = horror && Math.random() < 0.5 ? dead : Math.floor(Math.random() * 4);
      const burn = Math.random() < (horror ? 0.35 : 0.18);
      set(i, 'stutter');
      onBuzz && onBuzz();
      if (burn) {
        later(() => set(i, 'out'), 1100);
        later(() => { set(i, 'stutter'); onBuzz && onBuzz(); }, 1100 + rand(2500, 6000));
        later(() => set(i, i === dead ? 'weak' : ''), 1100 + 7000);
      } else later(() => set(i, i === dead ? 'weak' : ''), 1200);
      later(next, horror ? rand(2500, 6000) : rand(6000, 15000));
    };
    if (dead >= 0) set(dead, 'weak');
    later(next, rand(1500, 4000));
    return () => { live = false; timers.forEach(clearTimeout); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [horror]);
  return (
    <div className="rv-lights" aria-hidden="true" data-testid="store-lights">
      {POS.map((l, i) => (
        <span key={l}>
          <span className={'rv-tube ' + state[i]} style={{ left: l + '%' }} data-testid={`store-tube-${i}`} data-state={state[i] || 'on'} />
          <span className={'rv-shade' + (state[i] === 'out' ? ' on' : '')} style={{ left: (l - 6) + '%' }} />
        </span>
      ))}
    </div>
  );
};
