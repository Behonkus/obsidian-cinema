import { useCallback, useEffect, useRef, useState } from "react";

const img = (n) => `${process.env.PUBLIC_URL}/store/roach_${n}.webp`;
const BEAT = 60 / 112;
const BARS = 6;
const SINGERS = ['sing', 'dance', 'towel', 'sing', 'towel', 'dance', 'sing'];
const CHANTS = ['FUNKY TOWEL!', 'Ooh! Ooh!', 'FUNKY TOWEL!', 'Get down, Joe!', 'FUNKY TOWEL!', 'FUNKY TOWEL!!!'];
const ENCORE_CHANTS = ['ONE MORE TIME!', 'FUNKY TOWEL!', 'Louder, Joe!', 'FUNKY TOWEL!', 'Goodnight, Retro Video!', 'FUNKY TOWEL!!!'];
const BASS = [82.4, 0, 82.4, 98, 0, 110, 0, 82.4, 0, 146.8, 0, 123.5, 110, 0, 98, 0];

// An original funk groove made in the browser, with the roaches chanting along
function playGroove(ctxRef, chants) {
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
  const timers = chants.map((c, bar) => setTimeout(() => {
    if (!alive || !window.speechSynthesis) return;
    const u = new SpeechSynthesisUtterance(c.replace(/!+/g, '!'));
    const v = voices(); if (v.length) u.voice = v[bar % v.length];
    u.pitch = 1.6 + (bar % 2) * 0.4; u.rate = 1.15; u.volume = 1;
    window.speechSynthesis.speak(u);
  }, 600 + bar * 4 * BEAT * 1000));
  return () => { alive = false; timers.forEach(clearTimeout); window.speechSynthesis && window.speechSynthesis.cancel(); try { out.disconnect(); } catch { /* already gone */ } };
}

// A crowd roar: filtered noise swell plus scattered claps and "encore!" shouts
function crowdCheer(ctxRef, whistles) {
  const ctx = ctxRef && ctxRef.current;
  if (ctx) {
    const len = 2.2, buf = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / d.length);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 0.6;
    const g = ctx.createGain(); g.gain.value = 0.35;
    src.connect(bp).connect(g).connect(ctx.destination); src.start();
    for (let k = 0; k < 18; k++) {
      const c = ctx.createBufferSource(); c.buffer = buf; const cg = ctx.createGain(); const hp = ctx.createBiquadFilter();
      hp.type = 'highpass'; hp.frequency.value = 1800; cg.gain.value = 0.25;
      c.connect(hp).connect(cg).connect(ctx.destination); const at = ctx.currentTime + Math.random() * 1.8; c.start(at, Math.random(), 0.04);
    }
    if (whistles) [0, 0.5, 1.1].forEach((t) => { const o = ctx.createOscillator(); const wg = ctx.createGain(); o.frequency.setValueAtTime(1400, ctx.currentTime + t); o.frequency.exponentialRampToValueAtTime(2600, ctx.currentTime + t + 0.25); o.frequency.exponentialRampToValueAtTime(1500, ctx.currentTime + t + 0.5); wg.gain.setValueAtTime(0.06, ctx.currentTime + t); wg.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.55); o.connect(wg).connect(ctx.destination); o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.6); });
    if (window.speechSynthesis) (whistles ? ['Bravo!', 'Bravo!'] : ['Encore!', 'Encore!']).forEach((w, i) => { const u = new SpeechSynthesisUtterance(w); u.pitch = 0.8 + i * 0.6; u.rate = 1.1; window.speechSynthesis.speak(u); });
  }
}

// After the show: the crowd wants more
const EncoreOffer = ({ onEncore }) => (
  <div className="absolute left-0 right-0 bottom-full h-[230px] z-30 flex flex-col items-center justify-center gap-3 pointer-events-none" data-testid="store-encore-offer">
    <div className="relative w-full h-12 pointer-events-none" aria-hidden="true">
      {['ENCORE!', 'MORE!', 'ENCORE!', 'FUNKY TOWEL!', 'ENCORE!', 'WE LOVE YOU!'].map((t, i) => (
        <span key={i} className="rv-crowd-shout rv-logo" style={{ left: 8 + i * 15 + '%', animationDelay: i * 0.35 + 's' }}>{t}</span>
      ))}
    </div>
    <button type="button" onClick={onEncore} className="rv-encore-btn rv-logo" data-testid="store-encore-btn">ENCORE!</button>
    <p className="text-[11px] text-white/70">The crowd goes wild. Bring them back for one more round?</p>
  </div>
);

