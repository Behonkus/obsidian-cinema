import { useCallback, useEffect, useRef, useState } from "react";

const img = (n) => `${process.env.PUBLIC_URL}/store/roach_${n}.webp`;
const BEAT = 60 / 112;
const BARS = 6;
const SINGERS = ['sing', 'dance', 'towel', 'sing', 'towel', 'dance', 'sing'];
const CHANTS = ['FUNKY TOWEL!', 'Ooh! Ooh!', 'FUNKY TOWEL!', 'Get down, Joe!', 'FUNKY TOWEL!', 'FUNKY TOWEL!!!'];
const BASS = [82.4, 0, 82.4, 98, 0, 110, 0, 82.4, 0, 146.8, 0, 123.5, 110, 0, 98, 0];

// An original funk groove made in the browser, with the roaches chanting along
function playGroove(ctxRef) {
  const ctx = ctxRef && ctxRef.current;
  if (!ctx) return () => {};
  const out = ctx.createGain(); out.gain.value = 0.22; out.connect(ctx.destination);
  const t0 = ctx.currentTime + 0.6;
  const noise = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate);
  const nd = noise.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = (Math.random() * 2 - 1) * (1 - i / nd.length);
  const hit = (at, f, len, type, vol, slide) => {
    const o = ctx.createOscillator(); const g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, at); if (slide) o.frequency.exponentialRampToValueAtTime(slide, at + len);
    g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.001, at + len);
    o.connect(g).connect(out); o.start(at); o.stop(at + len + 0.05);
  };
  const snare = (at, vol = 0.5) => {
    const s = ctx.createBufferSource(); s.buffer = noise; const g = ctx.createGain(); const hp = ctx.createBiquadFilter();
    hp.type = 'highpass'; hp.frequency.value = 1200; g.gain.value = vol; s.connect(hp).connect(g).connect(out); s.start(at);
  };
  for (let bar = 0; bar < BARS; bar++) {
    for (let s = 0; s < 16; s++) {
      const at = t0 + (bar * 16 + s) * BEAT / 4;
      if (BASS[s]) hit(at, BASS[s], BEAT / 4 * 0.9, 'sawtooth', 0.35);
      if (s % 8 === 0) hit(at, 120, 0.25, 'sine', 0.9, 45);
      if (s % 8 === 4) snare(at);
      if (s % 2 === 1) snare(at, 0.08);
    }
    [[329.6, 392], [349.2, 440]].forEach(([a, b], k) => { const at = t0 + bar * 4 * BEAT + (k * 2 + 1.5) * BEAT; hit(at, a, 0.18, 'square', 0.05); hit(at, b, 0.18, 'square', 0.05); });
  }
  let alive = true;
  const voices = () => (window.speechSynthesis ? window.speechSynthesis.getVoices() : []);
  const timers = CHANTS.map((c, bar) => setTimeout(() => {
    if (!alive || !window.speechSynthesis) return;
    const u = new SpeechSynthesisUtterance(c.replace(/!+/g, '!'));
    const v = voices(); if (v.length) u.voice = v[bar % v.length];
    u.pitch = 1.6 + (bar % 2) * 0.4; u.rate = 1.15; u.volume = 1;
    window.speechSynthesis.speak(u);
  }, 600 + bar * 4 * BEAT * 1000));
  return () => { alive = false; timers.forEach(clearTimeout); window.speechSynthesis && window.speechSynthesis.cancel(); try { out.disconnect(); } catch { /* already gone */ } };
}

export function useRoachChoir(audio) {
  const [show, setShow] = useState(null);
  const stop = useRef(null);
  const live = useRef(false);
  const start = useCallback(() => {
    if (live.current) return;
    live.current = true;
    stop.current = playGroove(audio);
    setShow({ bar: 0, key: Date.now() });
  }, [audio]);
  useEffect(() => {
    if (!show) return undefined;
    const t = setInterval(() => setShow((s) => (s && s.bar < BARS ? { ...s, bar: s.bar + 1 } : s)), 4 * BEAT * 1000);
    const end = setTimeout(() => { live.current = false; setShow(null); }, (BARS * 4 * BEAT + 1.2) * 1000);
    return () => { clearInterval(t); clearTimeout(end); };
  }, [show?.key]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => stop.current && stop.current(), []);
  useEffect(() => {
    let t = setTimeout(function next() { start(); t = setTimeout(next, 60000 + Math.random() * 30000); }, 8000);
    return () => clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return { show, start };
}

// The choir row that rises from behind the New Release wall
export const RoachChoir = ({ show }) => {
  if (!show) return null;
  const ending = show.bar >= BARS;
  return (
    <>
      <div className="rv-disco" aria-hidden="true" data-testid="store-choir-lights" />
      <div className="absolute left-0 right-0 bottom-full h-[230px] overflow-hidden pointer-events-none z-30" data-testid="store-roach-choir">
        <div className="rv-choir-marquee rv-logo">♪ LIVE ON THE NEW RELEASE WALL: THE ROACH CHOIR ♪</div>
        {!ending && <p key={show.bar} className="rv-choir-chant rv-logo" data-testid="store-choir-chant">{CHANTS[show.bar]}</p>}
        <div className={'rv-choir-row ' + (ending ? 'down' : 'up')} style={{ '--beat': BEAT + 's' }}>
          {SINGERS.map((p, i) => (
            <div key={i} className={'rv-choir-singer pose-' + p} style={{ animationDelay: (i % 2) * (BEAT / 2) + 's' }}>
              <img src={img(show.bar % 2 && p === 'dance' ? 'wave' : p)} alt="" draggable="false" />
            </div>
          ))}
        </div>
      </div>
    </>
  );
};
