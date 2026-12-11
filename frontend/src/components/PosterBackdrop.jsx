import { useEffect, useState } from "react";
import { getGlowPref, glowFactor } from "@/lib/effects";

// Hover colour lives outside React page state so hovering never re-renders the library
const subs = new Set();
let current = null;
export const setBackdropRgb = (rgb) => { current = rgb; subs.forEach(fn => fn(rgb)); };

// Soft colour wash behind the library, tinted by the hovered poster
export const PosterBackdrop = () => {
  const [glow] = useState(getGlowPref);
  const [rgb, setRgb] = useState(current);
  useEffect(() => { subs.add(setRgb); return () => { subs.delete(setRgb); }; }, []);
  const on = rgb && glow > 0;
  return (
    <div
      aria-hidden="true"
      className="oc-backdrop fixed inset-0 -z-10 pointer-events-none"
      style={on ? { '--oc-r': rgb[0], '--oc-g': rgb[1], '--oc-b': rgb[2], '--oc-k': glowFactor(glow), opacity: 1 } : { opacity: 0 }}
      data-testid="poster-backdrop"
      data-rgb={on ? rgb.join(',') : ''}
      data-glow={glow}
    />
  );
};
