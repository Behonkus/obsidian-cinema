import { forwardRef, useImperativeHandle, useLayoutEffect, useRef } from "react";
import { getFlipMode, flipFactor, getFlipStyle } from "@/lib/effects";

// The in-app Card flip setting decides; Windows' "Animation effects" switch no longer silently turns it off
const animOk = (el, dir) => el && el.animate && [dir, 'both'].includes(getFlipMode());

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
// Matching transform lists in every keyframe so each part interpolates smoothly (no mid-point kink)
const frames = ({ dx, dy, s }, closing) => {
  const style = getFlipStyle();
  if (style === 'zoom') return [
    { transform: `translate3d(${dx}px, ${dy}px, 0) scale(${s})`, opacity: 0.4 },
    { transform: 'translate3d(0px, 0px, 0) scale(1.035)', opacity: 1, offset: closing ? 0.75 : 0.72 },
    { transform: 'translate3d(0px, 0px, 0) scale(1)', opacity: 1 },
  ];
  if (style === 'slide') return [
    { transform: 'translate3d(0px, 70px, 0) scale(0.97)', opacity: 0 },
    { transform: 'translate3d(0px, 0px, 0) scale(1)', opacity: 1 },
  ];
  return [
    { transform: `translate3d(${dx}px, ${dy}px, 0) scale(${s}) rotateY(180deg)` },
    { transform: 'translate3d(0px, 0px, 0) scale(1) rotateY(0deg)' },
  ];
};
const pace = () => ({ flip: 1, zoom: 0.8, slide: 0.65 })[getFlipStyle()];
const EASE_IN = 'cubic-bezier(0.25, 1, 0.5, 1)';
const EASE_OUT = 'cubic-bezier(0.5, 0, 0.75, 0)';
const shade = (el, from, to, duration, easing) => el.parentElement && el.parentElement.animate(
  [{ backgroundColor: `rgba(0,0,0,${from})` }, { backgroundColor: `rgba(0,0,0,${to})` }], { duration, easing, fill: 'forwards' });

// Details window flips over out of the poster that was clicked, and back into it on close
export const FlipIn = forwardRef(({ originId, poster, wide, children }, ref) => {
  const el = useRef(null);
  useLayoutEffect(() => {
    if (!animOk(el.current, 'in')) return undefined;
    const duration = 700 * flipFactor() * pace();
    el.current.classList.add('oc-flipping');
    const anim = el.current.animate(frames(offsetFrom(el.current, originId)), { duration, easing: EASE_IN });
    const bg = shade(el.current, 0, 0.8, duration * 0.6, 'ease-out');
    const node = el.current;
    anim.onfinish = () => node.classList.remove('oc-flipping');
    return () => { anim.cancel(); bg && bg.cancel(); node.classList.remove('oc-flipping'); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useImperativeHandle(ref, () => ({
    flipOut: () => new Promise((resolve) => {
      if (!animOk(el.current, 'out')) { resolve(); return; }
      el.current.getAnimations().forEach(a => a.cancel());
      el.current.classList.add('oc-flipping');
      const duration = 520 * flipFactor() * pace();
      const f = frames(offsetFrom(el.current, originId), true).reverse().map(k => (k.offset !== undefined ? { ...k, offset: 1 - k.offset } : k));
      const anim = el.current.animate(f, { duration, easing: EASE_OUT, fill: 'forwards' });
      shade(el.current, 0.8, 0, duration, 'ease-in');
      anim.onfinish = resolve;
      anim.oncancel = resolve;
    }),
  }), [originId]);
  return (
    <div ref={el} className={'oc-flip relative w-full ' + (wide ? 'max-w-2xl' : 'max-w-lg')} data-testid="detail-flip">
      <div className="oc-flip-back absolute inset-0 rounded-xl overflow-hidden bg-card border border-border" aria-hidden="true">
        {poster && <img src={poster} alt="" decoding="sync" className="w-full h-full object-cover" />}
      </div>
      {children}
    </div>
  );
});
