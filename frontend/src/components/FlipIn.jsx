import { useLayoutEffect, useRef } from "react";

// Details window flips over out of the poster that was clicked
export const FlipIn = ({ originId, poster, children }) => {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !el.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const to = el.getBoundingClientRect();
    const src = document.querySelector(`[data-testid="movie-card-${originId}"]`);
    const from = src ? src.getBoundingClientRect() : null;
    const onScreen = from && from.width > 0 && from.bottom > 0 && from.top < window.innerHeight;
    const dx = onScreen ? (from.left + from.width / 2) - (to.left + to.width / 2) : 0;
    const dy = onScreen ? (from.top + from.height / 2) - (to.top + to.height / 2) : 0;
    const s = onScreen ? Math.max(0.15, from.width / to.width) : 0.6;
    const anim = el.animate([
      { transform: `translate(${dx}px, ${dy}px) scale(${s}) rotateY(180deg)` },
      { transform: `translate(${dx * 0.35}px, ${dy * 0.35}px) scale(${0.5 + s / 2}) rotateY(90deg)`, offset: 0.45 },
      { transform: 'none' },
    ], { duration: 700, easing: 'cubic-bezier(0.22, 0.9, 0.3, 1)' });
    return () => anim.cancel();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div ref={ref} className="oc-flip relative max-w-lg w-full" data-testid="detail-flip">
      <div className="oc-flip-back absolute inset-0 rounded-xl overflow-hidden bg-card border border-border" aria-hidden="true">
        {poster && <img src={poster} alt="" className="w-full h-full object-cover" />}
      </div>
      {children}
    </div>
  );
};
