import { useEffect, useRef, useState } from "react";

// Becomes true the first time the element scrolls into view
export function useInView(margin = "0px 0px -40px 0px") {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (seen || !ref.current || !window.IntersectionObserver) { if (!window.IntersectionObserver) setSeen(true); return undefined; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { rootMargin: margin });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [seen, margin]);
  return [ref, seen];
}

const parse = (v) => {
  if (typeof v === "number") return { n: v, dec: Number.isInteger(v) ? 0 : String(v).split(".")[1].length };
  const m = String(v ?? "").replace(/,/g, "").match(/^-?\d+(\.\d+)?$/);
  return m ? { n: parseFloat(m[0]), dec: m[1] ? m[1].length - 1 : 0 } : null;
};

// Counts up from 0 once visible; non-numbers are shown as they are
export function CountUp({ end, duration = 1800, grouping = true }) {
  const p = parse(end);
  const [ref, seen] = useInView();
  const [val, setVal] = useState(0);
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!p || !seen) return undefined;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setVal(p.n); setDone(true); return undefined; }
    let raf, t0;
    const step = (ts) => {
      if (!t0) t0 = ts;
      const k = Math.min((ts - t0) / duration, 1);
      setVal(p.n * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf = requestAnimationFrame(step); else { setVal(p.n); setDone(true); }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p && p.n, seen, duration]);
  if (!p) return <span>{end}</span>;
  const text = val.toLocaleString(undefined, { minimumFractionDigits: p.dec, maximumFractionDigits: p.dec, useGrouping: grouping });
  return <span ref={ref} className={"tabular-nums " + (done ? "count-up-done" : "")}>{text}</span>;
}

// Mounts its children only once scrolled into view, so chart draw-in animations are actually seen
export function DrawIn({ height, children }) {
  const [ref, seen] = useInView();
  return <div ref={ref} style={{ minHeight: height }}>{seen ? children : null}</div>;
}