const prop = (n) => `${process.env.PUBLIC_URL}/store/prop_${n}.webp`;
const CHEERS = ['Kevin: BRAVO! BRAVO!', 'Gail: *sniff* ...beautiful', "Rod: I've seen it four times", 'Big Mike: ENCORE! ...oh, we did that', 'Dana: Bring back the towel guy!', 'Tiffani: Best. Shift. Ever.'];
const THROWS = Array.from({ length: 30 }, (_, i) => {
  const r = (k) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
  return { kind: i % 3 === 0 ? 'towel' : 'rose', left: 4 + r(1) * 90, top: 2 + r(2) * 55, sx: (r(3) - 0.5) * 900, delay: r(4) * 2.4, spin: (r(5) - 0.5) * 1080, size: i % 3 === 0 ? 70 : 92, rest: (r(6) - 0.5) * 70 };
});

// Standing ovation after the encore: staff and roaches throw roses and towels onto the wall
const Ovation = () => (
  <div className="absolute inset-0 pointer-events-none z-30" data-testid="store-ovation">
    <div className="absolute left-0 right-0 bottom-full h-[230px] overflow-hidden">
      <div className="rv-choir-marquee rv-logo">♪ STANDING OVATION! THANK YOU, RETRO VIDEO! ♪</div>
      <div className="rv-choir-row up">
        {SINGERS.map((p, i) => (
          <div key={i} className="rv-choir-singer rv-bow" style={{ animationDelay: i * 0.08 + 's' }}><img src={img(i % 2 ? 'wave' : p)} alt="" draggable="false" /></div>
        ))}
      </div>
    </div>
    {THROWS.map((t, i) => (
      <img key={i} src={prop(t.kind)} alt="" className="rv-throw" data-testid={`store-throw-${t.kind}`}
        style={{ left: t.left + '%', top: t.top + '%', width: t.size, '--sx': t.sx + 'px', '--spin': t.spin + 'deg', '--rest': t.rest + 'deg', animationDelay: t.delay + 's, 6s' }} />
    ))}
    <div className="absolute inset-x-0 top-14 flex justify-center gap-3 flex-wrap px-6 z-10">
      {CHEERS.map((c, i) => <span key={i} className="rv-cheer rv-marker" style={{ animationDelay: 0.3 + i * 0.45 + 's' }}>{c}</span>)}
    </div>
  </div>
);

export function useRoachChoir(audio) {
  const [show, setShow] = useState(null);
  const stop = useRef(null);
  const live = useRef(false);
  const [offer, setOffer] = useState(false);
  const [ovation, setOvation] = useState(null);
  const start = useCallback((encore = false) => {
    if (live.current) return;
    live.current = true;
    setOffer(false);
    stop.current && stop.current();
    stop.current = playGroove(audio, encore ? ENCORE_CHANTS : CHANTS);
    setShow({ bar: 0, key: Date.now(), encore });
  }, [audio]);
  const encore = useCallback(() => { setOffer(false); crowdCheer(audio); setTimeout(() => { live.current = false; start(true); }, 900); }, [audio, start]);
  useEffect(() => {
    if (!show) return undefined;
    const t = setInterval(() => setShow((s) => (s && s.bar < BARS ? { ...s, bar: s.bar + 1 } : s)), 4 * BEAT * 1000);
    const end = setTimeout(() => {
      const wasEncore = show && show.encore;
      setShow(null);
      if (wasEncore) { setOvation(Date.now()); crowdCheer(audio, true); setTimeout(() => { setOvation(null); live.current = false; }, 7000); return; }
      setOffer(true);
      setTimeout(() => { setOffer((o) => { if (o) live.current = false; return false; }); }, 8000);
    }, (BARS * 4 * BEAT + 1.2) * 1000);
    return () => { clearInterval(t); clearTimeout(end); };
  }, [show?.key]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => stop.current && stop.current(), []);
  useEffect(() => {
    let t = setTimeout(function next() { start(); t = setTimeout(next, 60000 + Math.random() * 30000); }, 8000);
    return () => clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return { show, offer, ovation, encore, start: () => start(false) };
}

// The choir row that rises from behind the New Release wall
export const RoachChoir = ({ show, offer, ovation, onEncore }) => {
  if (ovation) return <Ovation key={ovation} />;
  if (offer) return <EncoreOffer onEncore={onEncore} />;
  if (!show) return null;
  const chants = show.encore ? ENCORE_CHANTS : CHANTS;
  const ending = show.bar >= BARS;
  return (
    <>
      <div className="rv-disco" aria-hidden="true" data-testid="store-choir-lights" />
      <div className="absolute left-0 right-0 bottom-full h-[230px] overflow-hidden pointer-events-none z-30" data-testid="store-roach-choir">
        <div className="rv-choir-marquee rv-logo">{show.encore ? '♪ BY POPULAR DEMAND: ONE MORE ROUND! ♪' : '♪ LIVE ON THE NEW RELEASE WALL: THE ROACH CHOIR ♪'}</div>
        {!ending && <p key={show.bar} className="rv-choir-chant rv-logo" data-testid="store-choir-chant">{chants[show.bar]}</p>}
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
