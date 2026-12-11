import { forwardRef, useImperativeHandle, useLayoutEffect, useRef } from "react";
import { getFlipMode, flipFactor } from "@/lib/effects";

const animOk = (el, dir) => el && el.animate && [dir, 'both'].includes(getFlipMode()) && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// How far the window sits from the poster it came from
function offsetFrom(el, originId) {
  const to = el.getBoundingClientRect();
  const src = document.querySelector(`[data-testid="movie-card-${originId}"]`);
  const from = src ? src.getBoundingClientRect() : null;
  const onScreen = from && from.width > 0 && from.bottom > 0 && from.top < window.innerHeight;
  if (!onScreen) return { dx: 0, dy: 0, s: 0.6 };
  return {
    dx: (from.left + from.width / 2) - (to.left + to.width / 2),
    dy: (from.top + from.height / 2) - (to.top + to.height / 2),
    s: Math.max(0.15, from.width / to.width),
  };
}
const frames = ({ dx, dy, s }) => [
  { transform: `translate(${dx}px, ${dy}px) scale(${s}) rotateY(180deg)` },
  { transform: `translate(${dx * 0.35}px, ${dy * 0.35}px) scale(${0.5 + s / 2}) rotateY(90deg)`, offset: 0.45 },
  { transform: 'none' },
];

// Details window flips over out of the poster that was clicked, and back into it on close
export const FlipIn = forwardRef(({ originId, poster, children }, ref) => {
  const el = useRef(null);
  useLayoutEffect(() => {
    if (!animOk(el.current, 'in')) return undefined;
    const anim = el.current.animate(frames(offsetFrom(el.current, originId)), { duration: 700 * flipFactor(), easing: 'cubic-bezier(0.22, 0.9, 0.3, 1)' });
    return () => anim.cancel();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useImperativeHandle(ref, () => ({
    flipOut: () => new Promise((resolve) => {
      if (!animOk(el.current, 'out')) { resolve(); return; }
      el.current.getAnimations().forEach(a => a.cancel());
      const anim = el.current.animate(frames(offsetFrom(el.current, originId)).reverse(), { duration: 520 * flipFactor(), easing: 'cubic-bezier(0.6, 0, 0.8, 0.3)', fill: 'forwards' });
      anim.onfinish = resolve;
      anim.oncancel = resolve;
    }),
  }), [originId]);
  return (
    <div ref={el} className="oc-flip relative max-w-lg w-full" data-testid="detail-flip">
      <div className="oc-flip-back absolute inset-0 rounded-xl overflow-hidden bg-card border border-border" aria-hidden="true">
        {poster && <img src={poster} alt="" className="w-full h-full object-cover" />}
      </div>
      {children}
    </div>
  );
});
