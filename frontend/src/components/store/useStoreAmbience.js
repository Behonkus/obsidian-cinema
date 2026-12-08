import { useEffect, useRef } from "react";

// Store ambience made in the browser: fluorescent hum, air-con hiss and a soft murmur
export function useStoreAmbience(on) {
  const ref = useRef(null);
  useEffect(() => {
    if (!on) return undefined;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return undefined;
    const ctx = new Ctx();
    const master = ctx.createGain();
    master.gain.value = 0;
    master.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 1.5);
    master.connect(ctx.destination);
    [120, 240].forEach((f, i) => {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.frequency.value = f; g.gain.value = i ? 0.006 : 0.014;
      o.connect(g).connect(master); o.start();
    });
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource(); noise.buffer = buf; noise.loop = true;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 500;
    const ng = ctx.createGain(); ng.gain.value = 0.05;
    noise.connect(lp).connect(ng).connect(master); noise.start();
    ref.current = ctx;
    return () => { ref.current = null; ctx.close().catch(() => {}); };
  }, [on]);
  return ref;
}

// A short two-tone chime before PA announcements and a scanner beep at checkout
export function playTone(ctxRef, notes, type = 'sine', vol = 0.12) {
  const ctx = ctxRef.current;
  if (!ctx) return;
  notes.forEach(([freq, at, len]) => {
    const o = ctx.createOscillator(); const g = ctx.createGain();
    o.frequency.value = freq; o.type = type;
    g.gain.setValueAtTime(0, ctx.currentTime + at);
    g.gain.linearRampToValueAtTime(vol, ctx.currentTime + at + 0.02);
    g.gain.linearRampToValueAtTime(0, ctx.currentTime + at + len);
    o.connect(g).connect(ctx.destination); o.start(ctx.currentTime + at); o.stop(ctx.currentTime + at + len + 0.05);
  });
}
export const CHIME = [[659, 0, 0.5], [523, 0.45, 0.7]];
export const BEEP = [[1850, 0, 0.12]];
export const BUZZ = [[120, 0, 0.08], [118, 0.12, 0.05], [122, 0.3, 0.1], [120, 0.6, 0.06]];
export const SPOOK = [[98, 0, 1.6], [92.5, 0.4, 1.8], [138.6, 0.9, 1.4]];
