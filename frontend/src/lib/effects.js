import { useEffect, useRef, useState } from "react";
import { tr } from "@/lib/i18n";

export const EFFECTS_KEY = 'obsidian_cinema_effects';
export const LITE_THRESHOLD = 3000;

export const getEffectsPref = () => localStorage.getItem(EFFECTS_KEY) || 'auto';
export const setEffectsPref = (v) => localStorage.setItem(EFFECTS_KEY, v);

export const GLOW_KEY = 'obsidian_cinema_glow';
export const GLOW_DEFAULT = 50;
export const getGlowPref = () => { const v = Number(localStorage.getItem(GLOW_KEY)); return localStorage.getItem(GLOW_KEY) === null || Number.isNaN(v) ? GLOW_DEFAULT : v; };
export const setGlowPref = (v) => localStorage.setItem(GLOW_KEY, String(v));
// 0 = off, 50 = soft, 100 = vivid (1.5x the 1.7.4 glow)
export const glowFactor = (v) => (v / 100) * 1.5;

export const FLIP_KEY = 'obsidian_cinema_card_flip';
export const FLIP_MODES = [{ id: 'both', label: tr("Both") }, { id: 'in', label: tr("Opening") }, { id: 'out', label: tr("Closing") }, { id: 'off', label: tr("Off") }];
export const getFlipMode = () => { const v = localStorage.getItem(FLIP_KEY); return v === 'off' || v === 'in' || v === 'out' ? v : 'both'; };
export const setFlipMode = (v) => localStorage.setItem(FLIP_KEY, v);
export const FLIP_SPEED_KEY = 'obsidian_cinema_card_flip_speed';
export const FLIP_SPEEDS = [{ id: 'quick', label: tr("Quick"), factor: 0.6 }, { id: 'normal', label: tr("Normal"), factor: 1 }, { id: 'slow', label: tr("Slow"), factor: 1.6 }];
export const getFlipSpeed = () => localStorage.getItem(FLIP_SPEED_KEY) || 'normal';
export const setFlipSpeed = (v) => localStorage.setItem(FLIP_SPEED_KEY, v);
export const FLIP_STYLE_KEY = 'obsidian_cinema_card_open_style';
export const FLIP_STYLES = [{ id: 'flip', label: tr("Flip") }, { id: 'zoom', label: tr("Zoom-pop") }, { id: 'slide', label: tr("Slide-up") }];
export const getFlipStyle = () => { const v = localStorage.getItem(FLIP_STYLE_KEY); return v === 'zoom' || v === 'slide' ? v : 'flip'; };
export const setFlipStyle = (v) => localStorage.setItem(FLIP_STYLE_KEY, v);
export const flipFactor = () => (FLIP_SPEEDS.find(s => s.id === getFlipSpeed()) || FLIP_SPEEDS[1]).factor;

export const DENSITY_KEY = 'obsidian_cinema_card_density';
export const DENSITIES = [{ id: 'compact', label: tr("Compact") }, { id: 'comfortable', label: tr("Comfortable") }];
export const getCardDensity = () => (localStorage.getItem(DENSITY_KEY) === 'comfortable' ? 'comfortable' : 'compact');
export const setCardDensity = (v) => { localStorage.setItem(DENSITY_KEY, v); window.dispatchEvent(new Event('oc-density')); };
export const useCardDensity = () => {
  const [d, setD] = useState(getCardDensity);
  useEffect(() => { const on = () => setD(getCardDensity()); window.addEventListener('oc-density', on); return () => window.removeEventListener('oc-density', on); }, []);
  return d;
};

export const GLOW_COLOR_KEY = 'obsidian_cinema_glow_color';
export const getGlowColorPref = () => localStorage.getItem(GLOW_COLOR_KEY) || 'poster';
export const setGlowColorPref = (v) => localStorage.setItem(GLOW_COLOR_KEY, v);

// Current accent theme colour (--primary is "H S% L%") as [r, g, b]
export function accentRgb() {
  const [h, s, l] = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim().split(/\s+/).map(parseFloat);
  const S = s / 100, L = l / 100, a = S * Math.min(L, 1 - L);
  const f = (n) => { const k = (n + h / 30) % 12; return Math.round(255 * (L - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); };
  return [f(0), f(8), f(4)];
}

// 'full' or 'lite'; auto turns effects down on big libraries
export function useEffectsLevel(count) {
  const [pref] = useState(getEffectsPref);
  const latched = useRef(null);
  if (pref === 'full' || pref === 'lite') return pref;
  // Decide once per visit so cards don't switch style mid-scan
  if (!latched.current && count > 0) latched.current = count > LITE_THRESHOLD ? 'lite' : 'full';
  return latched.current || 'full';
}

// Animates from the previous value to the new one
export function useCountUp(value, enabled, ms = 700) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    if (!enabled) { setShown(value); from.current = value; return undefined; }
    const start = performance.now();
    const a = from.current;
    let raf;
    const tick = (t) => {
      const k = Math.min(1, (t - start) / ms);
      const e = 1 - Math.pow(1 - k, 3);
      setShown(Math.round(a + (value - a) * e));
      if (k < 1) raf = requestAnimationFrame(tick);
      else from.current = value;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, enabled, ms]);
  return shown;
}
